/** Brief 108 request reads and writes stay separate from established coach hooks; optional request data never delays existing editor states. All requests use the canonical coachRpc boundary. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { coachRpc } from './hooks';
import { coachKeys, coachTargetParts, type CoachReadTarget } from './contracts';
import { normalizeCoachRequests } from './readNormalization';

export function useMyCoachRequests(viewer?: string, enabled = true) {
  return useQuery({ queryKey: coachKeys.requests(viewer), enabled: !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizeCoachRequests(await coachRpc<unknown>('get_my_coach_requests')) });
}

export const respondCoachLink = (linkId: string, accept: boolean) => coachRpc<{ status: string; link_id: string }>('respond_coach_link', { p_link_id: linkId, p_accept: accept });
export const cancelCoachRequest = (linkId: string) => coachRpc<{ status: string }>('cancel_coach_request', { p_link_id: linkId });
export const addCoachGolfer = (golferId: string, businessId?: string) => coachRpc<{ status: 'pending' | 'confirmed'; link_id: string }>('coach_add_golfer', { p_golfer_id: golferId, ...(businessId ? { p_business_id: businessId } : {}) });

/** Brief 109 writes use the established RPC boundary; malformed success data is never treated as a completed action. */
export async function setCoachResultsPublic(value: boolean, target: CoachReadTarget) {
  const raw = await coachRpc<unknown>('set_coach_results_public', { p_public: value, ...('businessId' in target ? { p_business_id: target.businessId } : {}) });
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !('results_public' in raw) || typeof raw.results_public !== 'boolean') return null;
  return { results_public: raw.results_public };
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
      client.invalidateQueries({ queryKey: ['get_coach_golfers', kind, id ?? null] }),
      ...(golferId ? [client.invalidateQueries({ queryKey: ['get_member_coach', golferId] }), client.invalidateQueries({ queryKey: ['get_my_coach', golferId] })] : []),
    ]);
  };
}