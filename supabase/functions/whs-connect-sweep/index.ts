// whs-connect-sweep — nightly (Ben, 21 Dec 2026).
//
// Closes every connect attempt still 'started' more than
// ATTEMPT_ADOPT_WINDOW_MS (60 minutes) after it was opened, as 'abandoned',
// so funnel counts never include a row nobody is coming back to. The schedule
// is the mechanism; whs-record-consent also runs the same close on each new
// tap as a backstop. The rule lives once, in _shared/whsConnectAttempt.ts.
//
// Only the scheduled job may call it (x-cron-secret, as the other handicap
// jobs). It reads nothing from the request: no body, no id, no member. Rows
// are chosen by age alone.
import { adminClient, cronAuthFailure } from "../_shared/whsQueueRuntime.ts";
import { closeAbandonedAttempts } from "../_shared/whsConnectAttempt.ts";

Deno.serve(async (req) => {
  const denied = cronAuthFailure(req);
  if (denied) return denied;
  await closeAbandonedAttempts(adminClient(), Date.now());
  return Response.json({ ok: true });
});
