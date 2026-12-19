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
import { adminClient, cronAuthFailure, readConfig } from "../_shared/whsQueueRuntime.ts";
import { stampReleasedAtClaim, promisePool, REPAIR_MARK, pacedClaimCount } from "../_shared/whsQueueRules.ts";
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
    const toClaim = pacedClaimCount({
      ...pace, now: new Date(),
      drainWindowMinutes: cfg.drain_window_minutes, claimBatch: cfg.claim_batch,
    });
    if (toClaim === 0) return Response.json({ ok: true, claimed: 0, toClaim, ...pace, releaseOnArrival });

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

    let ok = 0, failed = 0, preauth = 0, parked = 0, historyFetches = 0, latestFetches = 0, notified = 0;
    const markRow = async (row: QueueRow, patch: Record<string, unknown>): Promise<boolean> => {
      const { error } = await admin.from("whs_sync_queue").update(patch).eq("id", row.id).eq("claim_token", claimToken);
      if (error) {
        console.error(`[whs-sync-worker] queue write failed id=${row.id}:`, error.message);
        return false;
      }
      return true;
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
      if (Date.now() - startedAt > OVERALL_BUDGET_MS) return; // stays claimed; reclaimed after stale_after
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
          // Ours, not the member's: leave the row claimed for reclaim, no failure.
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
    const summary = { claimed: rows.length, toClaim, runTotal: pace.total, runDone: pace.done, succeeded: ok, failed, preauth, parked, historyFetches, latestFetches, notified, releaseOnArrival, durationMs: Date.now() - startedAt };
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
  if (!latest) return { total: 0, done: 0, earliestEnqueuedAt: null as string | null };
  const [tot, dn, first] = await Promise.all([
    admin.from("whs_sync_queue").select("id", { count: "exact", head: true }).eq("run_date", latest.run_date).eq("run_hour", latest.run_hour),
    admin.from("whs_sync_queue").select("id", { count: "exact", head: true }).eq("run_date", latest.run_date).eq("run_hour", latest.run_hour)
      .or("completed_at.not.is.null,failed_at.not.is.null"),
    admin.from("whs_sync_queue").select("enqueued_at").eq("run_date", latest.run_date).eq("run_hour", latest.run_hour)
      .order("enqueued_at", { ascending: true }).limit(1).maybeSingle(),
  ]);
  for (const r of [tot, dn, first]) if (r.error) throw new Error(`run read failed: ${r.error.message}`);
  return { total: tot.count ?? 0, done: dn.count ?? 0, earliestEnqueuedAt: (first.data?.enqueued_at as string | undefined) ?? null };
}
