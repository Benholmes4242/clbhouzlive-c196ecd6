/**
 * Brief 158 §4 — typing over a realtime broadcast channel `typing:{id}`.
 * No database change. Sends at most every 3s while the composer has text,
 * never for your own actor; an entry expires 6s after its last event or at
 * once when a message from that actor arrives. If the channel cannot
 * subscribe, typing simply never shows.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { registerMessagingChannel } from './messagingResumeRegistry';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type { MessagingActor } from './useMessagingActor';

export interface Typer { actor_type: string; actor_id: string; name: string; avatar_url: string | null; at: number }

export const TYPING_SEND_MS = 3000;
export const TYPING_EXPIRE_MS = 6000;

export function useTypingPresence(conversationId: string | null, actor: MessagingActor | null, me?: { name: string; avatar_url: string | null }) {
  const [typers, setTypers] = useState<Typer[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const lastSentRef = useRef(0);
  const actorRef = useRef(actor);
  actorRef.current = actor;
  const meRef = useRef(me);
  meRef.current = me;

  useEffect(() => {
    if (!conversationId) return;
    let tick = 0;
    const build = () => {
      if (channelRef.current) { try { supabase.removeChannel(channelRef.current); } catch { /* noop */ } }
      tick += 1;
      try {
        const ch = supabase.channel(`typing:${conversationId}`, { config: { broadcast: { self: false } } })
          .on('broadcast', { event: 'typing' }, ({ payload }: { payload: Omit<Typer, 'at'> }) => {
            const a = actorRef.current;
            if (!payload || (a && payload.actor_type === a.actorType && payload.actor_id === a.actorId)) return;
            setTypers((prev) => [...prev.filter((p) => !(p.actor_type === payload.actor_type && p.actor_id === payload.actor_id)), { ...payload, at: Date.now() }]);
          })
          .subscribe();
        channelRef.current = ch;
      } catch { channelRef.current = null; }
      void tick;
    };
    build();
    const unregister = registerMessagingChannel({ getChannel: () => channelRef.current, resubscribe: build });
    const sweep = window.setInterval(() => {
      setTypers((prev) => { const now = Date.now(); const next = prev.filter((p) => now - p.at < TYPING_EXPIRE_MS); return next.length === prev.length ? prev : next; });
    }, 1000);
    return () => {
      unregister();
      window.clearInterval(sweep);
      if (channelRef.current) { try { supabase.removeChannel(channelRef.current); } catch { /* noop */ } channelRef.current = null; }
      setTypers([]);
    };
  }, [conversationId]);

  const notifyTyping = useCallback(() => {
    const a = actorRef.current;
    const ch = channelRef.current;
    if (!a || !ch) return;
    const now = Date.now();
    if (now - lastSentRef.current < TYPING_SEND_MS) return;
    lastSentRef.current = now;
    try {
      void ch.send({ type: 'broadcast', event: 'typing', payload: { actor_type: a.actorType, actor_id: a.actorId, name: meRef.current?.name ?? '', avatar_url: meRef.current?.avatar_url ?? null } });
    } catch { /* typing is best-effort */ }
  }, []);

  /** A message from this actor arrived: drop their typing at once. */
  const clearActor = useCallback((actorType: string, actorId: string) => {
    setTypers((prev) => { const next = prev.filter((p) => !(p.actor_type === actorType && p.actor_id === actorId)); return next.length === prev.length ? prev : next; });
  }, []);

  return { typers, notifyTyping, clearActor };
}
