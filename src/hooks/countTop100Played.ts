import type { UserCourseActivity } from './useUserCourseActivity';

/**
 * Brief 58 §6: the ONE "Top 100 courses played" definition — distinct courses
 * the member has activity at that sit in ANY Top 100 list. The Courses tab and
 * the compare sheet both read it, because the WHS trophy aggregate
 * (top100_lists.global) counts only global-list courses with a WHS round and
 * so disagreed with the profile (28 on the tab, 3 in You and Billy).
 */
export function countTop100Played(activity: readonly Pick<UserCourseActivity, 'course_id' | 'is_top100'>[]): number {
  return new Set(activity.filter((a) => a.is_top100).map((a) => a.course_id)).size;
}
