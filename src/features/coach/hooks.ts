/** One cache per coach function, session scoped. Any read error overrides even stale cached data. Writes only via documented RPCs. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWhsConnection, useHandicapTrend } from '@/lib/whs/hooks';
import { coachKeys, coachTargetParts, type CoachReadTarget, type MyCoachRequests, type MyCoach, type MemberCoach, type CoachResults, type CoachGolfers } from './contracts';
export async function coachRpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase as unknown as { rpc: (name: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> }).rpc(name, args);
  if (error) throw error;
  return data as T;
}
export function useMyCoach(viewer?: string, enabled = true) {
  return useQuery({ queryKey: coachKeys.mine(viewer), enabled: !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: () => coachRpc<MyCoach | null>('get_my_coach') });
}
export function useMemberCoach(id?: string, viewer?: string) {
  return useQuery({ queryKey: coachKeys.member(id, viewer), enabled: !!id && !!viewer, retry: false, staleTime: 60_000, queryFn: () => coachRpc<MemberCoach | null>('get_member_coach', { p_user_id: id }) });
}
export function useCoachResults(target?: CoachReadTarget, viewer?: string, enabled = true) {
  const { id, args } = coachTargetParts(target);
  return useQuery({ queryKey: coachKeys.results(target, viewer), enabled: !!id && !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: () => coachRpc<CoachResults | null>('get_coach_results', args) });
}
export function useCoachGolfers(target?: CoachReadTarget, viewer?: string, enabled = true) {
  const { id, args } = coachTargetParts(target);
  return useQuery({ queryKey: coachKeys.golfers(target, viewer), enabled: !!id && !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: () => coachRpc<CoachGolfers | null>('get_coach_golfers', args) });
}
export function useMyCoachRequests(viewer?: string, enabled = true) {
  return useQuery({ queryKey: coachKeys.requests(viewer), enabled: !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: () => coachRpc<MyCoachRequests | null>('get_my_coach_requests') });
}
/** Activity's feed payload omits gender: read only the named coach's profile field, session-scoped. */
export function useCoachActorGender(id?: string, viewer?: string) {
  return useQuery({ queryKey: ['coach-actor-gender', id ?? null, viewer ?? null], enabled: !!id && !!viewer, retry: false, staleTime: 60_000, queryFn: async () => {
    const { data, error } = await supabase.from('user_profiles').select('gender').eq('id', id ?? '').maybeSingle();
    if (error) throw error;
    return data?.gender ?? null;
  } });
}
export const respondCoachLink = (linkId: string, accept: boolean) => coachRpc<{ status: string; link_id: string }>('respond_coach_link', { p_link_id: linkId, p_accept: accept });
export const cancelCoachRequest = (linkId: string) => coachRpc<{ status: string }>('cancel_coach_request', { p_link_id: linkId });
export const addCoachGolfer = (golferId: string, businessId?: string) => coachRpc<{ status: 'pending' | 'confirmed'; link_id: string }>('coach_add_golfer', { p_golfer_id: golferId, ...(businessId ? { p_business_id: businessId } : {}) });
export function useCoachHandicap(viewer?: string) {
  const connection = useWhsConnection(viewer);
  const trend = useHandicapTrend(connection.data?.id);
  return { current: connection.isError || trend.isError ? null : trend.data?.current ?? null, loading: !!viewer && (connection.isLoading || (!!connection.data?.id && trend.isLoading)), isError: connection.isError || trend.isError };
}
export function useInvalidateCoach(viewer?: string) {
  const client = useQueryClient();
  return async (coachId: string, oldCoachId?: string) => {
    await Promise.all([
      client.invalidateQueries({ queryKey: coachKeys.mine(viewer) }),
      client.invalidateQueries({ queryKey: ['get_member_coach', viewer] }),
      client.invalidateQueries({ queryKey: ['get_my_coach_requests'] }),
      client.invalidateQueries({ queryKey: ['get_coach_results'] }),
      client.invalidateQueries({ queryKey: ['get_coach_golfers'] }),
      client.invalidateQueries({ queryKey: ['get_member_coach'] }),
      client.invalidateQueries({ queryKey: ['get_my_coach'] }),
      client.invalidateQueries({ queryKey: ['activity-v2'] }),
      client.invalidateQueries({ queryKey: ['unread-notifications'] }),
      client.invalidateQueries({ queryKey: ['business-you-followed', viewer] }),
    ]);
  };
}
