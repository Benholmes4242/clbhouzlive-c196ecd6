/**
 * BRIEF_MESSAGES_ECHO_PALETTE §2.1 — EVERY ROW HAS A PREVIEW.
 *
 * WHAT THE AUDIT FOUND (reported because the brief asks whether the data exists
 * or whether nothing is stored):
 *
 *   THE DATA EXISTS. `msg_send` writes `conversations.last_message_preview` on
 *   every single send, and for a message with no text it writes a LABEL:
 *   'Photo' | 'Video' | 'Voice message' | 'Attachment'. So a media-only message
 *   already has a preview server-side.
 *
 *   THE BLANK ROWS ARE EMPTY THREADS. Every conversation in Ben's inbox with a
 *   NULL preview has ZERO messages — they are threads that were started and
 *   never spoken in. A row for a conversation with no messages is not a missing
 *   preview, it is a row that should not be in the list. `isSpeakableThread`
 *   below is what keeps them out.
 *
 *   Brief 158 §12: the sender now comes from get_inbox_last_senders; the
 *   prefix ("You: ", "Andrew: ") is threadRules.senderPrefix, passed here as
 *   the optional `sender` argument. The row renders the prefix apart from the
 *   preview text so search marks only the text.
 */

import type { InboxConversation } from '@/types/messaging';
import { senderPrefix, type LastSender } from './threadRules';

/** Server-written labels, mapped through i18n so they are not English-only. */
const SERVER_LABELS: Record<string, string> = {
  Photo: 'preview.photo',
  Video: 'preview.video',
  'Voice message': 'preview.voice',
  Attachment: 'preview.attachment',
  'Message deleted': 'preview.deleted',
};

/**
 * A thread has something to say. Threads with no messages are excluded from the
 * list entirely (§2.1) — the fix for a blank row is not inventing copy for it.
 */
export function isSpeakableThread(c: InboxConversation): boolean {
  return !!(c.last_message_preview && c.last_message_preview.trim().length > 0);
}

/**
 * Brief 159 §4a — the Messages count: conversations (not messages) with
 * unread, not muted, not archived and with a preview, matching
 * get_actor_dm_unread_counts and the app icon badge.
 */
export function unreadConversationCount(list: InboxConversation[] | null | undefined): number {
  return (list ?? []).filter(
    (c) => (c.unread_count ?? 0) > 0 && !c.is_muted && !c.is_archived && isSpeakableThread(c),
  ).length;
}

/**
 * The line a row exists to show. `translate` is i18next's `t` scoped to the
 * messaging namespace.
 */
export function resolvePreview(
  c: InboxConversation,
  translate: (key: string, opts?: Record<string, unknown>) => string,
  sender?: { sender: LastSender | null | undefined; selfActorType: string | null; selfActorId: string | null },
): string {
  const raw = (c.last_message_preview ?? '').trim();
  if (!raw) return translate('preview.empty', { defaultValue: 'No messages yet' });
  const key = SERVER_LABELS[raw];
  const text = key ? translate(key, { defaultValue: raw }) : raw;
  if (!sender) return text;
  const prefix = senderPrefix({ sender: sender.sender, preview: raw, isGroup: c.type === 'group', selfActorType: sender.selfActorType, selfActorId: sender.selfActorId, t: translate });
  return prefix + text;
}
