/** Brief 277 — feed hosts batch the Top 100 stamps for the review posts on screen; cards only consume context.
 *  One get_top100_post_stamps call per page of new posts (cap 60), per-post cache entries that survive
 *  pagination, and nothing at all while loading, on an error, signed out or for business posts. */
import React, { createContext, useContext, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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

export function useFeedPostStamps(posts: readonly FeedPost[], viewerId: string | null | undefined): ReadonlyMap<string, FeedPostStamp> {
  const client = useQueryClient();
  const top100 = useFeedReviewTop100();
  const ids = viewerId ? stampCandidateIds(posts, top100) : [];
  const query = useQuery({
    queryKey: ['feed', 'top100-post-stamps', viewerId ?? null, ids],
    enabled: ids.length > 0,
    staleTime: STALE,
    retry: false,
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
  const rows = !query.isPending && !query.isError ? query.data : undefined;
  return useMemo(() => new Map((rows ?? []).map(s => [s.post_id, s])), [rows]);
}

export function FeedPostStampsProvider({ posts, viewerId, children }: { posts: readonly FeedPost[]; viewerId?: string | null; children: React.ReactNode }) {
  const stamps = useFeedPostStamps(posts, viewerId);
  const value = useMemo(() => ({ stamps, viewerId: viewerId ?? null }), [stamps, viewerId]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The stamp this post earned, if it earned one, and whether it is the viewer's own. */
export function useFeedPostStamp(post: Pick<FeedPost, 'id' | 'userId'>): { stamp: FeedPostStamp | null; own: boolean } {
  const { stamps, viewerId } = useContext(Ctx);
  const stamp = stamps.get(post.id) ?? null;
  return { stamp, own: !!stamp && !!viewerId && viewerId === post.userId };
}
