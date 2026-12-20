/** Honours Phase 1 (Brief 224): notification types of the old achievement
 * system. The dispatcher marks an outbox row of one of these types skipped and
 * never pushes it; the push router sends a stray tap to the Activity page.
 * Mirrors RETIRED_ACTIVITY_KINDS in src/features/activity-v2/retiredActivityKinds.ts
 * (honoursPhase1.test.tsx holds the two lists equal). Crowns, round awards
 * and rate-a-course prompts are NOT retired. */
export const RETIRED_NOTIF_TYPES: ReadonlySet<string> = new Set([
  "badge_earned", "level_up", "level_near",
  "streak_at_risk", "streak_broken", "streak_freeze_applied",
  "status_at_risk", "status_reclaimed", "rival_played",
]);

export function isRetiredNotifType(type: string | null | undefined): boolean {
  return !!type && RETIRED_NOTIF_TYPES.has(type);
}
