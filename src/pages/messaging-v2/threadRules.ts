/**
 * Brief 158 — pure thread rules: day lines, runs, albums, the meta line under
 * a run, the Seen line, the message menu, typing copy, the inbox prefix and
 * search marking. No React, no Supabase: every rule here is testable alone.
 * Copy goes through the caller's `t` with a defaultValue on every key.
 */
import type { ThreadMessage, MessageAttachment } from '@/types/messaging';

export type T = (key: string, opts?: Record<string, unknown>) => string;

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Local calendar-day key. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** §4 "Today", "Yesterday", weekday within 6 days, else "Tuesday 14 Oct" (+ year when not this year). */
export function dayLabel(date: Date, now: Date, t?: T): string {
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days === 0) return t ? t('day.today', { defaultValue: 'Today' }) : 'Today';
  if (days === 1) return t ? t('day.yesterday', { defaultValue: 'Yesterday' }) : 'Yesterday';
  const weekday = WEEKDAYS[date.getDay()];
  if (days > 1 && days <= 6) return weekday;
  const base = `${weekday} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === now.getFullYear() ? base : `${base} ${date.getFullYear()}`;
}

export function hhmm(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export interface RunFlags {
  isFirstOfRun: boolean;
  isLastOfRun: boolean;
  isOutgoing: boolean;
  /** First message of its local calendar day: draws the day line above. */
  startsDay: boolean;
}

export const RUN_GAP_MS = 5 * 60 * 1000;

function sameRun(a: ThreadMessage, b: ThreadMessage): boolean {
  if (a.type === 'system' || b.type === 'system') return false;
  const ta = new Date(a.created_at);
  const tb = new Date(b.created_at);
  return (
    a.sender_actor_type === b.sender_actor_type &&
    a.sender_actor_id === b.sender_actor_id &&
    Math.abs(tb.getTime() - ta.getTime()) < RUN_GAP_MS &&
    dayKey(ta) === dayKey(tb)
  );
}

/** Runs by sender within five minutes, broken when the calendar day changes. */
export function computeRuns(
  messages: ThreadMessage[],
  selfActorType: string | null,
  selfActorId: string | null,
): { flags: RunFlags[]; lastOutgoingIndex: number } {
  const flags: RunFlags[] = [];
  let lastOutgoingIndex = -1;
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    const prev = i > 0 ? messages[i - 1] : null;
    const next = i < messages.length - 1 ? messages[i + 1] : null;
    const isOutgoing = m.sender_actor_type === selfActorType && m.sender_actor_id === selfActorId;
    flags.push({
      isFirstOfRun: !prev || !sameRun(prev, m),
      isLastOfRun: !next || !sameRun(m, next),
      isOutgoing,
      startsDay: !prev || dayKey(new Date(prev.created_at)) !== dayKey(new Date(m.created_at)),
    });
    if (isOutgoing && m.deleted_at == null && m.type !== 'system') lastOutgoingIndex = i;
  }
  return { flags, lastOutgoingIndex };
}

export function attachmentsOf(m: ThreadMessage): MessageAttachment[] {
  return Array.isArray(m.attachments) ? (m.attachments as unknown as MessageAttachment[]).filter(Boolean) : [];
}

/** Image-only: images and nothing else — no body, no reply, not deleted. */
export function isImageOnly(m: ThreadMessage): boolean {
  if (m.deleted_at != null || m.reply_to_id || m.reply_preview || m.body?.trim()) return false;
  const atts = attachmentsOf(m);
  return atts.length > 0 && atts.every((a) => a.kind === 'image');
}

export const ALBUM_WINDOW_MS = 60_000;

/**
 * Consecutive image-only messages from one sender, each within 60s of the
 * previous, become one album. Returns groups of indices into `messages`.
 */
export function groupAlbums(messages: ThreadMessage[]): number[][] {
  const groups: number[][] = [];
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    const last = groups[groups.length - 1];
    const prevIdx = last ? last[last.length - 1] : -1;
    const prev = prevIdx === i - 1 ? messages[prevIdx] : null;
    if (
      prev && isImageOnly(prev) && isImageOnly(m) &&
      prev.sender_actor_type === m.sender_actor_type &&
      prev.sender_actor_id === m.sender_actor_id &&
      new Date(m.created_at).getTime() - new Date(prev.created_at).getTime() <= ALBUM_WINDOW_MS &&
      new Date(m.created_at).getTime() >= new Date(prev.created_at).getTime()
    ) {
      last.push(i);
    } else {
      groups.push([i]);
    }
  }
  return groups;
}

export interface AlbumCell { w: number; h: number; row: number; col: number; rowSpan: number; more?: number }

/** §4 album geometry for n photos (240 wide, gap 2). */
export function albumLayout(n: number): AlbumCell[] {
  if (n <= 1) return [{ w: 240, h: 320, row: 1, col: 1, rowSpan: 1 }];
  if (n === 2) return [0, 1].map((c) => ({ w: 119, h: 160, row: 1, col: c + 1, rowSpan: 1 }));
  if (n === 3) {
    return [
      { w: 119, h: 240, row: 1, col: 1, rowSpan: 2 },
      { w: 119, h: 119, row: 1, col: 2, rowSpan: 1 },
      { w: 119, h: 119, row: 2, col: 2, rowSpan: 1 },
    ];
  }
  const cells: AlbumCell[] = [0, 1, 2, 3].map((i) => ({ w: 119, h: 119, row: Math.floor(i / 2) + 1, col: (i % 2) + 1, rowSpan: 1 }));
  if (n > 4) cells[3] = { ...cells[3], more: n - 4 };
  return cells;
}

/** §4 the meta line under a run (and §11's Seen line for your last sent). */
export function metaLine(opts: {
  message: ThreadMessage;
  isOutgoing: boolean;
  isLastOfRun: boolean;
  /** Your last non-deleted sent message. */
  isLastSent: boolean;
  /** §11 finished Seen line; absent falls back to "Sent hh:mm". */
  seenLine?: string | null;
  t: T;
}): { kind: 'failed' | 'refused' | 'text'; text: string } | null {
  const { message: m, isOutgoing, isLastOfRun, isLastSent, seenLine, t } = opts;
  if (m.deleted_at != null || m.type === 'system') {
    if (!isLastOfRun || m.type === 'system') return null;
    return { kind: 'text', text: hhmm(m.created_at) };
  }
  if (isOutgoing && m.status === 'failed' && m.refusal) {
    return { kind: 'refused', text: `${t('bubble.notSentPrefix', { defaultValue: 'Not sent' })} · ${refusalText(m.refusal, t)}` };
  }
  if (isOutgoing && m.status === 'failed') return { kind: 'failed', text: t('bubble.notSent', { defaultValue: 'Not sent · Tap to retry' }) };
  if (isOutgoing && m.status === 'sending') return { kind: 'text', text: t('bubble.sending', { defaultValue: 'Sending…' }) };
  const edited = t('bubble.edited', { defaultValue: 'Edited' });
  if (!isLastOfRun) return m.edited_at ? { kind: 'text', text: edited } : null;
  const time = hhmm(m.created_at);
  let base = time;
  if (isOutgoing && isLastSent) {
    base = seenLine || t('bubble.sentAt', { time, defaultValue: `Sent ${time}` });
  }
  return { kind: 'text', text: m.edited_at ? `${base} · ${edited}` : base };
}

export interface ReadRow {
  actor_type: string;
  actor_id: string;
  name: string | null;
  last_read_message_id: string | null;
  last_read_message_at: string | null;
  last_read_at: string | null;
}

/** §11 the line under your last sent message, or null for "Sent hh:mm". */
export function seenLine(opts: {
  message: Pick<ThreadMessage, 'id' | 'created_at'>;
  reads: ReadRow[] | null | undefined;
  selfActorType: string | null;
  selfActorId: string | null;
  isGroup: boolean;
  t: T;
}): string | null {
  const { message, reads, selfActorType, selfActorId, isGroup, t } = opts;
  if (!reads) return null;
  const others = reads.filter((r) => !(r.actor_type === selfActorType && r.actor_id === selfActorId));
  const created = new Date(message.created_at).getTime();
  const seen = others.filter(
    (r) =>
      r.last_read_message_id === message.id ||
      (r.last_read_message_at != null && new Date(r.last_read_message_at).getTime() >= created),
  );
  if (seen.length === 0) return null;
  if (!isGroup) {
    const r = seen[0];
    if (!r.last_read_at) return t('bubble.seen', { defaultValue: 'Seen' });
    const time = hhmm(r.last_read_at);
    return t('bubble.seenAt', { time, defaultValue: `Seen ${time}` });
  }
  if (others.length > 0 && seen.length === others.length) return t('bubble.seenByAll', { defaultValue: 'Seen by everyone' });
  const ordered = seen.slice().sort((a, b) => {
    if (!a.last_read_at && !b.last_read_at) return 0;
    if (!a.last_read_at) return 1;
    if (!b.last_read_at) return -1;
    return new Date(a.last_read_at).getTime() - new Date(b.last_read_at).getTime();
  });
  const first = (r: ReadRow) => (r.actor_type === 'business' ? (r.name ?? '') : (r.name ?? '').trim().split(/\s+/)[0] ?? '');
  const [a, b] = ordered.map(first);
  if (ordered.length === 1) return t('bubble.seenByOne', { a, defaultValue: `Seen by ${a}` });
  if (ordered.length === 2) return t('bubble.seenByTwo', { a, b, defaultValue: `Seen by ${a} and ${b}` });
  const count = ordered.length - 2;
  return t(count === 1 ? 'bubble.seenByMore_one' : 'bubble.seenByMore_other', {
    a, b, count,
    defaultValue: `Seen by ${a}, ${b} and ${count} ${count === 1 ? 'other' : 'others'}`,
  });
}

export type MenuItem = 'reply' | 'copy' | 'edit' | 'delete' | 'hide' | 'report' | 'retry' | 'remove';

/** Brief 159 §1f — the reason line for a refused send. */
export function refusalText(key: NonNullable<ThreadMessage['refusal']>, t: T): string {
  switch (key) {
    case 'blocked': return t('refusal.blocked', { defaultValue: "You can't message this person" });
    case 'standards': return t('refusal.standards', { defaultValue: 'This breaks our community standards' });
    case 'clubChecking': return t('refusal.clubChecking', { defaultValue: 'This club is still being checked' });
    case 'notMember': return t('refusal.notMember', { defaultValue: "You're no longer in this conversation" });
  }
}

/** Brief 159 §1g — an optimistic (not yet stored) message. */
export function isOptimisticMessage(m: Pick<ThreadMessage, 'id' | 'status'>): boolean {
  return (typeof m.id === 'string' && m.id.startsWith('optimistic-')) || m.status === 'sending' || m.status === 'failed';
}

/** §5 the message menu; empty for deleted and system messages. */
export function menuItems(m: ThreadMessage, isOutgoing: boolean): MenuItem[] {
  if (m.deleted_at != null || m.type === 'system') return [];
  const hasBody = !!m.body?.trim();
  // Brief 159 §1g — sending: no menu; failed: Copy / Retry / Remove only.
  if (m.status === 'sending') return [];
  if (m.status === 'failed') {
    const items: MenuItem[] = [];
    if (hasBody) items.push('copy');
    if (!m.refusal) items.push('retry');
    items.push('remove');
    return items;
  }
  if (typeof m.id === 'string' && m.id.startsWith('optimistic-')) return hasBody ? ['copy'] : [];
  if (isOutgoing) {
    const items: MenuItem[] = ['reply'];
    if (hasBody) items.push('copy');
    if (m.type === 'text') items.push('edit');
    items.push('delete');
    return items;
  }
  const items: MenuItem[] = ['reply'];
  if (hasBody) items.push('copy');
  items.push('report', 'hide');
  return items;
}

export const QUICK_REACTIONS = ['👍', '❤️', '😂', '👏', '🔥', '⛳'] as const;

/** §5 the + grid: 48 common emoji. */
export const EMOJI_GRID = [
  '👍', '❤️', '😂', '👏', '🔥', '⛳', '😀', '😃',
  '😄', '😁', '😅', '🤣', '😊', '😇', '🙂', '😉',
  '😍', '🥰', '😘', '😎', '🤩', '🥳', '🤔', '🤨',
  '😐', '😏', '😬', '😮', '😢', '😭', '😤', '😡',
  '🙏', '💪', '🙌', '👊', '🤝', '👌', '✌️', '🤞',
  '💯', '🎉', '🏆', '🥇', '🏌️', '🍺', '☀️', '🌧️',
] as const;

/** §4 typing copy for the people currently typing. */
export function typingLine(names: string[], t: T): string | null {
  const first = names.map((n) => (n ?? '').trim().split(/\s+/)[0] || n);
  if (first.length === 0) return null;
  if (first.length === 1) return t('typing.one', { name: first[0], defaultValue: `${first[0]} is typing…` });
  if (first.length === 2) return t('typing.two', { a: first[0], b: first[1], defaultValue: `${first[0]} and ${first[1]} are typing…` });
  return t('typing.many', { defaultValue: 'Several people are typing…' });
}

/** §2 split text at the first case-insensitive match. */
export function splitFirstMatch(text: string, query: string): { before: string; match: string; after: string } | null {
  const q = query.trim();
  if (!q) return null;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return null;
  return { before: text.slice(0, i), match: text.slice(i, i + q.length), after: text.slice(i + q.length) };
}

/** §2 the Unread chip's figure. */
export function unreadChipValue(rows: { unread_count: number }[]): number | null {
  const n = rows.filter((r) => (r.unread_count ?? 0) > 0).length;
  return n > 0 ? n : null;
}

/** §2 count pill colours: INK on BLACK, or muted #26262D with INK_2. */
export function countPillColors(muted: boolean): { background: string; color: string } {
  return muted ? { background: '#26262D', color: '#A9B4C0' } : { background: '#F8FAFC', color: '#0A0A0C' };
}

export interface LastSender {
  sender_actor_type: string;
  sender_actor_id: string;
  sender_name: string | null;
  /** Brief 165 §1c — the last line is a group event line (no prefix). */
  is_system?: boolean;
  /** Brief 165 §1c — the viewer's own group line, already worded with You. */
  you_line?: string | null;
}

/**
 * Brief 165 §1a — the viewer's own group event lines read "You …". The event
 * name is the whole trimmed sender_name for a business, or its first word for
 * a person; a body that does not start with it (a renamed sender) stays as is.
 */
export function youLine(
  body: string,
  sender: { sender_actor_type: string; sender_actor_id?: string | null; sender_name: string | null },
  self: { actorType: string; actorId: string } | null | undefined,
): string {
  if (!self) return body;
  if (sender.sender_actor_type !== self.actorType || sender.sender_actor_id !== self.actorId) return body;
  const trimmed = (sender.sender_name ?? '').trim();
  const name = sender.sender_actor_type === 'business' ? trimmed : trimmed.split(/\s+/)[0] ?? '';
  if (!name || !body.startsWith(`${name} `)) return body;
  return `You ${body.slice(name.length + 1)}`;
}

/** §12 the inbox prefix ("You: ", "Andrew: " or none). */
export function senderPrefix(opts: {
  sender: LastSender | null | undefined;
  preview: string;
  isGroup: boolean;
  selfActorType: string | null;
  selfActorId: string | null;
  t: T;
}): string {
  const { sender, preview, isGroup, selfActorType, selfActorId, t } = opts;
  if (!sender) return '';
  if (sender.is_system) return '';
  if (preview.trim() === 'Message deleted' || preview === t('preview.deleted', { defaultValue: 'Message deleted' })) return '';
  if (sender.sender_actor_type === selfActorType && sender.sender_actor_id === selfActorId) {
    return t('preview.you', { defaultValue: 'You: ' });
  }
  if (!isGroup) return '';
  const first = (sender.sender_name ?? '').trim().split(/\s+/)[0];
  return first ? `${first}: ` : '';
}
