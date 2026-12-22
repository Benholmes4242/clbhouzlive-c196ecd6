/** Brief 245 — the Top coach read. Nothing on error, so a failed read removes
 *  the line, the card and the checklist and never breaks the page. */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { CoachStatus } from './coachStatusTypes';

export const coachStatusKey = (userId: string) => ['coach-status', userId] as const;

export function useCoachStatus(userId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: coachStatusKey(userId ?? ''),
    enabled: !!userId && enabled,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<CoachStatus | null> => {
      try {
        const { data, error } = await (supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>)('get_coach_status', { p_user_id: userId as string });
        if (error || !data || typeof data !== 'object' || Array.isArray(data)) return null;
        const out = data as CoachStatus;
        return { ...out, held: out.held === true, checks: Array.isArray(out.checks) ? out.checks : [] };
      } catch { return null; }
    },
  });
}
