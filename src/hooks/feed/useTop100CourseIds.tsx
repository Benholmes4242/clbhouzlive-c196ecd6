/** Feed hosts batch loaded review courses; cards only consume context. Per-course
 * query-cache entries survive pagination, and failed/loading batches expose no stamp.
 * ReviewBottomSheet deliberately retains its independent open-sheet read. */
import React, { createContext, useContext, useMemo } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { activeTop100CourseIds, type Top100MembershipRow } from '@/components/courses/browse/playedRings';
import type { FeedPost } from '@/components/media-system/types/media';

const Top100Context = createContext<ReadonlySet<string>>(new Set());
const courseKey = (id: string) => ['courses', 'feed-top100-course', id] as const;
/** Brief 283: built from the per-course cache, so a later page's read never empties the set while it runs (every
 *  TOP 100 pill and stamp blinking out and back), and `settled` once this id set has been read. */
export function useTop100CourseIdsRead(posts: readonly FeedPost[]): { ids: ReadonlySet<string>; settled: boolean } {
  const client = useQueryClient();
  const ids = Array.from(new Set(posts.filter(p => p.isReview).map(p => p.review?.courseId ?? p.courseId).filter((id): id is string => !!id))).sort();
  const query = useQuery({
    queryKey: ['courses', 'feed-review-top100', ids],
    enabled: ids.length > 0,
    staleTime: 60_000,
    retry: false,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const missing = ids.filter(id => {
        const state = client.getQueryState(courseKey(id));
        return !state || Date.now() - state.dataUpdatedAt >= 60_000;
      });
      if (missing.length) {
        const { data, error } = await supabase.from('course_top100_memberships')
          .select('course_id, top100_lists!inner(slug, is_active)')
          .eq('top100_lists.is_active', true).in('course_id', missing);
        if (error) throw error;
        const active = activeTop100CourseIds((data ?? []) as unknown as Top100MembershipRow[]);
        for (const id of missing) client.setQueryData(courseKey(id), active.has(id));
      }
      return ids.filter(id => client.getQueryData(courseKey(id)) === true);
    },
  });
  const idsKey = ids.join(',');
  const settled = ids.length === 0 || query.isError || (query.isFetched && !query.isPlaceholderData);
  const set = useMemo(
    () => new Set(idsKey ? idsKey.split(',').filter(id => client.getQueryData(courseKey(id)) === true) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-read the per-course cache whenever the batch lands
    [idsKey, query.data, query.dataUpdatedAt, client],
  );
  return { ids: set, settled };
}
export function useTop100CourseIds(posts: readonly FeedPost[]): ReadonlySet<string> {
  return useTop100CourseIdsRead(posts).ids;
}
const NO_POSTS: readonly FeedPost[] = [];
/** `ids` lets a host that already read (and holds) the set pass it down instead of reading again. */
export function FeedReviewTop100Provider({ posts, ids, children }: { posts: readonly FeedPost[]; ids?: ReadonlySet<string>; children: React.ReactNode }) {
  const own = useTop100CourseIds(ids ? NO_POSTS : posts);
  return <Top100Context.Provider value={ids ?? own}>{children}</Top100Context.Provider>;
}
export const useFeedReviewTop100 = () => useContext(Top100Context);