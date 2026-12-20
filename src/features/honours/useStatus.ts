/** Brief 227 — the two status reads. Each returns nothing on error, so a
 *  failed read removes the status surface and never breaks the page. */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { MemberStatus, UnseenStatus } from './statusTypes';

export const statusKeys = {
  member: (userId: string) => ['member-status', userId] as const,
  unseen: ['status-unseen'] as const,
};

const TIERS = ['top1', 'top5', 'top10'];

export function useMemberStatus(userId: string | null | undefined) {
  return useQuery({
    queryKey: statusKeys.member(userId ?? ''),
    enabled: !!userId,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<MemberStatus | null> => {
      try {
        const { data, error } = await supabase.rpc('get_member_status', { p_user_id: userId as string });
        if (error || !data || typeof data !== 'object' || Array.isArray(data)) return null;
        return data as unknown as MemberStatus;
      } catch { return null; }
    },
  });
}

export function useUnseenStatus(enabled = true) {
  return useQuery({
    queryKey: statusKeys.unseen,
    enabled,
    staleTime: 0,
    retry: false,
    queryFn: async (): Promise<UnseenStatus[]> => {
      try {
        const { data, error } = await supabase.rpc('get_unseen_status');
        if (error || !Array.isArray(data)) return [];
        /* Only rows that are status events: a tier this build knows and an id to mark seen. */
        return (data as unknown as UnseenStatus[]).filter((row) => !!row && typeof row === 'object' && TIERS.includes(row.tier) && Number.isFinite(Number(row.id)));
      } catch { return []; }
    },
  });
}
