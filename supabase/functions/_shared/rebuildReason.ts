// supabase/functions/_shared/rebuildReason.ts
//
// WHY A RECORD BOARD IS BEING REBUILT (Ben's ruling, 17 Dec 2026).
//
// A board is rebuilt for one of two kinds of reason:
//   - a round was played (the normal path, no reason given): a new holder
//     who displaces a standing record is announced as today;
//   - a member's data went (erasure or account deletion): the record was
//     VACATED, nobody beat anything, and saying so would also tell a third
//     party that someone deleted their data. Promotions are silent: the board
//     updates, no notice is written, no push is sent, no history event is
//     written.
//
// The app-side notices are held back by the evaluator. The history events and
// the "beat your record" notice are written by the database itself when a
// first-place row is inserted, so the evaluator marks each row it inserts on a
// quiet rebuild with the reason, and the database's trigger skips marked rows.
// That needs one column and one trigger condition, which Ben runs by hand.
// Until then `isMissingReasonColumn` lets the rebuild still happen, reported
// as NOT quiet, rather than leaving a board with no holder.
//
// Shared by gam-evaluator (which stamps) and whsErasure (which asks).

export const QUIET_REBUILD_REASONS = ['erasure', 'deletion'] as const;
export type RebuildReason = typeof QUIET_REBUILD_REASONS[number];

/** The column on gam_course_legends that carries the reason. Null on every
 * row written because a round was played. */
export const REBUILD_REASON_COLUMN = 'rebuild_reason';

/** The reason a rebuild request carries, or null for a normal rebuild.
 * `silent: true` with no recognised reason is read as an erasure, so a caller
 * that asks for silence never gets a noisy rebuild by leaving the reason out. */
export function parseRebuildReason(body: unknown): RebuildReason | null {
  const b = (body ?? {}) as { reason?: unknown; silent?: unknown };
  if (typeof b.reason === 'string' && (QUIET_REBUILD_REASONS as readonly string[]).includes(b.reason)) {
    return b.reason as RebuildReason;
  }
  return b.silent === true ? 'erasure' : null;
}

/** Rows as they go to the database: marked with the reason on a quiet
 * rebuild, untouched (no extra column at all) on a normal one. */
export function stampRebuildReason<T extends Record<string, unknown>>(rows: readonly T[], reason: RebuildReason | null): Array<T & { rebuild_reason?: RebuildReason }> {
  if (!reason) return rows.map((r) => ({ ...r }));
  return rows.map((r) => ({ ...r, [REBUILD_REASON_COLUMN]: reason }));
}

/** True when the database refused a write only because the reason column has
 * not been added yet. Any other refusal is a real failure. */
export function isMissingReasonColumn(error: unknown): boolean {
  const e = (error ?? {}) as { code?: unknown; message?: unknown };
  const message = typeof e.message === 'string' ? e.message : '';
  if (!message.includes(REBUILD_REASON_COLUMN)) return false;
  return e.code === 'PGRST204' || e.code === '42703';
}
