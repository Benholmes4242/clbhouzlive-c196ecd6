/**
 * Brief 151 §7 — visible handicaps for a set of members, through the same
 * privacy-gated get_visible_handicaps call usePostLikers and
 * useThreadIdentities make (neither is changed). A withheld index returns no
 * row: callers treat "no row" as hidden (null). One call per distinct sorted
 * id set; off when empty. Returns null until loaded.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useVisibleHandicaps(ids: readonly (string | null | undefined)[]) {
  const sorted = useMemo(
    () => Array.from(new Set(ids.filter((v): v is string => !!v))).sort(),
    [ids],
  );
  const key = sorted.join('|');
  const q = useQuery<Map<string, number>>({
    queryKey: ['visible-handicaps', key],
    enabled: sorted.length > 0,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_visible_handicaps', { p_ids: sorted });
      const m = new Map<string, number>();
      if (!error && Array.isArray(data)) {
        for (const r of data as Array<{ user_id: string; handicap_index: number | string | null }>) {
          const n = r.handicap_index == null ? NaN : Number(r.handicap_index);
          if (r.user_id && Number.isFinite(n)) m.set(r.user_id, n);
        }
      }
      return m;
    },
  });
  return q.data ?? null;
}
