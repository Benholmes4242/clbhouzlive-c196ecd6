/**
 * Send, send-media and retry. Brief 159 §1: every instance shares the
 * module-level send store in threadCache.ts (payloads, pending rows, one
 * promise chain per conversation), so retry works from any instance and
 * optimistic rows survive thread refetches. Signature unchanged.
 */
import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { useMessagingActor } from './useMessagingActor';
import {
  addPending,
  updatePending,
  getPendingEntry,
  getPendingMessages,
  enqueueSend,
  refusalKeyOf,
  type PendingMediaPayload,
} from './threadCache';
import type {
  ThreadMessage,
  MessageType,
  MessageAttachment,
  ReplyPreview,
} from '@/types/messaging';
import { uploadMessageMedia } from './uploadMessageMedia';

export interface SendPayload {
  body?: string | null;
  type?: MessageType;
  attachments?: Json | null;
  replyToId?: string | null;
  metadata?: Json | null;
}

/** Shape of the row returned by msg_send (matches generated types). */
interface ServerMessageRow {
  id: string;
  conversation_id: string;
  sender_actor_type: string;
  sender_actor_id: string;
  sender_user_id: string;
  type: string;
  body: string | null;
  attachments: Json | null;
  reply_to_id: string | null;
  metadata: Json | null;
  client_id: string | null;
  edited_at: string | null;
  deleted_at: string | null;
  created_at: string;
}

function makeClientId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** §1e — the quote for an optimistic reply, built from the replied message. */
export function buildReplyPreview(m: ThreadMessage): ReplyPreview {
  return {
    id: m.id,
    body: (m.body ?? '').slice(0, 120),
    type: m.type,
    deleted: false,
    sender_actor_type: m.sender_actor_type,
    sender_actor_id: m.sender_actor_id,
    sender_name: m.sender_name,
  };
}

export function useSendMessage(conversationId: string) {
  const actor = useMessagingActor();
  const queryClient = useQueryClient();

  // §1d — the optimistic sender_user_id is the signed-in user, never the actor.
  const userIdRef = useRef<string | null>(null);
  useEffect(() => {
    let alive = true;
    try {
      const p = supabase.auth?.getSession?.();
      if (p && typeof (p as Promise<unknown>).then === 'function') {
        (p as Promise<{ data?: { session?: { user?: { id?: string } } | null } }>)
          .then((r) => { if (alive) userIdRef.current = r?.data?.session?.user?.id ?? null; })
          .catch(() => undefined);
      }
    } catch { /* no auth in this environment */ }
    return () => { alive = false; };
  }, []);
  const selfUserId = () =>
    userIdRef.current ?? (actor?.actorType === 'personal' ? actor.actorId : '');

  const findMessage = useCallback(
    (id: string): ThreadMessage | null => {
      const data = queryClient.getQueryData<InfiniteData<ThreadMessage[], string | null>>(
        ['messaging', 'thread', conversationId],
      );
      for (const p of data?.pages ?? []) {
        const hit = p.find((m) => m.id === id);
        if (hit) return hit;
      }
      return getPendingMessages(conversationId).find((m) => m.id === id) ?? null;
    },
    [conversationId, queryClient],
  );

  const settle = useCallback(
    (clientId: string, data: unknown, error: { message?: string } | null) => {
      if (error || !data) {
        const refusal = refusalKeyOf(error?.message);
        updatePending(conversationId, clientId, { status: 'failed', refusal });
        return false;
      }
      const row = data as ServerMessageRow;
      updatePending(conversationId, clientId, {
        status: 'sent',
        serverId: row.id,
        refusal: null,
        message: {
          id: row.id,
          sender_user_id: row.sender_user_id,
          body: row.body,
          attachments: row.attachments,
          metadata: row.metadata,
          edited_at: row.edited_at,
          deleted_at: row.deleted_at,
          created_at: row.created_at,
        },
      });
      queryClient.invalidateQueries({ queryKey: ['messaging', 'thread', conversationId] });
      return true;
    },
    [conversationId, queryClient],
  );

  const doSendText = useCallback(
    (clientId: string, payload: SendPayload) =>
      enqueueSend(conversationId, async () => {
        if (!actor || !conversationId) return;
        const { data, error } = await supabase.rpc('msg_send', {
          p_conversation_id: conversationId,
          p_as_actor_type: actor.actorType,
          p_as_actor_id: actor.actorId,
          p_body: payload.body ?? undefined,
          p_type: payload.type ?? 'text',
          p_attachments: payload.attachments ?? undefined,
          p_reply_to_id: payload.replyToId ?? undefined,
          p_metadata: payload.metadata ?? undefined,
          p_client_id: clientId,
        });
        settle(clientId, data, error);
      }),
    [actor, conversationId, settle],
  );

  const doSendMedia = useCallback(
    (clientId: string, media: PendingMediaPayload) =>
      enqueueSend(conversationId, async () => {
        if (!actor || !conversationId) return;
        try {
          const att = await uploadMessageMedia({ conversationId, file: media.file, kind: media.kind });
          const { data, error } = await supabase.rpc('msg_send', {
            p_conversation_id: conversationId,
            p_as_actor_type: actor.actorType,
            p_as_actor_id: actor.actorId,
            p_body: media.body ?? undefined,
            p_type: media.kind,
            p_attachments: [att] as unknown as Json,
            p_client_id: clientId,
          });
          // The local preview stays until the fetched row replaces the entry.
          settle(clientId, data, error);
        } catch {
          updatePending(conversationId, clientId, { status: 'failed', refusal: null });
        }
      }),
    [actor, conversationId, settle],
  );

  const baseOptimistic = (clientId: string): ThreadMessage => ({
    id: `optimistic-${clientId}`,
    conversation_id: conversationId,
    client_id: clientId,
    sender_actor_type: actor!.actorType,
    sender_actor_id: actor!.actorId,
    sender_user_id: selfUserId(),
    sender_name: null,
    sender_avatar_url: null,
    sender_username: null,
    sender_verified: null,
    type: 'text',
    body: null,
    attachments: null,
    metadata: null,
    reply_to_id: null,
    reply_preview: null,
    edited_at: null,
    deleted_at: null,
    created_at: new Date().toISOString(),
    reactions: [],
    status: 'sending',
  });

  const send = useCallback(
    async (payload: SendPayload) => {
      if (!actor || !conversationId) throw new Error('No active actor or conversation');
      const clientId = makeClientId();
      const replied = payload.replyToId ? findMessage(payload.replyToId) : null;
      const optimistic: ThreadMessage = {
        ...baseOptimistic(clientId),
        type: payload.type ?? 'text',
        body: payload.body ?? null,
        attachments: payload.attachments ?? null,
        metadata: payload.metadata ?? null,
        reply_to_id: payload.replyToId ?? null,
        reply_preview: replied ? buildReplyPreview(replied) : null,
      };
      addPending(conversationId, { clientId, message: optimistic, payload: { kind: 'text', payload } });
      await doSendText(clientId, payload);
      return clientId;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [actor, conversationId, doSendText, findMessage],
  );

  const sendMedia = useCallback(
    async (params: { file: File | Blob; kind: 'image' | 'voice' | 'video'; body?: string | null }) => {
      if (!actor || !conversationId) throw new Error('No active actor or conversation');
      const clientId = makeClientId();
      const localUrl = URL.createObjectURL(params.file);
      const media: PendingMediaPayload = { kind: params.kind, file: params.file, body: params.body ?? null, localUrl };
      const optimisticAttachment: MessageAttachment = {
        path: '', kind: params.kind, localUrl, uploadStatus: 'uploading', w: null, h: null,
        // Brief 241: a video's size travels with its pending bubble, for the 50 MB line.
        ...(params.kind === 'video' ? { size: params.file.size } : {}),
      };
      const optimistic: ThreadMessage = {
        ...baseOptimistic(clientId),
        type: params.kind,
        body: params.body ?? null,
        attachments: [optimisticAttachment] as unknown as Json,
      };
      addPending(conversationId, { clientId, message: optimistic, payload: { kind: 'media', media } });
      await doSendMedia(clientId, media);
      return clientId;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [actor, conversationId, doSendMedia],
  );

  const retry = useCallback(
    async (clientId: string) => {
      if (!conversationId) return;
      const entry = getPendingEntry(conversationId, clientId);
      if (!entry || entry.status !== 'failed' || entry.refusal) return;
      updatePending(conversationId, clientId, { status: 'sending', refusal: null });
      if (entry.payload.kind === 'media') await doSendMedia(clientId, entry.payload.media);
      else await doSendText(clientId, entry.payload.payload as SendPayload);
    },
    [conversationId, doSendText, doSendMedia],
  );

  return { send, sendMedia, retry };
}
