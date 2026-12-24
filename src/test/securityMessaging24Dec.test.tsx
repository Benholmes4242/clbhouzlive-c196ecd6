import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync, existsSync } from 'node:fs';

const h = vi.hoisted(() => ({
  blockError: null as { message: string } | null,
  cleanupError: null as { message: string } | null,
  readError: null as { message: string } | null,
  blocks: [] as Array<{ blocker_id: string; blocked_id: string }>,
  select: vi.fn(), success: vi.fn(), error: vi.fn(), rpc: vi.fn(),
  friend: { friend_row_id: 'f1', friend_passport_id: 9876543, friend_name: 'Friend', friend_user_id: 'friend', friend_connection_id: 'conn', is_clbhouz_user: true, last_round_played_at: new Date().toISOString().slice(0, 10), last_round_course_name: null },
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => {
    const b: any = new Proxy({}, { get: (_t, key) => {
      if (key === 'insert') return async (row: { blocker_id: string; blocked_id: string }) => { if (!h.blockError) h.blocks.push(row); return { error: h.blockError }; };
      if (key === 'select') return (fields: string) => { h.select(table, fields); return b; };
      if (key === 'then') return (resolve: (r: unknown) => unknown) => resolve({ data: table === 'whs_friend_matches' ? [h.friend] : [], error: h.cleanupError });
      return () => b;
    }});
    return b;
  },
  rpc: h.rpc,
  channel: () => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis() }),
  removeChannel: vi.fn(),
} }));
vi.mock('@/lib/toast', () => ({ toast: { success: h.success, error: h.error } }));
vi.mock('@/lib/members/readMemberFaces', () => ({ fillMissingFaces: async (rows: unknown[]) => rows ?? [] }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => ({ actorType: 'personal', actorId: 'viewer' }) }));
import { useBlockActions } from '@/hooks/useBlockActions';
import { useThread } from '@/hooks/messaging/useThread';
import { fetchFriendLeaderboard, fetchFriendsActivity } from '@/lib/whs/api';

let qc: QueryClient;
const Wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
beforeEach(() => {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  h.blocks = []; h.blockError = null; h.cleanupError = null; h.readError = null;
  h.select.mockClear(); h.success.mockClear(); h.error.mockClear(); h.rpc.mockReset();
  h.rpc.mockImplementation(async (name: string) => ({ data: name === 'get_thread' ? [{ id: 'real-message', created_at: '2026-12-24T12:00:00Z', reactions: [] }] : name === 'get_friend_leaderboard' ? [h.friend] : null, error: name === 'msg_mark_read' ? h.readError : null }));
});
afterEach(() => { cleanup(); qc.clear(); });

describe('current block path, not the legacy block_user RPC', () => {
  it('records the block before independent cleanup and reports success', async () => {
    const { result } = renderHook(() => useBlockActions({ currentUserId: 'viewer' }), { wrapper: Wrapper });
    let ok: boolean; await act(async () => { ok = await result.current.blockUser('friend'); });
    expect(ok!).toBe(true);
    expect(h.blocks).toEqual([{ blocker_id: 'viewer', blocked_id: 'friend' }]);
    expect(h.success).toHaveBeenCalledWith('Blocked');
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('failed subsequent cleanup cannot roll back the separate block write', async () => {
    h.cleanupError = { message: 'cleanup refused' };
    const { result } = renderHook(() => useBlockActions({ currentUserId: 'viewer' }), { wrapper: Wrapper });
    await act(async () => { expect(await result.current.blockUser('friend')).toBe(true); });
    expect(h.blocks).toEqual([{ blocker_id: 'viewer', blocked_id: 'friend' }]);
  });
  it('a failed block write returns false and never announces success', async () => {
    h.blockError = { message: 'write refused' };
    const { result } = renderHook(() => useBlockActions({ currentUserId: 'viewer' }), { wrapper: Wrapper });
    await act(async () => { expect(await result.current.blockUser('friend')).toBe(false); });
    expect(h.blocks).toEqual([]); expect(h.success).not.toHaveBeenCalled();
    expect(h.error).toHaveBeenCalledWith("Couldn't block user");
  });
});

describe('current read-state path', () => {
  const key = ['messaging', 'inbox', 'personal', 'viewer'];
  it('clears cached unread state only after msg_mark_read succeeds', async () => {
    qc.setQueryData(key, [{ conversation_id: 'c1', unread_count: 3 }]);
    renderHook(() => useThread('c1'), { wrapper: Wrapper });
    await waitFor(() => expect(qc.getQueryData(key)).toEqual([{ conversation_id: 'c1', unread_count: 0 }]));
    expect(h.rpc).toHaveBeenCalledWith('msg_mark_read', { p_conversation_id: 'c1', p_as_actor_type: 'personal', p_as_actor_id: 'viewer', p_up_to_message_id: 'real-message' });
  });
  it('refused read marking leaves cached unread state unchanged', async () => {
    h.readError = { message: 'not a member' };
    qc.setQueryData(key, [{ conversation_id: 'c1', unread_count: 3 }]);
    renderHook(() => useThread('c1'), { wrapper: Wrapper });
    await waitFor(() => expect(h.rpc.mock.calls.some(([n]) => n === 'msg_mark_read')).toBe(true));
    expect(qc.getQueryData(key)).toEqual([{ conversation_id: 'c1', unread_count: 3 }]);
  });
});

describe('approved privacy and removal changes', () => {
  it('friends activity never selects or returns the passport identifier', async () => {
    const rows = await fetchFriendsActivity('viewer');
    expect(rows).toHaveLength(1); expect(rows[0]).not.toHaveProperty('friend_passport_id');
    const selects = h.select.mock.calls.filter(([table]) => table === 'whs_friend_matches');
    expect(selects.length).toBeGreaterThan(0);
    for (const [, fields] of selects) { expect(fields).not.toBe('*'); expect(fields).not.toContain('passport'); }
  });
  it('leaderboard rows preserve stable identity but discard the passport identifier', async () => {
    const rows = await fetchFriendLeaderboard('viewer');
    expect(rows[0].friend_row_id).toBe('f1'); expect(rows[0]).not.toHaveProperty('friend_passport_id');
  });
  it('approved dead sources are gone and the alternate payload path is closed', () => {
    expect(existsSync('src/hooks/useTop100FriendsSnapshot.ts')).toBe(false);
    expect(existsSync('supabase/functions/approve-join/index.ts')).toBe(false);
    expect(readFileSync('src/lib/whs/api.ts', 'utf8')).not.toContain('friend_passport_id');
  });
});
