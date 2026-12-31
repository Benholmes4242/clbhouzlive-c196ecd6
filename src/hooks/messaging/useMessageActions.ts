/**
 * Brief 158 §4/§5 — react, unreact, edit and delete on a message, with an
 * optimistic reaction update on the thread cache (rolled back on error; the
 * thread's realtime invalidation reconciles).
 */
import { useCallback } from 'react';
import type { InfiniteData } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { hiddenMessagesKey, refusalKeyOf } from './threadCache';
import { refusalText } from '@/pages/messaging-v2/threadRules';
import type { MessagingActor } from './useMessagingActor';
import type { ThreadMessage, MessageReaction, ActorType } from '@/types/messaging';

type ThreadInfinite = InfiniteData<ThreadMessage[], string | null>;

export function hasMyReaction(m: ThreadMessage, emoji: string, actor: MessagingActor | null): boolean {
  if (!actor) return false;
  return (m.reactions ?? []).some((r) => r.emoji === emoji && r.actor_type === actor.actorType && r.actor_id === actor.actorId);
}

export function useMessageActions(conversationId: string, actor: MessagingActor | null, userId: string | null) {
  const qc = useQueryClient();
  const key = ['messaging', 'thread', conversationId] as const;

  const toggleReaction = useCallback(async (message: ThreadMessage, emoji: string) => {
    if (!actor) return;
    const mine = hasMyReaction(message, emoji, actor);
    const prev = qc.getQueryData<ThreadInfinite>(key);
    const mutate = (rs: MessageReaction[]): MessageReaction[] => mine
      ? rs.filter((r) => !(r.emoji === emoji && r.actor_type === actor.actorType && r.actor_id === actor.actorId))
      : [...rs, { emoji, actor_type: actor.actorType as ActorType, actor_id: actor.actorId, user_id: userId ?? actor.actorId }];
    if (prev) {
      qc.setQueryData<ThreadInfinite>(key, {
        ...prev,
        pages: prev.pages.map((p) => p.map((m) => (m.id === message.id ? { ...m, reactions: mutate(m.reactions ?? []) } : m))),
      });
    }
    const args = { p_message_id: message.id, p_emoji: emoji, p_as_actor_type: actor.actorType, p_as_actor_id: actor.actorId };
    const { error } = mine ? await supabase.rpc('msg_unreact', args) : await supabase.rpc('msg_react', args);
    if (error) {
      if (prev) qc.setQueryData(key, prev);
      toast.error("Couldn't update your reaction");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, qc, conversationId, userId]);

  const editMessage = useCallback(async (messageId: string, body: string) => {
    if (!actor) return false;
    const { error } = await supabase.rpc('msg_edit', { p_message_id: messageId, p_body: body, p_as_actor_type: actor.actorType, p_as_actor_id: actor.actorId });
    if (error) {
      // Brief 159 §1i — refusals say why; anything else keeps the plain line.
      const key = refusalKeyOf(error.message);
      const tt = (_k: string, o?: Record<string, unknown>) => String(o?.defaultValue ?? '');
      toast.error(key ? refusalText(key, tt) : "Couldn't save your edit");
      return false;
    }
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: ['messaging', 'inbox'] });
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, qc, conversationId]);

  const deleteMessage = useCallback(async (messageId: string) => {
    if (!actor) return false;
    const { error } = await supabase.rpc('msg_delete', { p_message_id: messageId, p_as_actor_type: actor.actorType, p_as_actor_id: actor.actorId });
    if (error) { toast.error("Couldn't delete that message"); return false; }
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: ['messaging', 'inbox'] });
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, qc, conversationId]);

  // Actor-scoped overlay survives concurrent refetches without removing another actor's rows.
  const hideMessage = useCallback(async (messageId: string) => {
    if (!actor) return false;
    const hiddenKey = hiddenMessagesKey(conversationId, actor);
    qc.setQueryData<string[]>(hiddenKey, (ids = []) => ids.includes(messageId) ? ids : [...ids, messageId]);
    try {
      // Ben owns this RPC and the get_thread filter; generated types may lag deployment.
      const { error } = await (supabase.rpc as any)('msg_hide', { p_message_id: messageId, p_as_actor_type: actor.actorType, p_as_actor_id: actor.actorId });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: key });
      return true;
    } catch {
      qc.setQueryData<string[]>(hiddenKey, (ids = []) => ids.filter((id) => id !== messageId));
      toast.error("Couldn't hide that message");
      return false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, qc, conversationId]);

  return { toggleReaction, editMessage, deleteMessage, hideMessage };
}
