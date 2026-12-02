/**
 * V6 §3 Featured signals — existing table reads only, no RPCs:
 * - played any time: user_course_activity.has_played (the viewer's courses-played read);
 * - reviewed any time: course_ratings for the viewer (is_mock false);
 * - Top 100: ANY active list (World/GB&I/Europe/USA, slugs per RANK_LIST_BY_SLUG),
 *   counted once per course; inactive lists ignored (activeTop100CourseIds);
 * - connected: follows, personal↔personal, both directions (people the viewer
 *   follows via fetchCircleIds, plus followers; accepted friendships already
 *   carry a follow edge — see lib/social/circle.ts);
 * - liked: post_likes by the viewer on the window's counted posts.
 * The home course and unseen activity come from the section itself.
 * Each read fails soft: a failed signal scores nothing.
 * Brief 79A: one connection read persists tagged following:/connected: ids,
 * preserving both directions without a second query. Affinity counts distinct
 * active-list memberships across played ∪ reviewed, in batches of 200.
 * Persisted query payloads are sorted unique string arrays (affinity is a number); only memoized
 * consumer values are Sets. Non-array legacy cache payloads score nothing.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { fetchCircleIds } from '@/lib/social/circle';
import { activeTop100CourseIds, type Top100MembershipRow } from './playedRings';

const ids = <T,>(rows: unknown, pick: (r: T) => string | null | undefined) => Array.from(new Set((Array.isArray(rows) ? rows as T[] : []).map(pick).filter((v): v is string => !!v))).sort();

/** A failure in ANY chunk discards partial affinity; base Top 100 points survive. */
export async function fetchTop100AffinityCount(courseIds: readonly string[]): Promise<number> {
  const unique = [...new Set(courseIds)].sort();
  const active = new Set<string>();
  try {
    for (let i = 0; i < unique.length; i += 200) {
      const { data, error } = await supabase.from('course_top100_memberships').select('course_id, top100_lists!inner(slug, is_active)').in('course_id', unique.slice(i, i + 200)).eq('top100_lists.is_active', true);
      if (error) return 0;
      for (const id of activeTop100CourseIds(data as Top100MembershipRow[] | null)) if (unique.includes(id)) active.add(id);
    }
    return active.size;
  } catch { return 0; }
}

export function useFeaturedSignals(userId: string | undefined, courseIds: string[], postIds: string[]) {
  const on = !!userId;
  const played = useQuery({ queryKey: ['courses', 'featured-played', userId ?? null], enabled: on, retry: false, staleTime: 5 * 60_000, queryFn: async () => {
    const { data, error } = await supabase.from('user_course_activity' as never).select('course_id, has_played').eq('user_id', userId as string).eq('has_played', true);
    if (error) throw error;
    return ids<{ course_id: string }>(data, (r) => r.course_id);
  } });
  const reviewed = useQuery({ queryKey: ['courses', 'featured-reviewed', userId ?? null], enabled: on, retry: false, staleTime: 5 * 60_000, queryFn: async () => {
    const { data, error } = await supabase.from('course_ratings').select('course_id').eq('user_id', userId as string).eq('is_mock', false);
    if (error) throw error;
    return ids<{ course_id: string | null }>(data, (r) => r.course_id);
  } });
  const top100 = useQuery({ queryKey: ['courses', 'featured-top100', courseIds.join('|')], enabled: on && courseIds.length > 0, retry: false, staleTime: 10 * 60_000, queryFn: async () => {
    const { data, error } = await supabase.from('course_top100_memberships').select('course_id, top100_lists!inner(slug, is_active)').in('course_id', courseIds).eq('top100_lists.is_active', true);
    if (error) throw error;
    return Array.from(activeTop100CourseIds(data as Top100MembershipRow[] | null)).sort();
  } });
  const connected = useQuery({ queryKey: ['courses', 'featured-connected-79a', userId ?? null], enabled: on, retry: false, staleTime: 5 * 60_000, queryFn: async () => {
    const [following, followers] = await Promise.all([
      fetchCircleIds(userId as string),
      (async () => supabase.from('follows').select('follower_actor_id').eq('following_actor_id', userId as string).eq('follower_actor_type', 'personal').eq('following_actor_type', 'personal'))(),
    ]);
    if (followers.error) throw followers.error;
    const out = new Set(following);
    for (const r of (followers.data ?? []) as Array<{ follower_actor_id: string | null }>) if (r.follower_actor_id && r.follower_actor_id !== userId) out.add(r.follower_actor_id);
    return [...new Set([...following.filter((id) => id !== userId).map((id) => `following:${id}`), ...Array.from(out).map((id) => `connected:${id}`)])].sort();
  } });
  const liked = useQuery({ queryKey: ['courses', 'featured-liked', userId ?? null, postIds.join('|')], enabled: on && postIds.length > 0, retry: false, staleTime: 60_000, queryFn: async () => {
    const { data, error } = await supabase.from('post_likes').select('post_id').eq('user_id', userId as string).in('post_id', postIds);
    if (error) throw error;
    return ids<{ post_id: string }>(data, (r) => r.post_id);
  } });
  const affinityCourses = useMemo(() => [...new Set([
    ...(played.isError || !Array.isArray(played.data) ? [] : played.data),
    ...(reviewed.isError || !Array.isArray(reviewed.data) ? [] : reviewed.data),
  ])].sort(), [played.data, played.isError, reviewed.data, reviewed.isError]);
  const sourcesReady = (!on || played.isFetched || played.isError) && (!on || reviewed.isFetched || reviewed.isError);
  const affinity = useQuery({ queryKey: ['courses', 'featured-affinity-79a', userId ?? null, affinityCourses.join('|')], enabled: on && sourcesReady && affinityCourses.length > 0, retry: false, staleTime: 10 * 60_000, queryFn: () => fetchTop100AffinityCount(affinityCourses) });
  const done = (q: { isFetched: boolean; isError: boolean; fetchStatus: string }, needed = true) => !needed || q.isFetched || q.isError || q.fetchStatus === 'idle';
  const ready = !on || (sourcesReady && done(top100, courseIds.length > 0) && done(connected) && done(liked, postIds.length > 0) && (affinityCourses.length === 0 || affinity.isFetched || affinity.isError));
  const playedIds = useMemo(() => new Set(Array.isArray(played.data) ? played.data : []), [played.data]);
  const reviewedIds = useMemo(() => new Set(Array.isArray(reviewed.data) ? reviewed.data : []), [reviewed.data]);
  const top100Ids = useMemo(() => new Set(Array.isArray(top100.data) ? top100.data : []), [top100.data]);
  const connectedIds = useMemo(() => new Set(connected.isError || !Array.isArray(connected.data) ? [] : connected.data.filter((id) => id.startsWith('connected:')).map((id) => id.slice(10))), [connected.data, connected.isError]);
  const followingIds = useMemo(() => new Set(connected.isError || !Array.isArray(connected.data) ? [] : connected.data.filter((id) => id.startsWith('following:')).map((id) => id.slice(10))), [connected.data, connected.isError]);
  const likedIds = useMemo(() => new Set(Array.isArray(liked.data) ? liked.data : []), [liked.data]);
  const top100AffinityCount = !affinity.isError && typeof affinity.data === 'number' && Number.isFinite(affinity.data) ? affinity.data : 0;
  return { played: playedIds, reviewed: reviewedIds, top100: top100Ids, connected: connectedIds, following: followingIds, top100AffinityCount, likedPosts: likedIds, ready };
}
