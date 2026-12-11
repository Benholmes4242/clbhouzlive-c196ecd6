/**
 * Brief 158 §11 — who has read how far in a thread (get_thread_reads).
 * useThread's realtime handler invalidates this key with the same debounce;
 * the 15-second poll covers a member table that sends no events.
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ReadRow } from '@/pages/messaging-v2/threadRules';

export const threadReadsKey = (conversationId: string | null) => ['messaging', 'reads', conversationId] as const;

export function useThreadReads(conversationId: string | null) {
  return useQuery<ReadRow[]>({
    queryKey: threadReadsKey(conversationId),
    enabled: !!conversationId,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: 15_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_thread_reads', { p_conversation_id: conversationId as string });
      if (error) throw error;
      return (data ?? []) as ReadRow[];
    },
  });
}
