/**
 * Brief 158 §12 — the sender of each thread's last message, for the inbox
 * prefix. Invalidated wherever the inbox is (useConversations' realtime
 * debounce and the row actions); refetches on focus like the inbox.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { MessagingActor } from './useMessagingActor';
import type { LastSender } from '@/pages/messaging-v2/threadRules';

export function useInboxLastSenders(actor: MessagingActor | null) {
  const actorType = actor?.actorType ?? null;
  const actorId = actor?.actorId ?? null;
  const q = useQuery({
    queryKey: ['messaging', 'inbox-senders', actorType, actorId],
    enabled: !!actorType && !!actorId,
    staleTime: 10_000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_inbox_last_senders', { p_actor_type: actorType as string, p_actor_id: actorId as string });
      if (error) throw error;
      return (data ?? []) as Array<LastSender & { conversation_id: string }>;
    },
  });
  const byConversation = useMemo(() => {
    const map: Record<string, LastSender> = {};
    for (const r of q.data ?? []) map[r.conversation_id] = r;
    return map;
  }, [q.data]);
  return { byConversation, isLoading: q.isLoading || !q.data };
}
