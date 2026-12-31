/** Phase 4 continuation: actor-local hides and retired invite stores; no live requests. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const h = vi.hoisted(() => ({ rpc: vi.fn(), actor: { actorType: 'personal', actorId: 'me' } as any, error: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: h.rpc, channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: vi.fn() } }));
vi.mock('@/lib/toast', () => ({ toast: { error: h.error } }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => h.actor }));
import { useMessageActions } from '@/hooks/messaging/useMessageActions';
import { useThread } from '@/hooks/messaging/useThread';
import { hiddenMessagesKey } from '@/hooks/messaging/threadCache';
import { menuItems } from '@/pages/messaging-v2/threadRules';
import { MessageActionsMenu } from '@/pages/messaging-v2/MessageActionsMenu';
const message = { id: 'm1', conversation_id: 'c1', sender_actor_type: 'personal', sender_actor_id: 'other', type: 'text', body: 'Hello', created_at: '2026-12-31T09:00:00Z', reactions: [] } as any;
let qc: QueryClient;
const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
beforeEach(() => { qc = new QueryClient({ defaultOptions: { queries: { retry: false } } }); h.actor = { actorType: 'personal', actorId: 'me' }; h.rpc.mockReset().mockImplementation(async (name: string) => ({ data: name === 'get_thread' ? [message] : null, error: null })); h.error.mockReset(); });
afterEach(() => { cleanup(); qc.clear(); });
it('hides immediately before the RPC settles and keeps shared pages intact', async () => {
  let finish!: (value: any) => void;
  h.rpc.mockReturnValue(new Promise(resolve => { finish = resolve; }));
  const key = ['messaging', 'thread', 'c1']; const pages = { pages: [[message]], pageParams: [null] }; qc.setQueryData(key, pages);
  const { result } = renderHook(() => useMessageActions('c1', h.actor, 'me'), { wrapper });
  let pending!: Promise<boolean>;
  act(() => { pending = result.current.hideMessage('m1'); });
  expect(qc.getQueryData(hiddenMessagesKey('c1', h.actor))).toEqual(['m1']);
  expect(qc.getQueryData(key)).toEqual(pages);
  expect(h.rpc).toHaveBeenCalledWith('msg_hide', { p_message_id: 'm1', p_as_actor_type: 'personal', p_as_actor_id: 'me' });
  await act(async () => { finish({ error: null }); expect(await pending).toBe(true); });
});
it('business hides are isolated from the personal actor and another business', async () => {
  h.actor = { actorType: 'business', actorId: 'club' };
  const { result } = renderHook(() => useMessageActions('c1', h.actor, 'me'), { wrapper });
  await act(async () => { await result.current.hideMessage('m1'); });
  expect(h.rpc).toHaveBeenCalledWith('msg_hide', { p_message_id: 'm1', p_as_actor_type: 'business', p_as_actor_id: 'club' });
  expect(qc.getQueryData(hiddenMessagesKey('c1', { actorType: 'personal', actorId: 'me' }))).toBeUndefined();
  expect(qc.getQueryData(hiddenMessagesKey('c1', { actorType: 'business', actorId: 'other-club' }))).toBeUndefined();
});
it('a failed hide removes only its overlay entry and reports failure', async () => {
  qc.setQueryData(hiddenMessagesKey('c1', h.actor), ['older']); h.rpc.mockResolvedValue({ error: { message: 'refused' } });
  const { result } = renderHook(() => useMessageActions('c1', h.actor, 'me'), { wrapper });
  await act(async () => { expect(await result.current.hideMessage('m1')).toBe(false); });
  expect(qc.getQueryData(hiddenMessagesKey('c1', h.actor))).toEqual(['older']); expect(h.error).toHaveBeenCalled();
});
it('no actor makes no hide call', async () => {
  const { result } = renderHook(() => useMessageActions('c1', null, 'me'), { wrapper });
  await act(async () => { expect(await result.current.hideMessage('m1')).toBe(false); }); expect(h.rpc).not.toHaveBeenCalled();
});
it('thread hides survive a refetch but another actor still sees the message', async () => {
  const { result, rerender } = renderHook(() => ({ thread: useThread('c1'), actions: useMessageActions('c1', h.actor, 'me') }), { wrapper });
  await waitFor(() => expect(result.current.thread.messages).toHaveLength(1));
  await act(async () => { await result.current.actions.hideMessage('m1'); });
  await waitFor(() => expect(result.current.thread.messages).toHaveLength(0));
  await act(async () => { await result.current.thread.refetch(); });
  expect(result.current.thread.messages).toHaveLength(0);
  h.actor = { actorType: 'business', actorId: 'club' }; rerender();
  await waitFor(() => expect(result.current.thread.messages).toHaveLength(1));
});
it('Hide is one tap and has no delete confirmation', () => {
  const action = vi.fn(); render(<MessageActionsMenu rect={{ top: 300, left: 100, width: 200, height: 40 }} isOutgoing={false} items={['hide']} myEmoji={[]} preview={null} onClose={vi.fn()} onReact={vi.fn()} onAction={action} />);
  fireEvent.click(document.querySelector('[data-menu-item="hide"]')!); expect(action).toHaveBeenCalledExactlyOnceWith('hide');
});
it('incoming media offers Hide while outgoing, system and deleted messages never do', () => {
  expect(menuItems({ ...message, type: 'image', body: null }, false)).toEqual(['reply', 'report', 'hide']);
  expect(menuItems(message, true)).not.toContain('hide');
  expect(menuItems({ ...message, type: 'system' }, false)).toEqual([]);
  expect(menuItems({ ...message, deleted_at: 'now' }, false)).toEqual([]);
});
it('app and shared erasure retain no retired invite reads or writes', () => {
  for (const path of ['src/lib/whs/api.ts', 'src/lib/whs/hooks.ts', 'src/components/invite/InviteFriendsSheet.tsx', 'supabase/functions/_shared/whsErasure.ts']) {
    expect(readFileSync(path, 'utf8'), path).not.toMatch(/whs_invites|whs_invite_status|whs_invite_completions|generic_invite_codes|generic_invite_sends|invite_link_joins|create_generic_invite/);
  }
});
