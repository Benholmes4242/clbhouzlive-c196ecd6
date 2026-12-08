/**
 * Reply target (Brief 127). Threads stay one level deep: replying to a reply
 * posts under its top-level parent and, unless the reply is the viewer's own,
 * addresses its author with an @mention (the comment_mention path notifies).
 */
import { serializeMention } from '@/lib/mentions/format';
import type { CommentV2 } from '../hooks/useCommentsV2';

export interface ReplyMention { entityType: 'user' | 'business'; entityId: string; display: string }
export interface ReplyTarget { id: string; displayName: string; mention?: ReplyMention }

export function replyTargetForComment(c: CommentV2): ReplyTarget {
  return { id: c.id, displayName: c.display_name };
}

export function replyTargetForReply(r: CommentV2, currentUserId: string | null): ReplyTarget {
  const id = r.parent_id ?? r.id;
  const isViewer = !!currentUserId && r.user_id === currentUserId;
  if (isViewer || !r.actor_id) return { id, displayName: r.display_name };
  return {
    id,
    displayName: r.display_name,
    mention: { entityType: r.actor_type === 'business' ? 'business' : 'user', entityId: r.actor_id, display: r.display_name },
  };
}

/** The exact text inserted for a mention: markup plus one space. */
export function mentionPrefill(m: ReplyMention): string {
  return `${serializeMention(m)} `;
}

/**
 * Next composer text when the reply target changes. An untouched inserted
 * mention is cleared; typed text is left alone; a new mention is prepended
 * unless its markup is already present.
 */
export function nextReplyText(text: string, prevInserted: string | null, next: ReplyTarget | null): { text: string; inserted: string | null } {
  let out = text;
  if (prevInserted && out === prevInserted) out = '';
  if (next?.mention) {
    const markup = serializeMention(next.mention);
    if (!out.includes(markup)) {
      const pre = mentionPrefill(next.mention);
      out = pre + out;
      return { text: out, inserted: out === pre ? pre : null };
    }
    return { text: out, inserted: null };
  }
  return { text: out, inserted: null };
}
