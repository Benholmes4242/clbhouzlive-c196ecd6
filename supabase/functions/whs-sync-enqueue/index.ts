// whs-sync-enqueue — pg_cron hourly at :05, all year. Decides for itself
// whether this London hour is inside the fetch window (whs_sync_config), then
// enqueues every eligible connection for the run_date it feeds, idempotently.
// Also applies the bounded same-night transient-failure repair.
import { adminClient, cronAuthFailure, readConfig } from "../_shared/whsQueueRuntime.ts";
import {
  londonParts, inWindow, runDateFor, minutesToRelease,
  REPAIR_MIN_MINUTES, REPAIR_MARK, eligibleForRepair,
} from "../_shared/whsQueueRules.ts";

const PAGE = 1000;

Deno.serve(async (req) => {
  const denied = cronAuthFailure(req);
  if (denied) return denied;
  const admin = adminClient();
  try {
    const cfg = await readConfig(admin);
    const now = new Date();
    const local = londonParts(now);
    if (!inWindow(local.hour, cfg.window_open_hour, cfg.release_hour)) {
      return Response.json({ ok: true, skipped: "outside_window", local });
    }
    const runDate = runDateFor(now, cfg.release_hour);
    const nowIso = now.toISOString();

    let enqueued = 0;
    for (let from = 0; ; from += PAGE) {
      const { data: conns, error } = await admin
        .from("whs_connections")
        .select("id, user_id")
        .is("deleted_at", null)
        .or(`next_sync_after.is.null,next_sync_after.lte.${nowIso}`)
        .order("id")
        .range(from, from + PAGE - 1);
      if (error) throw new Error(`connections read failed: ${error.message}`);
      if (!conns || conns.length === 0) break;
      const { error: insErr, count } = await admin
        .from("whs_sync_queue")
        .upsert(
          conns.map((c: any) => ({ connection_id: c.id, user_id: c.user_id, run_date: runDate })),
          { onConflict: "connection_id,run_date", ignoreDuplicates: true, count: "exact" },
        );
      if (insErr) throw new Error(`enqueue failed: ${insErr.message}`);
      enqueued += count ?? 0;
      if (conns.length < PAGE) break;
    }

    let repaired = 0;
    if (minutesToRelease(now, cfg.release_hour) > REPAIR_MIN_MINUTES) {
      const { data: failed, error } = await admin
        .from("whs_sync_queue")
        .select("id, last_error")
        .eq("run_date", runDate)
        .not("failed_at", "is", null)
        .is("completed_at", null);
      if (error) throw new Error(`repair read failed: ${error.message}`);
      for (const row of (failed ?? []) as Array<{ id: number; last_error: string | null }>) {
        if (!eligibleForRepair(row.last_error)) continue;
        const { error: upErr } = await admin
          .from("whs_sync_queue")
          .update({ failed_at: null, attempts: 0, claimed_at: null, claim_token: null, last_error: `${REPAIR_MARK} ${row.last_error ?? ""}`.slice(0, 500) })
          .eq("id", row.id)
          .not("failed_at", "is", null);
        if (!upErr) repaired++;
      }
    }

    console.log(JSON.stringify({ fn: "whs-sync-enqueue", runDate, local, enqueued, repaired }));
    return Response.json({ ok: true, runDate, enqueued, repaired });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[whs-sync-enqueue] FATAL:", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
});
