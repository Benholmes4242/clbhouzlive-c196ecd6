/** Brief 225 — Honours Phase 2: the profile section, the honour sheets, the
 *  earned moment and the Activity row. Structure and rules, from the brief. */
import React from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({
  rpc: vi.fn(),
  answers: {} as Record<string, unknown>,
  track: vi.fn(),
  share: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'in', 'eq', 'neq', 'not', 'or', 'lte', 'order', 'limit', 'update', 'insert']) chain[k] = () => chain;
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

import { HonoursSection } from '@/features/honours/HonoursSection';
import { HonourSheet } from '@/features/honours/HonourSheet';
import { HonourEarnedGate } from '@/features/honours/HonourEarnedGate';
import { HonourMedal } from '@/features/honours/HonourMedal';
import { honoursKeys, DETAIL_ALL, DETAIL_PAGE } from '@/features/honours/useHonours';
import {
  HONOUR_ORDER, bestFirst, closestLine, closestNext, closestNextWithFill, crownName, crownsLine, earnedBody, earnedInOrder,
  earnedTitle, explainer, honourProfileLink, itemRight, itemSub, listEyebrow, monthYear, parseHonourParam, rarityLine, seeAllLabel, showsProgress, showsRarity, showsTierRows,
  shareText, sheetSub, shortDate, thresholdLine, unit,
} from '@/features/honours/honourRules';
import type { HonourDetail, HonourRow, MemberHonours, UnseenHonour } from '@/features/honours/honourTypes';
import { MEDAL_BRONZE, MEDAL_GOLD, MEDAL_SILVER } from '@/lib/tokens/medals';
import { CATEGORIES } from '@/lib/notifications/notificationCategories';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { resolveKind, isCrownNotifType } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { burstSegments } from '@/features/activity-v2/activityFoldRules';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';

/* Thresholds here stand in for what the server sends; the app never writes one. */
const row = (kind: string, value: number, tier: HonourRow['tier'], extra: Partial<HonourRow> = {}): HonourRow => ({
  kind, scope_key: '', label: kind, value, tier, bronze: 10, silver: 20, gold: 30,
  next_tier: tier === 'gold' ? null : tier === 'silver' ? 'gold' : tier === 'bronze' ? 'silver' : 'bronze',
  next_at: tier === 'gold' ? null : tier === 'silver' ? 30 : tier === 'bronze' ? 20 : 10,
  holders: 40, rarity_pct: 6, ...extra,
});
const honours = (rows: HonourRow[], over: Partial<MemberHonours> = {}): MemberHonours => ({ visible: true, own: true, connected: true, honours: rows, ...over });
const detail = (over: Partial<HonourDetail> = {}): HonourDetail => ({
  ...row('courses_played', 64, 'silver', { label: 'Courses played', bronze: 11, silver: 22, gold: 99, next_at: 99 }),
  visible: true, own: true, tier_dates: { bronze: '2023-06-04', silver: '2025-08-19', gold: null }, total_items: 64,
  items: [{ course_id: 'c1', course_name: 'Rye · Old', region: 'East Sussex', date: '2026-12-12' }], ...over,
});

const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };

const Where: React.FC = () => { const l = useLocation(); return <span data-testid="where">{l.pathname + l.search}</span>; };
function mount(node: React.ReactNode, path = '/profile') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}>{node}<Where /></MemoryRouter></QueryClientProvider>);
  return { ...view, client };
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));

beforeEach(() => {
  h.answers = {};
  h.track.mockClear();
  h.share.mockClear();
  h.rpc.mockReset();
  h.rpc.mockImplementation((name: string) => {
    const value = h.answers[name];
    if (value instanceof Promise) return value;
    return Promise.resolve({ data: value ?? null, error: null });
  });
  sessionStorage.clear();
});
afterEach(() => { cleanup(); document.querySelectorAll('[data-test-blocker]').forEach((n) => n.remove()); });

const section = (data: MemberHonours | null, props: Partial<React.ComponentProps<typeof HonoursSection>> = {}) => {
  h.answers.get_member_honours = data;
  return mount(<HonoursSection userId="owner" isSelf onConnect={vi.fn()} {...props} />);
};

const FULL: HonourRow[] = [
  row('eagles', 7, 'bronze', { label: 'Eagles' }),
  row('courses_played', 64, 'silver', { label: 'Courses played', next_at: 99 }),
  row('course_records', 3, 'bronze', { label: 'Course records' }),
  row('top100', 27, 'bronze', { label: 'Top 100 · GB&I', scope_key: 'gb-i' }),
  row('albatrosses', 1, 'gold', { label: 'Albatross', bronze: null, silver: null }),
  row('hole_photos', 4, null, { label: 'Hole photos' }),
];

describe('Brief 225 §3 the six states of the Honours section', () => {
  it('(6) loading: eight tile shells in the grid, no count, nothing else', () => {
    section(null);
    h.answers.get_member_honours = new Promise(() => {});
    cleanup();
    mount(<HonoursSection userId="owner" isSelf onConnect={vi.fn()} />);
    expect(q('[data-honours]')!.getAttribute('data-honours')).toBe('loading');
    expect(qa('[data-honour-shell]')).toHaveLength(8);
    expect(qa('[data-honour-shell] .hon-sk.sq')).toHaveLength(8);
    expect(q('[data-honours-count]')).toBeNull();
    expect(q('[data-honours-grid]')).not.toBeNull();
  });

  it('(1) yours, connected, earned: the grid and the count, no Closest next, the Top 100 list in its own row', async () => {
    section(honours(FULL));
    await waitFor(() => expect(q('[data-honours="earned"]')).not.toBeNull());
    expect(q('[data-honours-count]')!.textContent).toBe('4 earned');
    expect(qa('[data-honours-grid] [data-honour-tile]')).toHaveLength(4);
    expect(q('[data-honours-closest]')).toBeNull();
    expect(q('[data-top100-course-tile="gb-i"]')).not.toBeNull();
    expect(qa('[data-honour-locked]')).toHaveLength(0);
    expect(q('[data-honours-unlock]')).toBeNull();
    expect(q('[data-cp86-section="honours"]')).not.toBeNull();
  });

  it("(2) someone else's: the grid only, no closest next and no locked tile", async () => {
    section(honours(FULL.filter((r) => r.tier), { own: false, connected: null }), { isSelf: false });
    await waitFor(() => expect(q('[data-honours="visitor"]')).not.toBeNull());
    expect(qa('[data-honour-tile]')).toHaveLength(5);
    expect(q('[data-honours-closest]')).toBeNull();
    expect(q('[data-locked]')).toBeNull();
    expect(q('[data-honours-unlock]')).toBeNull();
  });

  it('(3) yours, connected, nothing earned: the closest as locked tiles, no count, the line, no Closest next', async () => {
    section(honours([row('courses_played', 19, null, { label: 'Courses played' }), row('eagles', 2, null, { label: 'Eagles', next_at: 3 }), row('crowns', 4, null, { label: 'Crowns' })]));
    await waitFor(() => expect(q('[data-honours="none"]')).not.toBeNull());
    expect(q('[data-honours-none]')!.textContent).toBe('None yet. Tap one to see what it takes.');
    expect(q('[data-honours-count]')).toBeNull();
    expect(q('[data-honours-closest]')).toBeNull();
    expect(qa('[data-honour-locked-tile]').map((n) => n.getAttribute('data-honour-locked-tile'))).toEqual(['courses_played', 'eagles', 'crowns']);
    expect(qa('[data-honour-locked-tile] .hon-fig').map((n) => n.textContent)).toEqual(['19', '2', '4']);
    expect(qa('[data-honour-locked-tile] [data-honour-medal]').map((n) => n.getAttribute('data-locked'))).toEqual(['true', 'true', 'true']);
  });

  it('(4) yours, not connected, nothing earned: four locked "?" tiles and the unlock card', async () => {
    const onConnect = vi.fn();
    section(honours([], { connected: false }), { onConnect });
    await waitFor(() => expect(q('[data-honours="unconnected"]')).not.toBeNull());
    expect(qa('[data-honour-locked]').map((n) => n.getAttribute('data-honour-locked'))).toEqual(['course_records', 'courses_played', 'eagles', 'crowns']);
    expect(qa('[data-honour-locked] .hon-fig').map((n) => n.textContent)).toEqual(['?', '?', '?', '?']);
    expect(qa('[data-honour-locked] [data-locked="true"]')).toHaveLength(4);
    expect(q('[data-honours-unlock] > b')!.textContent).toBe("You've probably earned some already");
    expect(q('[data-honours-unlock] > p')!.textContent).toBe("Connect your handicap and we go through every round you've played: courses, eagles, holes in one, course records and crowns. Reviews and hole photos count straight away.");
    expect(q('[data-honours-connect]')!.textContent).toBe('Connect handicap');
    press(q('[data-honours-connect]')!);
    expect(onConnect).toHaveBeenCalledTimes(1);
    expect(h.track).toHaveBeenCalledWith('honour_connect_tap');
    expect(q('[data-honours-closest]')).toBeNull();
  });

  it('(4) yours, not connected, with ratings or photos earned: the grid, then the unlock card', async () => {
    section(honours([row('courses_rated', 12, 'bronze', { label: 'Courses rated' })], { connected: false }));
    await waitFor(() => expect(q('[data-honours="unconnected"]')).not.toBeNull());
    expect(qa('[data-honour-tile]')).toHaveLength(1);
    expect(qa('[data-honour-locked]')).toHaveLength(0);
    expect(q('[data-honours-unlock]')).not.toBeNull();
  });

  it.each([
    ['someone else with nothing earned', honours([], { own: false, connected: null })],
    ['visible false', honours(FULL, { visible: false, own: false })],
    ['a failed read', null],
  ])('(5) %s: the section is not rendered at all', async (_name, data) => {
    section(data as MemberHonours | null, { isSelf: false });
    await waitFor(() => expect(h.rpc).toHaveBeenCalled());
    await waitFor(() => expect(q('[data-honours]')).toBeNull());
    expect(q('[data-cp86-section="honours"]')).toBeNull();
  });

  it('a read that throws never breaks the page', async () => {
    h.rpc.mockImplementation(() => { throw new Error('offline'); });
    mount(<HonoursSection userId="owner" isSelf onConnect={vi.fn()} />);
    await waitFor(() => expect(q('[data-honours]')).toBeNull());
  });
});

describe('Brief 225 §3.1 tile order, labels and taps', () => {
  it('gold, then silver, then bronze, in the fixed order within a tier', () => {
    const rows = [
      row('eagles', 3, 'bronze'), row('top100', 30, 'bronze', { scope_key: 'usa' }), row('top100', 30, 'bronze', { scope_key: 'global' }),
      row('courses_played', 60, 'silver'), row('crowns', 60, 'silver'), row('albatrosses', 1, 'gold'), row('course_records', 9, 'gold'),
      row('hole_photos', 2, null), row('course_regular', 1, 'bronze'), row('holes_in_one', 1, 'bronze'),
    ];
    expect(earnedInOrder(rows).map((r) => (r.kind === 'top100' ? `top100:${r.scope_key}` : r.kind))).toEqual([
      'course_records', 'albatrosses', 'crowns', 'courses_played', 'course_regular', 'top100:global', 'top100:usa', 'holes_in_one', 'eagles',
    ]);
  });
  it('the fixed order is the one in the brief', () => {
    expect([...HONOUR_ORDER]).toEqual(['wins', 'top10s', 'world_rank', 'golfers_improved', 'golfers_coached', 'course_records', 'crowns', 'course_regular', 'courses_played', 'top100:global', 'top100:gb-i', 'top100:europe', 'top100:usa', 'courses_rated', 'hole_photos', 'holes_in_one', 'albatrosses', 'eagles']);
  });
  it("a tile shows the server's label and value at medal 60, and a tap on GB&I opens the collection page", async () => {
    h.answers.get_honour_detail = detail();
    h.answers.get_top100_collection = { visible: true, own: true, list: { slug: 'gb-i', name: 'GB&I Top 100' }, holder: { name: 'Owner', avatar_url: null }, total: 100, collected: 0, since: null, latest: null, tier: null, bronze: 25, silver: 50, gold: 75, nations: [], courses: [], intro_seen: true, new_course_ids: [] };
    section(honours(FULL));
    await waitFor(() => expect(qa('[data-honour-tile]').length).toBe(5));
    const tile = q('[data-honour-tile="top100:gb-i"]')!;
    /* Brief 267: the GB&I tile is a leather cover now, with no medal. */
    expect(tile.querySelector('.t100c-name')!.textContent).toBe('GB&I');
    expect(tile.querySelector('.t100c-n')!.textContent).toBe('27/100');
    expect(tile.querySelector('[data-honour-medal]')).toBeNull();
    press(tile);
    await waitFor(() => expect(q('[data-top100-collection]')).not.toBeNull());
    expect(q('[data-honour-sheet]')).toBeNull();
    expect(h.track).toHaveBeenCalledWith('honour_tile_tap', { kind: 'top100', scope: 'gb-i', own: true });
    expect(h.rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'gb-i' });
    expect(h.rpc).not.toHaveBeenCalledWith('get_honour_detail', expect.anything());
  });
  it('a locked tile in the nothing-earned state opens that honour and reports the tap', async () => {
    h.answers.get_honour_detail = detail();
    section(honours([row('courses_played', 19, null, { label: 'Courses played' }), row('eagles', 2, null, { label: 'Eagles', next_at: 3 })]));
    await waitFor(() => expect(q('[data-honour-locked-tile]')).not.toBeNull());
    press(q('[data-honour-locked-tile="courses_played"]')!);
    await waitFor(() => expect(q('[data-honour-sheet="courses_played"]')).not.toBeNull());
    expect(h.track).toHaveBeenCalledWith('honour_closest_tap', { kind: 'courses_played', scope: '' });
  });
});

describe('Brief 225 §3.2 closest next', () => {
  it('ranks by value over next_at, then the smaller gap, and takes three', () => {
    const rows = [
      row('a', 31, 'bronze', { next_at: 50 }), row('b', 7, 'bronze', { next_at: 10 }), row('c', 64, 'silver', { next_at: 100 }),
      row('d', 14, 'bronze', { next_at: 20 }), row('e', 0, null, { next_at: 5 }), row('f', 9, 'gold', { next_at: null, next_tier: null }),
    ];
    expect(closestNext(rows).map((c) => c.row.kind)).toEqual(['b', 'd', 'c']);
  });
  it('a row with no value or no next rung is never a candidate', () => {
    expect(closestNext([row('e', 0, null), row('f', 9, 'gold', { next_at: null, next_tier: null })])).toEqual([]);
  });
  it('reads "{value} of {next_at} · {gap} to {next_tier}"; a locked tile draws the medal in the next tone', async () => {
    expect(closestLine(closestNext([row('eagles', 7, 'bronze', { next_at: 10 })])[0])).toBe('7 of 10 · 3 to silver');
    section(honours([row('eagles', 7, null, { label: 'Eagles', next_at: 10 })]));
    await waitFor(() => expect(q('[data-honour-locked-tile="eagles"]')).not.toBeNull());
    const medal = q('[data-honour-locked-tile="eagles"] [data-honour-medal]')!;
    expect(medal.getAttribute('data-tier')).toBe('bronze');
    expect(medal.getAttribute('data-locked')).toBe('true');
    expect(medal.style.width).toBe('60px');
    expect(q('[data-honour-locked-tile="eagles"] .hon-fig')!.textContent).toBe('7');
  });
  it('nothing earned: fewer than three are filled with Courses played, Courses rated, Hole photos at their first threshold', () => {
    const rows = [row('eagles', 2, null, { next_at: 3 }), row('courses_rated', 0, null, { next_at: 12 }), row('hole_photos', 0, null, { next_at: null, next_tier: null, bronze: 8 }), row('courses_played', 0, null, { next_at: 25 })];
    const out = closestNextWithFill(rows);
    expect(out.map((c) => c.row.kind)).toEqual(['eagles', 'courses_played', 'courses_rated']);
    expect(closestLine(out[1])).toBe('0 of 25 · 25 to bronze');
    expect(closestNextWithFill([row('hole_photos', 0, null, { next_at: null, next_tier: null, bronze: 8 })]).map(closestLine)).toEqual(['0 of 8 · 8 to bronze']);
  });
  it('a fill kind the read does not carry is left out rather than given a made-up threshold', () => {
    expect(closestNextWithFill([row('eagles', 2, null, { next_at: 3 })]).map((c) => c.row.kind)).toEqual(['eagles']);
  });
});

describe('Brief 225 §2 the medal', () => {
  it.each([[30, 13], [34, 14], [40, 17], [60, 25], [88, 37], [104, 44]])('size %i draws its glyph at 42%% (%i)', (size, glyph) => {
    render(<HonourMedal kind="crowns" tier="gold" size={size} />);
    const medal = q('[data-honour-medal]')!;
    expect(medal.style.width).toBe(`${size}px`);
    expect(medal.querySelector('svg')!.getAttribute('width')).toBe(String(glyph));
    expect(medal.querySelector('svg')!.getAttribute('stroke-width')).toBe('1.6');
  });
  it.each([['gold', MEDAL_GOLD], ['silver', MEDAL_SILVER], ['bronze', MEDAL_BRONZE]] as const)('%s takes its tone from the medal tokens', (tier, tone) => {
    render(<HonourMedal kind="eagles" tier={tier} size={60} />);
    expect(q('[data-honour-medal]')!.style.getPropertyValue('--tone')).toBe(tone);
    expect(q('[data-honour-medal] svg')!.getAttribute('stroke')).toBe(tone);
    expect(q('.hon-mlock')).toBeNull();
  });
  it('locked adds the class and the 22px lock badge', () => {
    render(<HonourMedal kind="eagles" tier="silver" size={34} locked />);
    expect(q('[data-honour-medal]')!.classList.contains('is-locked')).toBe(true);
    expect(q('.hon-mlock')).not.toBeNull();
    const css = readFileSync('src/features/honours/honours.css', 'utf8');
    expect(css).toMatch(/\.hon-medal\.is-locked \{ opacity:\.55;/);
    expect(css).toMatch(/\.hon-mlock \{[^}]*width:22px; height:22px;/);
    expect(css).toMatch(/\.hon-medal \{[^}]*border-radius:34%;[^}]*backdrop-filter:blur\(1\.5px\) saturate\(1\.3\) brightness\(1\.06\)/);
  });
  it('every kind has its own glyph', () => {
    const kinds = ['course_records', 'crowns', 'course_regular', 'courses_played', 'top100', 'courses_rated', 'hole_photos', 'holes_in_one', 'albatrosses', 'eagles'];
    const drawn = kinds.map((kind) => { const v = render(<HonourMedal kind={kind} tier="gold" size={60} />); const html = v.container.querySelector('svg')!.innerHTML; v.unmount(); return html; });
    expect(new Set(drawn).size).toBe(kinds.length);
  });
  it('the round-award medal is a different component and is not imported here', () => {
    for (const name of readdirSync('src/features/honours')) expect(readFileSync(join('src/features/honours', name), 'utf8')).not.toMatch(/import[^;]*(AwardMark|useRoundAwards)/);
  });
});

describe('Brief 225 §4 sheet wording', () => {
  it.each([
    ['courses_played', 1, 'course'], ['courses_played', 64, 'courses'], ['crowns', 1, 'crown'], ['crowns', 12, 'crowns'],
    ['course_records', 1, 'record'], ['course_records', 5, 'records'], ['course_regular', 1, 'course'], ['top100', 2, 'courses'],
    ['eagles', 1, 'eagle'], ['eagles', 7, 'eagles'], ['holes_in_one', 1, 'hole in one'], ['holes_in_one', 2, 'holes in one'],
    ['hole_photos', 1, 'photo'], ['albatrosses', 2, 'albatrosses'],
  ])('unit %s at %i is "%s"', (kind, n, word) => { expect(unit(kind as string, n as number)).toBe(word); });

  it('the header sub per kind', () => {
    expect(sheetSub({ kind: 'courses_played', tier: 'silver', value: 64 })).toBe('Silver · 64 courses');
    expect(sheetSub({ kind: 'courses_played', tier: null, value: 19 })).toBe('Not yet earned · 19 courses');
    expect(sheetSub({ kind: 'top100', tier: 'bronze', value: 27 })).toBe('Bronze · 27 of 100');
    expect(sheetSub({ kind: 'crowns', tier: 'bronze', value: 12, total_items: 9 })).toBe('Bronze · 12 crowns at 9 courses');
    expect(sheetSub({ kind: 'crowns', tier: 'bronze', value: 1, total_items: 1 })).toBe('Bronze · 1 crown at 1 course');
    expect(sheetSub({ kind: 'course_records', tier: 'bronze', value: 3 })).toBe('Bronze · 3 records');
    expect(sheetSub({ kind: 'albatrosses', tier: 'gold', value: 1 })).toBe('Gold · 1');
  });
  it('a tier row reads its threshold with a singular unit at one', () => {
    expect(thresholdLine('course_records', 1)).toBe('1 record');
    expect(thresholdLine('crowns', 10)).toBe('10 crowns');
  });

  it('rarity: the percentage, gold wording, under 1%, and ten holders or fewer', () => {
    expect(rarityLine({ tier: 'silver', holders: 400, rarity_pct: 6 })).toBe('6% of members hold silver or better');
    expect(rarityLine({ tier: 'bronze', holders: 400, rarity_pct: 4 })).toBe('4% of members hold bronze or better');
    expect(rarityLine({ tier: 'gold', holders: 40, rarity_pct: 2 })).toBe('2% of members hold gold');
    expect(rarityLine({ tier: 'silver', holders: 40, rarity_pct: 0.4 })).toBe('Fewer than 1% of members hold silver or better');
    expect(rarityLine({ tier: 'gold', holders: 11, rarity_pct: 0.2 })).toBe('Fewer than 1% of members hold gold');
    expect(rarityLine({ tier: 'gold', holders: 10, rarity_pct: 0.2 })).toBe('Held by 10 members');
    expect(rarityLine({ tier: 'gold', holders: 2, rarity_pct: 0.1 })).toBe('Held by 2 members');
    expect(rarityLine({ tier: 'gold', holders: 1, rarity_pct: 0.1 })).toBe('Held by 1 member');
    expect(rarityLine({ tier: null, holders: 400, rarity_pct: 6 })).toBeNull();
    expect(rarityLine({ tier: 'bronze', holders: null, rarity_pct: null })).toBeNull();
  });

  it('the explainer, own and visitor', () => {
    expect(explainer('courses_played', true)).toBe("A course counts once it's on your handicap record, or once you've rated or ticked it.");
    expect(explainer('courses_played', false)).toBeNull();
    expect(explainer('top100', true)).toBe('Each of the four lists is its own honour: World, GB&I, Europe and USA.');
    expect(explainer('top100', false)).toBe(explainer('top100', true));
    expect(explainer('crowns', true)).toBe('A crown is the all-time best at a course for birdies, eagles, aces, albatrosses, Stableford or best round against your handicap. Only courses at least 5 members have played count. Course records sit in their own honour.');
    expect(explainer('course_records', false)).toBe("The lowest gross score anyone on clbhouz has posted at the course. Only courses at least 5 members have played count. Women's records are kept separately.");
    expect(explainer('course_regular', true)).toBe("You're the regular at a course when you've played it more than anyone in the last 90 days, at least 3 rounds. A tie holds nothing. It moves as the 90 days roll on.");
    expect(explainer('course_regular', false)).toBe("They're the regular at a course when they've played it more than anyone in the last 90 days, at least 3 rounds. A tie holds nothing. It moves as the 90 days roll on.");
    expect(explainer('albatrosses', true)).toBe('One tier only. The first albatross is gold.');
    for (const kind of ['courses_rated', 'hole_photos', 'eagles', 'holes_in_one']) expect(explainer(kind, true)).toBeNull();
  });

  it('rulings of 20 Dec 2026: which kinds leave out tier rows, the progress block and the rarity line', () => {
    const kinds = ['course_records', 'crowns', 'course_regular', 'courses_played', 'top100', 'courses_rated', 'hole_photos', 'holes_in_one', 'albatrosses', 'eagles'];
    expect(kinds.filter((k) => !showsTierRows(k))).toEqual(['albatrosses']);
    expect(kinds.filter((k) => !showsProgress(k))).toEqual(['course_regular']);
    expect(kinds.filter((k) => !showsRarity(k))).toEqual(['course_records', 'crowns', 'course_regular']);
  });

  it('the list eyebrow, own and visitor', () => {
    expect([listEyebrow('crowns', true), listEyebrow('crowns', false)]).toEqual(['Crowns you hold', 'Crowns held']);
    expect([listEyebrow('course_records', true), listEyebrow('course_records', false)]).toEqual(['Records you hold', 'Records held']);
    expect([listEyebrow('course_regular', true), listEyebrow('course_regular', false)]).toEqual(["Where you're the regular", "Where they're the regular"]);
    expect([listEyebrow('albatrosses', true), listEyebrow('albatrosses', false)]).toEqual(['Yours', 'Theirs']);
    for (const kind of ['courses_played', 'top100', 'courses_rated', 'hole_photos', 'eagles', 'holes_in_one']) expect(listEyebrow(kind, true)).toBe('Latest');
  });

  it('row subs and right figures for every kind', () => {
    const now = new Date('2026-12-20T12:00:00Z');
    expect([itemSub('courses_played', { region: 'Kent', date: '2026-11-30' }), itemRight('courses_played', { date: '2026-11-30' }, now)]).toEqual(['Kent', '30 Nov']);
    expect(itemRight('courses_played', { date: '2025-08-03' }, now)).toBe('3 Aug 2025');
    expect(itemSub('top100', { rank: 14, how: 'played' })).toBe('No. 14 · played');
    expect(itemSub('top100', { rank: 31, how: 'rated' })).toBe('No. 31 · rated');
    expect(itemSub('top100', { rank: 8, how: 'ticked' })).toBe('No. 8 · ticked');
    expect(itemSub('courses_rated', { region: 'Surrey', rating: 8 })).toBe('Surrey');
    expect(itemSub('hole_photos', { hole_no: 7, how: 'approved' })).toBe('Hole 7');
    expect(itemSub('hole_photos', { hole_no: 7, how: 'pending' })).toBe('Hole 7 · awaiting check');
    expect(itemSub('eagles', { count: 1 })).toBe('1 eagle in the round');
    expect(itemSub('eagles', { count: 2 })).toBe('2 eagles in the round');
    expect(itemSub('holes_in_one', {})).toBe('Hole in one');
    expect(itemSub('albatrosses', {})).toBe('Albatross');
    expect([itemSub('course_records', { value: 68, date: '2025-08-03' }), itemRight('course_records', { members_at_course: 8 })]).toEqual(['68 · 3 Aug 2025', '8 members']);
    expect(itemRight('course_records', { members_at_course: 1 })).toBe('1 member');
    expect([itemSub('course_regular', { rounds: 9 }), itemRight('course_regular', { next_best: 6 })]).toEqual(['9 rounds in 90 days', 'next: 6']);
    expect(itemRight('crowns', { count: 2 })).toBe('2');
  });

  it('crown names, women included, and the plus sign on a negative best round', () => {
    expect(crownName('best_score_diff_all_time')).toBe('Best round');
    expect(crownName('most_birdies')).toBe('Most birdies');
    expect(crownName('best_stableford')).toBe('Best Stableford');
    expect(crownName('most_eagles')).toBe('Most eagles');
    expect(crownName('most_aces')).toBe('Most aces');
    expect(crownName('most_albatrosses')).toBe('Most albatrosses');
    expect(crownName('most_birdies_women')).toBe('Most birdies');
    expect(crownName('best_score_diff_all_time_women')).toBe('Best round');
    expect(crownsLine([{ category: 'most_birdies', value: 9 }, { category: 'best_stableford', value: 41 }])).toBe('Most birdies · 9 · Best Stableford · 41');
    expect(crownsLine([{ category: 'best_score_diff_all_time', value: -1.2 }])).toBe('Best round · +1.2');
    expect(crownsLine([{ category: 'best_score_diff_all_time', value: 3 }])).toBe('Best round · 3.0');
  });

  it('dates: "Mon YYYY" for a tier, "12 Dec" with the year only when it is not this year', () => {
    expect(monthYear('2023-06-04')).toBe('Jun 2023');
    expect(monthYear(null)).toBe('');
    expect(shortDate('2026-12-12', new Date('2026-12-20T12:00:00Z'))).toBe('12 Dec');
    expect(shortDate('2025-12-12', new Date('2026-12-20T12:00:00Z'))).toBe('12 Dec 2025');
  });

  it('the button: "See all {n} {unit}", courses for crowns, "See the list" for Top 100', () => {
    expect(seeAllLabel('courses_played', 64)).toBe('See all 64 courses');
    expect(seeAllLabel('crowns', 9)).toBe('See all 9 courses');
    expect(seeAllLabel('top100', 27)).toBe('See the list');
  });
});

describe('Brief 225 §4 the sheet on screen', () => {
  const open = (d: HonourDetail | null, isSelf = true, kind = 'courses_played', scope = '') => {
    h.answers.get_honour_detail = d;
    return mount(<HonourSheet userId="owner" kind={kind} scope={scope} isSelf={isSelf} onClose={vi.fn()} />);
  };

  it('yours: medal 88, title, sub, progress, tier rows with dates, rarity, list and See all', async () => {
    open(detail());
    await waitFor(() => expect(q('[data-honour-items]')).not.toBeNull());
    expect(q('[data-sheet-canon]')).not.toBeNull();
    expect((q('.hon-dhead [data-honour-medal]') as HTMLElement).style.width).toBe('88px');
    expect(q('.hon-dhead h3')!.textContent).toBe('Courses played');
    expect(q('[data-honour-sub]')!.textContent).toBe('Silver · 64 courses');
    expect(q('[data-honour-progress] .hon-dl > span')!.textContent).toBe('Gold at 99');
    expect(q('[data-honour-progress] .hon-dl > b')!.textContent).toBe('35 to go');
    expect((q('[data-honour-progress] .hon-bar > i') as HTMLElement).style.width).toBe('65%');
    const tiers = qa('[data-honour-tier]');
    expect(tiers.map((n) => n.getAttribute('data-honour-tier'))).toEqual(['bronze', 'silver', 'gold']);
    expect(tiers.map((n) => n.getAttribute('data-done'))).toEqual(['true', 'true', 'false']);
    expect(tiers.map((n) => n.querySelector('em')!.textContent)).toEqual(['11 courses', '22 courses', '99 courses']);
    expect(tiers.map((n) => n.querySelector('b')!.textContent)).toEqual(['Jun 2023', 'Aug 2025', '—']);
    expect(tiers.map((n) => (n.querySelector('[data-honour-medal]') as HTMLElement).style.width)).toEqual(['30px', '30px', '30px']);
    expect(tiers[2].querySelector('[data-locked="true"]')).not.toBeNull();
    expect(q('[data-honour-rarity] > b')!.textContent).toBe('6% of members hold silver or better');
    expect(q('[data-honour-rarity] > span')!.textContent).toBe(explainer('courses_played', true));
    expect(q('.hon-sheet .ov48-kicker')!.textContent).toBe('Latest');
    expect(q('[data-honour-item] .hon-grow > b')!.textContent).toBe('Rye · Old');
    expect(q('[data-honour-see-all]')!.textContent).toBe('See all 64 courses');
  });

  it("someone else's: no progress block, no Courses played explainer, everything else the same", async () => {
    open(detail({ own: false }), false);
    await waitFor(() => expect(q('[data-honour-items]')).not.toBeNull());
    expect(q('[data-honour-progress]')).toBeNull();
    expect(q('[data-honour-sheet]')!.getAttribute('data-own')).toBe('false');
    expect(q('[data-honour-rarity] > span')).toBeNull();
    expect(q('[data-honour-rarity] > b')!.textContent).toBe('6% of members hold silver or better');
    expect(qa('[data-honour-tier]')).toHaveLength(3);
    expect(q('[data-honour-see-all]')).not.toBeNull();
  });

  it('your own unearned honour reads "Not yet earned" with a locked medal', async () => {
    open(detail({ tier: null, value: 19, next_tier: 'bronze', next_at: 11, tier_dates: null, total_items: 2 }));
    await waitFor(() => expect(q('[data-honour-sub]')!.textContent).toBe('Not yet earned · 19 courses'));
    expect(q('.hon-dhead [data-locked="true"]')).not.toBeNull();
    expect(qa('[data-honour-tier]').map((n) => n.getAttribute('data-done'))).toEqual(['false', 'false', 'false']);
    expect(q('[data-honour-see-all]')).toBeNull();
  });

  it('Course regular: reached tiers read "Held now", with no progress block and no rarity line', async () => {
    open(detail({ kind: 'course_regular', label: 'Course regular', tier: 'bronze', value: 1, next_tier: 'silver', next_at: 3, tier_dates: { bronze: '2026-01-01' }, total_items: 1, items: [{ course_name: 'Sundridge Park · East', rounds: 9, next_best: 6 }] }), true, 'course_regular');
    await waitFor(() => expect(q('[data-honour-items]')).not.toBeNull());
    expect(qa('[data-honour-tier]').map((n) => n.querySelector('b')!.textContent)).toEqual(['Held now', '—', '—']);
    expect(q('.hon-sheet .ov48-kicker')!.textContent).toBe("Where you're the regular");
    expect(q('[data-honour-item] em')!.textContent).toBe('next: 6');
    expect(q('[data-honour-progress]')).toBeNull();
    expect(q('[data-honour-rarity] > b')).toBeNull();
    expect(q('[data-honour-rarity] > span')!.textContent).toBe(explainer('course_regular', true));
  });

  it('Albatross shows no tier rows; the header carries it', async () => {
    open(detail({ kind: 'albatrosses', label: 'Albatross', tier: 'gold', value: 1, bronze: null, silver: null, gold: 1, next_tier: null, next_at: null, holders: 2, rarity_pct: 0.1, tier_dates: { gold: '2026-05-19' }, total_items: 1, items: [{ course_name: 'Knole Park', date: '2026-05-19' }] }), true, 'albatrosses');
    await waitFor(() => expect(q('[data-honour-items]')).not.toBeNull());
    expect(q('[data-honour-tiers]')).toBeNull();
    expect(qa('[data-honour-tier]')).toHaveLength(0);
    expect(q('[data-honour-sub]')!.textContent).toBe('Gold · 1');
    expect(q('[data-honour-rarity] > b')!.textContent).toBe('Held by 2 members');
    expect(q('[data-honour-progress]')).toBeNull();
    expect(q('[data-honour-see-all]')).toBeNull();
  });

  it('Crowns: the sub counts crowns and courses, rows join the crowns of a course', async () => {
    open(detail({ kind: 'crowns', label: 'Crowns', tier: 'bronze', value: 12, next_tier: 'silver', next_at: 22, total_items: 9, items: [{ course_name: 'Rye · Old', count: 2, crowns: [{ category: 'most_birdies', value: 9 }, { category: 'best_stableford', value: 41 }] }] }), true, 'crowns');
    await waitFor(() => expect(q('[data-honour-items]')).not.toBeNull());
    expect(q('[data-honour-sub]')!.textContent).toBe('Bronze · 12 crowns at 9 courses');
    expect(q('[data-honour-item] .hon-grow > span')!.textContent).toBe('Most birdies · 9 · Best Stableford · 41');
    expect(q('[data-honour-progress] .hon-dl > span')!.textContent).toBe('Silver at 22');
    expect(q('[data-honour-rarity] > b')).toBeNull();
    expect(q('[data-honour-rarity] > span')!.textContent).toBe(explainer('crowns', true));
    expect(q('[data-honour-item] em')!.textContent).toBe('2');
    expect(q('[data-honour-see-all]')!.textContent).toBe('See all 9 courses');
  });

  it('a hole photo row shows the photo itself', async () => {
    open(detail({ kind: 'hole_photos', label: 'Hole photos', total_items: 1, items: [{ course_name: 'Rye · Old', hole_no: 4, how: 'pending', image_url: 'https://media.example/p.jpg', date: '2026-12-01' }] }), true, 'hole_photos');
    await waitFor(() => expect(q('[data-honour-items]')).not.toBeNull());
    expect(q('[data-honour-item] img.hon-thumb')!.getAttribute('src')).toBe('https://media.example/p.jpg');
    expect(q('[data-honour-item] .hon-grow > span')!.textContent).toBe('Hole 4 · awaiting check');
  });

  it('four items or fewer: no button', async () => {
    open(detail({ total_items: 4 }));
    await waitFor(() => expect(q('[data-honour-items]')).not.toBeNull());
    expect(q('[data-honour-see-all]')).toBeNull();
  });

  it('See all loads the full list in the same sheet, asking for 200', async () => {
    open(detail());
    await waitFor(() => expect(q('[data-honour-see-all]')).not.toBeNull());
    h.answers.get_honour_detail = detail({ items: Array.from({ length: 6 }, (_v, i) => ({ course_id: `c${i}`, course_name: `Course ${i}`, date: '2026-01-01' })) });
    press(q('[data-honour-see-all]')!);
    await waitFor(() => expect(qa('[data-honour-item]')).toHaveLength(6));
    expect(h.rpc).toHaveBeenCalledWith('get_honour_detail', { p_user_id: 'owner', p_kind: 'courses_played', p_scope_key: '', p_limit: DETAIL_ALL, p_offset: 0 });
    expect(DETAIL_PAGE).toBe(4);
    expect(DETAIL_ALL).toBe(200);
    expect(q('[data-honour-see-all]')).toBeNull();
    expect(h.track).toHaveBeenCalledWith('honour_sheet_see_all', { kind: 'courses_played', scope: '', own: true });
    expect(qa('[data-honour-sheet]')).toHaveLength(1);
  });

  it('Top 100: "See the list" opens the Top 100 page on that list', async () => {
    const view = open(detail({ kind: 'top100', scope_key: 'gb-i', label: 'Top 100 · GB&I', tier: 'bronze', value: 27, total_items: 3 }), true, 'top100', 'gb-i');
    await waitFor(() => expect(q('[data-honour-see-all]')).not.toBeNull());
    expect(q('[data-honour-sub]')!.textContent).toBe('Bronze · 27 of 100');
    expect(q('[data-honour-see-all]')!.textContent).toBe('See the list');
    press(q('[data-honour-see-all]')!);
    await waitFor(() => expect(view.getByTestId('where').textContent).toBe('/courses?tab=top100'));
    expect(JSON.parse(sessionStorage.getItem('top100-last-filters') ?? '{}').list).toBe('gb-i');
  });

  it('a refused or failed read closes the sheet', async () => {
    const onClose = vi.fn();
    h.answers.get_honour_detail = { visible: false };
    mount(<HonourSheet userId="owner" kind="crowns" scope="" isSelf={false} onClose={onClose} />);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(q('[data-honour-sheet]')).toBeNull();
  });
});

describe('Brief 225 §4.7 the deep link', () => {
  it('parses ?honour={kind} and ?honour=top100:{scope}, and refuses anything else', () => {
    expect(parseHonourParam('crowns')).toEqual({ kind: 'crowns', scope: '' });
    expect(parseHonourParam('top100:gb-i')).toEqual({ kind: 'top100', scope: 'gb-i' });
    expect(parseHonourParam(null)).toBeNull();
    expect(parseHonourParam('<script>')).toBeNull();
    expect(honourProfileLink('top100', 'usa')).toBe('/profile?tab=overview&honour=top100:usa');
    expect(honourProfileLink('eagles', '')).toBe('/profile?tab=overview&honour=eagles');
  });
  it('a GB&I intent opens the collection page once the section has loaded, and is consumed once', async () => {
    h.answers.get_top100_collection = { visible: true, own: true, list: { slug: 'gb-i', name: 'GB&I Top 100' }, holder: { name: 'Owner', avatar_url: null }, total: 100, collected: 0, since: null, latest: null, tier: null, bronze: 25, silver: 50, gold: 75, nations: [], courses: [], intro_seen: true, new_course_ids: [] };
    const consumed = vi.fn();
    section(honours(FULL), { intent: { kind: 'top100', scope: 'gb-i' }, onIntentConsumed: consumed });
    await waitFor(() => expect(q('[data-top100-collection]')).not.toBeNull());
    expect(q('[data-honour-sheet]')).toBeNull();
    expect(consumed).toHaveBeenCalledTimes(1);
  });
  it("a visitor's profile never opens a sheet from the link", async () => {
    const consumed = vi.fn();
    section(honours(FULL.filter((r) => r.tier), { own: false, connected: null }), { isSelf: false, intent: { kind: 'crowns', scope: '' }, onIntentConsumed: consumed });
    await waitFor(() => expect(q('[data-honours="visitor"]')).not.toBeNull());
    expect(q('[data-honour-sheet]')).toBeNull();
    expect(consumed).not.toHaveBeenCalled();
  });
  it('an honour intent waits for an open modal and is cancelled if the intent is removed', async () => {
    const blocker = document.createElement('div');
    blocker.setAttribute('role', 'dialog');
    blocker.setAttribute('data-test-blocker', '');
    document.body.appendChild(blocker);
    h.answers.get_honour_detail = detail();
    const consumed = vi.fn();
    const view = section(honours(FULL), { intent: { kind: 'courses_played', scope: '' }, onIntentConsumed: consumed });
    await waitFor(() => expect(q('[data-honours="earned"]')).not.toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(q('[data-honour-sheet]')).toBeNull();
    expect(consumed).not.toHaveBeenCalled();
    view.unmount();
    blocker.remove();
    await new Promise((resolve) => setTimeout(resolve, 850));
    expect(consumed).not.toHaveBeenCalled();
    expect(q('[data-honour-sheet]')).toBeNull();
  });
  it('the profile page reads the link, passes it to golfer Overviews only, and scrolls to the section', () => {
    const page = readFileSync('src/pages/ProfilePageV2.tsx', 'utf8');
    expect(page).toContain("parseHonourParam(searchParams.get('honour'))");
    expect(page).toContain("searchParams.get('honours') !== '1'");
    expect(page).toContain('showHonours={isPersonal && !profilePros.isLoading}');
    expect(page).toContain("onConnectHandicap={() => navigate('/manage/handicap')}");
    const tab = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
    expect(tab).toContain('{showHonours && <HonoursSection');
    expect(tab.indexOf('testId="form-friends"')).toBeLessThan(tab.indexOf('<HonoursSection'));
    expect(tab.indexOf('<HonoursSection')).toBeLessThan(tab.indexOf('<ProfileTopTenRail'));
    expect(readFileSync('src/components/profile/handicap/whs/sections/NotConnectedSection.tsx', 'utf8')).toContain("navigate('/manage/handicap')");
    for (const file of ['src/features/pro-profile/TourProOverview.tsx']) expect(readFileSync(file, 'utf8')).not.toContain('HonoursSection');
  });
});

describe('Brief 225 §5 the earned moment', () => {
  const event = (id: number, tier: UnseenHonour['tier'], over: Partial<UnseenHonour> = {}): UnseenHonour => ({
    id, kind: 'courses_played', scope_key: '', label: 'Courses played', tier, value: 50,
    next_tier: tier === 'gold' ? null : 'gold', next_at: tier === 'gold' ? null : 99, holders: 300, rarity_pct: 6, created_at: '2026-12-19T10:00:00Z', ...over,
  });

  it('title and body wording', () => {
    expect(earnedTitle(event(1, 'silver'))).toBe('Silver · Courses played');
    expect(earnedBody(event(1, 'silver'))).toBe('50 courses. Gold is at 99.');
    expect(earnedBody(event(1, 'gold'))).toBe("50 courses. That's the top tier.");
    expect(earnedBody(event(1, 'gold', { kind: 'albatrosses', value: 1 }))).toBe('Your first albatross.');
    expect(earnedBody(event(1, 'bronze', { kind: 'course_records', value: 1, next_tier: 'silver', next_at: 5 }))).toBe('1 record. Silver is at 5.');
    expect(shareText(event(1, 'silver'))).toBe('Silver · Courses played on clbhouz');
  });
  it('best tier first, keeping the order sent within a tier', () => {
    expect(bestFirst([event(1, 'bronze'), event(2, 'gold'), event(3, 'silver'), event(4, 'gold')]).map((e) => e.id)).toEqual([2, 4, 3, 1]);
  });

  it('shows one sheet, the best first, marks it seen as it is shown, then the next', async () => {
    h.answers.get_unseen_honours = [event(1, 'bronze'), event(2, 'gold'), event(3, 'silver')];
    h.answers.mark_honours_seen = 1;
    const view = mount(<HonourEarnedGate />, '/');
    await waitFor(() => expect(q('[data-honour-earned]')).not.toBeNull());
    expect(qa('[data-honour-earned]')).toHaveLength(1);
    expect(q('[data-honour-earned]')!.getAttribute('data-honour-earned')).toBe('2');
    expect((q('[data-honour-earned] [data-honour-medal]') as HTMLElement).style.width).toBe('104px');
    expect(q('[data-honour-earned] h3')!.textContent).toBe('Gold · Courses played');
    expect(q('[data-honour-earned] .hon-body')!.textContent).toBe("50 courses. That's the top tier.");
    expect(q('[data-honour-earned] .hon-rare')!.textContent).toBe('6% of members hold gold');
    expect(q('.hon-glow')).not.toBeNull();
    expect(h.rpc).toHaveBeenCalledWith('mark_honours_seen', { p_ids: [2] });
    expect(h.rpc.mock.calls.filter((c) => c[0] === 'mark_honours_seen')).toHaveLength(1);
    expect(h.track).toHaveBeenCalledWith('honour_earned_shown', { kind: 'courses_played', scope: '', tier: 'gold' });
    expect(qa('[data-honour-earned] .hon-btn').map((n) => n.textContent)).toEqual(['Share', 'See your honours']);

    press(q('[data-honour-earned-see]')!);
    expect(h.track).toHaveBeenCalledWith('honour_earned_see', { kind: 'courses_played', scope: '', tier: 'gold' });
    await waitFor(() => expect(view.getByTestId('where').textContent).toBe('/profile?tab=overview&honours=1'));
    await waitFor(() => expect(q('[data-honour-earned]')?.getAttribute('data-honour-earned')).toBe('3'), { timeout: 4000 });
    expect(h.rpc).toHaveBeenCalledWith('mark_honours_seen', { p_ids: [3] });
  });

  it('waits while another sheet or modal is open, and marks nothing until it shows', async () => {
    const blocker = document.createElement('div');
    blocker.setAttribute('role', 'dialog');
    blocker.setAttribute('data-test-blocker', '');
    document.body.appendChild(blocker);
    h.answers.get_unseen_honours = [event(9, 'silver')];
    mount(<HonourEarnedGate />, '/');
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_unseen_honours'));
    await new Promise((r) => setTimeout(r, 300));
    expect(q('[data-honour-earned]')).toBeNull();
    expect(h.rpc.mock.calls.some((c) => c[0] === 'mark_honours_seen')).toBe(false);
    blocker.remove();
    await waitFor(() => expect(q('[data-honour-earned]')).not.toBeNull(), { timeout: 4000 });
    expect(h.rpc).toHaveBeenCalledWith('mark_honours_seen', { p_ids: [9] });
  });
  it('a cold-start honour link never stacks detail over the earned moment', async () => {
    h.answers.get_member_honours = honours(FULL);
    h.answers.get_honour_detail = detail();
    h.answers.get_unseen_honours = [event(12, 'silver')];
    const consumed = vi.fn();
    mount(<><HonourEarnedGate /><HonoursSection userId="me" isSelf onConnect={vi.fn()} intent={{ kind: 'courses_played', scope: '' }} onIntentConsumed={consumed} /></>, '/profile?tab=overview&honour=courses_played');
    await waitFor(() => expect(q('[data-honour-earned]')).not.toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 850));
    expect(q('[data-honour-sheet]')).toBeNull();
    expect(consumed).not.toHaveBeenCalled();
    act(() => { fireEvent.keyDown(document, { key: 'Escape' }); });
    await waitFor(() => expect(q('[data-honour-sheet="courses_played"]')).not.toBeNull(), { timeout: 4000 });
    expect(q('[data-honour-earned]')).toBeNull();
    expect(consumed).toHaveBeenCalledTimes(1);
  });

  it('Share hands the profile link and "{Tier} · {label} on clbhouz" to the share sheet', async () => {
    Object.defineProperty(navigator, 'share', { configurable: true, writable: true, value: h.share.mockResolvedValue(undefined) });
    h.answers.get_unseen_honours = [event(5, 'silver')];
    mount(<HonourEarnedGate />, '/');
    await waitFor(() => expect(q('[data-honour-earned-share]')).not.toBeNull());
    press(q('[data-honour-earned-share]')!);
    await waitFor(() => expect(h.share).toHaveBeenCalled());
    expect(h.share.mock.calls[0][0]).toMatchObject({ text: 'Silver · Courses played on clbhouz', url: `${window.location.origin}/profile/me` });
    expect(h.track).toHaveBeenCalledWith('honour_earned_share', { kind: 'courses_played', scope: '', tier: 'silver' });
  });

  it('reads again on resume and when an honour link is followed', async () => {
    h.answers.get_unseen_honours = [];
    mount(<HonourEarnedGate />, '/profile?tab=overview&honour=crowns');
    await waitFor(() => expect(h.rpc.mock.calls.filter((c) => c[0] === 'get_unseen_honours').length).toBeGreaterThanOrEqual(1));
    const before = h.rpc.mock.calls.filter((c) => c[0] === 'get_unseen_honours').length;
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    await waitFor(() => expect(h.rpc.mock.calls.filter((c) => c[0] === 'get_unseen_honours').length).toBeGreaterThan(before));
    expect(q('[data-honour-earned]')).toBeNull();
  });

  it('is mounted once in the app shell and keyed as the brief states', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app.match(/<HonourEarnedGate \/>/g)).toHaveLength(1);
    expect(honoursKeys.member('u')).toEqual(['honours', 'u']);
    expect(honoursKeys.detail('u', 'crowns', '', true)).toEqual(['honour-detail', 'u', 'crowns', '', true]);
    expect(honoursKeys.unseen).toEqual(['honours-unseen']);
  });
});

describe('Brief 225 §6 the Activity row and its routes', () => {
  const notif = (data: Record<string, unknown>, over: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 => ({
    notif_id: 'n1', notif_type: 'honour_earned', created_at: new Date(Date.now() - 2 * 3_600_000).toISOString(), is_read: false,
    message: '50 courses. Gold is at 100', title: 'Silver · Courses played', entity_id: null, entity_type: null, data,
    actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
    liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null, ...over,
  } as ActivityFeedRowV2);
  const DATA = { kind: 'courses_played', scope_key: '', tier: 'silver', value: 50, honour_event_id: 7 };

  it('draws medal 40 in the tier tone with the kind glyph, the title and message as sent, the time on the right', () => {
    const view = mount(<LedgerRow row={notif(DATA)} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    const medal = q('[data-honour-medal]')!;
    expect(medal.style.width).toBe('40px');
    expect(medal.getAttribute('data-honour-medal')).toBe('courses_played');
    expect(medal.style.getPropertyValue('--tone')).toBe(MEDAL_SILVER);
    expect(q('[data-honour-activity] > b')!.textContent).toBe('Silver · Courses played');
    expect(q('[data-honour-activity] > span')!.textContent).toBe('50 courses. Gold is at 100');
    expect(q('.hon-atime[data-activity-time]')!.textContent).not.toBe('');
    expect(q('[data-activity-sentence]')).toBeNull();
    fireEvent.click(view.container.querySelector('[role="button"]')!);
    expect(view.getByTestId('where').textContent).toBe('/profile?tab=overview&honour=courses_played');
    expect(h.track).toHaveBeenCalledWith('honour_activity_tap');
  });
  it('resolves to the honour medal kind, never a crown tile', () => {
    expect(resolveKind({ notif_type: 'honour_earned', data: { kind: 'crowns', tier: 'gold' } })).toMatchObject({ left: 'honour', right: 'none', honour: { kind: 'crowns', tier: 'gold' } });
    expect(isCrownNotifType('honour_earned')).toBe(false);
  });
  it('never folds into a crown burst', () => {
    const rows = [notif(DATA, { notif_id: 'a' }), notif(DATA, { notif_id: 'b' }), notif(DATA, { notif_id: 'c' })];
    expect(burstSegments(rows).every((seg) => (seg as { kind?: string }).kind !== 'burst')).toBe(true);
  });
  it.each([
    ['a plain kind', DATA, '/profile?tab=overview&honour=courses_played'],
    ['a Top 100 list', { ...DATA, kind: 'top100', scope_key: 'gb-i' }, '/profile?tab=overview&honour=top100:gb-i'],
    ['no kind', { tier: 'gold' }, '/profile?tab=overview&honours=1'],
  ])('%s routes the same in the app and on a push tap', (_name, data, route) => {
    expect(getActivityLink(notif(data))).toBe(route);
    expect(routeForNotif({ notif_type: 'honour_earned', data } as Parameters<typeof routeForNotif>[0])).toBe(route);
    const parsed = new URLSearchParams(route.split('?')[1]).get('honour');
    if (parsed) expect(parseHonourParam(parsed)).toEqual({ kind: (data as { kind?: string }).kind, scope: (data as { scope_key?: string }).scope_key ?? '' });
  });
  it('the settings category gains honour_earned, with its new label and sub', () => {
    const cat = CATEGORIES.find((c) => c.key === 'gamification')!;
    expect(cat.label).toBe('Crowns, records and honours');
    expect(cat.sub).toBe('Honours, crowns, course records and rate-a-course prompts');
    expect(cat.types).toContain('honour_earned');
    expect(CATEGORIES.filter((c) => c.types.includes('honour_earned'))).toHaveLength(1);
  });
  it('the push dispatcher is untouched by this brief', () => {
    expect(readFileSync('supabase/functions/gam-notifications-dispatcher/index.ts', 'utf8')).not.toContain('honour_earned');
  });
});

describe('Brief 225 guards over src/features/honours', () => {
  const dir = 'src/features/honours';
  const files = readdirSync(dir).map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') }));
  const code = files.filter((f) => /\.tsx?$/.test(f.name));
  const css = files.find((f) => f.name === 'honours.css')!.text;

  it('no threshold is hard-coded: no literal 25, 50, 75 or 100 beside a kind', () => {
    const hits: string[] = [];
    for (const f of code) f.text.split('\n').forEach((line, i) => {
      if (line.includes('honours-threshold-guard') || /^\s*(\/\/|\/\*|\*)/.test(line)) return;
      if (/(?<![\w.#%-])(25|50|75|100)(?![\w.%]|px|ms)/.test(line)) hits.push(`${f.name}:${i + 1}: ${line.trim()}`);
    });
    expect(hits).toEqual([]);
    expect(code.filter((f) => f.text.includes('honours-threshold-guard')).map((f) => f.name)).toEqual(['honourRules.ts']);
  });
  it('no amber anywhere', () => {
    for (const f of files) expect(f.text).not.toMatch(/#F7931E|247,\s*147,\s*30|amber|AMBER/i);
  });
  it('every tappable is a Pressable, and nothing scales when pressed', () => {
    for (const f of code) {
      expect(f.text, f.name).not.toMatch(/<button\b|onClick=|whileTap|active:scale/);
    }
    expect(css).not.toMatch(/:active|scale\(|transform\s*:/);
    const tappers = code.filter((f) => /onPress=/.test(f.text)).map((f) => f.name).sort();
    expect(tappers).toEqual(['HonourEarnedGate.tsx', 'HonourSheet.tsx', 'HonoursSection.tsx']);
    for (const f of code.filter((x) => /onPress=/.test(x.text))) expect(f.text).toContain("import Pressable from '@/components/ui/Pressable'");
  });
  it('font weights are 400, 500, 600 or 700 only', () => {
    const weights = [...css.matchAll(/font-weight:\s*(\d+)/g)].map((m) => m[1]);
    expect(weights.length).toBeGreaterThan(0);
    for (const w of weights) expect(['400', '500', '600', '700']).toContain(w);
    for (const f of code) for (const m of f.text.matchAll(/fontWeight:\s*(\d+)/g)) expect(['400', '500', '600', '700']).toContain(m[1]);
  });
  it('nothing can overflow at 320px: the grid columns shrink and every text cell is contained', () => {
    expect(css).toMatch(/\.hon-grid \{ display:grid; grid-template-columns:repeat\(4,minmax\(0,1fr\)\); gap:16px 6px;/);
    for (const cls of ['hon-sec', 'hon-tile', 'hon-tile-in', 'hon-nrow', 'hon-nrow-in', 'hon-grow', 'hon-sheet', 'hon-dhead', 'hon-tl', 'hon-irow', 'hon-btns', 'hon-btn']) {
      expect(css, cls).toMatch(new RegExp(`\\.${cls} \\{[^}]*min-width:0`));
    }
    expect(css).toMatch(/\.hon-lab \{[^}]*height:28px;[^}]*overflow:hidden/);
    expect(css).toMatch(/\.hon-irow \.hon-grow > b \{[^}]*text-overflow:ellipsis/);
    /* Four 60px medals and three 6px gaps fit the 280px a 320px screen leaves inside the 20px gutters. */
    expect(4 * 60 + 3 * 6).toBeLessThanOrEqual(320 - 2 * 20);
  });
  it('the tile and bar sizes are the mock\'s', () => {
    expect(css).toMatch(/\.hon-fig \{ font-size:14px; font-weight:700;/);
    expect(css).toMatch(/\.hon-lab \{[^}]*font-size:11px;[^}]*font-weight:600/);
    expect(css).toMatch(/\.hon-bar \{[^}]*height:3px;[^}]*background:#1E1E23/);
    expect(css).toMatch(/\.hon-bar > i \{[^}]*background:rgba\(248,250,252,\.72\)/);
    expect(css).toMatch(/\.hon-bar\.big \{ height:6px;/);
    expect(css).toMatch(/\.hon-sk \{[^}]*rgba\(255,255,255,\.06\)/);
    expect(css).toMatch(/\.hon-dhead h3 \{[^}]*font-size:21px; font-weight:700/);
    expect(css).toMatch(/\.hon-earned h3 \{[^}]*font-size:24px; font-weight:700/);
  });
  it('the analytics events are the eight in the brief', () => {
    const all = code.map((f) => f.text).join('\n') + readFileSync('src/features/activity-v2/components/LedgerRow.tsx', 'utf8');
    const names = [...new Set([...all.matchAll(/track\('(honour_[a-z_]+)'/g)].map((m) => m[1]))].sort();
    expect(names).toEqual(['honour_activity_tap', 'honour_closest_tap', 'honour_connect_tap', 'honour_earned_see', 'honour_earned_share', 'honour_earned_shown', 'honour_sheet_see_all', 'honour_tile_tap']);
  });
});
