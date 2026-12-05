// whs-sync-prune — nightly; deletes whs_sync_queue rows older than 14 days.
import { adminClient, cronAuthFailure } from "../_shared/whsQueueRuntime.ts";

const KEEP_DAYS = 14;

Deno.serve(async (req) => {
  const denied = cronAuthFailure(req);
  if (denied) return denied;
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400_000).toISOString().slice(0, 10);
  const { error, count } = await adminClient()
    .from("whs_sync_queue")
    .delete({ count: "exact" })
    .lt("run_date", cutoff);
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  return Response.json({ ok: true, deleted: count ?? 0, cutoff });
});
