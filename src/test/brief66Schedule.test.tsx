/** Briefs 66, 66A and 66B: the hybrid Tour Schedule. Structure and rules,
 * never translated words. */
import React from 'react';
import { render, renderHook, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const rows: Array<Record<string, unknown>> = [];
const calls: Array<[string, unknown]> = [];
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const m of ['select', 'gte', 'lt', 'order']) chain[m] = (...a: unknown[]) => { calls.push([m, a]); return chain; };
  chain.limit = (n: number) => { calls.push(['limit', n]); return Promise.resolve({ data: rows, error: null }); };
  return { supabase: { from: () => chain } };
});
vi.mock('@/features/tourhub/hooks/useTournamentLeadersWinners', () => ({ useTournamentLeadersWinners: () => ({ data: {} }) }));
vi.mock('@/features/tourhub/hooks/useScheduleDefendingChampionPhotos', () => ({ useScheduleDefendingChampionPhotos: () => ({ data: new Map() }) }));

import { SeasonRow } from '@/features/tourhub/schedule-v2/SeasonRow';
import type { SeasonEvent, WeekGroup } from '@/features/tourhub/schedule-v2/useSeasonTimeline';
import { isThisWeekStart, scheduleHeadTitle, scheduleSections, scheduleTiles, thisWeekCount } from '@/features/tourhub/schedule-v2/schedule66Rules';
import { mergedScheduleKey, mergedScheduleWindow, useMergedSchedule } from '@/features/tourhub/schedule-v2/useMergedSchedule';
import { weekKey } from '@/features/tourhub/schedule-v2/timelineUtils';
import { islandDescriptor, weekCaption } from '@/features/tourhub/components/tourIslandRules';
import type { SeasonBreak } from '@/features/tourhub/schedule-v2/scheduleRules';
import tabSource from '@/features/tourhub/schedule-v2/ScheduleTab.tsx?raw';
import { readFileSync } from 'node:fs';
// ?raw CSS imports load empty under the test CSS pipeline; read the file itself.
const css = readFileSync('src/features/tourhub/schedule-v2/schedule66.css', 'utf8');

afterEach(() => cleanup());

const NOW = new Date('2026-12-01T12:00:00Z'); // Tuesday; this week = 30 Nov – 6 Dec
const ev = (id: string, startDate: string, over: Partial<SeasonEvent> = {}): SeasonEvent => ({
  id, tourSlug: 'pga', name: id, venueName: 'Venue', venueCity: 'City', venueCountry: null, purse: null, eventType: null, golfCourseId: null,
  startDate, endDate: startDate, status: 'scheduled', state: startDate < '2026-12-01' ? 'completed' : 'upcoming', isMajor: false, isPlayoff: false,
  isThisWeek: false, daysAway: 3, contextLabel: '', eventNumber: 1, inCurrentSeason: startDate.startsWith('2026'), ...over,
} as SeasonEvent);
const weeksOf = (events: SeasonEvent[]): WeekGroup[] => {
  const map = new Map<string, SeasonEvent[]>();
  for (const e of events) map.set(weekKey(e.startDate), [...(map.get(weekKey(e.startDate)) ?? []), e]);
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, list]) => ({ key, events: list }));
};
const EVENTS = [
  ev('oct', '2026-10-15'), ev('nov-early', '2026-11-05'), ev('last', '2026-11-26'),
  ev('this-a', '2026-12-03'), ev('this-b', '2026-12-03', { tourSlug: 'euro' }), ev('this-c', '2026-12-04', { tourSlug: 'euro' }),
  ev('next', '2026-12-10'), ev('dec-late', '2026-12-17'),
  ev('jan-a', '2027-01-14', { tourSlug: 'champ' }), ev('jan-b', '2027-01-15', { tourSlug: 'euro' }), ev('jan-c', '2027-01-21'), ev('feb', '2027-02-04'),
];
const event = (over: Partial<SeasonEvent> = {}) => ev('row', '2026-11-26', { state: 'completed', ...over });

describe('Brief 66 head title', () => {
  it('counts this week, otherwise names the next event, otherwise none', () => {
    expect(scheduleHeadTitle(3, EVENTS)).toEqual({ kind: 'count', count: 3 });
    expect(scheduleHeadTitle(0, EVENTS)).toEqual({ kind: 'next', date: '2026-12-03' });
    expect(scheduleHeadTitle(0, [ev('done', '2026-01-01', { state: 'completed' })])).toEqual({ kind: 'none' });
  });
  it('drops the old season kicker, figures, progress bar and next-major card', () => {
    expect(tabSource).not.toMatch(/schedule\.eyebrow\.season|schedule\.stats\.played|schedule\.stats\.remaining|progressPct|schedule\.nextMajor\.label/);
    expect(tabSource).toMatch(/<HybridHead /);
    expect(tabSource).toMatch(/<HybridTiles cells=\{tileCells\}/);
  });
});

describe('Brief 66 tiles', () => {
  const current = EVENTS.filter(e => e.inCurrentSeason);
  it('next major countdown wins the third tile', () => {
    const withMajor = current.map(e => (e.id === 'next' ? { ...e, isMajor: true, daysAway: 10 } : e));
    const tiles = scheduleTiles({ currentSeasonEvents: withMajor, total: withMajor.length, allEvents: withMajor });
    expect(tiles.map(t => t.key)).toEqual(['played', 'left', 'major']);
    expect(tiles[2]).toEqual({ key: 'major', days: 10 });
    expect(tiles[0]).toEqual({ key: 'played', played: 3, total: 8 });
  });
  it('without a major, the next season start; with neither, two tiles', () => {
    const tiles = scheduleTiles({ currentSeasonEvents: current, total: current.length, allEvents: EVENTS });
    expect(tiles[2]).toEqual({ key: 'nextSeason', date: '2027-01-14', year: 2027 });
    expect(scheduleTiles({ currentSeasonEvents: current, total: current.length, allEvents: current }).map(t => t.key)).toEqual(['played', 'left']);
  });
  it('paints the ring arc white only under .sc66', () => {
    expect(css).toMatch(/\.sc66 \.ov48-ring-tile svg circle \+ circle \{ stroke:#F8FAFC; \}/);
  });
});

describe('Brief 66 sections', () => {
  const sections = scheduleSections(weeksOf(EVENTS), { now: NOW, currentYear: 2026 });
  it('keeps last, this and next week as weeks and groups the rest by start month', () => {
    expect(sections.map(s => (s.kind === 'week' ? s.relation : s.kind === 'month' ? `${s.year}-${s.month}` : s.kind))).toEqual(
      ['2026-10', '2026-11', 'last', 'this', 'next', '2026-12', '2027-1', '2027-2']);
    const dec = sections.find(s => s.kind === 'month' && s.month === 12);
    expect(dec && dec.kind === 'month' ? dec.events.map(e => e.id) : []).toEqual(['dec-late']);
  });
  it('lifts the This week card', () => {
    expect(tabSource).toMatch(/className="ov48-card sc66-card" data-this=\{isThis \|\| undefined\}/);
    expect(css).toMatch(/\.sc66 \.sc66-card\[data-this\] \{ background:linear-gradient\(180deg,#1C1C22,#151519\); border-color:rgba\(255,255,255,\.16\); \}/);
  });
  it('keeps sticky docked labels', () => {
    expect(tabSource).toMatch(/<DockedWeekHeader[\s\S]*?className="sc66-wh"[\s\S]*?position: 'sticky'/);
  });
});

describe('Brief 66 row', () => {
  it('person line: label, face and full surname', () => {
    const { container } = render(<SeasonRow event={event({ champion: { playerId: 'v', name: 'Nick Von Dellingshausen', displayName: 'N. Von Dellingshausen', photoUrl: null, tourCode: 'euro', scoreText: '−16', score: -16 } })} onSelect={() => {}} />);
    const who = container.querySelector('[data-row-person="won"]') as HTMLElement;
    expect([...who.children].map(c => c.tagName)).toEqual(['SMALL', 'SPAN', 'B']);
    expect(who.querySelector('b')?.textContent).toBe('Von Dellingshausen');
    expect(container.querySelector('[data-row-right="score"] em')?.textContent).toBe('−16');
  });
  it('white ★ field line and amber played-here line', () => {
    const { container } = render(<SeasonRow event={event({ state: 'upcoming', champion: null })} you={{ fieldNames: ['Scheffler'], playedHere: true }} onSelect={() => {}} />);
    expect((container.querySelector('[data-row-field]') as HTMLElement).className).toBe('sc66-you');
    expect((container.querySelector('[data-row-played]') as HTMLElement).style.color).toBe('rgb(247, 147, 30)');
  });
  it('PURSE over the amount with no person line; empty otherwise', () => {
    const { container, unmount } = render(<SeasonRow event={event({ state: 'upcoming', champion: null, purse: 4_100_000 })} onSelect={() => {}} />);
    expect(container.querySelector('[data-row-right="purse"] .sc66-pu')?.textContent).toBe('$4.1m');
    expect(container.querySelector('[data-row-person]')).toBeNull();
    unmount();
    const { container: none } = render(<SeasonRow event={event({ state: 'upcoming', champion: null, purse: null })} onSelect={() => {}} />);
    expect(none.querySelector('[data-row-right="none"]')?.childElementCount).toBe(0);
  });
  it('badges render as outline pills after the kicker', () => {
    const { container } = render(<SeasonRow event={event({ eventType: 'team' })} onSelect={() => {}} />);
    const badge = container.querySelector('[data-row-kicker] .sc66-badge') as HTMLElement;
    expect(badge.getAttribute('data-row-badge')).toBe('team');
    expect(css).toMatch(/\.sc66 \.sc66-badge \{[^}]*border:1px solid rgba\(248,250,252,\.35\); border-radius:6px;/);
  });
});

describe('Brief 66 §5 one shared this-week count', () => {
  it('counts events starting this Monday→Sunday week, the same set the THIS WEEK section lists', () => {
    const sections = scheduleSections(weeksOf(EVENTS), { now: NOW, currentYear: 2026 });
    const thisWeek = sections.find(s => s.kind === 'week' && s.relation === 'this');
    expect(thisWeekCount(EVENTS, null, NOW)).toBe(thisWeek && thisWeek.kind === 'week' ? thisWeek.events.length : -1);
    expect(thisWeekCount(EVENTS, 'euro', NOW)).toBe(2);
    expect(isThisWeekStart('2026-11-29', NOW)).toBe(false);
    expect(isThisWeekStart('2026-12-06', NOW)).toBe(true);
  });
  it('the island reads that count on All tours and, on the Schedule, for one tour', () => {
    const base = { rows: [], liveCount: 0, major: null, liveRound: () => null };
    expect(islandDescriptor({ ...base, activeTab: 'overview', activeTourSlug: 'all', weekCount: 3 }).caption).toBe('3 events this week');
    expect(islandDescriptor({ ...base, activeTab: 'schedule', activeTourSlug: 'pga', weekCount: 1 }).caption).toBe('1 event this week');
    expect(islandDescriptor({ ...base, activeTab: 'schedule', activeTourSlug: 'pga', weekCount: 1 }).label).toBeTruthy();
    expect(weekCaption(0).text).toBe('No events this week');
  });
});

describe('Brief 66A all tours into next year', () => {
  it('widens the query to the end of next year and keys both years', () => {
    expect(mergedScheduleWindow(2026)).toEqual({ start: '2026-01-01', end: '2028-01-01' });
    expect(mergedScheduleKey(2026)).toEqual(['schedule-v2', 'merged-all-tours', 2026, 2027]);
  });
  it('keeps next year in All tours, flagged out of the current season, so tiles ignore it', async () => {
    const year = new Date().getFullYear();
    rows.length = 0; calls.length = 0;
    rows.push(
      { id: 'a', season_id: 's', name: 'A', status: 'scheduled', start_date: `${year}-12-30`, end_date: `${year}-12-30`, venue_name: null, venue_city: null, venue_country: null, purse: null, defending_champion: null, season: { tour_name: 'PGA', tour_full_name: 'PGA Tour' } },
      { id: 'b', season_id: 's2', name: 'B', status: 'scheduled', start_date: `${year + 1}-01-14`, end_date: `${year + 1}-01-14`, venue_name: null, venue_city: null, venue_country: null, purse: null, defending_champion: null, season: { tour_name: 'PGA', tour_full_name: 'PGA Tour' } },
    );
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useMergedSchedule(), { wrapper });
    await waitFor(() => expect(result.current.data).not.toBeNull());
    const all = result.current.data!.weeks.flatMap(w => w.events);
    expect(all.map(e => [e.id, e.inCurrentSeason])).toEqual([['a', true], ['b', false]]);
    expect(result.current.data!.totalEvents).toBe(1);
    expect(calls).toContainEqual(['lt', ['start_date', `${year + 2}-01-01`]]);
    expect(calls).toContainEqual(['limit', 1000]);
  });
  it('puts one year divider before next year with the first month\'s tour count, and no season break in All', () => {
    const fakeBreak = { ending: { year: 2026, tourName: null, eventCount: 8, firstStart: '2026-01-01' }, starting: { year: 2027, tourName: null, eventCount: 4, firstStart: '2027-01-14' } } as SeasonBreak;
    const sections = scheduleSections(weeksOf(EVENTS), { now: NOW, currentYear: 2026, yearDivider: true });
    const years = sections.filter(s => s.kind === 'year');
    expect(years).toHaveLength(1);
    const i = sections.findIndex(s => s.kind === 'year');
    const y = sections[i];
    expect(y.kind === 'year' ? [y.year, y.tours, y.month] : null).toEqual([2027, 3, 1]);
    const after = sections[i + 1];
    expect(after.kind === 'month' ? after.events[0].id : null).toBe('jan-a');
    expect(sections.some(s => s.kind === 'break')).toBe(false);
    expect(tabSource).toMatch(/tourLens !== null && timeline\?\.seasons/);
    void fakeBreak;
  });
});

describe('Brief 66B one tour across the season break', () => {
  const brk = { ending: { year: 2026, tourName: 'PGA Tour', eventCount: 8, firstStart: '2026-01-01' }, starting: { year: 2027, tourName: 'PGA Tour', eventCount: 4, firstStart: '2027-01-14' } } as SeasonBreak;
  const seasoned = EVENTS.map(e => ({ ...e, seasonYear: Number(e.startDate.slice(0, 4)) }));
  const sections = scheduleSections(weeksOf(seasoned), { now: NOW, currentYear: 2026, breaks: new Map([['jan-a', brk]]) });
  it('renders one break card with both halves, played from loaded events and First up from the first next-season event', () => {
    const cards = sections.filter(s => s.kind === 'break');
    expect(cards).toHaveLength(1);
    const card = cards[0];
    expect(card.kind === 'break' ? [card.played, card.firstUp.id] : null).toEqual([3, 'jan-a']);
    expect(sections.some(s => s.kind === 'year')).toBe(false);
  });
  it('continues in month sections after the break', () => {
    const i = sections.findIndex(s => s.kind === 'break');
    expect(sections.slice(i + 1).map(s => (s.kind === 'month' ? `${s.year}-${s.month}` : s.kind))).toEqual(['2027-1', '2027-2']);
  });
  it('carries no amber in the break', () => {
    const block = tabSource.slice(tabSource.indexOf('const SeasonBreakCard'), tabSource.indexOf('const MONTH_NAMES'));
    expect(block).toMatch(/className="ov48-card sc66-break"/);
    expect(block).not.toMatch(/AMBER|247,\s*147|F7931E/i);
    expect(css.slice(css.indexOf('Brief 66B'))).not.toMatch(/F7931E|247,\s*147/i);
  });
});
