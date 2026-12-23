// whs-sync-worker — pg_cron every two minutes, all day. Claims ONCE per
// invocation, paced across drain_window_minutes from the current run's earliest
// enqueued_at (Addendum 16); claim_batch is only a per-tick ceiling. Processes
// the batch through a promise pool of width `concurrency`, and exits.
// Addendum 15: the local claim hour decides release. Day runs stamp rounds and
// their queue rows released and notify immediately; quiet-hours runs defer.
//
// Assumes claim_whs_sync_batch (Ben's DDL) stamps claimed_at/claim_token and
// increments attempts on claim, ordering claimed_at NULLS FIRST, enqueued_at.
// Do not reorder that claim. OVERALL_BUDGET_MS stays 90s (Addendum 2).
//
// One fetch per member per day (Ben, 23 Dec 2026). The in-window pacing above
// is unchanged. Added around it:
//  - A row stopped by OUR token or OUR time budget is handed back: the attempt
//    the claim spent is returned and the row stays claimed, so it comes round
//    again after stale_after and can never run out of attempts for our reasons.
//  - After England Golf refuses our token, nothing is claimed for
//    TOKEN_PAUSE_MINUTES, so handing back cannot become a loop of requests.
//  - After the drain window, open work is taken at the run's normal spacing
//    (catchUpClaimCount), never as a burst.
//  - A row that genuinely failed is reopened once, LATER_RETRY_HOURS after it
//    failed, one row per spacing, for exactly one more attempt.
import { adminClient, cronAuthFailure, readConfig } from "../_shared/whsQueueRuntime.ts";
import {
  stampReleasedAtClaim, promisePool, REPAIR_MARK, pacedClaimCount,
  catchUpClaimCount, spacingElapsed, dueForLaterRetry, TOKEN_MARK, TOKEN_PAUSE_MINUTES,
} from "../_shared/whsQueueRules.ts";
import { syncOneConnection, computeNextSyncAfter, type ConnectionRow } from "./syncConnection.ts";
import { preAuthTokenProblem } from "../_shared/eg-preauth-guard.ts";
import { notifyRoundsReleased } from "../_shared/whsRoundsReleased.ts";
import { retryPendingPasswordDeletions } from "../_shared/vaultDeletion.ts";
import { afterSyncFailure, isParked } from "../_shared/whsSyncParking.ts";

const OVERALL_BUDGET_MS = 90_000;

interface QueueRow {
  id: number; connection_id: string; user_id: string; run_date: string;
  attempts: number; last_error: string | null;
}

Deno.serve(async (req) => {
  const denied = cronAuthFailure(req);
  if (denied) return denied;
  const startedAt = Date.now();
  const admin = adminClient();
  // Passwords a member asked us to destroy that the vault would not delete.
  // First, before any early return, and never able to stop the run.
  await retryPendingPasswordDeletions(admin);
  try {
    const cfg = await readConfig(admin);
    const releaseOnArrival = stampReleasedAtClaim(new Date(), cfg.quiet_start_hour, cfg.release_hour);
    const tokenProblem = preAuthTokenProblem();
    if (tokenProblem) {
      console.warn(`[whs-sync-worker] token_unavailable reason=${tokenProblem.reason}`);
      return Response.json({ ok: false, error: "token_unavailable", reason: tokenProblem.reason }, { status: 503 });
    }

    // Addendum 16: the current run is the newest (run_date, run_hour) enqueued.
    const pace = await currentRunPace(admin);
    if (pace.run && await tokenRecentlyRefused(admin, pace.run)) {
      return Response.json({ ok: true, claimed: 0, paused: "token_refused", releaseOnArrival });
    }
    const reopened = await reopenOneFailed(admin, pace, cfg.drain_window_minutes, cfg.max_attempts);
    if (reopened) pace.done = Math.max(0, pace.done - 1);
    const paced = pacedClaimCount({
      ...pace, now: new Date(),
      drainWindowMinutes: cfg.drain_window_minutes, claimBatch: cfg.claim_batch,
    });
    const toClaim = catchUpClaimCount({ ...pace, paced, now: new Date(), drainWindowMinutes: cfg.drain_window_minutes });
    if (toClaim === 0) return Response.json({ ok: true, claimed: 0, toClaim, total: pace.total, done: pace.done, earliestEnqueuedAt: pace.earliestEnqueuedAt, reopened, releaseOnArrival });

    const claimToken = crypto.randomUUID();
    const { data: claimed, error: claimErr } = await admin.rpc("claim_whs_sync_batch", {
      p_claim_token: claimToken,
      p_limit: toClaim,
      p_max_attempts: cfg.max_attempts,
      p_stale_after: `${cfg.stale_after_minutes} minutes`,
    });
    if (claimErr) throw new Error(`claim failed: ${claimErr.message}`);
    const rows = (claimed ?? []) as QueueRow[];
    if (rows.length === 0) return Response.json({ ok: true, claimed: 0, releaseOnArrival });

    const { data: connData, error: connErr } = await admin
      .from("whs_connections")
      .select("id, user_id, passport_id, membership_number, vault_secret_id, consecutive_failures, initial_sync_complete, deleted_at, last_sync_status")
      .in("id", rows.map((r) => r.connection_id));
    if (connErr) throw new Error(`connections read failed: ${connErr.message}`);
    const conns = new Map((connData ?? []).map((c: any) => [c.id as string, c]));

    let ok = 0, failed = 0, preauth = 0, parked = 0, historyFetches = 0, latestFetches = 0, notified = 0, handedBack = 0;
    let tokenRefused = false;
    const markRow = async (row: QueueRow, patch: Record<string, unknown>): Promise<boolean> => {
      const { error } = await admin.from("whs_sync_queue").update(patch).eq("id", row.id).eq("claim_token", claimToken);
      if (error) {
        console.error(`[whs-sync-worker] queue write failed id=${row.id}:`, error.message);
        return false;
      }
      return true;
    };
    // Ours, not the member's: return the attempt the claim spent. The row stays
    // claimed, so it is taken again only after stale_after. The stored count is
    // read back rather than trusted from the claim's return.
    const handBack = async (row: QueueRow, note?: string) => {
      handedBack++;
      const { data: stored, error } = await admin.from("whs_sync_queue").select("attempts").eq("id", row.id).eq("claim_token", claimToken).maybeSingle();
      if (error || !stored) return;
      await markRow(row, {
        attempts: Math.max(0, ((stored as { attempts: number }).attempts ?? 0) - 1),
        ...(note ? { last_error: note.slice(0, 500) } : {}),
      });
    };
    const fail = async (row: QueueRow, message: string) => {
      failed++;
      const mark = (row.last_error ?? "").includes(REPAIR_MARK) ? `${REPAIR_MARK} ` : "";
      await markRow(row, {
        last_error: `${mark}${message}`.slice(0, 500),
        ...(row.attempts >= cfg.max_attempts ? { failed_at: new Date().toISOString() } : {}),
      });
    };

    await promisePool(rows, cfg.concurrency, async (row) => {
      if (Date.now() - startedAt > OVERALL_BUDGET_MS || tokenRefused) { await handBack(row); return; }
      const conn = conns.get(row.connection_id) as (ConnectionRow & { deleted_at: string | null; last_sync_status: string | null }) | undefined;
      if (!conn || conn.deleted_at) {
        await markRow(row, { completed_at: new Date().toISOString(), rounds_new: 0, last_error: null });
        return;
      }
      // Parked (_shared/whsSyncParking.ts): no request to England Golf until
      // the member reconnects. The row is closed so the run can finish.
      if (isParked(conn.last_sync_status)) {
        parked++;
        await markRow(row, { completed_at: new Date().toISOString(), rounds_new: 0, last_error: null });
        return;
      }
      await admin.from("whs_connections").update({ last_attempted_at: new Date().toISOString() }).eq("id", conn.id);
      try {
        // Initial imports still release inline; established connections follow
        // the one local quiet-hours decision made at claim time above.
        const r = await syncOneConnection(admin, conn, releaseOnArrival);
        if (r.historyFetch === true) historyFetches++;
        else if (r.historyFetch === false) latestFetches++;
        if (r.status === "preauth_expired") {
          preauth++;
          tokenRefused = true;
          // Ours, not the member's: no failure, no attempt spent, and the mark
          // pauses claiming so the next tick does not ask again.
          await handBack(row, `${TOKEN_MARK} ${r.error ?? "pre-auth token refused"}`);
          return;
        }
        if (r.ok) {
          ok++;
          const completedAt = new Date().toISOString();
          // A released queue row is the idempotency boundary. In particular,
          // whs-release can never claim a daytime row and notify it again.
          const marked = await markRow(row, {
            completed_at: completedAt,
            ...(r.released ? { released_at: completedAt } : {}),
            rounds_new: r.newRoundsImported ?? 0,
            last_error: null,
            handicap_index_pending: r.released ? null : (r.handicapIndexPending ?? null),
          });
          if (marked && r.released && (r.newRows?.length ?? 0) > 0) {
            try {
              if (await notifyRoundsReleased(admin, conn, r.newRows!)) notified++;
            } catch (error) {
              console.error(`[whs-sync-worker] rounds_released failed conn=${conn.id} (non-fatal):`, error);
            }
          }
        } else {
          // syncOneConnection already applied consecutive_failures/next_sync_after.
          await fail(row, `${r.status}: ${r.error ?? ""}`);
          await afterSyncFailure(admin, conn.id);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const timedOut = /timed out|AbortError/i.test(message);
        const failures = conn.consecutive_failures + 1;
        await admin.from("whs_connections").update({
          last_sync_status: timedOut ? "timeout" : "failed",
          last_sync_error: message.slice(0, 500),
          consecutive_failures: failures,
          next_sync_after: computeNextSyncAfter("unknown_error", failures),
        }).eq("id", conn.id);
        await fail(row, `${timedOut ? "timeout" : "failed"}: ${message}`);
        await afterSyncFailure(admin, conn.id);
      }
    });

    // historyFetches (300-score pages) are several times the cost of latestFetches (30).
    const summary = { claimed: rows.length, toClaim, runTotal: pace.total, runDone: pace.done, succeeded: ok, failed, preauth, parked, handedBack, reopened, historyFetches, latestFetches, notified, releaseOnArrival, durationMs: Date.now() - startedAt };
    console.log(JSON.stringify({ fn: "whs-sync-worker", ...summary }));
    return Response.json({ ok: true, ...summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[whs-sync-worker] FATAL:", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
});

async function currentRunPace(admin: ReturnType<typeof adminClient>) {
  const { data: latest, error } = await admin.from("whs_sync_queue")
    .select("run_date, run_hour").order("enqueued_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(`run read failed: ${error.message}`);
  if (!latest) return { total: 0, done: 0, earliestEnqueuedAt: null as string | null, lastClaimedAt: null as string | null, run: null as RunKey | null };
  const [tot, dn, first, last] = await Promise.all([
    admin.from("whs_sync_queue").select("id", { count: "exact", head: true }).eq("run_date", latest.run_date).eq("run_hour", latest.run_hour),
    admin.from("whs_sync_queue").select("id", { count: "exact", head: true }).eq("run_date", latest.run_date).eq("run_hour", latest.run_hour)
      .or("completed_at.not.is.null,failed_at.not.is.null"),
    admin.from("whs_sync_queue").select("enqueued_at").eq("run_date", latest.run_date).eq("run_hour", latest.run_hour)
      .order("enqueued_at", { ascending: true }).limit(1).maybeSingle(),
    admin.from("whs_sync_queue").select("claimed_at").eq("run_date", latest.run_date).eq("run_hour", latest.run_hour)
      .not("claimed_at", "is", null).order("claimed_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  for (const r of [tot, dn, first, last]) if (r.error) throw new Error(`run read failed: ${r.error.message}`);
  return {
    total: tot.count ?? 0, done: dn.count ?? 0,
    earliestEnqueuedAt: (first.data?.enqueued_at as string | undefined) ?? null,
    lastClaimedAt: (last.data?.claimed_at as string | undefined) ?? null,
    run: { run_date: latest.run_date as string, run_hour: latest.run_hour as number } as RunKey | null,
  };
}

interface RunKey { run_date: string; run_hour: number }
type Pace = Awaited<ReturnType<typeof currentRunPace>>;

/** True while a row of this run was handed back for a refused token inside the pause. */
async function tokenRecentlyRefused(admin: ReturnType<typeof adminClient>, run: RunKey): Promise<boolean> {
  const since = new Date(Date.now() - TOKEN_PAUSE_MINUTES * 60_000).toISOString();
  const { data, error } = await admin.from("whs_sync_queue").select("id")
    .eq("run_date", run.run_date).eq("run_hour", run.run_hour)
    .is("completed_at", null).is("failed_at", null)
    .like("last_error", `${TOKEN_MARK}%`).gte("claimed_at", since).limit(1);
  if (error) throw new Error(`token pause read failed: ${error.message}`);
  return (data ?? []).length > 0;
}

/**
 * One further try for a row that genuinely failed. Only once the run has no
 * open rows, only one row per spacing, and only a failure worth retrying
 * (never refused details). The row is left with exactly one attempt.
 */
async function reopenOneFailed(admin: ReturnType<typeof adminClient>, pace: Pace, drainWindowMinutes: number, maxAttempts: number): Promise<boolean> {
  if (!pace.run || !(pace.total > 0) || pace.done < pace.total) return false;
  const now = new Date();
  if (!spacingElapsed(pace.total, drainWindowMinutes, pace.lastClaimedAt, now)) return false;
  const { data, error } = await admin.from("whs_sync_queue").select("id, failed_at, last_error")
    .eq("run_date", pace.run.run_date).eq("run_hour", pace.run.run_hour)
    .not("failed_at", "is", null).is("completed_at", null)
    .order("failed_at", { ascending: true }).limit(50);
  if (error) throw new Error(`retry read failed: ${error.message}`);
  const row = ((data ?? []) as Array<{ id: number; failed_at: string | null; last_error: string | null }>).find((r) => dueForLaterRetry(r, now));
  if (!row) return false;
  const { data: updated, error: upErr } = await admin.from("whs_sync_queue")
    .update({ failed_at: null, attempts: Math.max(0, maxAttempts - 1), claimed_at: null, claim_token: null, last_error: `${REPAIR_MARK} ${row.last_error ?? ""}`.slice(0, 500) })
    .eq("id", row.id).not("failed_at", "is", null).select("id");
  if (upErr) { console.error("[whs-sync-worker] retry reopen failed:", upErr.message); return false; }
  return (updated ?? []).length > 0;
}
