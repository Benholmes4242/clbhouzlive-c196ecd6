/** One cache per coach function, session scoped. Any read error overrides even stale cached data. Writes only via documented RPCs. */
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { readProfilePrivate } from '@/lib/profiles/profileReads';
import { trackError } from '@/lib/errorTracking';
import { coachErrorCode } from './coachPeriodRules';
import { useWhsConnection, useHandicapTrend } from '@/lib/whs/hooks';
import { coachKeys, coachTargetParts, type CoachReadTarget, type MyCoach, type MemberCoach, type CoachResults, type CoachGolfers, type CoachPeers, type CoachLevels } from './contracts';
import { normalizeCoachGolfers, normalizeCoachPeers, normalizeCoachResults, normalizeCoachGolferPicker, normalizeCoachFinder, normalizePastCoaches, normalizeCoachLevels } from './readNormalization';
export { useMyCoachRequests, respondCoachLink, cancelCoachRequest, addCoachGolfer } from './requestHooks';
export async function coachRpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase as unknown as { rpc: (name: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> }).rpc(name, args);
  if (error) {
    /* Brief 140: coach write failures are tracked; the member still sees the caller's own message. */
    if (COACH_WRITE_RPCS.has(name)) trackError({ kind: 'error', error, message: `coach_rpc ${name} ${coachErrorCode(error)}` });
    throw error;
  }
  return data as T;
}
export const COACH_WRITE_RPCS = new Set(['name_coach', 'respond_coach_link', 'propose_coach_dates', 'respond_coach_dates', 'cancel_coach_request', 'coach_add_golfer', 'remove_coach_golfer', 'suggest_coach_dates', 'cancel_coach_suggestion']);
export function useMyCoach(viewer?: string, enabled = true) {
  return useQuery({ queryKey: coachKeys.mine(viewer), enabled: !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: () => coachRpc<MyCoach | null>('get_my_coach') });
}
export function useMemberCoach(id?: string, viewer?: string) {
  return useQuery({ queryKey: coachKeys.member(id, viewer), enabled: !!id && !!viewer, retry: false, staleTime: 60_000, queryFn: () => coachRpc<MemberCoach | null>('get_member_coach', { p_user_id: id }) });
}
/** Brief 122: debounce only the server query, retaining previous rows while typing; errors still suppress stale rows. */
export const COACH_SEARCH_DEBOUNCE = 250;
function useCoachSearchQuery(query: string) {
  const value = query.trim(); const [debounced, setDebounced] = useState(value);
  useEffect(() => { const timer = setTimeout(() => setDebounced(value), COACH_SEARCH_DEBOUNCE); return () => clearTimeout(timer); }, [value]);
  return debounced;
}
export function useCoachGolferPicker(target: CoachReadTarget, query: string, enabled = true) {
  const search = useCoachSearchQuery(query); const { id, args } = coachTargetParts(target);
  const q = useQuery({ queryKey: coachKeys.picker(target, search), enabled: !!id && enabled, retry: false, staleTime: 60_000, placeholderData: keepPreviousData, queryFn: async () => normalizeCoachGolferPicker(await coachRpc('coach_golfer_picker', { p_business_id: null, p_coach_user_id: null, ...args, p_query: search || null })) });
  return { ...q, searchQuery: search, isSearching: search !== query.trim() || q.isFetching };
}
export function useCoachFinder(query: string, enabled = true) {
  const search = useCoachSearchQuery(query);
  const q = useQuery({ queryKey: coachKeys.finder(search), enabled, retry: false, staleTime: 60_000, placeholderData: keepPreviousData, queryFn: async () => normalizeCoachFinder(await coachRpc('coach_finder', { p_query: search || null })) });
  return { ...q, searchQuery: search, isSearching: search !== query.trim() || q.isFetching };
}
export function useMyPastCoaches(viewer?: string, enabled = true) {
  return useQuery({ queryKey: coachKeys.past(viewer), enabled: !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizePastCoaches(await coachRpc('get_my_past_coaches')) });
}
export function useCoachResults(target?: CoachReadTarget, viewer?: string, enabled = true) {
  const { id, args } = coachTargetParts(target);
  /* Brief 113: results are open to guests; the viewer-null key keeps their cache apart. */
  return useQuery({ queryKey: coachKeys.results(target, viewer), enabled: !!id && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizeCoachResults(await coachRpc<unknown>('get_coach_results', args)) });
}
/** Brief 123: shaped like useCoachResults; guests allowed, a failed read renders nothing. */
export function useCoachLevels(target?: CoachReadTarget, viewer?: string, enabled = true) {
  const { id, args } = coachTargetParts(target);
  return useQuery<CoachLevels | null>({ queryKey: coachKeys.levels(target, viewer), enabled: !!id && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizeCoachLevels(await coachRpc<unknown>('get_coach_levels', { p_business_id: null, p_coach_user_id: null, ...args })) });
}
export function useCoachGolfers(target?: CoachReadTarget, viewer?: string, enabled = true) {
  const { id, args } = coachTargetParts(target);
  return useQuery({ queryKey: coachKeys.golfers(target, viewer), enabled: !!id && !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizeCoachGolfers(await coachRpc<unknown>('get_coach_golfers', args)) });
}
/** Brief 121: viewer-scoped peers of a shared coach; the server decides who is a golfer and who shares. */
export function useCoachPeers(target?: CoachReadTarget, viewer?: string, enabled = true) {
  const { id, args } = coachTargetParts(target);
  return useQuery<CoachPeers>({ queryKey: coachKeys.peers(target, viewer), enabled: !!id && !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizeCoachPeers(await coachRpc<unknown>('get_coach_peers', { p_business_id: null, p_coach_user_id: null, ...args })) });
}
/** Brief 121: set_coach_options with peers invalidation; null leaves a field alone. */
export async function setCoachOptions(show: boolean | null, share: boolean | null) {
  return coachRpc<unknown>('set_coach_options', { p_show_on_profile: show, p_share_name: share });
}
/** Activity's feed payload omits gender: read only the named coach's profile field, session-scoped. */
export function useCoachActorGender(id?: string, viewer?: string) {
  return useQuery({ queryKey: ['coach-actor-gender', id ?? null, viewer ?? null], enabled: !!id && !!viewer, retry: false, staleTime: 60_000, queryFn: async () => {
    // Brief 173: gender is ruled by get_profile_private (yourself or an admin only).
    return (await readProfilePrivate([id])).get(id ?? '')?.gender ?? null;
  } });
}
export function useCoachHandicap(viewer?: string) {
  const connection = useWhsConnection(viewer);
  const trend = useHandicapTrend(connection.data?.id);
  return { current: connection.isError || trend.isError ? null : trend.data?.current ?? null, loading: !!viewer && (connection.isLoading || (!!connection.data?.id && trend.isLoading)), isError: connection.isError || trend.isError,
    /* Brief 140: only a settled read that found no connection is known to have none. */
    noConnection: connection.isSuccess && !connection.isError && !connection.data };
}
export function useInvalidateCoach(viewer?: string) {
  const client = useQueryClient();
  return async (coachId: string, oldCoachId?: string) => {
    await Promise.all([
      client.invalidateQueries({ queryKey: coachKeys.mine(viewer) }),
      client.invalidateQueries({ queryKey: ['get_member_coach', viewer] }),
      client.invalidateQueries({ queryKey: ['get_my_coach_requests'] }),
      client.invalidateQueries({ queryKey: ['get_coach_results'] }),
      client.invalidateQueries({ queryKey: ['get_coach_levels'] }),
      client.invalidateQueries({ queryKey: ['get_coach_golfers'] }),
      client.invalidateQueries({ queryKey: ['get_coach_peers'] }),
      client.invalidateQueries({ queryKey: ['coach_golfer_picker'] }),
      client.invalidateQueries({ queryKey: ['coach_finder'] }),
      client.invalidateQueries({ queryKey: ['get_my_past_coaches'] }),
      client.invalidateQueries({ queryKey: ['get_member_coach'] }),
      client.invalidateQueries({ queryKey: ['get_my_coach'] }),
      client.invalidateQueries({ queryKey: ['activity-v2'] }),
      client.invalidateQueries({ queryKey: ['unread-notifications'] }),
      client.invalidateQueries({ queryKey: ['business-you-followed', viewer] }),
    ]);
  };
}
