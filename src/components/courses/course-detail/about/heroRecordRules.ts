/** Brief 252 §3c: where a tap on the course-record card goes. Pure; no component lives here. */
import type { CourseLegendRow } from '@/lib/gam/types';

/** The Lowest gross board the joint-holder tap lands on. */
export const HERO_RECORD_BOARD = 'lowest_gross_all_time';
/** Brief 252 §3c: where a tap on the record card goes. */
export function heroRecordDestination(holders: CourseLegendRow[], courseId?: string | null): string | null {
  if (!holders.length) return null;
  if (holders.length === 1) return holders[0].user_id ? `/profile/${holders[0].user_id}` : null;
  return courseId ? `/courses/${courseId}?tab=legends&cat=${HERO_RECORD_BOARD}` : null;
}
