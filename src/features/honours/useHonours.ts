/** Brief 225 — the four honours reads. Each returns nothing on error, so a
 *  failed read removes the honours surface and never breaks the page. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { HonourDetail, MemberHonours, UnseenHonour } from './honourTypes';

export const honoursKeys = {
  member: (userId: string) => ['honours', userId] as const,
  detail: (userId: string, kind: string, scope: string, all: boolean) => ['honour-detail', userId, kind, scope, all] as const,
  unseen: ['honours-unseen'] as const,
};

/** The first screenful, and the "See all" ceiling. */
export const DETAIL_PAGE = 4;
export const DETAIL_ALL = 200;

const asObject = <T,>(value: unknown): T | null => (value && typeof value === 'object' && !Array.isArray(value) ? (value as T) : null);

export function useMemberHonours(userId: string | null | undefined) {
  return useQuery({
    queryKey: honoursKeys.member(userId ?? ''),
    enabled: !!userId,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<MemberHonours | null> => {
      try {
        const { data, error } = await supabase.rpc('get_member_honours', { p_user_id: userId as string });
        if (error) return null;
        const out = asObject<MemberHonours>(data);
        return out ? { ...out, honours: Array.isArray(out.honours) ? out.honours : [] } : null;
      } catch { return null; }
    },
  });
}

export function useHonourDetail(userId: string | null | undefined, kind: string | null | undefined, scope: string | null | undefined, opts: { all?: boolean; enabled?: boolean } = {}) {
  const all = !!opts.all;
  return useQuery({
    queryKey: honoursKeys.detail(userId ?? '', kind ?? '', scope ?? '', all),
    enabled: !!userId && !!kind && opts.enabled !== false,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<HonourDetail | null> => {
      try {
        /* Volatile on the server: always a POST through supabase.rpc. */
        const { data, error } = await supabase.rpc('get_honour_detail', {
          p_user_id: userId as string, p_kind: kind as string, p_scope_key: scope ?? '',
          p_limit: all ? DETAIL_ALL : DETAIL_PAGE, p_offset: 0,
        });
        if (error) return null;
        const out = asObject<HonourDetail>(data);
        return out ? { ...out, items: Array.isArray(out.items) ? out.items : [] } : null;
      } catch { return null; }
    },
  });
}

export function useUnseenHonours(enabled = true) {
  return useQuery({
    queryKey: honoursKeys.unseen,
    enabled,
    staleTime: 0,
    retry: false,
    queryFn: async (): Promise<UnseenHonour[]> => {
      try {
        const { data, error } = await supabase.rpc('get_unseen_honours');
        if (error || !Array.isArray(data)) return [];
        return data as unknown as UnseenHonour[];
      } catch { return []; }
    },
  });
}

export async function markHonoursSeen(ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  try { await supabase.rpc('mark_honours_seen', { p_ids: ids }); } catch { /* shown once on this device either way */ }
}

export function useMarkHonoursSeen() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: markHonoursSeen,
    onSuccess: (_void, ids) => {
      client.setQueryData<UnseenHonour[]>(honoursKeys.unseen, (prev) => (prev ?? []).filter((e) => !ids.includes(e.id)));
    },
  });
}
