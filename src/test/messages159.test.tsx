/** Brief 159 — Messages audit fixes: sending, thread, archive, counts, Details, push. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { InboxConversation, ThreadMessage } from '@/types/messaging';

type RpcResult = { data: unknown; error: { message: string } | null };
const h = vi.hoisted(() => ({
  rpc: vi.fn(async (_name: string, _args?: Record<string, unknown>): Promise<RpcResult> => ({ data: null, error: null })),
  toastFn: vi.fn(),
  toastError: vi.fn(),
  thread: null as null | Record<string, unknown>,
  conversations: [] as unknown[],
  ground: null as unknown,
  detail: null as unknown,
  keyboard: 0,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ SUPABASE_URL: 'http://localhost', supabase: { rpc: h.rpc, from: vi.fn(() => ({ select: vi.fn(() => ({ in: vi.fn(async () => ({ data: [], error: null })), eq: vi.fn(async () => ({ data: [], error: null })) })) })), auth: { getSession: vi.fn(async () => ({ data: { session: { user: { id: 'user-1' } } } })), onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })) }, channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis(), send: vi.fn() })), removeChannel: vi.fn() } }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(h.toastFn, { error: h.toastError, success: vi.fn(), message: vi.fn() }) }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => ({ actorType: 'business', actorId: 'biz-1' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'user-1' } }) }));
vi.mock('@/hooks/messaging/useSignedUrl', () => ({ useSignedUrl: () => ({ url: 'blob:x', loading: false, error: null }), getSignedUrl: vi.fn() }));
vi.mock('@/hooks/messaging/useKeyboardHeight', () => ({ useKeyboardHeight: () => h.keyboard }));
vi.mock('@/hooks/messaging/uploadMessageMedia', () => ({ uploadMessageMedia: vi.fn(async () => ({ path: 'p/1', kind: 'image' })) }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ gateGuestActionNow: () => false }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useAllScores: () => ({ data: [] }), useFriendLeaderboard: () => ({ data: [] }) }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/hooks/messaging/useThread', async (orig) => {
  const a = await orig<typeof import('@/hooks/messaging/useThread')>();
  return { useThread: (id: string | null) => (h.thread ? h.thread : a.useThread(id)) };
});
vi.mock('@/hooks/messaging/useConversations', () => ({ useConversations: () => ({ conversations: h.conversations, isLoading: false, error: null, refetch: vi.fn(), hasActor: true }) }));
vi.mock('@/hooks/messaging/useConversationDetail', () => ({ useConversationDetail: () => ({ detail: h.detail, members: ((h.detail as { members?: unknown[] } | null)?.members ?? []), isLoading: false, refetch: vi.fn() }) }));
vi.mock('@/hooks/messaging/useInboxLastSenders', () => ({ useInboxLastSenders: () => ({ byConversation: {}, isLoading: false }) }));
vi.mock('@/hooks/messaging/useInboxStarters', () => ({ useInboxStarters: () => ({ kind: 'none', members: [] }) }));
vi.mock('@/hooks/messaging/useSharedGround', async (orig) => {
  const a = await orig<typeof import('@/hooks/messaging/useSharedGround')>();
  const empty = { rounds: [], count: 0, lastCourseName: null, lastPlayDate: null, record: null };
  return { ...a, useSharedGroundOne: () => ({ ground: h.ground ?? empty, isLoading: false }), useSharedGroundBatch: () => ({ byUserId: {} }) };
});
vi.mock('@/hooks/useBlockActions', () => ({ useBlockActions: () => ({ block: vi.fn(), unblock: vi.fn(), isBlocked: () => false }) }));
vi.mock('@/pages/messaging-v2/Composer', () => ({ Composer: () => <div data-testid="composer" /> }));
vi.mock('@/pages/messaging-v2/NewConversationSheet', () => ({ default: () => null }));
vi.mock('@/pages/messaging-v2/PlayingOffRail', () => ({ PlayingOffRail: () => null }));

import { useSendMessage } from '@/hooks/messaging/useSendMessage';
import { useThread } from '@/hooks/messaging/useThread';
import { useStartConversation } from '@/hooks/messaging/useStartConversation';
import { __resetPendingStore, addPending, getPendingMessages, refusalKeyOf, updatePending } from '@/hooks/messaging/threadCache';
import { menuItems, metaLine } from '@/pages/messaging-v2/threadRules';
import { MessageActionsMenu } from '@/pages/messaging-v2/MessageActionsMenu';
import { MessageBubble } from '@/pages/messaging-v2/MessageBubble';
import { unreadConversationCount } from '@/pages/messaging-v2/messagePreview';
import { showArchivedToast } from '@/hooks/messaging/archiveUndo';
import { headToHead } from '@/hooks/messaging/useSharedGround';
import { outgoingPushCopy } from '../../supabase/functions/process-push-queue/outgoingCopy';
import { buildOneSignalBody } from '../../supabase/functions/process-push-queue/oneSignalBody';

const t = (_k: string, o?: Record<string, unknown>) => (o?.defaultValue as string) ?? '';
const msg = (over: Partial<ThreadMessage> = {}): ThreadMessage => ({
  id: 'm1', conversation_id: 'c1', sender_actor_type: 'business', sender_actor_id: 'biz-1', sender_user_id: 'user-1',
  sender_name: 'Ben Jones', sender_avatar_url: null, sender_username: 'ben', sender_verified: null, type: 'text',
  body: 'Hello', attachments: null, metadata: null, reply_to_id: null, reply_preview: null, edited_at: null,
  deleted_at: null, created_at: '2026-12-11T08:50:00', reactions: [], status: 'sent', ...over,
});
const conv = (over: Partial<InboxConversation> = {}): InboxConversation => ({
  conversation_id: 'c1', type: 'direct', title: null, avatar_url: null, last_message_at: '2026-12-11T10:00:00Z',
  last_message_preview: 'Hey', unread_count: 0, is_muted: false, is_archived: false, my_role: 'member',
  participants: [
    { actor_type: 'business', actor_id: 'biz-1', role: 'member', name: 'Club', avatar_url: null, username: 'club', verified: null },
    { actor_type: 'personal', actor_id: 'danny', role: 'member', name: 'Danny Holmes', avatar_url: null, username: 'danny', verified: null },
  ],
  ...over,
} as InboxConversation);

let qc: QueryClient;
const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <QueryClientProvider client={qc}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>
);
const sendCalls = () => h.rpc.mock.calls.filter((c) => c[0] === 'msg_send').map((c) => c[1] as Record<string, unknown>);

beforeEach(() => {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  __resetPendingStore();
  h.rpc.mockReset();
  h.rpc.mockImplementation(async () => ({ data: null, error: null }));
  h.toastFn.mockClear(); h.toastError.mockClear();
  h.thread = null; h.conversations = []; h.ground = null; h.detail = null; h.keyboard = 0;
});
afterEach(() => cleanup());

const serverRow = (id: string, clientId: string, body = 'x') => ({
  id, conversation_id: 'c1', sender_actor_type: 'business', sender_actor_id: 'biz-1', sender_user_id: 'user-1', type: 'text',
  body, attachments: null, reply_to_id: null, metadata: null, client_id: clientId, edited_at: null, deleted_at: null, created_at: '2026-12-11T09:00:00Z',
});

describe('§1 sending', () => {
  it('1a: retry from a second instance re-sends the stored payload', async () => {
    h.rpc.mockImplementation(async (name) => (name === 'msg_send' ? { data: null, error: { message: 'network' } } : { data: null, error: null }));
    const a = renderHook(() => useSendMessage('c1'), { wrapper: Wrapper });
    const b = renderHook(() => useSendMessage('c1'), { wrapper: Wrapper });
    let clientId = '';
    await act(async () => { clientId = await a.result.current.send({ body: 'first try' }); });
    expect(getPendingMessages('c1')[0].status).toBe('failed');
    h.rpc.mockImplementation(async (name, args) => (name === 'msg_send' ? { data: serverRow('srv-1', String(args?.p_client_id), 'first try'), error: null } : { data: null, error: null }));
    await act(async () => { await b.result.current.retry(clientId); });
    const calls = sendCalls();
    expect(calls).toHaveLength(2);
    expect(calls[1].p_body).toBe('first try');
    expect(calls[1].p_client_id).toBe(clientId);
    expect(getPendingMessages('c1')[0].status).toBe('sent');
  });

  it('1b: pending and failed entries survive a refetch; an entry drops once its server id is fetched', async () => {
    let rows: unknown[] = [];
    h.rpc.mockImplementation(async (name) => (name === 'get_thread' ? { data: rows, error: null } : { data: null, error: null }));
    addPending('c1', { clientId: 'k1', message: msg({ id: 'optimistic-k1', client_id: 'k1', status: 'sending' }), payload: { kind: 'text', payload: { body: 'a' } } });
    addPending('c1', { clientId: 'k2', message: msg({ id: 'optimistic-k2', client_id: 'k2', status: 'sending' }), payload: { kind: 'text', payload: { body: 'b' } } });
    act(() => updatePending('c1', 'k2', { status: 'failed' }));
    const { result } = renderHook(() => useThread('c1'), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.messages.map((m) => m.id)).toEqual(['optimistic-k1', 'optimistic-k2']);
    await act(async () => { await result.current.refetch(); });
    expect(result.current.messages.map((m) => m.status)).toEqual(['sending', 'failed']);
    act(() => updatePending('c1', 'k1', { status: 'sent', serverId: 'srv-9', message: { id: 'srv-9' } }));
    rows = [{ ...msg({ id: 'srv-9', client_id: 'k1' }), reactions: [] }];
    await act(async () => { await result.current.refetch(); });
    await waitFor(() => expect(getPendingMessages('c1').map((m) => m.client_id)).toEqual(['k2']));
    expect(result.current.messages.map((m) => m.id)).toEqual(['srv-9', 'optimistic-k2']);
  });

  it('1c: two quick sends reach msg_send in order', async () => {
    let release: () => void = () => undefined;
    const gate = new Promise<void>((r) => { release = r; });
    let n = 0;
    h.rpc.mockImplementation(async (name, args) => {
      if (name !== 'msg_send') return { data: null, error: null };
      n += 1;
      if (n === 1) await gate;
      return { data: serverRow(`srv-${n}`, String(args?.p_client_id)), error: null };
    });
    const { result } = renderHook(() => useSendMessage('c1'), { wrapper: Wrapper });
    let p1: Promise<unknown>, p2: Promise<unknown>;
    act(() => { p1 = result.current.send({ body: 'one' }); p2 = result.current.send({ body: 'two' }); });
    await new Promise((r) => setTimeout(r, 10));
    expect(sendCalls().map((c) => c.p_body)).toEqual(['one']);
    release();
    await act(async () => { await p1!; await p2!; });
    expect(sendCalls().map((c) => c.p_body)).toEqual(['one', 'two']);
  });

  it('1d/1e: optimistic sender is the signed-in user and a reply carries its quote', async () => {
    qc.setQueryData(['messaging', 'thread', 'c1'], { pages: [[msg({ id: 'orig', body: 'x'.repeat(200), sender_actor_type: 'personal', sender_actor_id: 'danny', sender_name: 'Danny' })]], pageParams: [null] });
    h.rpc.mockImplementation(async () => new Promise(() => undefined));
    const { result } = renderHook(() => useSendMessage('c1'), { wrapper: Wrapper });
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    act(() => { void result.current.send({ body: 'yes', replyToId: 'orig' }); });
    const p = getPendingMessages('c1')[0];
    expect(p.sender_user_id).toBe('user-1');
    expect(p.reply_preview).toEqual({ id: 'orig', body: 'x'.repeat(120), type: 'text', deleted: false, sender_actor_type: 'personal', sender_actor_id: 'danny', sender_name: 'Danny' });
  });

  it('1f: each refusal maps to its reason and offers no retry', async () => {
    const cases: Array<[string, string]> = [
      ['blocked', "You can't message this person"],
      ['This content violates our community standards.', 'This breaks our community standards'],
      ['This club is still being checked. It opens once the claim is approved.', 'This club is still being checked'],
      ['not a member of this conversation', "You're no longer in this conversation"],
    ];
    for (const [err, reason] of cases) {
      const key = refusalKeyOf(err);
      expect(key).not.toBeNull();
      const line = metaLine({ message: msg({ status: 'failed', refusal: key }), isOutgoing: true, isLastOfRun: true, isLastSent: true, t });
      expect(line).toEqual({ kind: 'refused', text: `Not sent · ${reason}` });
    }
    expect(refusalKeyOf('network')).toBeNull();
    h.rpc.mockImplementation(async (name) => (name === 'msg_send' ? { data: null, error: { message: 'blocked' } } : { data: null, error: null }));
    const { result } = renderHook(() => useSendMessage('c1'), { wrapper: Wrapper });
    let id = '';
    await act(async () => { id = await result.current.send({ body: 'hi' }); });
    expect(getPendingMessages('c1')[0].refusal).toBe('blocked');
    await act(async () => { await result.current.retry(id); });
    expect(sendCalls()).toHaveLength(1);
    render(<MessageBubble message={getPendingMessages('c1')[0]} isOutgoing isFirstOfRun isLastOfRun showTicks />, { wrapper: Wrapper });
    const meta = document.querySelector('[data-refused]') as HTMLElement;
    expect(meta.tagName).toBe('DIV');
    expect(screen.queryByRole('button', { name: 'Retry send' })).toBeNull();
  });

  it('1g: the menu for sending, failed and refused rows', () => {
    expect(menuItems(msg({ id: 'optimistic-a', status: 'sending' }), true)).toEqual([]);
    expect(menuItems(msg({ id: 'optimistic-a', status: 'failed' }), true)).toEqual(['copy', 'retry', 'remove']);
    expect(menuItems(msg({ id: 'optimistic-a', status: 'failed', refusal: 'blocked' }), true)).toEqual(['copy', 'remove']);
    expect(menuItems(msg({ id: 'optimistic-a', status: 'failed', body: null, type: 'image' }), true)).toEqual(['retry', 'remove']);
    const onAction = vi.fn();
    render(<MessageActionsMenu rect={{ top: 300, left: 100, width: 200, height: 40 }} isOutgoing items={['copy', 'retry', 'remove']} myEmoji={[]} preview={null} onClose={vi.fn()} onReact={vi.fn()} onAction={onAction} showReactions={false} />);
    expect(screen.queryByRole('toolbar')).toBeNull();
    fireEvent.click(document.querySelector('[data-menu-item="remove"]')!);
    expect(onAction).toHaveBeenCalledWith('remove');
  });

  it('1h: mark-read skips optimistic ids', async () => {
    h.rpc.mockImplementation(async (name) => (name === 'get_thread' ? { data: [{ ...msg({ id: 'real-1' }), reactions: [] }], error: null } : { data: null, error: null }));
    addPending('c1', { clientId: 'k', message: msg({ id: 'optimistic-k', client_id: 'k', status: 'sending' }), payload: { kind: 'text', payload: { body: 'a' } } });
    renderHook(() => useThread('c1'), { wrapper: Wrapper });
    await waitFor(() => expect(h.rpc.mock.calls.some((c) => c[0] === 'msg_mark_read')).toBe(true));
    const marks = h.rpc.mock.calls.filter((c) => c[0] === 'msg_mark_read').map((c) => (c[1] as Record<string, unknown>).p_up_to_message_id);
    expect(marks.every((id) => id === 'real-1')).toBe(true);
  });
});

const threadStub = (over: Record<string, unknown> = {}) => ({ messages: [msg()], fetchOlder: vi.fn(), hasOlder: false, isLoading: false, isFetchingOlder: false, error: null, refetch: vi.fn(), ...over });
const renderThread = async () => {
  const { default: ThreadV2Page } = await import('@/pages/messaging-v2/ThreadV2Page');
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/messages/c1']}>
        <Routes>
          <Route path="/messages/:conversationId" element={<ThreadV2Page />} />
          <Route path="/messages" element={<div data-testid="inbox-route" />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('§2 the thread', () => {
  it('2a: the scroller pads its bottom by keyboard + 12 only', async () => {
    h.thread = threadStub();
    h.keyboard = 300;
    const { container } = await renderThread();
    const scroller = container.querySelector('.overflow-y-auto') as HTMLElement;
    // jsdom drops calc(… env()) values, so the page exposes the figure it pads by.
    expect(scroller.getAttribute('data-pad-bottom')).toBe('312');
  });

  it('2d: a thread you are no longer in', async () => {
    h.thread = threadStub({ messages: [], error: Object.assign(new Error('not a member of this conversation'), { message: 'not a member of this conversation' }) });
    await renderThread();
    const box = screen.getByTestId('thread-not-member');
    const title = box.querySelector('p') as HTMLElement;
    expect(title.textContent).toBe("You're no longer in this conversation");
    expect(title.style.fontSize).toBe('17px');
    expect(box.querySelectorAll('p')).toHaveLength(1);
    expect(screen.queryByTestId('composer')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Back to messages' }));
    expect(screen.getByTestId('inbox-route')).toBeTruthy();
  });

  it("2e: a 'blocked' start toasts the reason", async () => {
    h.rpc.mockImplementation(async () => ({ data: null, error: { message: 'blocked' } }));
    const { result } = renderHook(() => useStartConversation(), { wrapper: Wrapper });
    await act(async () => { await result.current.start({ actorType: 'personal', actorId: 'danny' }); });
    expect(h.toastError).toHaveBeenCalledWith("You can't message this person");
  });
});

const renderInbox = async (path = '/messages') => {
  const { default: InboxV2Page } = await import('@/pages/messaging-v2/InboxV2Page');
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path="/messages" element={<InboxV2Page />} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('§3 archive', () => {
  it('3a/3b: archived threads leave All, Unread and search; the Archived row shows count and unread dot', async () => {
    h.conversations = [
      conv({ conversation_id: 'a', unread_count: 1 }),
      conv({ conversation_id: 'b', is_archived: true, unread_count: 2, last_message_preview: 'Hey archived' }),
      conv({ conversation_id: 'c', is_archived: true }),
    ];
    const { container } = await renderInbox();
    expect(container.querySelectorAll('[data-conversation-id]').length || screen.getAllByText('Danny Holmes').length).toBe(1);
    expect(screen.getByTestId('inbox-archived-count').textContent).toBe('2');
    expect(screen.getByTestId('inbox-archived-dot').style.width).toBe('8px');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'archived' } });
    expect(screen.queryAllByText('Danny Holmes')).toHaveLength(0);
  });

  it('3c: the archived view and its empty state', async () => {
    h.conversations = [conv({ conversation_id: 'a' }), conv({ conversation_id: 'b', is_archived: true })];
    await renderInbox('/messages?view=archived');
    expect(screen.getByRole('heading').textContent).toBe('Archived');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getAllByText('Danny Holmes')).toHaveLength(1);
    expect(screen.queryByTestId('inbox-archived-row')).toBeNull();
    cleanup();
    h.conversations = [conv({ conversation_id: 'a' })];
    await renderInbox('/messages?view=archived');
    const empty = screen.getByTestId('inbox-archived-empty');
    expect(empty.querySelectorAll('p')).toHaveLength(2);
  });

  it('3d: Undo calls msg_set_archive false', async () => {
    showArchivedToast({ conversationId: 'c1', actorType: 'business', actorId: 'biz-1', labels: { archived: 'Conversation archived', undo: 'Undo' } });
    const opts = h.toastFn.mock.calls[0][1] as { action: { label: string; onClick: () => void } };
    expect(opts.action.label).toBe('Undo');
    await act(async () => { opts.action.onClick(); await Promise.resolve(); });
    expect(h.rpc).toHaveBeenCalledWith('msg_set_archive', { p_conversation_id: 'c1', p_as_actor_type: 'business', p_as_actor_id: 'biz-1', p_archived: false });
  });
});

describe('§4 the Messages count', () => {
  it('counts conversations with unread, excluding muted, archived and preview-less threads', () => {
    expect(unreadConversationCount([
      conv({ unread_count: 5 }),
      conv({ unread_count: 1 }),
      conv({ unread_count: 3, is_muted: true }),
      conv({ unread_count: 3, is_archived: true }),
      conv({ unread_count: 3, last_message_preview: '' }),
      conv({ unread_count: 0 }),
    ])).toBe(2);
  });
});

describe('§5 Details head to head', () => {
  it('equals the card record (deduplicated gross)', async () => {
    const r = (d: string, u: number, v: number) => ({ play_date: d, course_id: 'k', course_name: 'Course', user_stableford: 30, rival_stableford: 30, user_gross: u, rival_gross: v, stableford_outcome: 'H', gross_outcome: u < v ? 'W' : u > v ? 'L' : 'H' });
    const rounds = [r('2026-10-01', 80, 84), r('2026-10-01', 80, 84), r('2026-09-01', 90, 85)];
    const record = headToHead(rounds as never)!;
    h.ground = { rounds, count: 3, lastCourseName: 'Course', lastPlayDate: '2026-10-01', record };
    h.conversations = [conv()];
    h.detail = { conversation_id: 'c1', type: 'direct', title: null, avatar_url: null, members: conv().participants.map((p) => ({ ...p, role: 'member' })) };
    const { ConversationSettingsSheet } = await import('@/pages/messaging-v2/ConversationSettingsSheet');
    render(<QueryClientProvider client={qc}><MemoryRouter><ConversationSettingsSheet open conversationId="c1" onClose={vi.fn()} /></MemoryRouter></QueryClientProvider>);
    expect(screen.getByTestId('details-h2h-you').textContent).toBe(String(record.gross.w));
    expect(screen.getByTestId('details-h2h-them').textContent).toBe(String(record.gross.l));
  });
});

describe('§6 push', () => {
  it('6c: a long message title keeps the name cut to 27 + …', () => {
    const title = 'Christopher Montgomery-Smithson';
    const out = outgoingPushCopy(title, 'Fancy a game?', 'message');
    expect(out.title).toBe(`${title.slice(0, 27)}…`);
    expect(out.title.length).toBe(28);
    expect(out.body).toBe('Fancy a game?');
  });
  it('6a: the body for a message carries thread_id and android_group', () => {
    const body = buildOneSignalBody({ appId: 'app', externalId: 'u', title: 'Ben', body: 'Hi', data: { type: 'message', conversation_id: 'conv-9' }, idempotencyKey: 'q1', badgeCount: 3 });
    expect(body.thread_id).toBe('conv-9');
    expect(body.android_group).toBe('conv-9');
    expect(body.ios_badgeCount).toBe(3);
    const other = buildOneSignalBody({ appId: 'app', externalId: 'u', title: 'x', body: 'y', data: { type: 'like' }, idempotencyKey: 'q2', badgeCount: null });
    expect(other.thread_id).toBeUndefined();
    expect(other.ios_badgeCount).toBeUndefined();
  });
});
