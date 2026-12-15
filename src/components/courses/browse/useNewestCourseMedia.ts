/**
 * A rail card's newest member photo or video (BRIEF_PLAYED_MEMBER_MEDIA_AUTOPLAY §1).
 * Reads get_course_media_v2 (filter 'all', the course Media tab's visibility, so
 * post and review media both count), one row, under its own key. Signed out it
 * passes a null p_user_id, which the RPC accepts.
 *
 * Brief 207: a rail card's rows are asked for EARLY and painted ONCE.
 * `cardMediaQueryOptions` is the one key + queryFn shared by `useCardMediaRows`
 * and `prefetchCardMedia`, so a prefetched course is never requested twice.
 * Every card-media request, whoever starts it, waits its turn in one queue of
 * CARD_MEDIA_MAX_IN_FLIGHT, first come first served (rail order).
 * `useNearViewport` no longer decides when media is fetched; it stays for
 * callers that only want to know a node is near the screen.
 */
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useActiveActor } from '@/context/ActiveActorContext';
import type { RpcClient } from '@/features/watch-v2/hooks/useHubMixedGrid';

export const NEAR_MARGIN = '400px';

export interface NewestCourseMedia { media_type: 'image' | 'video'; media_url: string; stream_id: string | null; poster_url: string | null; duration_seconds: number | null; width: number | null; height: number | null }

export const newestCourseMediaKey = (courseId: string, userId: string | null, actorType?: string, actorId?: string) =>
  ['course-newest-media', courseId, userId, actorType ?? null, actorId ?? null] as const;

export function useNearViewport<T extends Element>(): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: NEAR_MARGIN });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return [ref, near];
}

export function useNewestCourseMedia(courseId: string, userId: string | null, enabled: boolean) {
  const { activeActor } = useActiveActor();
  return useQuery({
    queryKey: newestCourseMediaKey(courseId, userId, activeActor?.type, activeActor?.id),
    enabled: enabled && !!courseId,
    staleTime: 2 * 60 * 1000,
    queryFn: async (): Promise<NewestCourseMedia | null> => {
      const params: Record<string, unknown> = { p_user_id: userId, p_course_id: courseId, p_filter: 'all', p_page_size: 1 };
      if (userId) {
        params.p_viewer_actor_type = activeActor?.type ?? 'personal';
        params.p_viewer_actor_id = activeActor?.id ?? userId;
      }
      const { data, error } = await (supabase as unknown as RpcClient).rpc('get_course_media_v2', params);
      if (error) throw error;
      const r = ((data ?? []) as Array<Record<string, unknown>>)[0];
      if (!r || typeof r.media_url !== 'string' || !r.media_url) return null;
      return {
        media_type: r.media_type === 'video' ? 'video' : 'image',
        media_url: r.media_url,
        stream_id: (r.stream_id as string | null) ?? null,
        poster_url: (r.poster_url as string | null) ?? null,
        duration_seconds: (r.duration_seconds as number | null) ?? null,
        width: typeof r.width === 'number' ? r.width : null,
        height: typeof r.height === 'number' ? r.height : null,
      };
    },
  });
}

/* ── Brief 78 §4 card background ─────────────────────────────────────── */
/** A small page, enough to apply pickCardBackground's order. */
export const CARD_MEDIA_PAGE = 24;
export const cardMediaKey = (courseId: string, userId: string | null, actorType?: string, actorId?: string) =>
  ['course-card-media', courseId, userId, actorType ?? null, actorId ?? null] as const;
/** get_course_media_v2 rows (filter 'all') mapped for the card; ordering is applied by pickCardBackground.
 * Brief 207: `enabled` is no longer a near-viewport gate; callers pass true.
 * Stage 5: keep course/viewer/actor cache reuse, but invalidate that exact key
 * when an already-mounted card changes displayed activity/owner. First mounts
 * reuse the cache; offscreen changes mark it stale without starting a read. */
export function useCardMediaRows(courseId: string, userId: string | null, enabled: boolean, activityIdentity?: string) {
  const { activeActor } = useActiveActor();
  const queryClient = useQueryClient();
  const scope = JSON.stringify(cardMediaKey(courseId, userId, activeActor?.type, activeActor?.id));
  const previous = useRef({ scope, activityIdentity });
  useEffect(() => {
    const changed = previous.current.scope === scope && previous.current.activityIdentity !== activityIdentity;
    previous.current = { scope, activityIdentity };
    if (!changed) return;
    void queryClient.invalidateQueries({
      queryKey: cardMediaKey(courseId, userId, activeActor?.type, activeActor?.id),
      exact: true,
      refetchType: enabled ? 'active' : 'none',
    });
  }, [scope, activityIdentity, queryClient, courseId, userId, activeActor?.type, activeActor?.id, enabled]);
  return useQuery({ ...cardMediaQueryOptions(courseId, userId, activeActor?.type, activeActor?.id), enabled: enabled && !!courseId });
}

/* ── Brief 207 §1: one options builder, one queue ─────────────────────── */
/** At most this many card-media requests are in flight at once. */
export const CARD_MEDIA_MAX_IN_FLIGHT = 4;
let inFlight = 0;
const waiting: Array<() => void> = [];
/** A finished request hands its slot straight to the next in line, so the ceiling is never passed. */
async function inTurn<T>(run: () => PromiseLike<T>): Promise<T> {
  if (inFlight >= CARD_MEDIA_MAX_IN_FLIGHT) await new Promise<void>((resolve) => waiting.push(resolve));
  else inFlight += 1;
  try { return await run(); } finally {
    const next = waiting.shift();
    if (next) next(); else inFlight -= 1;
  }
}

/** The ONE key + queryFn for a card's media rows; the hook and the prefetch share its cache entry. */
export function cardMediaQueryOptions(courseId: string, userId: string | null, actorType?: string, actorId?: string) {
  return {
    queryKey: cardMediaKey(courseId, userId, actorType, actorId),
    staleTime: 2 * 60 * 1000,
    queryFn: (): Promise<CardMediaItem[]> => inTurn(async () => {
      const params: Record<string, unknown> = { p_user_id: userId, p_course_id: courseId, p_filter: 'all', p_page_size: CARD_MEDIA_PAGE };
      if (userId) {
        params.p_viewer_actor_type = actorType ?? 'personal';
        params.p_viewer_actor_id = actorId ?? userId;
      }
      const { data, error } = await (supabase as unknown as RpcClient).rpc('get_course_media_v2', params);
      if (error) throw error;
      return ((data ?? []) as Array<Record<string, unknown>>)
        .filter((r) => typeof r.media_url === 'string' && !!r.media_url)
        .map((r): CardMediaItem => ({
          media_type: r.media_type === 'video' ? 'video' : 'image',
          media_url: r.media_url as string,
          stream_id: (r.stream_id as string | null) ?? null,
          poster_url: (r.poster_url as string | null) ?? null,
          duration_seconds: (r.duration_seconds as number | null) ?? null,
          width: typeof r.width === 'number' ? r.width : null,
          height: typeof r.height === 'number' ? r.height : null,
          post_user_id: (r.post_user_id as string | null) ?? null,
          post_actor_type: (r.post_actor_type as string | null) ?? null,
          post_created_at: (r.post_created_at as string | null) ?? null,
        }));
    }),
  };
}

/** §1.2: ask for every course's rows now, de-duplicated, in the order given. Fresh cache entries are left alone. */
export function prefetchCardMedia(client: QueryClient, courseIds: readonly string[], userId: string | null, actorType?: string, actorId?: string): void {
  for (const id of new Set(courseIds)) if (id) void client.prefetchQuery(cardMediaQueryOptions(id, userId, actorType, actorId));
}

/** §1.2: prefetch whenever the list of courses on the rails changes (first rails, a chip change). */
export function usePrefetchCardMedia(courseIds: readonly string[], userId: string | null): void {
  const { activeActor } = useActiveActor();
  const client = useQueryClient();
  const list = courseIds.join('|');
  useEffect(() => {
    if (list) prefetchCardMedia(client, list.split('|'), userId, activeActor?.type, activeActor?.id);
  }, [client, list, userId, activeActor?.type, activeActor?.id]);
}
export interface CardMediaItem extends NewestCourseMedia { post_user_id: string | null; post_actor_type: string | null; post_created_at: string | null }
