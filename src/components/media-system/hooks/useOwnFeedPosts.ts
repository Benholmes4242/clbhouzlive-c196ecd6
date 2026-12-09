/** Brief 131 — the viewer's own new posts/reviews for the top of the Clubhouse feed.
 * The server (get_own_feed_posts) owns eligibility: own, unseen, ≤3, last 7 days,
 * published, active actor. Cards are built only through the canonical readers
 * (get_review_post / get_profile_posts) and mapper, never half-built. Seen marks
 * fire once per id per session at CardFeed's impression point. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useActiveActor } from '@/context/ActiveActorContext';
import type { FeedPost, FeedRpcRow } from '../types/media';
import { mapRowToFeedPost, groupMultiMedia } from '../utils/feedMapper';

import { OWN_FEED_REFRESH_EVENT } from '@/lib/ownFeedRefresh';
import { trackError } from '@/lib/errorTracking';

const seenThisSession = new Set<string>();
export function markOwnFeedPostSeen(id: string): void {
  if (seenThisSession.has(id)) return;
  seenThisSession.add(id);
  // Brief 139: a PostgREST builder sends nothing until it is awaited/then'd, so the
  // old `void supabase.rpc(...)` never made the request. Always .then() it, and
  // never swallow the error: console in development, error tracker in production.
  Promise.resolve(supabase.rpc('mark_own_feed_posts_seen' as never, { p_post_ids: [id] } as never))
    .then(({ error }) => { if (error) reportSeenFailure(id, error); }, (err) => reportSeenFailure(id, err));
}
function reportSeenFailure(id: string, error: unknown): void {
  seenThisSession.delete(id); // a later dwell may retry
  const message = `mark_own_feed_posts_seen failed: ${(error as { message?: string })?.message ?? String(error)}`;
  if (import.meta.env.DEV) console.error('[ownFeedSeen]', message, error);
  else trackError({ kind: 'error', error, message });
}
/** Test-only reset of the per-session seen set. */
export function __resetOwnFeedSeen(): void { seenThisSession.clear(); }

interface OwnRow { post_id: string; review_id: string | null; created_at: string }

/** Own posts first, then ranked rows minus any duplicate id. */
export function mergeOwnFeedPosts(own: FeedPost[], ranked: FeedPost[]): FeedPost[] {
  if (own.length === 0) return ranked;
  const ids = new Set(own.map(p => p.id));
  return [...own, ...ranked.filter(p => !ids.has(p.id))];
}

export async function fetchOwnFeedPosts(args: { userId: string; actorType: 'personal' | 'business'; actorId: string; reviewId: string | null }): Promise<FeedPost[]> {
  const { userId, actorType, actorId, reviewId } = args;
  const { data, error } = await supabase.rpc('get_own_feed_posts' as never, {
    p_actor_type: actorType, p_actor_id: actorId, ...(reviewId ? { p_review_id: reviewId } : {}),
  } as never);
  if (error) throw error;
  const rows = ((data ?? []) as unknown as OwnRow[]);
  if (rows.length === 0) return [];
  let profilePage: FeedPost[] | null = null;
  const loadProfilePage = async () => {
    if (profilePage) return profilePage;
    const { data: pdata, error: perr } = await supabase.rpc('get_profile_posts' as never, {
      p_user_id: userId, p_actor_type: actorType, p_actor_id: actorId,
      p_viewer_actor_type: actorType, p_viewer_actor_id: actorId,
      p_page_size: 20, p_seen_post_ids: [],
    } as never);
    profilePage = perr ? [] : groupMultiMedia(((pdata ?? []) as unknown as FeedRpcRow[]).map(mapRowToFeedPost));
    return profilePage;
  };
  const built = await Promise.all(rows.map(async (row): Promise<FeedPost | null> => {
    try {
      if (row.review_id) {
        const { data: rdata, error: rerr } = await supabase.rpc('get_review_post' as never, {
          p_review_id: row.review_id, p_viewer_actor_type: actorType, p_viewer_actor_id: actorId,
        } as never);
        if (rerr) return null;
        return groupMultiMedia(((rdata ?? []) as unknown as FeedRpcRow[]).map(mapRowToFeedPost))[0] ?? null;
      }
      return (await loadProfilePage()).find(p => p.id === row.post_id) ?? null;
    } catch { return null; }
  }));
  const seen = new Set<string>();
  return built.filter((p): p is FeedPost => { if (!p || seen.has(p.id)) return false; seen.add(p.id); return true; });
}

export function useOwnFeedPosts(userId: string | undefined, reviewId: string | null = null, active = true) {
  const { activeActor } = useActiveActor();
  const actorType: 'personal' | 'business' = activeActor?.type === 'business' ? 'business' : 'personal';
  const actorId = activeActor?.id ?? userId ?? '';
  const queryKey = ['media-feed', 'own', userId, activeActor?.type, activeActor?.id, reviewId ?? null];
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey,
    enabled: !!userId,
    staleTime: 0,
    refetchOnWindowFocus: true,
    queryFn: () => fetchOwnFeedPosts({ userId: userId!, actorType, actorId, reviewId }),
  });
  // Refetch on each keep-alive activation of the Clubhouse route.
  useEffect(() => {
    if (active && userId) void queryClient.invalidateQueries({ queryKey: ['media-feed', 'own', userId] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, userId]);
  useEffect(() => {
    const onRefresh = () => { void queryClient.invalidateQueries({ queryKey: ['media-feed', 'own'] }); };
    window.addEventListener(OWN_FEED_REFRESH_EVENT, onRefresh);
    return () => window.removeEventListener(OWN_FEED_REFRESH_EVENT, onRefresh);
  }, [queryClient]);
  return { posts: query.data ?? [], isFetched: query.isFetched, isLoading: query.isLoading };
}

/** Rail cadence counts only ranked cards: map a display index to its ranked
 * index, or null for an own post sitting above the first ranked card. */
export function rankedIndexFor(postIndex: number, ownCount: number): number | null {
  const i = postIndex - ownCount;
  return i < 0 ? null : i;
}

export interface OwnFeedArrivalState { ownFeed: { reviewId: string | null } }
/** Receipt "See it in the Clubhouse": '/' (never '/clubhouse', whose redirect drops state). */
export function useOpenOwnFeed() {
  const navigate = useNavigate();
  return useCallback((reviewId: string | null) => {
    const state: OwnFeedArrivalState = { ownFeed: { reviewId } };
    navigate('/', { state });
  }, [navigate]);
}

/** Clubhouse side: consume the arrival once — scroll to top, hold the review id, clear by replace. */
export function useOwnFeedArrival(active: boolean): string | null {
  const location = useLocation();
  const navigate = useNavigate();
  const reviewId = active ? ((location.state as Partial<OwnFeedArrivalState> | null)?.ownFeed?.reviewId ?? null) : null;
  const [target, setTarget] = useState<string | null>(null);
  useEffect(() => {
    if (!reviewId) return;
    setTarget(reviewId);
    window.dispatchEvent(new CustomEvent('clbhouz-active-tab-retap', { detail: { tabId: 'clubhouse' } }));
    navigate({ pathname: location.pathname, search: location.search, hash: location.hash }, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewId, location.key]);
  return target;
}
