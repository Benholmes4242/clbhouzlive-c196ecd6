// Which whs_to_golf_course_map rows the orchestrator may (re)attempt.
// A row is never re-attempted when a human reviewed it (reviewed_at set) or
// when its method is a terminal verdict. Both rules, because the method guard
// holds even for verdicts written without a review. Without this, the 18:00
// 10 Dec pass overwrote reviewed rows and wiped terminal labels.
export const TERMINAL_METHODS = new Set(["not_a_venue", "create_new_course_suggested"]);

export interface MapRowState {
  golf_course_id?: string | null;
  match_method?: string | null;
  reviewed_at?: string | null;
}

/** True when the orchestrator must leave this existing row alone. */
export function isProtected(r: MapRowState): boolean {
  if (r.reviewed_at) return true;
  return r.match_method != null && TERMINAL_METHODS.has(r.match_method);
}

/** Candidate rule for an existing row: unmapped and not protected. */
export function isRetryable(r: MapRowState): boolean {
  return !r.golf_course_id && !isProtected(r);
}
