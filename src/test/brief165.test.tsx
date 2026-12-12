/** Brief 165 — group photo, "You" group lines, deleted-photo clean-up. Mock: mock165_group_photo.html. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { InboxConversation, ThreadMessage } from '@/types/messaging';

type RpcResult = { data: unknown; error: { message: string } | null };
const h = vi.hoisted(() => ({
  rpc: vi.fn(async (_name: string, _args?: Record<string, unknown>): Promise<RpcResult> => ({ data: null, error: null })),
  toastError: vi.fn(),
  upload: vi.fn(async (_f: File, _b: string) => ({ success: true, publicUrl: 'https://cdn.example/group.jpg' }) as { success: boolean; publicUrl?: string; error?: string }),
  compress: vi.fn(async (f: File) => ({ file: f, originalSize: 1, compressedSize: 1, compressionRatio: 1, width: 1, height: 1 })),
  conversations: [] as unknown[],
  detail: null as unknown,
  played: [] as unknown[],
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ SUPABASE_URL: 'http://localhost', supabase: { rpc: h.rpc, from: vi.fn(() => ({ select: vi.fn(() => ({ in: vi.fn(async () => ({ data: [], error: null })), eq: vi.fn(async () => ({ data: [], error: null })) })) })), auth: { getSession: vi.fn(async () => ({ data: { session: { user: { id: 'user-1' } } } })), onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })) }, channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis(), send: vi.fn() })), removeChannel: vi.fn() } }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: h.toastError, success: vi.fn(), message: vi.fn() }) }));
vi.mock('@/utils/r2OnlyUpload', () => ({ uploadToR2Only: h.upload }));
vi.mock('@/uploads/imageCompression', () => ({ compressImage: h.compress }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => ({ actorType: 'personal', actorId: 'me' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useAllScores: () => ({ data: [] }), useFriendLeaderboard: () => ({ data: [] }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/hooks/messaging/useConversations', () => ({ useConversations: () => ({ conversations: h.conversations, isLoading: false, error: null, refetch: vi.fn(), hasActor: true }) }));
vi.mock('@/hooks/messaging/useConversationDetail', () => ({ useConversationDetail: () => ({ detail: h.detail, members: ((h.detail as { members?: unknown[] } | null)?.members ?? []), isLoading: false, refetch: vi.fn(async () => ({})) }) }));
vi.mock('@/hooks/messaging/useSharedGround', async (orig) => {
  const a = await orig<typeof import('@/hooks/messaging/useSharedGround')>();
  const empty = { rounds: [], count: 0, lastCourseName: null, lastPlayDate: null, record: null };
  return { ...a, useSharedGroundOne: () => ({ ground: empty, isLoading: false }), useSharedGroundBatch: () => ({ byUserId: {} }) };
});
vi.mock('@/hooks/useBlockActions', () => ({ useBlockActions: () => ({ block: vi.fn(), unblock: vi.fn(), isBlocked: () => false }) }));
vi.mock('@/features/search-v2/hooks/useEntityPickerSearch', () => ({ useEntityPickerSearch: () => ({ people: [], businesses: [], isLoading: false }) }));
vi.mock('@/hooks/messaging/usePlayedWith', () => ({ usePlayedWith: () => ({ members: h.played, isLoading: false }) }));
vi.mock('@/hooks/messaging/useLastFourball', () => ({ useLastFourball: () => ({ data: undefined, isLoading: false, isError: false }) }));
vi.mock('@/hooks/messaging/useSignedUrl', () => ({ useSignedUrl: () => ({ url: 'blob:x', loading: false, error: null }), getSignedUrl: vi.fn() }));

import { senderPrefix, youLine } from '@/pages/messaging-v2/threadRules';
import { MessageBubble } from '@/pages/messaging-v2/MessageBubble';
import { ConversationRow } from '@/pages/messaging-v2/ConversationRow';
import { ConversationSettingsSheet } from '@/pages/messaging-v2/ConversationSettingsSheet';
import NewConversationSheet from '@/pages/messaging-v2/NewConversationSheet';

const FAIL = "Couldn't change the photo. Check your connection and try again.";
const SELF = { actorType: 'personal', actorId: 'me' };
const t = (_k: string, o?: Record<string, unknown>) => (o?.defaultValue as string) ?? '';
const member = (id: string, name: string, role = 'member') => ({ actor_type: 'personal', actor_id: id, name, avatar_url: null, username: id, verified: null, role });
const groupDetail = (role: string, avatar: string | null) => ({
  conversation_id: 'c1', type: 'group', title: 'Worplesdon four-ball', avatar_url: avatar,
  members: [member('me', 'Ben Holmes', role), member('a', 'Andrew Yetzes', 'admin'), member('th', 'Thomas Holmes')],
});
const msg = (over: Partial<ThreadMessage> = {}): ThreadMessage => ({
  id: 'm1', conversation_id: 'c1', sender_actor_type: 'personal', sender_actor_id: 'me', sender_user_id: 'me',
  sender_name: 'Ben Holmes', sender_avatar_url: null, sender_username: 'ben', sender_verified: null, type: 'system',
  body: 'Ben changed the group photo', attachments: null, metadata: null, reply_to_id: null, reply_preview: null, edited_at: null,
  deleted_at: null, created_at: '2026-12-11T08:50:00', reactions: [], status: 'sent', ...over,
} as ThreadMessage);

let qc: QueryClient;
const wrap = (ui: React.ReactNode) => render(<QueryClientProvider client={qc}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider>);
const rpcCalls = (name: string) => h.rpc.mock.calls.filter((c) => c[0] === name).map((c) => c[1] as Record<string, unknown>);
const pickFile = (input: Element) => {
  const file = new File(['x'], 'g.jpg', { type: 'image/jpeg' });
  fireEvent.change(input, { target: { files: [file] } });
};

beforeEach(() => {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  h.rpc.mockReset(); h.rpc.mockImplementation(async () => ({ data: null, error: null }));
  h.upload.mockReset(); h.upload.mockImplementation(async () => ({ success: true, publicUrl: 'https://cdn.example/group.jpg' }));
  h.toastError.mockClear(); h.compress.mockClear();
  h.conversations = []; h.detail = null; h.played = [];
  if (!URL.createObjectURL) (URL as unknown as { createObjectURL: () => string }).createObjectURL = () => 'blob:local';
  if (!URL.revokeObjectURL) (URL as unknown as { revokeObjectURL: () => void }).revokeObjectURL = () => {};
});
afterEach(() => cleanup());

describe('Brief 165', () => {
  it('1 youLine words only the viewer\'s own matching group lines', () => {
    const ben = { sender_actor_type: 'personal', sender_actor_id: 'me', sender_name: 'Ben Holmes' };
    expect(youLine('Ben created the group with Andrew and Thomas', ben, SELF)).toBe('You created the group with Andrew and Thomas');
    expect(youLine('Ben created the group with Andrew and Thomas', { ...ben, sender_actor_id: 'a' }, SELF)).toBe('Ben created the group with Andrew and Thomas');
    const club = { sender_actor_type: 'business', sender_actor_id: 'biz', sender_name: 'Sundridge Park Golf Club' };
    expect(youLine('Sundridge Park Golf Club changed the group photo', club, { actorType: 'business', actorId: 'biz' })).toBe('You changed the group photo');
    expect(youLine('Benjamin changed the group photo', ben, SELF)).toBe('Benjamin changed the group photo');
    expect(youLine('Ben changed the group photo', ben, null)).toBe('Ben changed the group photo');
  });

  it('2 MessageBubble system line from self renders You', () => {
    const { container } = wrap(<MessageBubble message={msg()} isOutgoing isFirstOfRun isLastOfRun showTicks={false} selfActor={SELF} />);
    expect(container.querySelector('[data-system-message]')?.textContent).toBe('You changed the group photo');
  });

  it('3 senderPrefix is empty for a group line and the inbox row shows you_line', () => {
    const sender = { sender_actor_type: 'personal', sender_actor_id: 'me', sender_name: 'Ben Holmes', is_system: true, you_line: 'You changed the group photo' };
    expect(senderPrefix({ sender, preview: 'Ben changed the group photo', isGroup: true, selfActorType: 'personal', selfActorId: 'me', t })).toBe('');
    const c = { conversation_id: 'c1', type: 'group', title: 'Worplesdon four-ball', avatar_url: null, last_message_at: '2026-12-11T10:00:00Z', last_message_preview: 'Ben changed the group photo', unread_count: 0, is_muted: false, is_archived: false, my_role: 'admin', participants: groupDetail('admin', null).members } as unknown as InboxConversation;
    const { container } = wrap(<ConversationRow conversation={c} sender={sender} />);
    expect(container.querySelector('[data-row-preview]')?.textContent).toBe('You changed the group photo');
  });

  it('4 Details: admins get the badge and avatar button; members get neither', () => {
    h.detail = groupDetail('admin', null);
    const { container, unmount } = wrap(<ConversationSettingsSheet open conversationId="c1" onClose={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Change group photo' })).toBeTruthy();
    expect(container.ownerDocument.querySelector('[data-group-photo-badge]')).not.toBeNull();
    unmount();
    h.detail = groupDetail('member', null);
    wrap(<ConversationSettingsSheet open conversationId="c1" onClose={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Change group photo' })).toBeNull();
    expect(document.querySelector('[data-group-photo-badge]')).toBeNull();
  });

  it('5 photo menu: Choose always, Remove only with a photo, Remove sends empty string', async () => {
    h.detail = groupDetail('admin', null);
    const first = wrap(<ConversationSettingsSheet open conversationId="c1" onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Change group photo' }));
    expect(screen.getByRole('button', { name: 'Choose a photo' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remove photo' })).toBeNull();
    first.unmount();
    h.detail = groupDetail('admin', 'https://cdn.example/old.jpg');
    wrap(<ConversationSettingsSheet open conversationId="c1" onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Change group photo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo' }));
    await waitFor(() => expect(rpcCalls('msg_update_group')).toHaveLength(1));
    expect(rpcCalls('msg_update_group')[0]).toMatchObject({ p_conversation_id: 'c1', p_title: null, p_avatar_url: '' });
  });

  it('6 choosing a file shows the wash and spinner, uploads to profile images, then sets the URL; failure reverts with the exact toast', async () => {
    h.detail = groupDetail('admin', null);
    let release: (v: { success: boolean; publicUrl?: string }) => void = () => {};
    h.upload.mockImplementationOnce(() => new Promise((r) => { release = r; }));
    wrap(<ConversationSettingsSheet open conversationId="c1" onClose={vi.fn()} />);
    pickFile(document.querySelector('[data-group-photo-input]')!);
    await waitFor(() => expect(document.querySelector('[data-group-photo-wash]')).not.toBeNull());
    expect(document.querySelector('[data-group-photo-spinner]')).not.toBeNull();
    expect(document.querySelector('[data-group-photo-badge]')).toBeNull();
    await waitFor(() => expect(h.upload).toHaveBeenCalledTimes(1));
    expect(h.upload.mock.calls[0][1]).toBe('clbhouz-profile-images');
    expect(h.compress).toHaveBeenCalledTimes(1);
    release({ success: true, publicUrl: 'https://cdn.example/group.jpg' });
    await waitFor(() => expect(rpcCalls('msg_update_group')).toHaveLength(1));
    expect(rpcCalls('msg_update_group')[0]).toMatchObject({ p_title: null, p_avatar_url: 'https://cdn.example/group.jpg' });
    await waitFor(() => expect(document.querySelector('[data-group-photo-wash]')).toBeNull());

    h.upload.mockImplementationOnce(async () => ({ success: false, error: 'server says no' }));
    pickFile(document.querySelector('[data-group-photo-input]')!);
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith(FAIL));
    await waitFor(() => expect(document.querySelector('[data-group-photo-wash]')).toBeNull());
    expect(document.querySelector('[data-group-photo-badge]')).not.toBeNull();
    expect(rpcCalls('msg_update_group')).toHaveLength(1);
  });

  it('7 handleSaveTitle sends p_avatar_url null', async () => {
    h.detail = groupDetail('admin', 'https://cdn.example/old.jpg');
    wrap(<ConversationSettingsSheet open conversationId="c1" onClose={vi.fn()} />);
    const pencils = document.querySelectorAll('button');
    const edit = Array.from(pencils).find((b) => b.querySelector('svg.lucide-pencil'))!;
    fireEvent.click(edit);
    const input = document.querySelector('input.msg-composer-field') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Saturday swindle' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(rpcCalls('msg_update_group')).toHaveLength(1));
    expect(rpcCalls('msg_update_group')[0]).toMatchObject({ p_title: 'Saturday swindle', p_avatar_url: null });
  });

  it('8 new group: tile at 2+, upload before msg_create_group with the URL; upload failure creates nothing', async () => {
    const pw = (id: string, name: string) => ({ userId: id, name, username: id, avatarUrl: null, verified: false, sharedRounds: 1, lastCourseName: null, lastPlayDate: null });
    h.played = [pw('a', 'Andrew Yetzes'), pw('th', 'Thomas Holmes')];
    const order: string[] = [];
    h.rpc.mockImplementation(async (name: string) => {
      if (name === 'msg_create_group') { order.push('create'); return { data: 'conv-new', error: null }; }
      return { data: true, error: null };
    });
    h.upload.mockImplementation(async () => { order.push('upload'); return { success: false, error: 'nope' }; });
    wrap(<NewConversationSheet open onClose={vi.fn()} />);
    expect(document.querySelector('[data-group-photo-tile]')).toBeNull();
    fireEvent.click(screen.getByText('Andrew Yetzes'));
    expect(document.querySelector('[data-group-photo-tile]')).toBeNull();
    fireEvent.click(screen.getByText('Thomas Holmes'));
    const tile = await waitFor(() => screen.getByRole('button', { name: 'Add a group photo' }));
    expect(tile).toBeTruthy();
    pickFile(document.querySelector('[data-group-photo-input]')!);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Change group photo' })).toBeTruthy());
    const create = () => Array.from(document.querySelectorAll('button')).find((b) => b.textContent === 'Create group' || b.textContent === 'Starting')!;
    // Upload failure: exact toast, no group, sheet keeps the photo.
    fireEvent.click(create());
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith(FAIL));
    expect(order).toEqual(['upload']);
    expect(rpcCalls('msg_create_group')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Change group photo' })).toBeTruthy();
    // Success: upload first, then create with the URL.
    h.upload.mockImplementation(async () => { order.push('upload'); return { success: true, publicUrl: 'https://cdn.example/new.jpg' }; });
    fireEvent.click(create());
    await waitFor(() => expect(rpcCalls('msg_create_group')).toHaveLength(1));
    expect(order).toEqual(['upload', 'upload', 'create']);
    expect(rpcCalls('msg_create_group')[0]).toMatchObject({ p_avatar_url: 'https://cdn.example/new.jpg' });
  });

  it('9 message-media-sweep: auth, dry by default, dry never removes, live records done', () => {
    const src = readFileSync('supabase/functions/message-media-sweep/index.ts', 'utf8');
    expect(src).toContain('requireInternalSecret');
    expect(src).toContain('json({ error: "Unauthorized" }, 401)');
    expect(src).toContain('Deno.env.get("MESSAGE_MEDIA_SWEEP_LIVE") === "1" && body?.dry !== true');
    const dry = src.slice(src.indexOf('if (!live) {'), src.indexOf('let removedTotal'));
    expect(dry).not.toContain('.remove(');
    expect(dry).toContain('p_limit: DRY_LIMIT');
    const live = src.slice(src.indexOf('let removedTotal'));
    expect(live).toContain('.remove(paths)');
    expect(live).toContain('"message_media_sweep_done"');
    expect(readFileSync('supabase/config.toml', 'utf8')).toContain('[functions.message-media-sweep]\nverify_jwt = false');
  });
});
