// whs-sync-enqueue — each invocation enqueues every eligible connection for
// its Europe/London local run_date + run_hour. The per-run unique key makes a
// repeated invocation idempotent without suppressing the next scheduled run.
// No fetch window or 07:00 boundary remains (Addendum 15).
import { adminClient, cronAuthFailure, readConfig } from "../_shared/whsQueueRuntime.ts";
import {
  londonParts, runDateFor, runHourFor,
  REPAIR_MARK, eligibleForRepair,
} from "../_shared/whsQueueRules.ts";
import { preAuthTokenProblem } from "../_shared/eg-preauth-guard.ts";

const PAGE = 1000;
const RUN_RECORD_KEY = "whs_sync_last_enqueue";

Deno.serve(async (req) => {
  const denied = cronAuthFailure(req);
  if (denied) return denied;
  const admin = adminClient();
  try {
    await readConfig(admin); // preserve the single-row configuration read/failure contract
    const now = new Date();
    const local = londonParts(now);
    const runDate = runDateFor(now);
    const runHour = runHourFor(now);
    const nowIso = now.toISOString();

    // Expiry is observable, never an enqueue blocker. The worker retains its
    // existing per-connection pre-auth policy and no refresh is attempted.
    const tokenProblem = preAuthTokenProblem();
    if (tokenProblem) {
      console.warn(JSON.stringify({
        fn: "whs-sync-enqueue", event: "preauth_token_expiring",
        reason: tokenProblem.reason, expiredAt: tokenProblem.expiredAt ?? null, runDate, runHour,
      }));
    }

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
          conns.map((c: any) => ({ connection_id: c.id, user_id: c.user_id, run_date: runDate, run_hour: runHour })),
          { onConflict: "connection_id,run_date,run_hour", ignoreDuplicates: true, count: "exact" },
        );
      if (insErr) throw new Error(`enqueue failed: ${insErr.message}`);
      enqueued += count ?? 0;
      if (conns.length < PAGE) break;
    }

    // One bounded same-run repair. A later run owns a fresh queue row, so this
    // never resets another run's attempts, claim or error state.
    let repaired = 0;
    const { data: failed, error } = await admin
      .from("whs_sync_queue")
      .select("id, last_error")
      .eq("run_date", runDate)
      .eq("run_hour", runHour)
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

    const tokenState = tokenProblem
      ? { state: "token_expiring", reason: tokenProblem.reason, expiredAt: tokenProblem.expiredAt ?? null }
      : { state: "ok" };
    const { error: recordError } = await admin.from("app_config").upsert({
      key: RUN_RECORD_KEY,
      value: JSON.stringify({ at: nowIso, runDate, runHour, enqueued, repaired, ...tokenState }),
      updated_at: nowIso,
    }, { onConflict: "key" });
    if (recordError) console.error("[whs-sync-enqueue] run record write failed:", recordError.message);

    console.log(JSON.stringify({ fn: "whs-sync-enqueue", runDate, runHour, local, enqueued, repaired, ...tokenState }));
    return Response.json({ ok: true, runDate, runHour, enqueued, repaired, ...tokenState });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[whs-sync-enqueue] FATAL:", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
});
