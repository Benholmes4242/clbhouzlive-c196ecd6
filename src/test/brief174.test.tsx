/** Brief 174 — two reads survive a failed private-fields lookup. The
 * get_profile_private call is a detail: when it errors or answers no array the
 * read still returns everything else and the private fields read as not
 * available; the read's own main query still fails as before. The supabase
 * stand-in is the one from brief173.test.tsx. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

type Reply = { data?: unknown; error?: unknown; count?: number | null };
type Op = { table: string; calls: Array<[string, unknown[]]> };

const h = vi.hoisted(() => ({
  ops: [] as Array<{ table: string; calls: Array<[string, unknown[]]> }>,
  rpc: vi.fn(),
  tables: {} as Record<string, unknown>,
  rpcs: {} as Record<string, (args: any) => { data?: unknown; error?: unknown }>,
  session: 'me' as string | null,
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => {
  const reply = (op: Op): Reply => {
    const configured = h.tables[op.table];
    const base: Reply = typeof configured === 'function' ? (configured as (o: Op) => Reply)(op) : { data: configured ?? [], error: null };
    const one = op.calls.some(([m]) => m === 'maybeSingle' || m === 'single');
    const data = one && Array.isArray(base.data) ? base.data[0] ?? null : base.data ?? null;
    return { count: Array.isArray(base.data) ? base.data.length : 0, error: null, ...base, data };
  };
  return { supabase: {
    auth: {
      getSession: async () => ({ data: { session: h.session ? { user: { id: h.session } } : null }, error: null }),
      getUser: async () => ({ data: { user: h.session ? { id: h.session } : null }, error: null }),
    },
    rpc: (name: string, args?: unknown) => {
      h.rpc(name, args);
      const answer = h.rpcs[name];
      return Promise.resolve(answer ? { error: null, ...answer(args) } : { data: null, error: null });
    },
    from: (table: string) => {
      const op: Op = { table, calls: [] };
      h.ops.push(op);
      const chain: any = new Proxy({}, { get: (_t, prop: string) => {
        if (prop === 'then') return (ok: (v: Reply) => unknown, no?: (e: unknown) => unknown) => Promise.resolve(reply(op)).then(ok, no);
        return (...args: unknown[]) => { op.calls.push([prop, args]); return chain; };
      } });
      return chain;
    },
  } };
});
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.session ? { id: h.session, is_anonymous: false } : null, loading: false }) }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>
);
const privCalls = () => h.rpc.mock.calls.filter(([name]) => name === 'get_profile_private');
const FAILED = { message: 'Connection failed' };
const PRIVATE = { id: 'them', home_club: 'Royal Blackheath', home_club_id: null, home_club_business_id: null, primary_club_id: 'club-2', home_club_visibility: 'public', home_club_pending_name: null, eg_handicap_index: 12.1, manual_handicap_index: 14, handicap_visibility: 'public', gender: null };
const SAFE = { id: 'them', username: 'jo', display_name: 'Jo', profile_photo_url: 'https://x/jo.jpg', bio: 'Hello', is_public: true, eg_app_connected: true, handicap_visibility: 'public', top_ten_visibility: 'public' };
const TODAY = new Date().toISOString().slice(0, 10);
const round = (user: string, score: string) => ({ user_id: user, whs_score_id: score, play_date: TODAY, gross_score: 80, course_par: 72, course_name: 'X', course_id: 'c1', holes_played: 18, hcp_at_time: 11.5 });
const MEMBERS = [
  { id: 'them', display_name: 'Jo', profile_photo_url: null, handicap_visibility: 'public', eg_visible: true },
  { id: 'other', display_name: 'Sam', profile_photo_url: null, handicap_visibility: 'friends', eg_visible: true },
];

beforeEach(() => {
  h.ops.length = 0; h.rpc.mockClear(); h.tables = {}; h.session = 'me';
  h.rpcs = { get_profile_private: () => ({ data: [PRIVATE] }) };
});
afterEach(cleanup);

describe('Brief 174 useUserProfile, another member', () => {
  const mount = async () => {
    const { useUserProfile } = await import('@/hooks/useUserProfile');
    return renderHook(() => useUserProfile('them'), { wrapper }).result;
  };
  const notAvailable = { ...SAFE, home_club: null, primary_club_id: null, eg_handicap_index: null, manual_handicap_index: null, gender: null };

  it('merges the private fields when the lookup answers (control)', async () => {
    h.tables.user_profiles = [SAFE];
    const result = await mount();
    await waitFor(() => expect(result.current.data).toMatchObject({ ...SAFE, home_club: 'Royal Blackheath', primary_club_id: 'club-2', eg_handicap_index: 12.1, manual_handicap_index: 14 }));
  });
  it('get_profile_private errors: the profile returns with its safe fields and null home club / handicap; no error state', async () => {
    h.tables.user_profiles = [SAFE];
    h.rpcs.get_profile_private = () => ({ data: null, error: FAILED });
    const result = await mount();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(notAvailable);
    expect(result.current.isError).toBe(false);
    expect(result.current.error).toBeNull();
    expect(privCalls()).toEqual([['get_profile_private', { p_ids: ['them'] }]]);
    expect(h.ops.some((op) => op.table === 'public_profiles')).toBe(false);
  });
  it.each([
    ['null', null],
    ['an object carrying the member', PRIVATE],
    ['a string', 'ok'],
  ] as const)('get_profile_private answers a non-array (%s): same result', async (_label, data) => {
    h.tables.user_profiles = [SAFE];
    h.rpcs.get_profile_private = () => ({ data });
    const result = await mount();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(notAvailable);
    expect(result.current.isError).toBe(false);
    expect(privCalls()).toHaveLength(1);
  });
  it('the main read errors: the hook still reports the error', async () => {
    h.tables.user_profiles = () => ({ data: null, error: FAILED });
    const result = await mount();
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toEqual(FAILED);
    expect(result.current.data).toBeUndefined();
    expect(privCalls()).toEqual([]);
  });
  it('no base row: the public_profiles fallback still answers, without the lookup', async () => {
    h.tables.user_profiles = [];
    h.tables.public_profiles = [{ id: 'them', display_name: 'Jo' }];
    h.rpcs.get_profile_private = () => ({ data: null, error: FAILED });
    const result = await mount();
    await waitFor(() => expect(result.current.data).toEqual({ id: 'them', display_name: 'Jo' }));
    expect(privCalls()).toEqual([]);
  });
});

describe('Brief 174 useCircleLatestRounds', () => {
  const mount = async () => {
    const { useCircleLatestRounds } = await import('@/hooks/gam/useCircleLatestRounds');
    return renderHook(() => useCircleLatestRounds('me', { scope: 'everyone', windowDays: 7, limit: 4 } as never), { wrapper }).result;
  };
  const seed = () => {
    h.tables.gam_round_stats = [round('them', 's1'), round('other', 's2')];
    h.tables.user_profiles = MEMBERS;
  };
  const byUser = (rows: Array<{ user_id: string }> | undefined) => new Map((rows ?? []).map((r) => [r.user_id, r as Record<string, unknown>]));

  it('merges each member’s club when the lookup answers (control)', async () => {
    seed();
    const result = await mount();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const rows = byUser(result.current.data);
    expect(Array.from(rows.keys()).sort()).toEqual(['other', 'them']);
    expect(rows.get('them')?.player_club_id).toBe('club-2');
  });
  it.each([
    ['errors', () => ({ data: null, error: FAILED })],
    ['answers a non-array', () => ({ data: PRIVATE })],
  ] as const)('get_profile_private %s: every round still returns, with the club not available', async (_label, answer) => {
    seed();
    h.rpcs.get_profile_private = answer;
    const result = await mount();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.isError).toBe(false);
    const rows = byUser(result.current.data);
    expect(Array.from(rows.keys()).sort()).toEqual(['other', 'them']);
    for (const [id, name] of [['them', 'Jo'], ['other', 'Sam']] as const) {
      expect(rows.get(id)).toMatchObject({ user_id: id, display_name: name, gross: 80, course_par: 72, course_id: 'c1', player_club_id: null });
    }
    expect(privCalls()).toHaveLength(1);
  });
  it('its main read errors: still fails', async () => {
    h.tables.user_profiles = MEMBERS;
    h.tables.gam_round_stats = () => ({ data: null, error: FAILED });
    const result = await mount();
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toEqual(FAILED);
    expect(result.current.data).toBeUndefined();
    expect(privCalls()).toEqual([]);
  });
  it('the safe-column profile read errors: still fails', async () => {
    h.tables.gam_round_stats = [round('them', 's1')];
    h.tables.user_profiles = () => ({ data: null, error: FAILED });
    const result = await mount();
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toEqual(FAILED);
    expect(privCalls()).toEqual([]);
  });
});
