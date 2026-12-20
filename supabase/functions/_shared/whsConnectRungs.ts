// supabase/functions/_shared/whsConnectRungs.ts
//
// How a retry is recorded on whs_connect_attempts (Ben, 20 Dec 2026, 21:41).
// retry_of is the id of the original attempt row a retry belongs to (null on a
// first tap), ladder is one of the two values below and rung is the label
// below. Rungs 1 to 4 are the in-session retries, named by their approximate
// elapsed time from the member's first attempt; 5 to 14 are the background
// rungs, named by their offset from the original attempt.
// Callers: connect-whs (in-session retry rows) and whsConnectLadder.ts.
// Pure: no imports.
export const LADDER_IN_SESSION = "in_session";
export const LADDER_BACKGROUND = "background";
export const FIRST_BACKGROUND_RUNG_NUMBER = 5;
export const RUNG_LABELS = [
  "2s", "7s", "22s", "47s",
  "2.5min", "5min", "10min", "20min", "30min", "1hr", "3hr", "6hr", "9hr", "12hr",
] as const;
/** The stored label for rung 1 to 14, or null for anything else. */
export function rungLabel(rung: number): string | null {
  return Number.isInteger(rung) && rung >= 1 && rung <= RUNG_LABELS.length ? RUNG_LABELS[rung - 1] : null;
}
/** Which ladder a rung belongs to. */
export function ladderOf(rung: number): string {
  return rung < FIRST_BACKGROUND_RUNG_NUMBER ? LADDER_IN_SESSION : LADDER_BACKGROUND;
}
