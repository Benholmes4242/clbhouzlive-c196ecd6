// whs-release — pg_cron every minute; exits before the configured London
// release hour. It releases whatever is completed and unreleased, whichever
// day the row belongs to (Ben, 23 Dec 2026): the evening run's rows carry the
// day before's date. p_run_date is still sent because the claim's signature
// keeps it; the claim no longer filters on it. By construction the rows are
// quiet-hours runs: daytime workers stamp both rounds and queue rows released
// before sending their own notification. A held index is dropped when the
// connection has synced again since (pendingIndexSuperseded), so an old row
// can never put an old figure back.
// Deferred handicap indexes, snapshots and rounds_released use the same shared
// release path. Idempotency remains the queue row's released_at stamp.
import { adminClient, cronAuthFailure, readConfig } from "../_shared/whsQueueRuntime.ts";
import { inReleasePeriod, londonParts, promisePool, pendingIndexSuperseded } from "../_shared/whsQueueRules.ts";
import { releaseDeferredRow, type ReleaseQueueRow } from "../_shared/whsRoundsReleased.ts";

const BATCH = 100;
const WIDTH = 10;
const BUDGET_MS = 90_000;

Deno.serve(async (req) => {
  const denied = cronAuthFailure(req);
  if (denied) return denied;
  const startedAt = Date.now();
  const admin = adminClient();
  try {
    const cfg = await readConfig(admin);
    const now = new Date();
    if (!inReleasePeriod(now, cfg.release_hour)) return Response.json({ ok: true, skipped: "before_release" });
    const runDate = londonParts(now).date;

    let released = 0, roundsReleased = 0, handicapsApplied = 0, notified = 0, staleIndexes = 0;
    while (Date.now() - startedAt < BUDGET_MS) {
      const claimToken = crypto.randomUUID();
      const { data, error } = await admin.rpc("claim_whs_release_batch", {
        p_claim_token: claimToken, p_limit: BATCH, p_run_date: runDate,
      });
      if (error) throw new Error(`release claim failed: ${error.message}`);
      const rows = (data ?? []) as Array<ReleaseQueueRow & { completed_at: string | null }>;
      if (rows.length === 0) break;

      const { data: connData, error: connErr } = await admin
        .from("whs_connections")
        .select("id, last_synced_at")
        .in("id", [...new Set(rows.map((r) => r.connection_id))]);
      if (connErr) throw new Error(`release connections read failed: ${connErr.message}`);
      const lastSynced = new Map((connData ?? []).map((c: any) => [c.id as string, (c.last_synced_at as string | null) ?? null]));
      for (const row of rows) {
        if (row.handicap_index_pending != null && pendingIndexSuperseded(row.completed_at, lastSynced.get(row.connection_id) ?? null)) {
          row.handicap_index_pending = null;
          staleIndexes++;
        }
      }

      await promisePool(rows, WIDTH, async (row) => {
        const result = await releaseDeferredRow(admin, row, new Date().toISOString());
        roundsReleased += result.roundsReleased;
        if (result.handicapApplied) handicapsApplied++;
        if (result.notified) notified++;
        if (result.ok) released++;
      });
    }

    const summary = { runDate, released, roundsReleased, handicapsApplied, staleIndexes, notified, durationMs: Date.now() - startedAt };
    if (released > 0) console.log(JSON.stringify({ fn: "whs-release", ...summary }));
    return Response.json({ ok: true, ...summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[whs-release] FATAL:", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
});
