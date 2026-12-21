// supabase/functions/_shared/whsConnectAttempt.ts
//
// The FIRST moment of a connect attempt (Ben, 20 Dec 2026). A row goes into
// whs_connect_attempts when the member taps Connect on the permission screen,
// before the consent write and before any call to England Golf, so a failure
// that never reaches England Golf is counted like any other. Before this, the
// table only held attempts that got as far as connect-whs, which is why five
// days of failed consent writes left no row at all.
//
// Callers: whs-record-consent opens the row and closes it if the consent step
// fails; connect-whs takes the same row over (adoptConnectAttempt) and writes
// the final outcome on it, so one tap is one row.
//
// Stored values: outcome is 'started' from the tap (Ben's corrected ruling of
// 21 Dec 2026: keep 'started', never 'pending'), then the final outcome.
// error_code is one connect-whs already writes, and the step reached is
// carried in failure_reason as plain text. A row that never reaches a final
// outcome is closed as 'cancelled' (the member stepped back), 'abandoned'
// (nothing arrived within ATTEMPT_ADOPT_WINDOW_MS) or 'expired' (the retry
// ladder ran out), so no row stays open for ever; the column has no check
// constraint and nothing in the app reads it. Every write is best effort:
// recording an attempt never blocks or fails the member's request.
// The two callers load the database client from different places, so the
// helpers ask only for what they use.
// deno-lint-ignore no-explicit-any
type SupabaseClient = { from: (table: string) => any };

const ATTEMPT_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A consent-step row waits this long for the member's details before a fresh
 *  row is written instead. Matches how long a recorded consent may be used. */
export const ATTEMPT_ADOPT_WINDOW_MS = 60 * 60 * 1000;

/** What a row reads while the member is on the details screen. */
export const STAGE_AWAITING_DETAILS = "step: permission recorded, details not yet submitted";

/** An open row, from the tap until its final outcome. */
export const ATTEMPT_STARTED = "started";
/** The member stepped back before sending their details. */
export const ATTEMPT_CANCELLED = "cancelled";
/** Nothing more arrived within the window: the member left. */
export const ATTEMPT_ABANDONED = "abandoned";
/** The retry ladder ran out without an answer. */
export const ATTEMPT_EXPIRED = "expired";

const log = (event: string, detail: unknown) =>
  console.error(JSON.stringify({ fn: "connect-attempt", event, detail: String(detail).slice(0, 300) }));

/** Open the row for a tap on Connect. Null when it could not be written. */
export async function startConnectAttempt(admin: SupabaseClient, userId: string): Promise<string | null> {
  try {
    const { data, error } = await admin
      .from("whs_connect_attempts")
      .insert({ user_id: userId, provider: "england_golf", outcome: ATTEMPT_STARTED })
      .select("id")
      .single();
    if (error || !data) throw new Error(error?.message ?? "no row returned");
    return (data as { id: string }).id;
  } catch (err) {
    log("attempt_insert_failed", err);
    return null;
  }
}

/** The consent step passed: the row stays open and says where the member is. */
export async function noteAttemptAwaitingDetails(admin: SupabaseClient, attemptId: string | null): Promise<void> {
  if (!attemptId) return;
  try {
    const { error } = await admin.from("whs_connect_attempts")
      .update({ failure_reason: STAGE_AWAITING_DETAILS })
      .eq("id", attemptId);
    if (error) throw new Error(error.message);
  } catch (err) {
    log("attempt_stage_failed", err);
  }
}

/** The member's details reached the connect step: the waiting note comes off. */
export async function noteAttemptReachedDetails(admin: SupabaseClient, attemptId: string | null): Promise<void> {
  if (!attemptId) return;
  try {
    const { error } = await admin.from("whs_connect_attempts")
      .update({ failure_reason: null })
      .eq("id", attemptId);
    if (error) throw new Error(error.message);
  } catch (err) {
    log("attempt_stage_failed", err);
  }
}

/** The consent step failed: close the row with the reason. */
export async function failConnectAttempt(
  admin: SupabaseClient,
  attemptId: string | null,
  errorCode: string,
  reason: string,
  startedAtMs: number,
): Promise<void> {
  if (!attemptId) return;
  try {
    const { error } = await admin.from("whs_connect_attempts")
      .update({
        outcome: "failure",
        error_code: errorCode,
        failure_reason: `permission step: ${reason}`.slice(0, 500),
        duration_ms: Date.now() - startedAtMs,
        finished_at: new Date().toISOString(),
      })
      .eq("id", attemptId);
    if (error) throw new Error(error.message);
  } catch (err) {
    log("attempt_update_failed", err);
  }
}

/** Close one open row of the member's own. A row that already has a final
 *  outcome is left exactly as it is. The step it reached stays in place. */
async function closeOpenAttempt(admin: SupabaseClient, userId: string, attemptId: string, outcome: string): Promise<void> {
  try {
    const { error } = await admin.from("whs_connect_attempts")
      .update({ outcome, finished_at: new Date().toISOString() })
      .eq("id", attemptId)
      .eq("user_id", userId)
      .eq("outcome", ATTEMPT_STARTED)
      .is("finished_at", null);
    if (error) throw new Error(error.message);
  } catch (err) {
    log("attempt_close_failed", err);
  }
}

/** The member stepped back from the connect flow before sending details. */
export async function cancelConnectAttempt(admin: SupabaseClient, userId: string, attemptId: unknown): Promise<void> {
  if (typeof attemptId !== "string" || !ATTEMPT_UUID.test(attemptId)) return;
  await closeOpenAttempt(admin, userId, attemptId, ATTEMPT_CANCELLED);
}

/** The retry ladder for this attempt ended without an answer. */
export async function expireConnectAttempt(admin: SupabaseClient, userId: string, attemptId: unknown): Promise<void> {
  if (typeof attemptId !== "string" || !ATTEMPT_UUID.test(attemptId)) return;
  await closeOpenAttempt(admin, userId, attemptId, ATTEMPT_EXPIRED);
}

/**
 * Close every open row too old to be carried on (older than the window): the
 * member left without cancelling. The nightly whs-connect-sweep job is the
 * mechanism (Ben, 21 Dec 2026); it also runs whenever a new attempt opens, as
 * a backstop. Rows are chosen by age alone, never by an id from a request.
 */
export async function closeAbandonedAttempts(admin: SupabaseClient, nowMs: number): Promise<void> {
  try {
    const { error } = await admin.from("whs_connect_attempts")
      .update({ outcome: ATTEMPT_ABANDONED, finished_at: new Date(nowMs).toISOString() })
      .eq("outcome", ATTEMPT_STARTED)
      .is("finished_at", null)
      .lt("created_at", new Date(nowMs - ATTEMPT_ADOPT_WINDOW_MS).toISOString());
    if (error) throw new Error(error.message);
  } catch (err) {
    log("attempt_sweep_failed", err);
  }
}

/**
 * May connect-whs carry on with the row the consent step opened? Only the
 * member's own row, still open, opened within the window. Returns its id, or
 * null when a fresh row should be written (a second try after a failure, an
 * unreadable id, another member's row, an old row).
 */
export async function adoptConnectAttempt(
  admin: SupabaseClient,
  userId: string,
  sentId: unknown,
  nowMs: number,
): Promise<string | null> {
  if (typeof sentId !== "string" || !ATTEMPT_UUID.test(sentId)) return null;
  try {
    const { data, error } = await admin
      .from("whs_connect_attempts")
      .select("id, user_id, outcome, finished_at, created_at")
      .eq("id", sentId)
      .maybeSingle();
    if (error || !data) return null;
    const row = data as { id: string; user_id: string; outcome: string; finished_at: string | null; created_at: string };
    if (row.user_id !== userId || row.outcome !== ATTEMPT_STARTED || row.finished_at !== null) return null;
    const at = Date.parse(row.created_at);
    if (!Number.isFinite(at) || at < nowMs - ATTEMPT_ADOPT_WINDOW_MS) return null;
    return row.id;
  } catch (err) {
    log("attempt_adopt_failed", err);
    return null;
  }
}
