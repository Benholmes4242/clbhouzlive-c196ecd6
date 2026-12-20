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
// Stored values: outcome is 'pending' from the tap until the member's details
// reach connect-whs (Ben, 20 Dec 2026, 21:41; the column has no check
// constraint), then 'started', then the final outcome. error_code is one
// connect-whs already writes, and the step reached is carried in
// failure_reason as plain text. Every write is best effort: recording an
// attempt never blocks or fails the member's request.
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

/** A tap that has not yet reached the connect step. */
export const ATTEMPT_PENDING = "pending";
/** The connect step has the member's details and is working. */
export const ATTEMPT_STARTED = "started";

const log = (event: string, detail: unknown) =>
  console.error(JSON.stringify({ fn: "connect-attempt", event, detail: String(detail).slice(0, 300) }));

/** Open the row for a tap on Connect. Null when it could not be written. */
export async function startConnectAttempt(admin: SupabaseClient, userId: string): Promise<string | null> {
  try {
    const { data, error } = await admin
      .from("whs_connect_attempts")
      .insert({ user_id: userId, provider: "england_golf", outcome: ATTEMPT_PENDING })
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

/** The member's details reached the connect step: the row moves on from pending. */
export async function noteAttemptReachedDetails(admin: SupabaseClient, attemptId: string | null): Promise<void> {
  if (!attemptId) return;
  try {
    const { error } = await admin.from("whs_connect_attempts")
      .update({ outcome: ATTEMPT_STARTED, failure_reason: null })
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
    if (row.user_id !== userId || (row.outcome !== ATTEMPT_PENDING && row.outcome !== ATTEMPT_STARTED) || row.finished_at !== null) return null;
    const at = Date.parse(row.created_at);
    if (!Number.isFinite(at) || at < nowMs - ATTEMPT_ADOPT_WINDOW_MS) return null;
    return row.id;
  } catch (err) {
    log("attempt_adopt_failed", err);
    return null;
  }
}
