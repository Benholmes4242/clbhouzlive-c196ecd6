/** Brief 108 request reads and writes stay separate from established coach hooks; optional request data never delays existing editor states. All requests use the canonical coachRpc boundary. */
import { useQuery } from '@tanstack/react-query';
import { coachRpc } from './hooks';
import { coachKeys } from './contracts';
import { normalizeCoachRequests } from './readNormalization';

export function useMyCoachRequests(viewer?: string, enabled = true) {
  return useQuery({ queryKey: coachKeys.requests(viewer), enabled: !!viewer && enabled, retry: false, staleTime: 60_000, queryFn: async () => normalizeCoachRequests(await coachRpc<unknown>('get_my_coach_requests')) });
}

export const respondCoachLink = (linkId: string, accept: boolean) => coachRpc<{ status: string; link_id: string }>('respond_coach_link', { p_link_id: linkId, p_accept: accept });
export const cancelCoachRequest = (linkId: string) => coachRpc<{ status: string }>('cancel_coach_request', { p_link_id: linkId });
export const addCoachGolfer = (golferId: string, businessId?: string) => coachRpc<{ status: 'pending' | 'confirmed'; link_id: string }>('coach_add_golfer', { p_golfer_id: golferId, ...(businessId ? { p_business_id: businessId } : {}) });