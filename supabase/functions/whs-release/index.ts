// whs-release — pg_cron every minute; exits at once before the London release
// hour. For each completed queue row of today's run_date it stamps released_at
// on that member's unreleased rounds (ONE write; the score triggers then run
// the evaluator and friend recompute unchanged, addendum 5), emits the
// member's own notification when rounds_new > 0, and stamps the queue row.
// Idempotent: a stamped queue row is never claimed again, and the score
// update only touches rows still null.
import { adminClient, cronAuthFailure, readConfig } from "../_shared/whsQueueRuntime.ts";
import { inReleasePeriod, londonParts, promisePool } from "../_shared/whsQueueRules.ts";
import { maybeEnqueueAnalyticsPush, type ConnectionRow } from "../_shared/whs-sync-connection.ts";

const BATCH = 100;
const WIDTH = 10;
const BUDGET_MS = 90_000;

interface QueueRow { id: number; connection_id: string; user_id: string; rounds_new: number }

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

    let released = 0, notified = 0, roundsReleased = 0;
    while (Date.now() - startedAt < BUDGET_MS) {
      const claimToken = crypto.randomUUID();
      const { data, error } = await admin.rpc("claim_whs_release_batch", {
        p_claim_token: claimToken, p_limit: BATCH, p_run_date: runDate,
      });
      if (error) throw new Error(`release claim failed: ${error.message}`);
      const rows = (data ?? []) as QueueRow[];
      if (rows.length === 0) break;

      await promisePool(rows, WIDTH, async (row) => {
        const stampedAt = new Date().toISOString();
        const { data: scores, error: upErr } = await admin
          .from("whs_scores")
          .update({ released_at: stampedAt })
          .eq("connection_id", row.connection_id)
          .is("released_at", null)
          .select("upstream_score_id, course_id, play_date");
        if (upErr) {
          console.error(`[whs-release] score stamp failed conn=${row.connection_id}:`, upErr.message);
          return; // queue row stays unreleased; retried next minute
        }
        roundsReleased += scores?.length ?? 0;

        if (row.rounds_new > 0 && scores && scores.length > 0) {
          try {
            const sorted = [...scores].sort((a: any, b: any) => String(b.play_date ?? "").localeCompare(String(a.play_date ?? "")));
            const conn = { id: row.connection_id, user_id: row.user_id } as ConnectionRow;
            if (await maybeEnqueueAnalyticsPush(admin, conn, sorted as any)) notified++;
          } catch (e) {
            console.error(`[whs-release] notification failed conn=${row.connection_id}:`, e);
          }
        }

        const { error: qErr } = await admin.from("whs_sync_queue")
          .update({ released_at: stampedAt }).eq("id", row.id).is("released_at", null);
        if (qErr) console.error(`[whs-release] queue stamp failed id=${row.id}:`, qErr.message);
        else released++;
      });
    }

    const summary = { runDate, released, notified, roundsReleased, durationMs: Date.now() - startedAt };
    if (released > 0) console.log(JSON.stringify({ fn: "whs-release", ...summary }));
    return Response.json({ ok: true, ...summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[whs-release] FATAL:", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
});
