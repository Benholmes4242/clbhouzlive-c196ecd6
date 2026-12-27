/** Brief 237 — six small fixes: the command centre's Monthly tile, every Top
 *  100 list on your own profile, two more Sportradar actions, the database
 *  guard for test runs, review undo, Contact us wording and unnamed businesses. */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider, type QueryKey } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({
  rpc: vi.fn(), answers: {} as Record<string, unknown>, track: vi.fn(), toastError: vi.fn(),
  active: { dau: { current: 6, previous: 13 }, wau: { current: 38, previous: 28 }, mau: { current: 58, previous: 52 }, stickiness: 60.3, daily: [] as Array<{ date: string; dau: number; wau: number; mau: number }> },
}));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'in', 'eq', 'neq', 'not', 'or', 'lte', 'ilike', 'order', 'limit', 'update', 'insert']) chain[k] = () => chain;
  chain.maybeSingle = () => Promise.resolve({ data: null, error: null });
  chain.single = () => Promise.resolve({ data: null, error: null });
  chain.then = (r: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(r);
  return {
    SUPABASE_URL: 'https://example.supabase.co',
    supabase: {
      from: () => chain,
      rpc: (...a: unknown[]) => h.rpc(...a),
      auth: { getSession: () => Promise.resolve({ data: { session: null }, error: null }), getUser: () => Promise.resolve({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
      channel: () => ({ on() { return this; }, subscribe() { return this; } }),
      removeChannel: () => Promise.resolve(),
    },
  };
});
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...a: unknown[]) => { h.track(...a); return Promise.resolve(); }, notifications: { clicked: vi.fn() } } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: (...a: unknown[]) => h.toastError(...a), success: vi.fn(), warning: vi.fn() }) }));
/* The command centre's side reads, as adminCommandCentreV3.test.tsx stands them in. */
vi.mock('@/features/admin/hooks/useDashboard', () => ({ useDashboard: () => ({ egSyncHealth: { isLoading: false, isError: false, data: { status: 'green', freshest_hours_ago: 1, status_ok_count: 31, total_connected: 31, auth_failed: 0, eg_unavailable: 0, stale_12h_count: 0, cron_hours_ago: 2 } } }) }));
vi.mock('@/features/admin/hooks/useEchoEngineHealth', () => ({ useEchoEngineHealth: () => ({ isLoading: false, isError: false, data: { latest: [{ ok: true }] } }) }));
vi.mock('@/features/admin/hooks/usePushHealth', () => ({ usePushHealth: () => ({ isLoading: false, isError: false, data: { status: 'green' } }) }));
vi.mock('@/features/admin/hooks/useStability', () => ({ useErrorCount24h: () => ({ data: 0, isLoading: false, isError: false }) }));
vi.mock('@/features/admin/hooks/useOpsHealth', () => ({ useOpsHealth: () => ({ isLoading: false, isError: false, data: { pipeline: { unprocessed: 0, oldest_wait_sec: 0, errored: 0 }, errors: { errors_24h: 0, sessions_24h: 20 } } }) }));
vi.mock('@/features/admin/hooks/useContentDesk', () => ({ isPermissionError: () => false, useFeedsHealth: () => ({ isLoading: false, isError: false, error: null, data: { rankings: { stale_tours: 0, freshness: ['champ', 'euro', 'lpga', 'pgad'].map(tour => ({ tour, season: 2027, last_fetch: null, hours_since: 1, limit_hours: 192, stale: false })) } } }) }));
vi.mock('@/features/admin/hooks/useOverviewMetrics', () => ({ useLiveInApp: () => ({ data: { count: 1 }, isLoading: false, isError: false }) }));
vi.mock('@/features/admin/hooks/useActiveWindows', () => ({ useActiveWindows: () => ({ isLoading: false, isError: false, data: h.active }) }));
vi.mock('@/features/admin/hooks/useRetention', () => ({ useRetention: () => ({ isLoading: false, isError: false, data: { cohort: { d1_eligible: 10, d1_returned: 4, d7_eligible: 0, d7_returned: 0 } } }) }));
/* The name step's address parts are not under test. */
vi.mock('@/components/business/AddressAutocomplete', () => ({ AddressAutocomplete: () => null }));
vi.mock('@/components/business/PinDropModal', () => ({ PinDropModal: () => null }));
vi.mock('@/components/business/RequestAccessModal', () => ({ RequestAccessModal: () => null }));

import DashboardPage from '@/features/admin/pages/DashboardPage';
import type { CommandCentreV2 } from '@/features/admin/hooks/useCommandCentreV2';
import type { CcEngine } from '@/features/admin/hooks/useCcEngine';
import { HonoursSection } from '@/features/honours/HonoursSection';
import { top100ListRow } from '@/features/honours/honourRules';
import type { HonourRow, MemberHonours } from '@/features/honours/honourTypes';
import type { MemberTitles, Top100Progress } from '@/features/honours/titleTypes';
import { TOURNAMENT_CHECKED_ACTIONS, unknownTournament } from '../../supabase/functions/_shared/knownTournament';
import { DB_GUARD_MESSAGE, guardFetch, guardWebSocket, isDatabaseHost } from './dbGuard';
import { optimisticReviewPrefixes, useOptimisticReviewUpdate } from '@/hooks/useOptimisticReviewUpdate';
import { BusinessEditPreview } from '@/components/business/editor/BusinessEditPreview';
import { DEFAULT_OPENING_HOURS } from '@/components/business/editor/editorTypes';
import { Step2Other } from '@/features/business-create/Step2Other';
import { initialDraft, type BusinessCreateDraft } from '@/features/business-create/createRules';

const read = (p: string) => readFileSync(p, 'utf8');
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const withClient = (node: React.ReactNode, client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })) =>
  render(<QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);

beforeEach(() => {
  h.answers = {};
  h.track.mockClear();
  h.toastError.mockClear();
  h.rpc.mockReset();
  h.rpc.mockImplementation((name: string) => Promise.resolve({ data: h.answers[name] ?? null, error: null }));
  h.active.mau = { current: 58, previous: 52 };
  h.active.daily = [];
});
afterEach(() => { cleanup(); });

/* ------------------------------------------------------------------ item 1 */
function commandCentre(members: number): CommandCentreV2 {
  return {
    window_days: 7,
    target: { members, members_goal: 1000, clubs: 4, clubs_goal: 200, deadline: new Date(Date.now() + 51 * 7 * 86400000).toISOString(), signups: 9, signups_prev: 4, clubs_added: 0 },
    do_now: { stuck_rounds: { courses: 0, rounds: 0, members: 0, oldest_days: 0, items: [] }, gone_quiet: { members: 0, items: [] }, clubs_to_pitch: { clubs: 0, items: [] }, first_rounds: { members: 0, items: [] }, unreacted: { posts: 0, items: [] }, played_not_connected: 0, inbox: 0 },
    loop: { joined: 126, connected: 31, round_in: 30, opened: 22, posted: 14, invited: 5, could_connect: 54, waiting_on_body: 41, not_placed: 0 },
    coverage: [{ body: 'England Golf', members: 85, connected: 31, waitlisted: 0, live: true }],
    clubs: { profiles: 4, clubs_with_members: 38, members_at_club: 89, members: 126, top: [] },
    moat: { rounds_total: 4439, holes_total: 79353, reviews_total: 220, courses_played: 315, courses_measured: 38, rounds_window: 14, holes_window: 243, reviews_window: 5, rounds_buckets: [], holes_series: [], reviews_series: [], measured_series: [] },
    clubhouse: { posts: 28, posts_prev: 30, reactions: 51, video_posts: 6, reviews: 5, reviews_prev: 4, top: [], creators: [] },
    retention: { d30_connected_n: 19, d30_connected_returned: 14, d30_not_n: 35, d30_not_returned: 11, cohorts: [] },
    hours: { current_hour: 8, hours: [], peak: 4, peak_hour: 7 },
    computed_at: '2026-11-12T08:08:00Z',
  } as CommandCentreV2;
}
const ENGINE: CcEngine = { window_days: 7, golfers: { current: 14, previous: 12, weekly: [1, 2, 3, 4, 5, 6, 7, 8] }, invites: { sent: 9, joined: 3 }, connect: { median_hours: 2.4, n: 5, prev_median_hours: 3, prev_n: 5, weekly: [null, 3, 2, null, 2, 3, 4, 2] }, first_reaction: { median_hours: 3, n: 5, within_24h: 8, eligible: 10, weekly: [null, 3, 2, null, 2, 3, 4, 2] }, notifications: { enabled: 80, members: 131 }, computed_at: '2026-11-12T08:08:00Z' };
async function dashboard(members: number) {
  h.answers.get_admin_command_centre_v2 = commandCentre(members);
  h.answers.get_admin_cc_engine = ENGINE;
  withClient(<DashboardPage />);
  await waitFor(() => expect(q('[data-cc-tile="monthly"]')).not.toBeNull());
  return q('[data-cc-tile="monthly"]')!;
}

describe('Brief 237 item 1: the fourth Right now tile', () => {
  it('shows monthly active members as a share of all members, with no delta', async () => {
    const tile = await dashboard(126);
    expect(tile.querySelector('.ml')!.textContent).toBe('Monthly');
    expect(tile.querySelector('.v')!.textContent).toBe('46%');
    expect(tile.querySelector('.d')!.textContent).toBe('of users');
    expect(tile.querySelector('[data-cc-delta]')).toBeNull();
    expect(qa('[data-cc-tile]').map((t) => t.getAttribute('data-cc-tile'))).toEqual(['dau', 'wau', 'mau', 'monthly']);
    expect(document.body.textContent).not.toMatch(/WAU\/MAU|Sticky/);
  });
  it('rounds the share and follows the Members total on the page', async () => {
    h.active.mau = { current: 61, previous: 52 };
    const tile = await dashboard(180);
    expect(tile.querySelector('.v')!.textContent).toBe('34%');
  });
  it('DAU, WAU and MAU keep their figure and their delta', async () => {
    await dashboard(126);
    expect(qa('[data-cc-tile]').slice(0, 3).map((t) => [t.querySelector('.ml')!.textContent, t.querySelector('.v')!.textContent, !!t.querySelector('[data-cc-delta]')]))
      .toEqual([['DAU', '6', true], ['WAU', '38', true], ['MAU', '58', true]]);
  });
  it('its spark line is each day mau over members: flat mau draws a level line, rising mau a rising one', async () => {
    h.active.daily = [{ date: '2026-12-19', dau: 1, wau: 9, mau: 40 }, { date: '2026-12-20', dau: 9, wau: 1, mau: 40 }, { date: '2026-12-21', dau: 5, wau: 5, mau: 40 }];
    let tile = await dashboard(100);
    const ys = (el: HTMLElement) => (el.querySelector('svg path')!.getAttribute('d')!.match(/,(-?[\d.]+)/g) ?? []).map((s) => Number(s.slice(1)));
    const flat = ys(tile);
    expect(flat).toHaveLength(3);
    expect(new Set(flat).size).toBe(1);
    cleanup();
    h.active.daily = [{ date: '2026-12-19', dau: 9, wau: 9, mau: 20 }, { date: '2026-12-20', dau: 9, wau: 9, mau: 40 }, { date: '2026-12-21', dau: 9, wau: 9, mau: 60 }];
    tile = await dashboard(100);
    const rising = ys(tile);
    expect(rising[0]).toBeGreaterThan(rising[1]);
    expect(rising[1]).toBeGreaterThan(rising[2]);
  });
  it('shows a dash when there are no members', async () => {
    h.active.daily = [{ date: '2026-12-20', dau: 1, wau: 1, mau: 4 }, { date: '2026-12-21', dau: 1, wau: 1, mau: 5 }];
    const tile = await dashboard(0);
    expect(tile.querySelector('.v')!.textContent).toBe('—');
    expect(tile.querySelector('.d')!.textContent).toBe('of users');
    expect(tile.querySelector('svg')).toBeNull();
  });
  it('"WAU/MAU" appears nowhere in the app', () => {
    const hits: string[] = [];
    const walk = (dir: string) => { for (const name of readdirSync(dir)) { const p = join(dir, name); if (statSync(p).isDirectory()) { if (p !== join('src', 'test')) walk(p); } else if (/\.(tsx?|css|json)$/.test(name) && read(p).includes('WAU/MAU')) hits.push(p); } };
    walk('src');
    expect(hits).toEqual([]);
  });
});

/* ------------------------------------------------------------------ item 2 */
const hrow = (kind: string, value: number, tier: HonourRow['tier'], extra: Partial<HonourRow> = {}): HonourRow => ({
  kind, scope_key: '', label: kind, value, tier, bronze: 10, silver: 20, gold: 30, next_tier: tier ? 'silver' : 'bronze', next_at: tier ? 20 : 10, holders: 40, rarity_pct: 6, ...extra,
});
const HONOURS: MemberHonours = { visible: true, own: true, connected: true, honours: [
  hrow('courses_played', 58, 'silver', { label: 'Courses played' }),
  hrow('top100', 62, 'silver', { label: 'Top 100 · GB&I', scope_key: 'gb-i' }),
  hrow('top100', 9, 'bronze', { label: 'Top 100 · Worldwide', scope_key: 'global' }),
  hrow('top100', 12, 'gold', { label: 'Top 100 · USA', scope_key: 'usa' }),
] };
/* Steps here stand in for what the server sends; the order is the read's. */
const STEP = { bronze: 5, silver: 5 * 9, gold: 5 * 18 };
const LISTS: Top100Progress[] = [
  { scope_key: 'usa', label: 'USA', value: 91, tier: 'gold', ...STEP, next_tier: null, next_at: null },
  { scope_key: 'gb-i', label: 'GB&I', value: 62, tier: 'silver', ...STEP, next_tier: 'gold', next_at: STEP.gold },
  { scope_key: 'global', label: 'Worldwide', value: 9, tier: 'bronze', ...STEP, next_tier: 'silver', next_at: STEP.silver },
  { scope_key: 'europe', label: 'Continental Europe', value: 2, tier: null, ...STEP, next_tier: 'bronze', next_at: STEP.bronze },
];
const titles = (over: Partial<MemberTitles> = {}): MemberTitles => ({
  visible: true, own: true, year: 2026, first_year: 2027, racing: false, awarded_on: null, minimum_county: 3, minimum_top100: 5,
  held: [], races: [], top100_progress: LISTS, ...over,
});
async function section(t: MemberTitles | null, props: Partial<React.ComponentProps<typeof HonoursSection>> = {}, honours: MemberHonours = HONOURS) {
  h.answers.get_member_honours = honours;
  h.answers.get_member_titles = t;
  withClient(<HonoursSection userId="owner" isSelf onConnect={vi.fn()} {...props} />, new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_member_titles', { p_user_id: 'owner' }));
  await waitFor(() => expect(q('[data-honours="loading"]')).toBeNull());
}
const listRows = () => qa('[data-honour-top100-list]');
const medalOf = (row: HTMLElement) => { const m = row.querySelector('[data-honour-medal="top100"]')!; return [m.getAttribute('data-tier'), m.getAttribute('data-locked')]; };

describe('Brief 237 item 2: the Top 100 lists block shows all four lists', () => {
  it('lists every list the read sends, earned or not, in the read order and with its labels', async () => {
    await section(titles());
    expect(listRows().map((r) => r.getAttribute('data-honour-top100-list'))).toEqual(['usa', 'gb-i', 'global', 'europe']);
    expect(listRows().map((r) => r.querySelector('b')!.textContent)).toEqual(['USA', 'GB&I', 'Worldwide', 'Continental Europe']);
  });
  it('gold: the gold medal unlocked, "{value} · gold" and a full bar', async () => {
    await section(titles());
    const row = listRows()[0];
    expect(medalOf(row)).toEqual(['gold', null]);
    expect(row.querySelector('.hon-nline')!.textContent).toBe('91 · gold');
    expect(row.querySelector('.hon-bar i')!.getAttribute('style')).toContain('100%');
  });
  it('earned with a next step: the tier medal unlocked, the gap to the next tier, the bar against next_at', async () => {
    await section(titles());
    const [, silver, bronze] = listRows();
    expect(medalOf(silver)).toEqual(['silver', null]);
    expect(silver.querySelector('.hon-nline')!.textContent).toBe('62 of 90 · 28 to gold');
    expect(silver.querySelector('.hon-bar i')!.getAttribute('style')).toContain('69%');
    expect(medalOf(bronze)).toEqual(['bronze', null]);
    expect(bronze.querySelector('.hon-nline')!.textContent).toBe('9 of 45 · 36 to silver');
    expect(bronze.querySelector('.hon-bar i')!.getAttribute('style')).toContain('20%');
  });
  it('not earned: the locked bronze medal and the gap to bronze; nothing yet reads "none yet"', async () => {
    await section(titles({ top100_progress: [LISTS[3], { ...LISTS[3], scope_key: 'usa', label: 'USA', value: 0 }] }));
    const [some, none] = listRows();
    expect(medalOf(some)).toEqual(['bronze', 'true']);
    expect(some.querySelector('.hon-nline')!.textContent).toBe('2 of 5 · 3 to bronze');
    expect(some.querySelector('.hon-bar i')!.getAttribute('style')).toContain('40%');
    expect(none.querySelector('.hon-nline')!.textContent).toBe('0 of 5 · none yet');
    expect(medalOf(none)).toEqual(['bronze', 'true']);
  });
  it('earned lists also stay as tiles in the grid', async () => {
    await section(titles());
    const tiles = qa('[data-honour-tile]').map((t) => t.getAttribute('data-honour-tile'));
    for (const scope of ['gb-i', 'global', 'usa']) expect(tiles.some((key) => key!.includes('top100') && key!.includes(scope)), scope).toBe(true);
  });
  it('tapping the GB&I row opens the collection page', async () => {
    h.answers.get_top100_collection = { visible: true, own: true, list: { slug: 'gb-i', name: 'GB&I Top 100' }, holder: { name: 'Owner', avatar_url: null }, total: 100, collected: 0, since: null, latest: null, tier: null, bronze: 25, silver: 50, gold: 75, nations: [], courses: [], intro_seen: true, new_course_ids: [] };
    await section(titles());
    const row = listRows()[1];
    act(() => { row.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
    act(() => { row.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
    expect(h.track).toHaveBeenCalledWith('honour_top100_list_tap', { scope: 'gb-i' });
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'gb-i' }));
    expect(h.rpc).not.toHaveBeenCalledWith('get_honour_detail', expect.anything());
  });
  it('the block is hidden only when the read sends no lists, and never on someone else profile', async () => {
    await section(titles({ top100_progress: [] }));
    expect(q('[data-honours-top100-lists]')).toBeNull();
    cleanup();
    await section(titles({ own: false }), { isSelf: false }, { ...HONOURS, own: false });
    expect(q('[data-honours-top100-lists]')).toBeNull();
  });
  it('the row rule reads every figure from the read', () => {
    expect(top100ListRow({ value: 3, tier: null, bronze: 8 })).toEqual({ tier: 'bronze', locked: true, line: '3 of 8 · 5 to bronze', bar: '38%' });
    expect(top100ListRow({ value: 8, tier: 'bronze', bronze: 8, next_tier: 'silver', next_at: 16 })).toEqual({ tier: 'bronze', locked: false, line: '8 of 16 · 8 to silver', bar: '50%' });
    expect(top100ListRow({ value: 40, tier: 'gold', bronze: 8, next_tier: null, next_at: null })).toEqual({ tier: 'gold', locked: false, line: '40 · gold', bar: '100%' });
    expect(top100ListRow({ value: 0, tier: null, bronze: null })).toBeNull();
  });
});

/* ------------------------------------------------------------------ item 3 */
function fakeDb(result: { data: unknown; error: unknown }) {
  const calls: Array<[string, ...unknown[]]> = [];
  const chain: any = {};
  for (const m of ['from', 'select', 'eq']) chain[m] = (...args: unknown[]) => { calls.push([m, ...args]); return chain; };
  chain.maybeSingle = async () => { calls.push(['maybeSingle']); return result; };
  return { db: chain, calls };
}
describe('Brief 237 item 3: tee times and hole statistics check the tournament id too', () => {
  it('the checked actions are the five that take a tournament id', () => {
    expect(TOURNAMENT_CHECKED_ACTIONS).toEqual(['leaderboard', 'summary', 'scorecards', 'tee_times', 'hole_stats']);
  });
  it.each(['tee_times', 'hole_stats'])('%s: an id that is not in sr_tournaments is refused, a known one passes', async (action) => {
    const unknown = fakeDb({ data: null, error: null });
    expect(await unknownTournament(unknown.db, action, 'sr:tournament:999')).toBe(true);
    expect(unknown.calls).toEqual([['from', 'sr_tournaments'], ['select', 'id'], ['eq', 'sr_id', 'sr:tournament:999'], ['maybeSingle']]);
    expect(await unknownTournament(fakeDb({ data: { id: 'row' }, error: null }).db, action, 'abc')).toBe(false);
  });
  it('the backfill actions are unchanged: no lookup', async () => {
    for (const action of ['backfill_hole_stats', 'backfill_tee_times', 'backfill_missing_leaderboards', 'schedule']) {
      const none = fakeDb({ data: null, error: null });
      expect(await unknownTournament(none.db, action, 'abc')).toBe(false);
      expect(none.calls).toEqual([]);
    }
  });
});

/* ------------------------------------------------------------------ item 4 */
describe('Brief 237 item 4: test runs cannot reach the database', () => {
  const PROJECT = 'https://abcdefghijklmnop.supabase.co';
  it('refuses a database request with a rejected promise, never a throw, and counts it', async () => {
    const original = vi.fn(async () => new Response('ok'));
    const count = { requests: 0, sockets: 0 };
    const guarded = guardFetch(original as unknown as typeof fetch, count, PROJECT);
    let promise: Promise<Response> | undefined;
    expect(() => { promise = guarded(`${PROJECT}/rest/v1/analytics_events`, { method: 'POST', body: '{}' }); }).not.toThrow();
    expect(promise).toBeInstanceOf(Promise);
    await expect(promise).rejects.toBeInstanceOf(TypeError);
    await expect(guarded(new URL('https://other-project.supabase.co/functions/v1/x'))).rejects.toThrow(DB_GUARD_MESSAGE);
    await expect(guarded(new Request('https://another.supabase.co/auth/v1/user'))).rejects.toThrow('Network disabled in tests');
    expect(original).not.toHaveBeenCalled();
    expect(count).toEqual({ requests: 3, sockets: 0 });
  });
  it('the host in VITE_SUPABASE_URL is refused even when it is not a supabase.co address', async () => {
    const original = vi.fn(async () => new Response('ok'));
    const count = { requests: 0, sockets: 0 };
    await expect(guardFetch(original as unknown as typeof fetch, count, 'https://db.clbhouz.example')('https://db.clbhouz.example/rest/v1/x')).rejects.toThrow(DB_GUARD_MESSAGE);
    expect(original).not.toHaveBeenCalled();
    expect(isDatabaseHost(import.meta.env.VITE_SUPABASE_URL)).toBe(true);
  });
  it('lets a /locales request and any other address through untouched', async () => {
    const original = vi.fn(async () => new Response('{}'));
    const count = { requests: 0, sockets: 0 };
    const guarded = guardFetch(original as unknown as typeof fetch, count, PROJECT);
    const init = { cache: 'no-store' as const };
    await guarded('/locales/en/common.json', init);
    await guarded('https://api.mapbox.com/geocoding/v5/x.json');
    await guarded('https://media.clbhouz.co.uk/a.jpg');
    expect(original.mock.calls).toEqual([['/locales/en/common.json', init], ['https://api.mapbox.com/geocoding/v5/x.json', undefined], ['https://media.clbhouz.co.uk/a.jpg', undefined]]);
    expect(count).toEqual({ requests: 0, sockets: 0 });
  });
  it('a realtime socket to the database never opens; any other socket is the real one', () => {
    const made: string[] = [];
    class RealSocket { url: string; readyState = 1; constructor(url: string) { this.url = url; made.push(url); } }
    const count = { requests: 0, sockets: 0 };
    const Guarded = guardWebSocket(RealSocket, count, PROJECT);
    const inert = new Guarded('wss://abcdefghijklmnop.supabase.co/realtime/v1/websocket?apikey=x') as unknown as { readyState: number; send: (d: string) => void; close: () => void; addEventListener: unknown };
    expect(made).toEqual([]);
    expect(inert.readyState).toBe(0);
    expect(() => inert.send('{}')).not.toThrow();
    expect(typeof inert.addEventListener).toBe('function');
    inert.close();
    expect(inert.readyState).toBe(3);
    const real = new Guarded('wss://example.com/socket');
    expect(real).toBeInstanceOf(RealSocket);
    expect(made).toEqual(['wss://example.com/socket']);
    expect(count).toEqual({ requests: 0, sockets: 1 });
  });
  it('the shared setup installs it for every test file, and the run prints one summary line', () => {
    expect(globalThis.fetch.name).toBe('guardedFetch');
    const setup = read('src/test/setup.ts');
    expect(setup).toContain('const dbGuardCount = installDbGuard();');
    expect(setup).toContain('afterAll(() => recordDbGuard(dbGuardCount));');
    expect(setup).toContain("vi.mock('@/i18n/localeBackend'");
    expect(read('vitest.config.ts')).toContain("globalSetup: ['./src/test/dbGuardSummary.ts'],");
    expect(read('src/test/dbGuardSummary.ts').match(/console\.log\(/g)).toHaveLength(1);
  });
});

/* ------------------------------------------------------------------ item 5 */
describe('Brief 237 item 5: a failed review submit, edit or delete puts every cache back', () => {
  const C = 'course-1', U = 'user-1';
  const mine = { id: 'r-mine', user_id: U, course_id: C, rating: 7 };
  const theirs = { id: 'r-other', user_id: 'user-2', course_id: C, rating: 8 };
  /** The caches a course page and a profile really hold: long keys, and the two activity lists. */
  function seed(client: QueryClient, rated: boolean): Array<[QueryKey, unknown]> {
    const list = rated ? [theirs, mine] : [theirs];
    const entries: Array<[QueryKey, unknown]> = [
      [['course-reviews-full', C, 'newest', null, '', 0, 'personal', U], list],
      [['course-reviews-full', C, 'highest', 8, 'f', 0, 'personal', U], [...list]],
      [['course-reviews-full', C, 'community-sample', U], [{ user_id: 'user-2', rating: 8 }]],
      [['course-reviews-full', C, 'single-rater-context', U], { rater: 'user-2' }],
      [['course-rating-aggregates', C], { course_id: C, avg_overall_score: rated ? 7.5 : 8, review_count: rated ? 2 : 1, text_review_count: 1 }],
      [['course-rating-distribution', C], { 7: rated ? 1 : 0, 8: 1 }],
      [['user-course-activity', U], [{ course_id: C, plays: 2 }, { course_id: 'course-2', plays: 1 }]],
      [['user-played-courses-full', U, 2], [{ id: C, course_id: C }, { id: 'course-2', course_id: 'course-2' }]],
      /* Another course and another member: never touched. */
      [['course-reviews-full', 'course-2', 'newest'], [{ id: 'x', user_id: U, course_id: 'course-2', rating: 6 }]],
      [['user-course-activity', 'user-2'], [{ course_id: C, plays: 5 }]],
    ];
    if (rated) entries.push([['user-course-rating', C, U], { id: 'r-mine', rating: 7 }]);
    for (const [key, data] of entries) client.setQueryData(key, data);
    return entries;
  }
  const all = (client: QueryClient) => client.getQueryCache().getAll().map((query) => [JSON.stringify(query.queryKey), query.state.data] as const).sort((a, b) => a[0].localeCompare(b[0]));
  const hook = (client: QueryClient) => renderHook(() => useOptimisticReviewUpdate(), { wrapper: ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> }).result;
  function expectRestored(client: QueryClient, entries: Array<[QueryKey, unknown]>, before: ReturnType<typeof all>) {
    /* Exactly the caches that were there, each holding exactly what it held. */
    expect(all(client)).toStrictEqual(before);
    for (const [key, data] of entries) expect(client.getQueryData(key), JSON.stringify(key)).toStrictEqual(data);
    /* And every touched prefix is refetched for the truth. */
    for (const prefix of optimisticReviewPrefixes(C, U)) {
      for (const query of client.getQueryCache().findAll({ queryKey: prefix })) expect(query.state.isInvalidated, JSON.stringify(query.queryKey)).toBe(true);
    }
    expect(client.getQueryCache().find({ queryKey: ['course-reviews-full', 'course-2', 'newest'] })!.state.isInvalidated).toBe(false);
    expect(client.getQueryCache().find({ queryKey: ['user-course-activity', 'user-2'] })!.state.isInvalidated).toBe(false);
  }

  it('a failed submit: the long-keyed lists, the figures and the caches the step created are all as before', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const entries = seed(client, false);
    const before = all(client);
    const result = hook(client);
    let snapshot: Awaited<ReturnType<typeof result.current.optimisticAddReview>>;
    await act(async () => { snapshot = await result.current.optimisticAddReview(C, U, { rating: 9, review: 'Lovely' }); });
    /* The optimistic step really did change the screen. */
    expect((client.getQueryData(['course-reviews-full', C, 'newest', null, '', 0, 'personal', U]) as unknown[])).toHaveLength(2);
    expect((client.getQueryData(['course-rating-aggregates', C]) as { review_count: number }).review_count).toBe(2);
    expect(client.getQueryData(['user-course-rating', C, U])).toBeTruthy();
    expect(client.getQueryData(['course-reviews-full', C])).toBeTruthy();
    expect(snapshot!.entries!.map((e) => JSON.stringify(e.queryKey))).toContain(JSON.stringify(['course-reviews-full', C, 'newest', null, '', 0, 'personal', U]));
    act(() => { result.current.rollback(C, U, snapshot!); });
    expectRestored(client, entries, before);
    expect(client.getQueryData(['user-course-rating', C, U])).toBeUndefined();
    expect(client.getQueryData(['course-reviews-full', C])).toBeUndefined();
  });
  it('a failed edit: the member own review and the average go back to what they were', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const entries = seed(client, true);
    const before = all(client);
    const result = hook(client);
    let snapshot: Awaited<ReturnType<typeof result.current.optimisticAddReview>>;
    await act(async () => { snapshot = await result.current.optimisticAddReview(C, U, { rating: 10 }); });
    const edited = client.getQueryData(['course-reviews-full', C, 'newest', null, '', 0, 'personal', U]) as Array<{ user_id: string; rating: number }>;
    expect(edited.find((r) => r.user_id === U)!.rating).toBe(10);
    expect((client.getQueryData(['course-rating-aggregates', C]) as { avg_overall_score: number }).avg_overall_score).toBe(9);
    expect((client.getQueryData(['user-course-rating', C, U]) as { rating: number }).rating).toBe(10);
    act(() => { result.current.rollback(C, U, snapshot!); });
    expectRestored(client, entries, before);
  });
  it('a failed delete: the review, the figures and both activity lists come back', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const entries = seed(client, true);
    const before = all(client);
    const result = hook(client);
    let snapshot: Awaited<ReturnType<typeof result.current.optimisticDeleteReview>>;
    await act(async () => { snapshot = await result.current.optimisticDeleteReview(C, U); });
    expect(client.getQueryData(['course-reviews-full', C, 'newest', null, '', 0, 'personal', U])).toEqual([theirs]);
    expect(client.getQueryData(['user-course-rating', C, U])).toBeNull();
    expect(client.getQueryData(['user-course-activity', U])).toEqual([{ course_id: 'course-2', plays: 1 }]);
    expect(client.getQueryData(['user-played-courses-full', U, 2])).toEqual([{ id: 'course-2', course_id: 'course-2' }]);
    expect((client.getQueryData(['course-rating-aggregates', C]) as { review_count: number }).review_count).toBe(1);
    act(() => { result.current.rollback(C, U, snapshot!); });
    expectRestored(client, entries, before);
    expect(client.getQueryData(['user-course-activity', U])).toEqual([{ course_id: C, plays: 2 }, { course_id: 'course-2', plays: 1 }]);
    expect(client.getQueryData(['user-played-courses-full', U, 2])).toEqual([{ id: C, course_id: C }, { id: 'course-2', course_id: 'course-2' }]);
  });
  it('the snapshot keeps its four earlier fields beside the new entries', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    seed(client, true);
    const result = hook(client);
    let snapshot: Awaited<ReturnType<typeof result.current.optimisticDeleteReview>>;
    await act(async () => { snapshot = await result.current.optimisticDeleteReview(C, U); });
    expect(Object.keys(snapshot!).sort()).toEqual(['entries', 'previousAggregates', 'previousDistribution', 'previousReviews', 'previousUserRating']);
    expect(snapshot!.previousUserRating).toEqual({ id: 'r-mine', rating: 7 });
    expect(snapshot!.previousAggregates).toEqual({ course_id: C, avg_overall_score: 7.5, review_count: 2, text_review_count: 1 });
  });
});

/* ------------------------------------------------------------------ item 6 */
describe('Brief 237 item 6: Contact us wording', () => {
  const page = read('src/pages/manage/ContactPage.tsx');
  it('reads "your requests" mid-sentence in all three places', () => {
    expect(page).toContain("<p>We'll reply in your requests and let you know when we do.</p>");
    expect(page).toContain('>Go to your requests</button>');
    expect(page).toContain("Tell us what's going on and we'll reply in your requests. Include as much detail as you can.");
    expect(page).not.toContain('Your requests');
  });
  it('the page title and the Settings row keep "Your requests"', () => {
    expect(read('src/pages/manage/MyRequestsPage.tsx')).toContain('<ManagePageShell title="Your requests">');
    expect(read('src/components/settings/SettingsTabContent.tsx')).toContain("row('Your requests', '/manage/requests'");
  });
});

/* ------------------------------------------------------------------ item 7 */
describe('Brief 237 item 7: a business needs a name', () => {
  const completion = { logo: null, cover: null, description: '', foundedYear: '', lat: null, lng: null, phone: '', website: '', showOpeningHours: false, openingHours: DEFAULT_OPENING_HOURS };
  function preview(onSave = vi.fn(async () => true)) {
    render(<BusinessEditPreview name="Sample business" category="Other" city="London" primaryAction={null} completion={completion} clubLinked={false} editor={false} busy={false}
      onSave={onSave} onPhoto={vi.fn(async () => true)} onFocusLegacy={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /^Name / }));
    return onSave;
  }
  it('Edit business: an empty name shows "Add your business name" under the field and sends no save', () => {
    const onSave = preview();
    const input = screen.getByRole('textbox', { name: 'Business name' });
    expect(screen.queryByTestId('be2-name-error')).toBeNull();
    expect(screen.getByText('Shown on your profile and in search.')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '   ' } });
    const message = screen.getByTestId('be2-name-error');
    expect(message.textContent).toBe('Add your business name');
    expect(message.getAttribute('role')).toBe('alert');
    /* Under the name field: the field's label is the element just before it. */
    expect(message.previousElementSibling).toBe(input.closest('label'));
    const done = screen.getByRole('button', { name: 'Done' });
    expect(done).toBeDisabled();
    fireEvent.click(done);
    expect(onSave).not.toHaveBeenCalled();
    expect(h.toastError).not.toHaveBeenCalled();
    expect(screen.getByTestId('be2-identity-sheet')).toBeInTheDocument();
  });
  it('Edit business: a real name clears the message and saves trimmed', async () => {
    const onSave = preview();
    const input = screen.getByRole('textbox', { name: 'Business name' });
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.change(input, { target: { value: '  The Range  ' } });
    expect(screen.queryByTestId('be2-name-error')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledExactlyOnceWith('name', 'The Range'));
  });
  it('Edit business: the page never sends an empty name, and shows the database refusal in the error toast', () => {
    const editor = read('src/pages/BusinessProfileEditor.tsx');
    expect(editor).toContain("key === 'name' && !String(value ?? '').trim() ? Promise.resolve(false) : runPartial(");
    expect(editor).toContain("if (/A business needs a name/i.test(String((cause as { message?: string } | null)?.message ?? ''))) toast.error('A business needs a name');");
  });
  it('create flow: Continue is disabled while the trimmed name is empty, with no error toast', async () => {
    const onContinue = vi.fn();
    const Harness: React.FC = () => {
      const [draft, setDraft] = React.useState<BusinessCreateDraft>({ ...initialDraft(new URLSearchParams()), category: 'Restaurant / Cafe' as BusinessCreateDraft['category'] });
      return <Step2Other draft={draft} setDraft={(fn) => setDraft(fn)} userId="me" onContinue={onContinue} />;
    };
    withClient(<Harness />);
    const go = screen.getByTestId('bizc-continue-2') as HTMLButtonElement;
    const input = screen.getByTestId('bizc-name').querySelector('input') as HTMLInputElement;
    expect(go.disabled).toBe(true);
    fireEvent.change(input, { target: { value: '    ' } });
    expect(go.disabled).toBe(true);
    fireEvent.click(go);
    expect(onContinue).not.toHaveBeenCalled();
    expect(h.toastError).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'The Range Cafe' } });
    await waitFor(() => expect(go.disabled).toBe(false));
    fireEvent.click(go);
    expect(onContinue).toHaveBeenCalledTimes(1);
  });
});
