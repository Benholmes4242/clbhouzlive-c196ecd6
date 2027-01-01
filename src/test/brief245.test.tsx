/** Brief 245 — Honours Phase 5: pros and coaches. Glyphs and order, the world
 *  ranking's lower-is-better rules, a pro's closest next, the pro sheets, the
 *  Top coach line, card and checklist, and the Activity row. */
import React from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ rpc: vi.fn(), answers: {} as Record<string, unknown>, track: vi.fn() }));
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
import { HonourMedal } from '@/features/honours/HonourMedal';
import {
  HONOUR_ORDER, PRO_HONOUR_ORDER, TEACHING_PRO_CLOSEST, TOUR_PRO_CLOSEST, closestBar, closestLine, closestNext, closestNextWithFill, earnedInOrder,
  proClosestNext, proSheetButton, rankBox, rankProgress, sheetSub, showsRarity, thresholdLine, tileLabel,
} from '@/features/honours/honourRules';
import type { HonourDetail, HonourRow, MemberHonours } from '@/features/honours/honourTypes';
import { MEDAL_BRONZE, MEDAL_GOLD, MEDAL_SILVER } from '@/lib/tokens/medals';
import { TopCoachLine } from '@/features/top-coach/TopCoachLine';
import { TopCoachCard } from '@/features/top-coach/TopCoachCard';
import { TopCoachChecklist } from '@/features/top-coach/TopCoachChecklist';
import { useCoachStatus } from '@/features/top-coach/useCoachStatus';
import { checkDay, dayBefore, holdsTopCoach, showsChecklist, trackNote } from '@/features/top-coach/topCoachRules';
import type { CoachStatus } from '@/features/top-coach/coachStatusTypes';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { resolveKind } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

/* Levels here stand in for what the server sends; the app never writes one. */
const LEVELS: Record<string, [number, number, number]> = {
  wins: [1, 3, 5], top10s: [3, 10, 25], world_rank: [2000, 1000, 300], golfers_coached: [5, 15, 30], golfers_improved: [5, 10, 25], courses_rated: [25, 50, 100],
};
const LABELS: Record<string, string> = {
  wins: 'Wins', top10s: 'Top 10s', world_rank: 'Best world ranking', golfers_coached: 'Golfers coached', golfers_improved: 'Golfers improved', courses_rated: 'Courses rated', top100: 'Top 100 · GB&I',
};
const TIER_AT = { bronze: 0, silver: 1, gold: 2 } as const;
const row = (kind: string, value: number, tier: HonourRow['tier'], extra: Partial<HonourRow> = {}): HonourRow => {
  const [bronze, silver, gold] = LEVELS[kind] ?? [10, 20, 30];
  const next = tier === 'gold' ? null : tier === 'silver' ? 'gold' : tier === 'bronze' ? 'silver' : 'bronze';
  return {
    kind, scope_key: '', label: LABELS[kind] ?? kind, value, tier, bronze, silver, gold,
    next_tier: next, next_at: next ? [bronze, silver, gold][TIER_AT[next]] : null,
    holders: 40, rarity_pct: 6, lower_is_better: kind === 'world_rank', ...extra,
  };
};
const placeholder = (kind: string): HonourRow => row(kind, 0, null, { placeholder: true });
const honours = (rows: HonourRow[], over: Partial<MemberHonours> = {}): MemberHonours => ({ visible: true, own: true, connected: false, honours: rows, ...over });

const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
const Where: React.FC = () => { const l = useLocation(); return <span data-testid="where">{l.pathname + l.search}</span>; };
function mount(node: React.ReactNode, path = '/profile') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}>{node}<Where /></MemoryRouter></QueryClientProvider>);
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const text = (sel: string) => q(sel)?.textContent ?? null;

beforeEach(() => {
  h.answers = {};
  h.track.mockClear();
  h.rpc.mockReset();
  h.rpc.mockImplementation((name: string) => Promise.resolve({ data: h.answers[name] ?? null, error: null }));
  sessionStorage.clear();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const section = (data: MemberHonours, props: Partial<React.ComponentProps<typeof HonoursSection>> = {}) => {
  h.answers.get_member_honours = data;
  return mount(<HonoursSection userId="pro" isSelf onConnect={vi.fn()} {...props} />);
};
const sheet = (kind: string, d: Partial<HonourDetail>, props: Partial<React.ComponentProps<typeof HonourSheet>> = {}) => {
  h.answers.get_honour_detail = { visible: true, own: true, tier_dates: {}, total_items: 0, items: [], ...d };
  return mount(<HonourSheet userId="pro" kind={kind} scope="" isSelf onClose={vi.fn()} {...props} />);
};

/* Mock 1: Sam Carter, a tour pro. */
const TOUR: HonourRow[] = [
  row('world_rank', 667, 'silver'), row('top10s', 3, 'bronze'), row('top100', 27, 'bronze', { scope_key: 'gb-i', bronze: 25, silver: 50, gold: 100, next_at: 50 }), placeholder('wins'),
];
/* Mock 4: Tom Mercer, a teaching pro. */
const TEACH: HonourRow[] = [
  row('golfers_improved', 12, 'silver'), row('golfers_coached', 13, 'bronze'), row('courses_rated', 26, 'bronze'),
];

describe('Brief 245 §1 glyphs and order', () => {
  it('each pro kind draws its own glyph from the mock, in the tier tone', () => {
    const paths: Record<string, string> = {
      wins: 'M8 4h8v5a4 4 0 01-8 0V4z',
      top10s: 'M5 20v-7h4v7M10 20V7h4v13M15 20v-4.5h4V20',
      world_rank: 'M4 12h16M12 4c2.6 2.4 2.6 13.6 0 16M12 4c-2.6 2.4-2.6 13.6 0 16',
      golfers_coached: 'M3.5 19a5.5 5.5 0 0111 0',
      golfers_improved: 'M4 7l5.5 5.5 3.5-3.5L20 16',
    };
    for (const [kind, d] of Object.entries(paths)) {
      const view = render(<HonourMedal kind={kind} tier="silver" size={60} />);
      const medal = view.container.querySelector('[data-honour-medal]') as HTMLElement;
      expect(medal.getAttribute('data-honour-medal')).toBe(kind);
      expect(medal.style.getPropertyValue('--tone')).toBe(MEDAL_SILVER);
      expect(Array.from(medal.querySelectorAll('path')).map((p) => p.getAttribute('d')), kind).toContain(d);
      expect(medal.querySelector('svg')!.getAttribute('width')).toBe('25');
      view.unmount();
    }
    const globe = render(<HonourMedal kind="world_rank" tier="gold" size={34} locked />).container;
    expect(globe.querySelector('circle')!.getAttribute('r')).toBe('8');
    const people = render(<HonourMedal kind="golfers_coached" tier="bronze" size={34} />).container;
    expect(people.querySelectorAll('circle').length).toBe(2);
  });
  it('the pro kinds come first within a tier: wins, top10s, world_rank, golfers_improved, golfers_coached, then the existing order', () => {
    expect([...PRO_HONOUR_ORDER]).toEqual(['wins', 'top10s', 'world_rank', 'golfers_improved', 'golfers_coached']);
    const rows = [
      row('courses_rated', 30, 'bronze'), row('golfers_coached', 6, 'bronze'), row('course_records', 2, 'bronze'), row('golfers_improved', 6, 'bronze'),
      row('world_rank', 1500, 'bronze'), row('top10s', 4, 'bronze'), row('wins', 1, 'bronze'), row('courses_played', 80, 'gold'), row('wins', 5, 'gold', { scope_key: 'x' }),
    ];
    expect(earnedInOrder(rows).map((r) => `${r.tier}:${r.kind}`)).toEqual([
      'gold:wins', 'gold:courses_played',
      'bronze:wins', 'bronze:top10s', 'bronze:world_rank', 'bronze:golfers_improved', 'bronze:golfers_coached', 'bronze:course_records', 'bronze:courses_rated',
    ]);
    /* Ruling, 22 Dec 2026: the five sit inside HONOUR_ORDER, ahead of the golfers' thirteen in their own order. */
    expect(HONOUR_ORDER.slice(0, 5)).toEqual([...PRO_HONOUR_ORDER]);
    expect(HONOUR_ORDER[5]).toBe('course_records');
    expect(HONOUR_ORDER).toHaveLength(18);
  });
});

describe('Brief 245 §2 lower is better: the world ranking', () => {
  const rank = row('world_rank', 667, 'silver');
  it('the tile shows the place under "Best world rank"', async () => {
    section(honours(TOUR), { pro: 'tour_pro' });
    await waitFor(() => expect(q('[data-honour-tile="world_rank"]')).not.toBeNull());
    const tile = q('[data-honour-tile="world_rank"]')!;
    expect(tile.querySelector('.hon-fig')!.textContent).toBe('667');
    expect(tile.querySelector('.hon-lab')!.textContent).toBe('Best world rank');
    expect(tileLabel(row('top10s', 3, 'bronze'))).toBe('Top 10s');
  });
  it('closest next ranks it by next_at / value, fills the bar the same way and reads "Best 667 · gold is inside 300"', () => {
    const [c] = closestNext([rank]);
    expect(closestLine(c)).toBe('Best 667 · gold is inside 300');
    expect(closestBar(c)).toBe('45%');
    expect(c.gap).toBe(367);
    /* 300 / 667 beats 3 / 10, and loses to 9 / 10. */
    expect(closestNext([row('top10s', 3, 'bronze'), rank]).map((x) => x.row.kind)).toEqual(['world_rank', 'top10s']);
    expect(closestNext([row('top10s', 9, 'bronze'), rank]).map((x) => x.row.kind)).toEqual(['top10s', 'world_rank']);
    const outside = closestNext([row('world_rank', 4284, null)])[0];
    expect(closestLine(outside)).toBe('Best 4,284 · bronze is inside 2,000');
    expect(closestBar(outside)).toBe('47%');
  });
  it('the sheet: subtitle, places to go, the "inside" tiers with their months, the weeks box, no rarity and no item list', async () => {
    const ranking = vi.fn();
    sheet('world_rank', { ...rank, tier_dates: { bronze: '2025-06-09', silver: '2026-09-14', gold: null }, current_rank: 675, best_rank_date: '2026-09-14', source: 'owgr',
      items: [{ event_name: 'never shown' }], total_items: 1 }, { onOpenRanking: ranking });
    await waitFor(() => expect(q('[data-honour-rarity]')).not.toBeNull());
    expect(text('[data-honour-sub]')).toBe('Silver · best 667');
    expect(text('[data-honour-progress] .hon-dl > span')).toBe('Gold inside 300');
    expect(text('[data-honour-progress] .hon-dl > b')).toBe('367 places to go');
    expect((q('[data-honour-progress] .hon-bar > i') as HTMLElement).style.width).toBe('45%');
    expect(qa('[data-honour-tier]').map((t) => `${t.querySelector('em')!.textContent}|${t.querySelector('b')!.textContent}`))
      .toEqual(['inside 2,000|Jun 2025', 'inside 1,000|Sep 2026', 'inside 300|—']);
    expect(text('[data-honour-rarity] > b')).toBe('Now 675 · best 667 in the week of 14 Sep 2026');
    expect(text('[data-honour-rarity] > span')).toBe('From the Official World Golf Ranking, updated every week.');
    expect(q('[data-honour-items]')).toBeNull();
    expect(showsRarity('world_rank')).toBe(false);
    expect(text('[data-honour-pro-button]')).toBe('See your ranking');
  });
  it('a visitor gets no ranking button, and no progress', async () => {
    sheet('world_rank', { ...rank, own: false, current_rank: 675, best_rank_date: '2026-09-14' }, { isSelf: false, onOpenRanking: vi.fn() });
    await waitFor(() => expect(q('[data-honour-rarity]')).not.toBeNull());
    expect(q('[data-honour-pro-button]')).toBeNull();
    expect(q('[data-honour-progress]')).toBeNull();
    expect(proSheetButton('world_rank', false, 0)).toBeNull();
  });
  it('the rules behind the sheet', () => {
    expect(sheetSub({ kind: 'world_rank', tier: 'silver', value: 667 })).toBe('Silver · best 667');
    expect(thresholdLine('world_rank', 2000)).toBe('inside 2,000');
    expect(rankProgress({ value: 667, next_tier: 'gold', next_at: 300 })).toEqual({ left: 'Gold inside 300', right: '367 places to go' });
    expect(rankProgress({ value: 250, next_tier: null, next_at: null })).toBeNull();
    expect(rankBox({ value: 667, current_rank: null, best_rank_date: '2026-09-14' })).toBe('Best 667 in the week of 14 Sep 2026');
  });
});

describe('Brief 245 §3 closest next for pros', () => {
  it("a pro's three kinds, in their fixed order; a golfer's fill as before", () => {
    expect([...TOUR_PRO_CLOSEST]).toEqual(['top10s', 'world_rank', 'wins']);
    expect([...TEACHING_PRO_CLOSEST]).toEqual(['golfers_coached', 'golfers_improved', 'courses_rated']);
    expect(closestNextWithFill([row('courses_played', 0, null), row('courses_rated', 0, null), row('hole_photos', 0, null), row('wins', 0, null)]).map((c) => c.row.kind))
      .toEqual(['courses_played', 'courses_rated', 'hole_photos']);
  });
  it('the fixed order is not closeness: no other honour appears, gold is skipped and nought rows go last', () => {
    /* Mock 1: Top 100 is closer than either, and still is not in a pro's list. */
    expect(proClosestNext(TOUR, 'tour_pro').map((c) => c.row.kind)).toEqual(['top10s', 'world_rank', 'wins']);
    /* A nought Top 10s row drops behind the ranking; two nought rows keep the fixed order. */
    expect(proClosestNext([placeholder('top10s'), row('world_rank', 4284, null), placeholder('wins')], 'tour_pro').map((c) => c.row.kind)).toEqual(['world_rank', 'top10s', 'wins']);
    /* Gold has nothing next. */
    expect(proClosestNext([row('top10s', 30, 'gold'), row('world_rank', 250, 'gold'), row('wins', 1, 'bronze')], 'tour_pro').map((c) => c.row.kind)).toEqual(['wins']);
    expect(proClosestNext([row('golfers_improved', 12, 'silver'), row('courses_rated', 26, 'bronze'), row('golfers_coached', 13, 'bronze'), row('courses_played', 99, 'silver')], 'teaching_pro').map((c) => c.row.kind))
      .toEqual(['golfers_coached', 'golfers_improved', 'courses_rated']);
    expect(proClosestNext([row('courses_played', 99, 'silver')], 'teaching_pro')).toEqual([]);
  });
  it('placeholder rows count for the fill only: never a tile, never ranked ahead of a started honour', () => {
    expect(earnedInOrder(TOUR).map((r) => r.kind)).not.toContain('wins');
    expect(closestNext(TOUR).map((c) => c.row.kind)).not.toContain('wins');
    const filled = proClosestNext(TOUR, 'tour_pro');
    expect(filled.map((c) => c.row.kind)).toEqual(['top10s', 'world_rank', 'wins']);
    expect(closestLine(filled[2])).toBe('0 of 1 · your first win is bronze');
    expect(closestBar(filled[2])).toBe('0%');
    expect(closestLine(closestNext([row('top10s', 3, 'bronze')])[0])).toBe('3 of 10 · 7 to silver');
    expect(closestLine(closestNext([row('wins', 1, 'bronze')])[0])).toBe('1 of 3 · 2 to silver');
  });
  it('a tour pro with honours: tiles, then Closest next filled with Wins at nought', async () => {
    section(honours(TOUR), { pro: 'tour_pro' });
    await waitFor(() => expect(q('[data-honours="earned"]')).not.toBeNull());
    expect(qa('[data-honour-tile]').map((t) => t.getAttribute('data-honour-tile'))).toEqual(['world_rank', 'top10s', 'top100:gb-i']);
    expect(text('[data-honours-count]')).toBe('2 earned');
    expect(qa('[data-honour-closest]').map((r) => r.getAttribute('data-honour-closest'))).toEqual(['top10s', 'world_rank', 'wins']);
    expect(q('[data-honour-closest="wins"] .hon-nline')!.textContent).toBe('0 of 1 · your first win is bronze');
    expect(q('[data-honour-closest="world_rank"] .hon-nline')!.textContent).toBe('Best 667 · gold is inside 300');
    expect((q('[data-honour-closest="world_rank"] .hon-bar > i') as HTMLElement).style.width).toBe('45%');
    expect(q('[data-honour-closest="world_rank"] [data-honour-medal]')!.getAttribute('data-tier')).toBe('gold');
    expect(q('[data-honour-closest="world_rank"] b')!.textContent).toBe('Best world ranking');
  });
  it('a tour pro with nothing earned sees "None yet. These are the closest." then the three (mock 3)', async () => {
    section(honours([row('top10s', 1, null), row('world_rank', 4284, null), placeholder('wins')]), { pro: 'tour_pro' });
    await waitFor(() => expect(q('[data-honours="none"]')).not.toBeNull());
    expect(text('[data-honours-none]')).toBe('None yet. These are the closest.');
    expect(qa('[data-honour-closest]').map((r) => r.querySelector('.hon-nline')!.textContent)).toEqual([
      '1 of 3 · 2 to bronze', 'Best 4,284 · bronze is inside 2,000', '0 of 1 · your first win is bronze',
    ]);
    expect(q('[data-honours-count]')).toBeNull();
  });
  it('a teaching pro with nothing earned and nothing started is filled from golfers coached, golfers improved, courses rated', async () => {
    section(honours([placeholder('golfers_coached'), placeholder('golfers_improved'), row('courses_rated', 0, null)]), { pro: 'teaching_pro' });
    await waitFor(() => expect(q('[data-honours="none"]')).not.toBeNull());
    expect(qa('[data-honour-closest]').map((r) => r.getAttribute('data-honour-closest'))).toEqual(['golfers_coached', 'golfers_improved', 'courses_rated']);
    expect(q('[data-honour-closest="golfers_coached"] .hon-nline')!.textContent).toBe('0 of 5 · 5 to bronze');
  });
  it('a pro is never shown the not-connected tiles or a connect prompt, earned or not', async () => {
    section(honours([placeholder('wins'), placeholder('top10s')], { connected: false }), { pro: 'tour_pro' });
    await waitFor(() => expect(q('[data-honours]')!.getAttribute('data-honours')).toBe('none'));
    expect(q('[data-honours-unlock]')).toBeNull();
    expect(q('[data-honours-connect]')).toBeNull();
    expect(q('[data-honour-locked]')).toBeNull();
    cleanup();
    section(honours(TEACH, { connected: false }), { pro: 'teaching_pro' });
    await waitFor(() => expect(q('[data-honours]')!.getAttribute('data-honours')).toBe('earned'));
    expect(q('[data-honours-unlock]')).toBeNull();
  });
  it('a golfer who is not connected still gets the connect state', async () => {
    section(honours([], { connected: false }));
    await waitFor(() => expect(q('[data-honours]')!.getAttribute('data-honours')).toBe('unconnected'));
    expect(q('[data-honours-connect]')).not.toBeNull();
  });
  it('visitors: earned tiles only, and no section for a pro with nothing earned (no placeholders arrive)', async () => {
    const view = section(honours(TOUR.filter((r) => !r.placeholder), { own: false, connected: null }), { pro: 'tour_pro', isSelf: false });
    await waitFor(() => expect(q('[data-honours="visitor"]')).not.toBeNull());
    expect(qa('[data-honour-tile]').length).toBe(3);
    expect(q('[data-honours-closest]')).toBeNull();
    view.unmount();
    section(honours([row('top10s', 1, null)], { own: false, connected: null }), { pro: 'tour_pro', isSelf: false });
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_member_titles', expect.anything()));
    await waitFor(() => expect(q('[data-honours="loading"]')).toBeNull());
    expect(q('[data-honours]')).toBeNull();
  });
});

describe('Brief 245 §4 the pro sheets', () => {
  it('wins and top 10s list results with the pro page\'s finish tile; a win is the solid white tile', async () => {
    // The sheet's month label drops the year only for the current year, so the
    // 2026 fixtures need a 2026 clock: frozen here rather than asserted with a year.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-01T12:00:00Z'));
    const results = vi.fn();
    const close = vi.fn();
    sheet('top10s', { ...row('top10s', 8, 'bronze'), own: false, tier_dates: { bronze: '2025-07-01' }, total_items: 8, total_events: 39, items: [
      { event_name: 'Alps de Andalucía', tour_name: 'Alps Tour', finish: 'T4', venue: 'Almería', date: '2026-10-11' },
      { event_name: 'Gosser Open', tour_name: 'Alps Tour', finish: '1', venue: 'Maria Lankowitz', date: '2026-08-09' },
    ] }, { isSelf: false, onOpenResults: results, onClose: close });
    await waitFor(() => expect(qa('[data-honour-item]').length).toBe(2));
    expect(text('[data-honour-sub]')).toBe('Bronze · 8 top 10s');
    expect(qa('[data-honour-tier] em').map((e) => e.textContent)).toEqual(['3 top 10s', '10 top 10s', '25 top 10s']);
    const [first, win] = qa('[data-honour-item]');
    expect(first.querySelector('[data-honour-finish]')!.textContent).toBe('T4');
    expect(first.querySelector('[data-honour-finish]')!.className).toBe('pro-profile-finish pro-finish-t10');
    expect(first.querySelector('.hon-grow > b')!.textContent).toBe('Alps de Andalucía');
    expect(first.querySelector('.hon-grow > span')!.textContent).toBe('Alps Tour');
    expect(first.querySelector('em')!.textContent).toBe('Oct');
    expect(win.querySelector('[data-honour-finish]')!.className).toBe('pro-profile-finish pro-finish-win');
    expect(win.querySelector('[data-honour-finish]')!.textContent).toBe('1');
    expect(readFileSync('src/features/pro-profile/pro-profile.css', 'utf8')).toContain('.pro-finish-win { background:#F8FAFC; color:#0A0A0C;');
    expect(q('[data-honour-rarity]')).toBeNull();
    expect(q('[data-honour-progress]')).toBeNull();
    expect(text('[data-honour-pro-button]')).toBe('See all 39 events');
    expect(q('[data-honour-see-all]')).toBeNull();
    press(q('[data-honour-pro-button]')!);
    expect(close).toHaveBeenCalled();
    await waitFor(() => expect(results).toHaveBeenCalledTimes(1));
  });
  it('the wins sheet reads in wins', async () => {
    sheet('wins', { ...row('wins', 1, 'bronze'), total_items: 1, items: [{ event_name: 'Gosser Open', tour_name: 'Alps Tour', finish: '1', date: '2026-08-09' }] }, { onOpenResults: vi.fn() });
    await waitFor(() => expect(qa('[data-honour-item]').length).toBe(1));
    expect(text('[data-honour-sub]')).toBe('Bronze · 1 win');
    expect(qa('[data-honour-tier] em').map((e) => e.textContent)).toEqual(['1 win', '3 wins', '5 wins']);
    expect(text('[data-honour-pro-button]')).toBe('See all events');
  });
  it('golfers improved: newest first as sent, "A golfer" with "?" when the name is kept off, the change in white', async () => {
    const coaching = vi.fn();
    sheet('golfers_improved', { ...row('golfers_improved', 12, 'silver'), tier_dates: { bronze: '2026-03-02', silver: '2026-10-05' }, average_change: -5.4, total_items: 12, items: [
      { name: 'Rob Pryce', avatar_url: null, start_index: 18.2, now_index: 12.4, change: -5.8, ended_at: null, date: '2026-03-10' },
      { name: null, avatar_url: 'https://x/hidden.jpg', start_index: 24, now_index: 21.1, change: -2.9, ended_at: null, date: '2026-05-01' },
      { name: 'Lucy Hart', avatar_url: 'https://x/lucy.jpg', start_index: 11.6, now_index: 9.8, change: -1.8, ended_at: '2026-11-01', date: '2026-01-12' },
    ] }, { onOpenCoaching: coaching });
    await waitFor(() => expect(qa('[data-honour-item]').length).toBe(3));
    expect(text('[data-honour-sub]')).toBe('Silver · 12 golfers');
    expect(text('[data-honour-progress] .hon-dl > span')).toBe('Gold at 25');
    expect(text('[data-honour-progress] .hon-dl > b')).toBe('13 to go');
    expect(qa('[data-honour-golfer]').map((n) => n.textContent)).toEqual(['Rob Pryce', 'A golfer', 'Lucy Hart']);
    const [rob, hidden, lucy] = qa('[data-honour-item]');
    expect(rob.querySelector('[data-honour-golfer-avatar]')!.textContent).toBe('RP');
    expect(hidden.querySelector('[data-honour-golfer-avatar]')!.textContent).toBe('?');
    expect(hidden.querySelector('img')).toBeNull();
    expect(lucy.querySelector('img')!.getAttribute('src')).toBe('https://x/lucy.jpg');
    expect(rob.querySelector('.hon-grow > span')!.textContent).toBe('18.2 → 12.4 · since Mar 2026');
    expect(hidden.querySelector('.hon-grow > span')!.textContent).toBe('24.0 → 21.1 · since May 2026');
    expect(qa('[data-honour-change]').map((c) => c.textContent)).toEqual(['−5.8', '−2.9', '−1.8']);
    expect(qa('[data-honour-change]').every((c) => c.className === 'hon-change')).toBe(true);
    const css = readFileSync('src/features/honours/honours.css', 'utf8');
    expect(css).toContain('.hon-irow em.hon-change { color:#F8FAFC; }');
    expect(text('[data-honour-rarity] > b')).toBe('Average change −5.4');
    expect(text('[data-honour-rarity] > span')).toBe('A golfer counts when their handicap went down between starting with you and now, or the day you stopped coaching them.');
    expect(text('[data-honour-pro-button]')).toBe('See your coaching results');
    press(q('[data-honour-pro-button]')!);
    await waitFor(() => expect(coaching).toHaveBeenCalledTimes(1));
  });
  it('golfers coached lists the same rows', async () => {
    sheet('golfers_coached', { ...row('golfers_coached', 13, 'bronze'), total_items: 13, items: [{ name: null, start_index: 20, now_index: 20.6, change: 0.6, date: '2026-06-01' }] }, { onOpenCoaching: vi.fn() });
    await waitFor(() => expect(qa('[data-honour-item]').length).toBe(1));
    expect(text('[data-honour-sub]')).toBe('Bronze · 13 golfers');
    expect(text('[data-honour-golfer]')).toBe('A golfer');
    expect(text('[data-honour-change]')).toBe('+0.6');
  });
  it('the honours folder still carries none of the brand colour and no bare buttons', () => {
    for (const name of readdirSync('src/features/honours')) {
      const body = readFileSync(join('src/features/honours', name), 'utf8');
      expect(body, name).not.toMatch(/#F7931E|247,\s*147,\s*30/i);
      expect(body, name).not.toMatch(/<button\b|onClick=/);
      expect(body, name).not.toContain('features/top-coach');
    }
  });
});

/* Mock 4, 5, 7, 8: Tom Mercer holds Top coach. */
const HELD: CoachStatus = {
  visible: true, own: true, coach: true, held: true, quarter: '2027-Q1', quarter_label: 'January to March 2027', next_check: '2027-04-01',
  measured: 13, improved: 12, improved_pct: 92.3, average_change: -5.4,
  started: '2026-01-01', first_quarter_label: 'January to March 2027', next_quarter_label: 'April to June', on_track: true,
  checks: [
    { key: 'measured', label: 'Golfers with a measured change', need: '5 needed', value_text: '13', met: true },
    { key: 'improved', label: 'Improved', need: '60% needed', value_text: '12 of 13', met: true },
  ],
};
/* Mock 6: Jay Kerr, starting out. */
const STARTING: CoachStatus = {
  ...HELD, held: false, measured: 1, improved: 1, improved_pct: 100, average_change: -1.2, on_track: false,
  checks: [
    { key: 'measured', label: 'Golfers with a measured change', need: '5 needed', value_text: '1', met: false },
    { key: 'improved', label: 'Improved', need: '60% needed', value_text: '1 of 1', met: true },
  ],
};

describe('Brief 245 §5 the Top coach line', () => {
  it('held: the white-rim plate reading TOP COACH, the quarter and a chevron; a tap opens the card', () => {
    const open = vi.fn();
    mount(<TopCoachLine status={HELD} onOpen={open} />);
    expect(text('[data-top-coach-line] [data-top-coach-plate="small"]')).toBe('TOP COACH');
    expect(text('[data-top-coach-line] .tc-line-text')).toBe('Top coach');
    expect(q('[data-top-coach-line] .tc-chev svg')).not.toBeNull();
    press(q('[data-top-coach-line]')!);
    expect(open).toHaveBeenCalledTimes(1);
    const css = readFileSync('src/features/top-coach/topCoach.css', 'utf8');
    expect(css).toContain('backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)');
    /* The same geometry as the golfers' status line. */
    expect(css).toContain('.tc-line { display:block; max-width:100%; min-width:0; margin:8px 0 0;');
  });
  it('shown only when held, to the owner and to visitors alike; never when the read hides it', () => {
    expect(holdsTopCoach(HELD)).toBe(true);
    expect(holdsTopCoach({ visible: true, own: false, coach: true, held: true, quarter_label: 'January to March 2027' })).toBe(true);
    expect(holdsTopCoach(STARTING)).toBe(false);
    expect(holdsTopCoach({ ...HELD, visible: false })).toBe(false);
    expect(holdsTopCoach(null)).toBe(false);
  });
  it('the read is get_coach_status for that member, and a failed read gives nothing', async () => {
    const Probe: React.FC = () => { const s = useCoachStatus('coach-1'); return <span data-probe>{s.isFetched ? String(holdsTopCoach(s.data)) : 'wait'}</span>; };
    h.answers.get_coach_status = { ...HELD, own: false };
    mount(<Probe />);
    await waitFor(() => expect(text('[data-probe]')).toBe('true'));
    expect(h.rpc).toHaveBeenCalledWith('get_coach_status', { p_user_id: 'coach-1' });
    cleanup();
    h.rpc.mockImplementation(() => Promise.resolve({ data: null, error: { message: 'no' } }));
    mount(<Probe />);
    await waitFor(() => expect(text('[data-probe]')).toBe('false'));
  });
  it('the plate never sits beside a name: nothing in the name components knows it', () => {
    for (const name of readdirSync('src/features/pro-verification')) {
      expect(readFileSync(join('src/features/pro-verification', name), 'utf8'), name).not.toMatch(/top-coach|TopCoach/);
    }
  });
});

describe('Brief 245 §6 the Top coach card', () => {
  it('a visitor: their name, their figures in white, the two ticked rows, the quarterly note and "See coaching results"', async () => {
    const results = vi.fn();
    const close = vi.fn();
    mount(<TopCoachCard status={{ ...HELD, own: false }} own={false} firstName="Tom" onClose={close} onSeeResults={results} />);
    await waitFor(() => expect(q('[data-top-coach-card]')).not.toBeNull());
    expect(q('[data-top-coach-card]')!.getAttribute('data-own')).toBe('false');
    expect(text('.tc-tt')).toBe('Top coach');
    expect(text('[data-top-coach-body]')).toBe('Tom is a Top coach. Over the last 12 months, 12 of the 13 golfers they coached improved, by 5.4 on average.');
    expect(text('[data-top-coach-row="measured"]')).toBe('5+ golfers with a measured change13');
    expect(text('[data-top-coach-row="improved"]')).toBe('60%+ of them improved92%');
    expect(qa('[data-top-coach-rows] svg').length).toBe(2);
    expect(text('[data-top-coach-note]')).toBe("Every coach on clbhouz is checked live against the last 12 months. A golfer's change comes from their official handicap record while they were coached.");
    expect(q('[data-top-coach-card] .tc-own')).toBeNull();
    expect(text('[data-top-coach-results]')).toBe('See coaching results');
    expect(q('[data-top-coach-results]')!.className).toContain('ghost');
    expect(text('[data-top-coach-card] [data-top-coach-plate="large"]')).toBe('TOP COACH');
    press(q('[data-top-coach-results]')!);
    expect(close).toHaveBeenCalled();
    await waitFor(() => expect(results).toHaveBeenCalledTimes(1));
  });
  it('your own: your words, your three figures in the brand colour, the next check and the day before it', async () => {
    mount(<TopCoachCard status={HELD} own firstName="Tom" onClose={vi.fn()} onSeeResults={vi.fn()} />);
    await waitFor(() => expect(q('[data-top-coach-card]')).not.toBeNull());
    expect(text('.tc-tt')).toBe("You're a Top coach");
    expect(text('[data-top-coach-body]')).toBe('Over the last 12 months, 12 of the 13 golfers you coached improved, by 5.4 on average.');
    expect(qa('[data-top-coach-card] .tc-own').map((n) => n.textContent)).toEqual(['5.4', '13', '92%']);
    expect(text('[data-top-coach-note]')).toBe('Checked live against the last 12 months. Keep both to stay Top coach.');
    expect(text('[data-top-coach-results]')).toBe('See your coaching results');
    expect(q('[data-top-coach-results]')!.className).toContain('solid');
    const css = readFileSync('src/features/top-coach/topCoach.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect([...css.matchAll(/([^{}]+)\{[^}]*#F7931E[^}]*\}/g)].map((m) => m[1].trim())).toEqual(['.tc-own', '.tc-body b.tc-own', '.tc-ladder em.tc-own']);
  });
  it('the dates: the check day and the day before, across a year end', () => {
    expect(checkDay('2027-04-01')).toBe('1 April');
    expect(dayBefore('2027-04-01')).toBe('31 March');
    expect(checkDay('2027-01-01')).toBe('1 January');
    expect(dayBefore('2027-01-01')).toBe('31 December');
    expect(checkDay(null)).toBe('');
  });
});

describe('Brief 245 §7 the Top coach checklist', () => {
  it('held and on track: both checks met with the server\'s words, the figures in the brand colour, and the stay note', () => {
    mount(<TopCoachChecklist status={HELD} onAddGolfer={vi.fn()} />);
    expect(text('[data-top-coach-checklist] .ov48-kicker')).toBe('Top coach · Checked live');
    const rows = qa('[data-top-coach-check]');
    expect(rows.map((r) => r.getAttribute('data-met'))).toEqual(['true', 'true']);
    expect(rows[0].querySelector('.tc-grow')!.textContent).toBe('Golfers with a measured change5 needed');
    expect(rows[0].querySelector('.tc-grow > span')!.textContent).toBe('5 needed');
    expect(rows[1].querySelector('.tc-grow')!.textContent).toBe('Improved60% needed');
    expect(rows.map((r) => r.querySelector('em')!.textContent)).toEqual(['13', '12 of 13']);
    expect(rows.every((r) => r.querySelector('em')!.className === 'tc-own')).toBe(true);
    /* Met: the white filled circle with a dark tick. */
    expect(rows[0].querySelector('.tc-ic svg')!.getAttribute('stroke')).toBe('#0A0A0C');
    expect(readFileSync('src/features/top-coach/topCoach.css', 'utf8')).toContain('.tc-ic[data-met="true"] { background:#F8FAFC; }');
    expect(text('[data-top-coach-track]')).toBe("Both met: you're a Top coach.");
    expect(q('[data-top-coach-add]')).toBeNull();
  });
  it('not held and on track: no track line', () => {
    mount(<TopCoachChecklist status={{ ...HELD, held: false }} onAddGolfer={vi.fn()} />);
    expect(q('[data-top-coach-track]')).toBeNull();
    expect(trackNote({ ...HELD, on_track: false })).toBeNull();
  });
  it('not on track and short of golfers: the grey circle with a dash, the note, and Add a golfer opens the existing flow', () => {
    const add = vi.fn();
    mount(<TopCoachChecklist status={STARTING} onAddGolfer={add} />);
    const rows = qa('[data-top-coach-check]');
    expect(rows.map((r) => r.getAttribute('data-met'))).toEqual(['false', 'true']);
    expect(rows[0].querySelector('.tc-ic path')!.getAttribute('d')).toBe('M7 12h10');
    expect(rows[0].querySelector('.tc-ic svg')!.getAttribute('stroke')).toBe('rgba(248,250,252,0.42)');
    expect(rows.map((r) => r.querySelector('em')!.textContent)).toEqual(['1', '1 of 1']);
    expect(q('[data-top-coach-track]')).toBeNull();
    expect(text('[data-top-coach-add-note]')).toBe('Add the golfers you coach. Each one counts once they confirm you, and their change shows from their handicap record.');
    expect(text('[data-top-coach-add]')).toBe('Add a golfer');
    press(q('[data-top-coach-add]')!);
    expect(add).toHaveBeenCalledTimes(1);
  });
  it('not on track with enough golfers: no add note and no button', () => {
    mount(<TopCoachChecklist status={{ ...STARTING, checks: [{ ...STARTING.checks![0], met: true, value_text: '6' }, { ...STARTING.checks![1], met: false, value_text: '2 of 6' }] }} onAddGolfer={vi.fn()} />);
    expect(q('[data-top-coach-add]')).toBeNull();
    expect(q('[data-top-coach-add-note]')).toBeNull();
  });
  it('own only, and only with both checks', () => {
    expect(showsChecklist(HELD)).toBe(true);
    expect(showsChecklist({ ...HELD, own: false })).toBe(false);
    expect(showsChecklist({ ...HELD, checks: [] })).toBe(false);
    expect(showsChecklist({ ...HELD, visible: false })).toBe(false);
    expect(showsChecklist(null)).toBe(false);
  });
  it('inside Honours: after the tiles and before Closest next when honours are held (mock 4)', async () => {
    section(honours(TEACH), { pro: 'teaching_pro', checklist: <TopCoachChecklist status={HELD} onAddGolfer={vi.fn()} /> });
    await waitFor(() => expect(q('[data-honours="earned"]')).not.toBeNull());
    expect(qa('[data-honour-tile]').map((t) => t.getAttribute('data-honour-tile'))).toEqual(['golfers_improved', 'golfers_coached', 'courses_rated']);
    const order = qa('[data-honours-grid], [data-honours-checklist], [data-honours-closest]').map((n) => Object.keys(n.dataset)[0]);
    expect(order).toEqual(['honoursGrid', 'honoursChecklist', 'honoursClosest']);
    expect(q('[data-honours-checklist]')!.className).toBe('hon-next');
    expect(qa('[data-honour-closest]').map((r) => r.querySelector('.hon-nline')!.textContent)).toEqual([
      '13 of 15 · 2 to silver', '12 of 25 · 13 to gold', '26 of 50 · 24 to silver',
    ]);
  });
  it('nothing earned: "None yet. Here is where you stand." above the checklist, then Closest next with its heading (mock 6)', async () => {
    section(honours([row('golfers_coached', 1, null), row('golfers_improved', 1, null), row('courses_rated', 4, null)]),
      { pro: 'teaching_pro', checklist: <TopCoachChecklist status={STARTING} onAddGolfer={vi.fn()} /> });
    await waitFor(() => expect(q('[data-honours="none"]')).not.toBeNull());
    expect(text('[data-honours-none]')).toBe('None yet. Here is where you stand.');
    expect(q('[data-honours-checklist]')!.className).toBe('hon-next nofirst');
    expect(q('[data-honours-closest]')!.className).toBe('hon-next');
    expect(text('[data-honours-closest] > .ov48-kicker')).toBe('Closest next');
    expect(qa('[data-honour-closest]').map((r) => r.querySelector('.hon-nline')!.textContent)).toEqual([
      '1 of 5 · 4 to bronze', '1 of 5 · 4 to bronze', '4 of 25 · 21 to bronze',
    ]);
  });
});

describe('Brief 245 §8 Activity', () => {
  const notif = (data: Record<string, unknown>, over: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 => ({
    notif_id: 'n1', notif_type: 'honour_earned', created_at: new Date(Date.now() - 2 * 3_600_000).toISOString(), is_read: false,
    message: 'For January to March 2027', title: "You're a Top coach", entity_id: null, entity_type: null, data,
    actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
    liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null, ...over,
  } as ActivityFeedRowV2);

  it('a top_coach row shows the squared plate instead of a medal, the title and message as sent', () => {
    const view = mount(<LedgerRow row={notif({ kind: 'top_coach' })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(q('[data-honour-medal]')).toBeNull();
    const plate = q('[data-top-coach-square]')!;
    expect(plate.querySelector('.tc-foil')!.innerHTML).toBe('TOP<br>COACH');
    expect(readFileSync('src/features/top-coach/topCoach.css', 'utf8')).toContain('.tc-sq { width:40px; height:40px; border-radius:13px;');
    expect(text('[data-honour-activity] > b')).toBe("You're a Top coach");
    expect(text('[data-honour-activity] > span')).toBe('For January to March 2027');
    fireEvent.click(view.container.querySelector('[role="button"]')!);
    expect(view.getByTestId('where').textContent).toBe('/profile?tab=overview&honour=top_coach');
  });
  it('the tap opens your own profile at the Top coach card', () => {
    expect(getActivityLink({ notif_type: 'honour_earned', data: { kind: 'top_coach' } } as never)).toBe('/profile?tab=overview&honour=top_coach');
    expect(resolveKind({ notif_type: 'honour_earned', data: { kind: 'top_coach' } })).toMatchObject({ left: 'honour', right: 'none', honour: { kind: 'top_coach' } });
  });
  it('rows for the new kinds use the existing honour row with the new glyphs', () => {
    const cases: Array<[string, 'bronze' | 'silver' | 'gold', string]> = [['world_rank', 'silver', MEDAL_SILVER], ['wins', 'bronze', MEDAL_BRONZE], ['top10s', 'bronze', MEDAL_BRONZE], ['golfers_improved', 'gold', MEDAL_GOLD], ['golfers_coached', 'bronze', MEDAL_BRONZE]];
    for (const [kind, tier, tone] of cases) {
      mount(<LedgerRow row={notif({ kind, tier, scope_key: '' }, { title: 'Silver · Best world ranking', message: "Inside 1,000 for the first time. You're 667th" })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
      const medal = q('[data-honour-medal]')!;
      expect(medal.getAttribute('data-honour-medal')).toBe(kind);
      expect(medal.style.width).toBe('40px');
      expect(medal.style.getPropertyValue('--tone')).toBe(tone);
      expect(q('[data-top-coach-square]')).toBeNull();
      expect(text('[data-honour-activity] > span')).toBe("Inside 1,000 for the first time. You're 667th");
      cleanup();
    }
  });
});
