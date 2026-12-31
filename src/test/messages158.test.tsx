/** Brief 158 — Messages: rules, menu, composer modes, Seen and inbox prefix. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ThreadMessage, InboxConversation } from '@/types/messaging';

const h = vi.hoisted(() => ({ rpc: vi.fn(async () => ({ data: null, error: null })), send: vi.fn(), sendMedia: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ SUPABASE_URL: 'http://localhost', supabase: { rpc: h.rpc, from: vi.fn(() => ({ select: vi.fn(() => ({ in: vi.fn(async () => ({ data: [], error: null })), eq: vi.fn(async () => ({ data: [], error: null })) })) })), auth: { getSession: vi.fn(async () => ({ data: { session: null } })), onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })) }, channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis(), send: vi.fn() })), removeChannel: vi.fn() } }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => ({ actorType: 'personal', actorId: 'me' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/hooks/messaging/useSignedUrl', () => ({ useSignedUrl: () => ({ url: 'blob:x', loading: false, error: null }), getSignedUrl: vi.fn() }));
vi.mock('@/hooks/messaging/useSendMessage', () => ({ useSendMessage: () => ({ send: h.send, sendMedia: h.sendMedia, retry: vi.fn() }) }));
vi.mock('@/hooks/messaging/useKeyboardHeight', () => ({ useKeyboardHeight: () => 0 }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useAllScores: () => ({ data: [] }) }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));

import {
  dayLabel, groupAlbums, albumLayout, computeRuns, metaLine, menuItems, typingLine, splitFirstMatch,
  unreadChipValue, countPillColors, seenLine, senderPrefix, type ReadRow,
} from '@/pages/messaging-v2/threadRules';
import { MessageBubble } from '@/pages/messaging-v2/MessageBubble';
import { MessageActionsMenu } from '@/pages/messaging-v2/MessageActionsMenu';
import { Composer } from '@/pages/messaging-v2/Composer';
import { VoiceNote } from '@/pages/messaging-v2/VoiceNote';
import { ConversationRow } from '@/pages/messaging-v2/ConversationRow';
import { resolvePreview } from '@/pages/messaging-v2/messagePreview';
import { useMessageActions } from '@/hooks/messaging/useMessageActions';

const t = (_k: string, o?: Record<string, unknown>) => (o?.defaultValue as string) ?? '';
afterEach(() => { cleanup(); h.rpc.mockClear(); h.send.mockClear(); vi.useRealTimers(); });

const msg = (over: Partial<ThreadMessage> = {}): ThreadMessage => ({
  id: 'm1', conversation_id: 'c1', sender_actor_type: 'personal', sender_actor_id: 'me', sender_user_id: 'me',
  sender_name: 'Ben Jones', sender_avatar_url: null, sender_username: 'ben', sender_verified: null, type: 'text',
  body: 'Hello', attachments: null, metadata: null, reply_to_id: null, reply_preview: null, edited_at: null,
  deleted_at: null, created_at: '2026-12-11T08:50:00', reactions: [], status: 'sent', ...over,
});
const img = (id: string, at: string, over: Partial<ThreadMessage> = {}) => msg({ id, body: null, type: 'image', created_at: at, attachments: [{ path: `p/${id}`, kind: 'image' }] as never, ...over });
const wrap = (ui: React.ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider>);

describe('dayLabel', () => {
  const now = new Date(2026, 11, 11, 15, 0);
  it('today', () => expect(dayLabel(new Date(2026, 11, 11, 7), now)).toBe('Today'));
  it('yesterday', () => expect(dayLabel(new Date(2026, 11, 10, 23), now)).toBe('Yesterday'));
  it('weekday within six days', () => expect(dayLabel(new Date(2026, 11, 7, 9), now)).toBe('Monday'));
  it('date beyond six days', () => expect(dayLabel(new Date(2026, 9, 14, 9), now)).toBe('Wednesday 14 Oct'));
  it('other year carries the year', () => expect(dayLabel(new Date(2025, 9, 14, 9), now)).toBe('Tuesday 14 Oct 2025'));
});

describe('groupAlbums', () => {
  it('groups image-only messages from one sender within 60 seconds', () => {
    const list = [img('a', '2026-12-11T08:00:00'), img('b', '2026-12-11T08:00:50'), img('c', '2026-12-11T08:01:40')];
    expect(groupAlbums(list)).toEqual([[0, 1, 2]]);
  });
  it('breaks past 60 seconds and on another sender', () => {
    expect(groupAlbums([img('a', '2026-12-11T08:00:00'), img('b', '2026-12-11T08:01:01')])).toEqual([[0], [1]]);
    expect(groupAlbums([img('a', '2026-12-11T08:00:00'), img('b', '2026-12-11T08:00:10', { sender_actor_id: 'x' })])).toEqual([[0], [1]]);
  });
  it('a body, a reply or a deleted message breaks the album', () => {
    const base = img('a', '2026-12-11T08:00:00');
    expect(groupAlbums([base, img('b', '2026-12-11T08:00:05', { body: 'look' })])).toEqual([[0], [1]]);
    expect(groupAlbums([base, img('b', '2026-12-11T08:00:05', { reply_to_id: 'z' })])).toEqual([[0], [1]]);
    expect(groupAlbums([base, img('b', '2026-12-11T08:00:05', { deleted_at: '2026-12-11T08:01:00' })])).toEqual([[0], [1]]);
  });
  it('layouts for 2, 3, 4 and 6 photos', () => {
    expect(albumLayout(2).map((c) => [c.w, c.h])).toEqual([[119, 160], [119, 160]]);
    expect(albumLayout(3).map((c) => [c.w, c.h, c.rowSpan])).toEqual([[119, 240, 2], [119, 119, 1], [119, 119, 1]]);
    expect(albumLayout(4).every((c) => c.w === 119 && c.h === 119 && !c.more)).toBe(true);
    const six = albumLayout(6);
    expect(six).toHaveLength(4);
    expect(six[3].more).toBe(2);
  });
});

describe('computeRuns', () => {
  it('breaks a run at midnight', () => {
    const list = [msg({ id: 'a', created_at: '2026-12-10T23:58:00' }), msg({ id: 'b', created_at: '2026-12-11T00:01:00' })];
    const { flags } = computeRuns(list, 'personal', 'me');
    expect(flags[0].isLastOfRun).toBe(true);
    expect(flags[1].isFirstOfRun).toBe(true);
    expect(flags[1].startsDay).toBe(true);
  });
});

describe('metaLine', () => {
  const base = { isOutgoing: true, isLastOfRun: true, isLastSent: true, t };
  it('sending', () => expect(metaLine({ ...base, message: msg({ status: 'sending' }) })?.text).toBe('Sending…'));
  it('failed', () => expect(metaLine({ ...base, message: msg({ status: 'failed' }) })).toEqual({ kind: 'failed', text: 'Not sent · Tap to retry' }));
  it('edited last of run', () => expect(metaLine({ ...base, isLastSent: false, message: msg({ edited_at: '2026-12-11T09:00:00' }) })?.text).toBe('08:50 · Edited'));
  it('edited, not last of run', () => expect(metaLine({ ...base, isLastOfRun: false, message: msg({ edited_at: '2026-12-11T09:00:00' }) })?.text).toBe('Edited'));
  it('your last sent reads Sent hh:mm', () => expect(metaLine({ ...base, message: msg() })?.text).toBe('Sent 08:50'));
});

describe('menuItems', () => {
  it('yours: text vs photo', () => {
    expect(menuItems(msg(), true)).toEqual(['reply', 'copy', 'edit', 'delete']);
    expect(menuItems(img('p', '2026-12-11T08:00:00'), true)).toEqual(['reply', 'delete']);
  });
  it('theirs', () => expect(menuItems(msg({ sender_actor_id: 'x' }), false)).toEqual(['reply', 'copy', 'report', 'hide']));
  it('deleted and system have none', () => {
    expect(menuItems(msg({ deleted_at: '2026-12-11T09:00:00' }), true)).toEqual([]);
    expect(menuItems(msg({ type: 'system' }), false)).toEqual([]);
  });
});

describe('reactions', () => {
  const Harness: React.FC<{ m: ThreadMessage }> = ({ m }) => {
    const { toggleReaction } = useMessageActions('c1', { actorType: 'personal', actorId: 'me' }, 'me');
    return <MessageBubble message={m} isOutgoing={false} isFirstOfRun isLastOfRun showTicks={false} selfActor={{ actorType: 'personal', actorId: 'me' }} onToggleReaction={(x, e) => void toggleReaction(x, e)} />;
  };
  it('tapping a chip you gave calls msg_unreact; another calls msg_react, both with the actor', async () => {
    const m = msg({ sender_actor_id: 'x', reactions: [{ emoji: '👍', actor_type: 'personal', actor_id: 'me', user_id: 'me' }, { emoji: '🔥', actor_type: 'personal', actor_id: 'x', user_id: 'x' }] });
    const { container } = wrap(<Harness m={m} />);
    await act(async () => { fireEvent.click(container.querySelector('[data-reaction-chip="👍"]')!); });
    expect(h.rpc).toHaveBeenLastCalledWith('msg_unreact', { p_message_id: 'm1', p_emoji: '👍', p_as_actor_type: 'personal', p_as_actor_id: 'me' });
    await act(async () => { fireEvent.click(container.querySelector('[data-reaction-chip="🔥"]')!); });
    expect(h.rpc).toHaveBeenLastCalledWith('msg_react', { p_message_id: 'm1', p_emoji: '🔥', p_as_actor_type: 'personal', p_as_actor_id: 'me' });
  });
});

describe('message menu', () => {
  it('Delete needs two taps', () => {
    const onAction = vi.fn();
    render(<MessageActionsMenu rect={{ top: 300, left: 100, width: 200, height: 40 }} isOutgoing items={['reply', 'delete']} myEmoji={[]} preview={null} onClose={vi.fn()} onReact={vi.fn()} onAction={onAction} />);
    const del = document.querySelector<HTMLElement>('[data-menu-item="delete"]')!;
    fireEvent.click(del);
    expect(onAction).not.toHaveBeenCalled();
    expect(del.textContent).toContain('Tap again to delete');
    fireEvent.click(del);
    expect(onAction).toHaveBeenCalledWith('delete');
  });
  it('Edit calls msg_edit with the new body', async () => {
    let edit: ((id: string, body: string) => Promise<boolean>) | null = null;
    const Probe = () => { edit = useMessageActions('c1', { actorType: 'personal', actorId: 'me' }, 'me').editMessage; return null; };
    wrap(<Probe />);
    await act(async () => { await edit!('m1', 'New words'); });
    expect(h.rpc).toHaveBeenCalledWith('msg_edit', { p_message_id: 'm1', p_body: 'New words', p_as_actor_type: 'personal', p_as_actor_id: 'me' });
  });
});

describe('composer reply mode', () => {
  it('passes replyToId and clears the mode', async () => {
    const onCancel = vi.fn();
    wrap(<Composer conversationId="c1" mode={{ kind: 'reply', message: msg({ id: 'q1', sender_actor_id: 'x' }), name: 'Thomas' }} onCancelMode={onCancel} />);
    fireEvent.change(screen.getByPlaceholderText('Message'), { target: { value: 'Agreed' } });
    await act(async () => { fireEvent.click(document.querySelector('[data-send-ready="true"]')!); });
    expect(h.send).toHaveBeenCalledWith({ body: 'Agreed', replyToId: 'q1' });
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('typing, chips, pills and search', () => {
  it('typing line for one, two and three', () => {
    expect(typingLine(['Thomas Muchmore'], t)).toBe('Thomas is typing…');
    expect(typingLine(['Andrew A', 'Thomas T'], t)).toBe('Andrew and Thomas are typing…');
    expect(typingLine(['A', 'B', 'C'], t)).toBe('Several people are typing…');
  });
  it('the Unread chip counts threads with unread', () => {
    expect(unreadChipValue([{ unread_count: 3 }, { unread_count: 0 }, { unread_count: 1 }])).toBe(2);
    expect(unreadChipValue([{ unread_count: 0 }])).toBeNull();
  });
  it('the muted count pill is #26262D with INK_2', () => {
    expect(countPillColors(true)).toEqual({ background: '#26262D', color: '#A9B4C0' });
    expect(countPillColors(false)).toEqual({ background: '#F8FAFC', color: '#0A0A0C' });
  });
  it('search wraps only the first occurrence', () => {
    expect(splitFirstMatch('Tom and tom', 'tom')).toEqual({ before: '', match: 'Tom', after: ' and tom' });
  });
});

describe('message types', () => {
  it('a system message renders with no bubble', () => {
    const { container } = wrap(<MessageBubble message={msg({ type: 'system', body: 'Andrew added Thomas' })} isOutgoing={false} isFirstOfRun isLastOfRun showTicks={false} />);
    expect(container.querySelector('[data-system-message]')?.textContent).toBe('Andrew added Thomas');
    expect(container.querySelector('[data-bubble]')).toBeNull();
  });
  it('the voice note uses INK, not the old dark ink', () => {
    const { container } = render(<VoiceNote attachment={{ path: 'v', kind: 'voice', duration: 7 }} isOutgoing={false} />);
    const btn = container.querySelector('button')!;
    expect(btn.style.background).toBe('rgb(248, 250, 252)');
    expect(container.innerHTML).not.toMatch(/31, 36, 40|#1F2428/i);
  });
});

describe('Seen (§11)', () => {
  const m = { id: 'm9', created_at: '2026-12-11T08:50:00' };
  const row = (over: Partial<ReadRow>): ReadRow => ({ actor_type: 'personal', actor_id: 'x', name: 'Andrew Smith', last_read_message_id: null, last_read_message_at: null, last_read_at: '2026-12-11T08:51:00', ...over });
  const me = row({ actor_id: 'me', name: 'Ben', last_read_message_id: 'm9' });
  const run = (reads: ReadRow[] | null, isGroup = false, self: [string, string] = ['personal', 'me']) => seenLine({ message: m, reads, selfActorType: self[0], selfActorId: self[1], isGroup, t });
  it('direct: seen by id', () => expect(run([me, row({ last_read_message_id: 'm9' })])).toBe('Seen 08:51'));
  it('direct: seen by a later read', () => expect(run([me, row({ last_read_message_at: '2026-12-11T09:00:00' })])).toBe('Seen 08:51'));
  it('direct: not seen falls back to Sent', () => {
    expect(run([me, row({ last_read_message_at: '2026-12-11T08:00:00' })])).toBeNull();
    expect(metaLine({ message: msg(), isOutgoing: true, isLastOfRun: true, isLastSent: true, seenLine: null, t })?.text).toBe('Sent 08:50');
  });
  it('direct: null last_read_at reads Seen', () => expect(run([me, row({ last_read_message_id: 'm9', last_read_at: null })])).toBe('Seen'));
  const group = (n: number, seenCount: number) => [me, ...Array.from({ length: n }, (_, i) => row({ actor_id: `g${i}`, name: ['Andrew A', 'Thomas T', 'Simon S', 'Gary G', 'Lloyd L', 'Nick N'][i], last_read_message_id: i < seenCount ? 'm9' : null, last_read_at: `2026-12-11T08:5${i}:00` }))];
  it('group: one', () => expect(run(group(3, 1), true)).toBe('Seen by Andrew'));
  it('group: two', () => expect(run(group(3, 2), true)).toBe('Seen by Andrew and Thomas'));
  it('group: three', () => expect(run(group(4, 3), true)).toBe('Seen by Andrew, Thomas and 1 other'));
  it('group: five', () => expect(run(group(6, 5), true)).toBe('Seen by Andrew, Thomas and 3 others'));
  it('group: everyone', () => expect(run(group(3, 3), true)).toBe('Seen by everyone'));
  it('your own actor is excluded, also as a business', () => {
    expect(run([me])).toBeNull();
    const biz = row({ actor_type: 'business', actor_id: 'club', name: 'The Club', last_read_message_id: 'm9' });
    expect(run([biz, row({ actor_id: 'me', last_read_message_at: null, last_read_message_id: null })], false, ['business', 'club'])).toBeNull();
  });
  it('sending and failed still win over Seen', () => {
    expect(metaLine({ message: msg({ status: 'sending' }), isOutgoing: true, isLastOfRun: true, isLastSent: true, seenLine: 'Seen 08:51', t })?.text).toBe('Sending…');
    expect(metaLine({ message: msg({ status: 'failed' }), isOutgoing: true, isLastOfRun: true, isLastSent: true, seenLine: 'Seen 08:51', t })?.kind).toBe('failed');
  });
  it('a reads error (no data) keeps Sent', () => expect(run(null)).toBeNull());
});

describe('inbox sender prefix (§12)', () => {
  const conv = (over: Partial<InboxConversation> = {}): InboxConversation => ({ conversation_id: 'c1', type: 'group', title: 'Worplesdon four-ball', avatar_url: null, last_message_at: '2026-12-11T14:32:00', last_message_preview: 'Same time Saturday?', unread_count: 0, is_muted: false, is_archived: false, my_role: 'member', participants: [], ...over });
  const p = (sender: Parameters<typeof senderPrefix>[0]['sender'], c = conv()) => resolvePreview(c, t, { sender, selfActorType: 'personal', selfActorId: 'me' });
  it('you', () => expect(p({ sender_actor_type: 'personal', sender_actor_id: 'me', sender_name: 'Ben' })).toBe('You: Same time Saturday?'));
  it('group other', () => expect(p({ sender_actor_type: 'personal', sender_actor_id: 'a', sender_name: 'Andrew Smith' })).toBe('Andrew: Same time Saturday?'));
  it('direct other has none', () => expect(p({ sender_actor_type: 'personal', sender_actor_id: 'a', sender_name: 'Andrew' }, conv({ type: 'direct' }))).toBe('Same time Saturday?'));
  it('Message deleted has none', () => expect(p({ sender_actor_type: 'personal', sender_actor_id: 'me', sender_name: 'Ben' }, conv({ last_message_preview: 'Message deleted' }))).toBe('Message deleted'));
  it('missing sender has none', () => expect(p(null)).toBe('Same time Saturday?'));
  it('loading has none and search does not match the prefix', () => {
    const { container, rerender } = wrap(<ConversationRow conversation={conv()} sender={null} query="you" />);
    expect(container.querySelector('[data-row-preview]')?.textContent).toBe('Same time Saturday?');
    rerender(<QueryClientProvider client={new QueryClient()}><MemoryRouter><ConversationRow conversation={conv()} sender={{ sender_actor_type: 'personal', sender_actor_id: 'me', sender_name: 'Ben' }} query="you" /></MemoryRouter></QueryClientProvider>);
    const preview = container.querySelector('[data-row-preview]')!;
    expect(preview.textContent).toBe('You: Same time Saturday?');
    expect(preview.querySelector('[data-search-match]')).toBeNull();
  });
});
