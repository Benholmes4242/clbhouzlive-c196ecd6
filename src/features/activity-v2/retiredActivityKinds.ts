/** The old achievement system is retired (REMOVE_BADGES_1, then Honours
 * Phase 1, Brief 224). Rows of these kinds are dropped where feed pages are
 * mapped, before grouping, featured picks and unread buckets, which catches
 * any row written before the deploy. Crowns, round awards and rate-a-course
 * prompts are NOT retired. */
import type { ActivityFeedRowV2 } from './hooks/useActivityFeedV2';

export const RETIRED_ACTIVITY_KINDS: ReadonlySet<string> = new Set([
  'badge_earned', 'level_up', 'level_near',
  'streak_at_risk', 'streak_broken', 'streak_freeze_applied',
  'status_at_risk', 'status_reclaimed', 'rival_played',
]);

export function withoutRetiredActivity(rows: readonly ActivityFeedRowV2[]): ActivityFeedRowV2[] {
  return rows.filter(r => !RETIRED_ACTIVITY_KINDS.has(r.notif_type));
}
