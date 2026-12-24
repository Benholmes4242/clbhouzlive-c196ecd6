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

/** Brief 252 §6e: the tenth status tier is removed. A golfer or course status
 * notice written for it (earned or at risk) is left out of the ledger rather
 * than drawn with a plate that no longer exists. */
const STATUS_NOTICE_KINDS: ReadonlySet<string> = new Set(['status_earned', 'status_risk', 'course_status_earned', 'course_status_risk']);
export function isRemovedStatusNotice(row: Pick<ActivityFeedRowV2, 'notif_type'> & { data?: unknown }): boolean {
  if (!STATUS_NOTICE_KINDS.has(row.notif_type)) return false;
  const d = (row.data && typeof row.data === 'object' ? row.data : {}) as { tier?: unknown; pct?: unknown };
  return d.tier === 'top10' || d.pct === '10%';
}

export function withoutRetiredActivity(rows: readonly ActivityFeedRowV2[]): ActivityFeedRowV2[] {
  return rows.filter(r => !RETIRED_ACTIVITY_KINDS.has(r.notif_type) && !isRemovedStatusNotice(r));
}
