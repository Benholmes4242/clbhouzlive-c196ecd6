/** Brief 108 request reads and writes stay separate from established coach hooks; optional request data never delays existing editor states. All requests use the canonical coachRpc boundary. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { coachRpc } from './hooks';
import { coachKeys, coachTargetParts, type CoachReadTarget } from './contracts';
import { normalizeCoachRequests } from './readNormalization';
import { useWhsConnection } from '@/lib/whs/hooks';
import { fetchHandicapHistory } from '@/lib/whs/api';

export function useMyCoachRequests(viewer?: string, enabled = true) {
  return useQuery({ queryKey: coachKeys.requests(viewer), enabled: !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizeCoachRequests(await coachRpc<unknown>('get_my_coach_requests')) });
}

export const respondCoachLink = (linkId: string, accept: boolean) => coachRpc<{ status: string; link_id: string; reopened?: boolean }>('respond_coach_link', { p_link_id: linkId, p_accept: accept });
export const cancelCoachRequest = (linkId: string) => coachRpc<{ status: string }>('cancel_coach_request', { p_link_id: linkId });
export const addCoachGolfer = (golferId: string, businessId?: string, start?: string, end?: string | null) => coachRpc<{ status: 'pending' | 'confirmed'; link_id: string }>('coach_add_golfer', { p_golfer_id: golferId, ...(businessId ? { p_business_id: businessId } : {}), ...(start ? { p_start: start } : {}), ...(start && end ? { p_end: end } : {}) });
/** Brief 113 period writes; the server owns validation, overlap and notifications. */
export const proposeCoachDates = (linkId: string, start: string, end?: string | null) => coachRpc<unknown>('propose_coach_dates', { p_link_id: linkId, p_start: start, ...(end ? { p_end: end } : {}) });
export const respondCoachDates = (linkId: string, accept: boolean) => coachRpc<{ status: string; link_id?: string }>('respond_coach_dates', { p_link_id: linkId, p_accept: accept });
/** Brief 141: the coach turns a golfer's pending request into his own dated offer, or takes it back. */
export const suggestCoachDates = (linkId: string, start: string, end?: string | null) => coachRpc<{ status: string; link_id: string; suggested: boolean }>('suggest_coach_dates', { p_link_id: linkId, p_start: start, ...(end ? { p_end: end } : {}) });
export const cancelCoachSuggestion = (linkId: string) => coachRpc<{ status: string; link_id: string; suggested: boolean }>('cancel_coach_suggestion', { p_link_id: linkId });
export const cancelCoachDates = (linkId: string) => coachRpc<unknown>('cancel_coach_dates', { p_link_id: linkId });
/** The golfer's own index history, for the naming preview only; a failed read hides the preview. */
export function useCoachIndexHistory(viewer?: string, enabled = true) {
  const connection = useWhsConnection(viewer);
  const id = connection.data?.id;
  return useQuery({ queryKey: ['coach-index-history', id ?? null], enabled: !!id && enabled, retry: false, staleTime: 60_000, queryFn: () => fetchHandicapHistory(id as string, 'all') });
}

/** Brief 109 writes use the established RPC boundary; malformed success data is never treated as a completed action. */
export async function setCoachResultsPublic(value: boolean, target: CoachReadTarget) {
  const raw = await coachRpc<unknown>('set_coach_results_public', { p_public: value, ...('businessId' in target ? { p_business_id: target.businessId } : {}) });
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !('results_public' in raw) || typeof raw.results_public !== 'boolean') return null;
  return { results_public: raw.results_public };
}
/** Brief 123: same shape as setCoachResultsPublic; malformed replies are never a completed action. */
export async function setCoachLevelsPublic(value: boolean, target: CoachReadTarget) {
  const raw = await coachRpc<unknown>('set_coach_levels_public', { p_public: value, ...('businessId' in target ? { p_business_id: target.businessId } : {}) });
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !('levels_public' in raw) || typeof raw.levels_public !== 'boolean') return null;
  return { levels_public: raw.levels_public };
}
export async function removeCoachGolfer(linkId: string) {
  if (!linkId.trim()) return null;
  const raw = await coachRpc<unknown>('remove_coach_golfer', { p_link_id: linkId });
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !('status' in raw) || raw.status !== 'ended' || !('link_id' in raw) || typeof raw.link_id !== 'string' || raw.link_id !== linkId) return null;
  return { status: 'ended' as const, link_id: raw.link_id };
}
/** Target-prefix invalidation also reaches the teaching hero; member-cache invalidation is scoped to the removed golfer across viewers. */
export function useInvalidateCoachControls(target: CoachReadTarget) {
  const client = useQueryClient(); const { kind, id } = coachTargetParts(target);
  return async (golferId?: string) => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['get_coach_results', kind, id ?? null] }),
      client.invalidateQueries({ queryKey: ['get_coach_levels', kind, id ?? null] }),
      client.invalidateQueries({ queryKey: ['get_coach_golfers', kind, id ?? null] }),
      client.invalidateQueries({ queryKey: ['coach_golfer_picker'] }),
      client.invalidateQueries({ queryKey: ['coach_finder'] }),
      client.invalidateQueries({ queryKey: ['get_my_past_coaches'] }),
      ...(golferId ? [client.invalidateQueries({ queryKey: ['get_member_coach', golferId] }), client.invalidateQueries({ queryKey: ['get_my_coach', golferId] })] : []),
    ]);
  };
}