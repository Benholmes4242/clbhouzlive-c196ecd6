// whs-sync-worker — pg_cron every two minutes, all day. Claims ONCE per
// invocation (claim_batch per tick is the England Golf rate limit), processes
// the batch through a promise pool of width `concurrency`, and exits.
// Addendum 15: the local claim hour decides release. Day runs stamp rounds and
// their queue rows released and notify immediately; quiet-hours runs defer.
//
// Assumes claim_whs_sync_batch (Ben's DDL) stamps claimed_at/claim_token and
// increments attempts on claim, ordering claimed_at NULLS FIRST, enqueued_at.
// Do not reorder that claim. OVERALL_BUDGET_MS stays 90s (Addendum 2).
import { adminClient, cronAuthFailure, readConfig } from "../_shared/whsQueueRuntime.ts";
import { stampReleasedAtClaim, promisePool, REPAIR_MARK } from "../_shared/whsQueueRules.ts";
import { syncOneConnection, computeNextSyncAfter, type ConnectionRow } from "./syncConnection.ts";
import { preAuthTokenProblem } from "../_shared/eg-preauth-guard.ts";
import { notifyRoundsReleased } from "../_shared/whsRoundsReleased.ts";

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
  try {
    const cfg = await readConfig(admin);
    const releaseOnArrival = stampReleasedAtClaim(new Date(), cfg.quiet_start_hour, cfg.release_hour);
    const tokenProblem = preAuthTokenProblem();
    if (tokenProblem) {
      console.warn(`[whs-sync-worker] token_unavailable reason=${tokenProblem.reason}`);
      return Response.json({ ok: false, error: "token_unavailable", reason: tokenProblem.reason }, { status: 503 });
    }

    const claimToken = crypto.randomUUID();
    const { data: claimed, error: claimErr } = await admin.rpc("claim_whs_sync_batch", {
      p_claim_token: claimToken,
      p_limit: cfg.claim_batch,
      p_max_attempts: cfg.max_attempts,
      p_stale_after: `${cfg.stale_after_minutes} minutes`,
    });
    if (claimErr) throw new Error(`claim failed: ${claimErr.message}`);
    const rows = (claimed ?? []) as QueueRow[];
    if (rows.length === 0) return Response.json({ ok: true, claimed: 0, releaseOnArrival });

    const { data: connData, error: connErr } = await admin
      .from("whs_connections")
      .select("id, user_id, passport_id, membership_number, vault_secret_id, consecutive_failures, initial_sync_complete, deleted_at")
      .in("id", rows.map((r) => r.connection_id));
    if (connErr) throw new Error(`connections read failed: ${connErr.message}`);
    const conns = new Map((connData ?? []).map((c: any) => [c.id as string, c]));

    let ok = 0, failed = 0, preauth = 0, historyFetches = 0, latestFetches = 0, notified = 0;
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
      const conn = conns.get(row.connection_id) as (ConnectionRow & { deleted_at: string | null }) | undefined;
      if (!conn || conn.deleted_at) {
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
      }
    });

    // historyFetches (300-score pages) are several times the cost of latestFetches (30).
    const summary = { claimed: rows.length, succeeded: ok, failed, preauth, historyFetches, latestFetches, notified, releaseOnArrival, durationMs: Date.now() - startedAt };
    console.log(JSON.stringify({ fn: "whs-sync-worker", ...summary }));
    return Response.json({ ok: true, ...summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[whs-sync-worker] FATAL:", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
});
