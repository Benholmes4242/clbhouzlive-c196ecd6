/** Brief 277 — feed hosts batch the Top 100 stamps for the review posts on screen; cards only consume context.
 *  One get_top100_post_stamps call per page of new posts (cap 60), per-post cache entries that survive
 *  pagination, and nothing at all while loading, on an error, signed out or for business posts. */
import React, { createContext, useContext, useMemo } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { FeedPost } from '@/components/media-system/types/media';
import { readPostStamps, type FeedPostStamp } from '@/components/feed/feedPostStampRules';
import { useFeedReviewTop100 } from './useTop100CourseIds';

const STALE = 5 * 60_000;
const BATCH = 60;
const postKey = (id: string) => ['feed', 'top100-post-stamp', id] as const;

interface StampContext { stamps: ReadonlyMap<string, FeedPostStamp>; viewerId: string | null }
const Ctx = createContext<StampContext>({ stamps: new Map(), viewerId: null });

/** Review posts by members on a Top 100 course: the only posts the read can answer for. */
export function stampCandidateIds(posts: readonly FeedPost[], top100: ReadonlySet<string>): string[] {
  return Array.from(new Set(posts
    .filter(p => p.isReview && p.actorType !== 'business' && top100.has(p.review?.courseId ?? p.courseId ?? ''))
    .map(p => p.id))).sort();
}

/** Brief 283: built from the per-post cache, so a later page's read never empties the map while it runs (every stamp
 *  line and tile unmounting and remounting across the feed), and `settled` once this id set has been read. */
export function useFeedPostStampsRead(posts: readonly FeedPost[], viewerId: string | null | undefined, top100: ReadonlySet<string>): { stamps: ReadonlyMap<string, FeedPostStamp>; settled: boolean } {
  const client = useQueryClient();
  const ids = viewerId ? stampCandidateIds(posts, top100) : [];
  const query = useQuery({
    queryKey: ['feed', 'top100-post-stamps', viewerId ?? null, ids],
    enabled: ids.length > 0,
    staleTime: STALE,
    retry: false,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const missing = ids.filter(id => {
        const state = client.getQueryState(postKey(id));
        return !state || Date.now() - state.dataUpdatedAt >= STALE;
      });
      for (let i = 0; i < missing.length; i += BATCH) {
        const chunk = missing.slice(i, i + BATCH);
        const { data, error } = await supabase.rpc('get_top100_post_stamps' as never, { p_post_ids: chunk } as never);
        if (error) throw error;
        const found = new Map(readPostStamps(data).map(s => [s.post_id, s]));
        for (const id of chunk) client.setQueryData(postKey(id), found.get(id) ?? null);
      }
      return ids.map(id => client.getQueryData<FeedPostStamp | null>(postKey(id))).filter((s): s is FeedPostStamp => !!s);
    },
  });
  const idsKey = ids.join(',');
  const settled = ids.length === 0 || query.isError || (query.isFetched && !query.isPlaceholderData);
  const stamps = useMemo(() => {
    const out = new Map<string, FeedPostStamp>();
    for (const id of idsKey ? idsKey.split(',') : []) {
      const s = client.getQueryData<FeedPostStamp | null>(postKey(id));
      if (s) out.set(id, s);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-read the per-post cache whenever the batch lands
  }, [idsKey, query.data, query.dataUpdatedAt, client]);
  return { stamps, settled };
}

export function useFeedPostStamps(posts: readonly FeedPost[], viewerId: string | null | undefined): ReadonlyMap<string, FeedPostStamp> {
  return useFeedPostStampsRead(posts, viewerId, useFeedReviewTop100()).stamps;
}

const NO_POSTS: readonly FeedPost[] = [];
/** `stamps` lets a host that already read (and holds) the stamps pass them down instead of reading again. */
export function FeedPostStampsProvider({ posts, viewerId, stamps, children }: { posts: readonly FeedPost[]; viewerId?: string | null; stamps?: ReadonlyMap<string, FeedPostStamp>; children: React.ReactNode }) {
  const own = useFeedPostStamps(stamps ? NO_POSTS : posts, viewerId);
  const used = stamps ?? own;
  const value = useMemo(() => ({ stamps: used, viewerId: viewerId ?? null }), [used, viewerId]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The stamp this post earned, if it earned one, and whether it is the viewer's own. */
export function useFeedPostStamp(post: Pick<FeedPost, 'id' | 'userId'>): { stamp: FeedPostStamp | null; own: boolean } {
  const { stamps, viewerId } = useContext(Ctx);
  const stamp = stamps.get(post.id) ?? null;
  return { stamp, own: !!stamp && !!viewerId && viewerId === post.userId };
}
