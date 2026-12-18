/**
 * BRIEF 221: the review LIST entries under the ['course-reviews-full', courseId]
 * prefix, and nothing else.
 *
 * That prefix is shared on purpose, so one invalidation refreshes everything
 * about a course's reviews. Two entries under it are NOT the review list:
 *   [..., 'single-rater-context', userId]  a plain object or null (useSingleReviewContext)
 *   [..., 'community-sample', viewerId]    score rows only (useCourseReviewSample)
 * A write that maps "every match" as reviews throws on the first and adds
 * review fields to the second. Any optimistic read or write of the list goes
 * through this filter; a refresh keeps the broad prefix.
 */
import type { Query, QueryKey } from '@tanstack/react-query';

export const REVIEW_SIDE_KEYS = ['single-rater-context', 'community-sample'] as const;

export function reviewListFilter(courseId: string): { queryKey: QueryKey; predicate: (query: Pick<Query, 'queryKey' | 'state'>) => boolean } {
  return {
    queryKey: ['course-reviews-full', courseId],
    predicate: (query) =>
      Array.isArray(query.state.data)
      && !(REVIEW_SIDE_KEYS as readonly unknown[]).includes(query.queryKey[2]),
  };
}
