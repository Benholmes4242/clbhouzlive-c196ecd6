/** Brief 57 — tournament page, live: the hybrid layout. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import enTourhub from '../../src/locales/en/tourhub.json';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';

const env = vi.hoisted(() => ({ team: false, holesOpen: vi.fn(), teesOpen: vi.fn() }));
const P = (id: string, full_name: string) => ({ id, sr_id: `sr-${id}`, full_name, country_code: 'USA' });
const stroke: BoardEntry[] = [
  { id: 'e1', position: 1, score: -13, thru: 9, round_1: -5, round_2: -8, player: P('a', 'Nicolai Von Dellingshausen') },
  { id: 'e2', position: 2, score: -10, thru: 18, round_1: -3, round_2: -7, player: P('b', 'Tom McKibbin') },
  { id: 'e3', position: 3, score: -9, thru: 18, round_1: -7, round_2: -2, player: P('c', 'Cameron Smith') },
  { id: 'e4', position: 4, score: -7, thru: 12, round_1: -6, round_2: -1, player: P('d', 'Daniel Hillier') },
  { id: 'e5', position: 5, score: -5, thru: 18, round_1: -1, round_2: -4, player: P('e', 'Min Woo Lee') },
] as BoardEntry[];
const team: BoardEntry[] = [
  { id: 't1', position: 1, score: -20, thru: 18, round_1: -10, round_2: -10, team: { display_name: 'Lowry / McIlroy', members: [{ player: { ...P('l', 'Shane Lowry'), country_code: 'IRL' } }, { player: { ...P('m', 'Rory McIlroy'), country_code: 'NIR' } }] } },
  { id: 't2', position: 2, score: -18, thru: 10, round_1: -9, round_2: -9, team: { display_name: 'Scheffler / Burns', members: [{ player: P('s', 'Scottie Scheffler') }, { player: P('u', 'Sam Burns') }] } },
] as unknown as BoardEntry[];
const meta = () => ({ id: 'e', name: 'BMW Australian PGA Championship', event_type: env.team ? 'team' : 'stroke', start_date: '2026-11-26', end_date: '2026-11-29', venue_name: 'The Lakes', venue_city: 'Sydney', venue_par: 72, venue_yardage: 6910, purse: 1500000, current_round: 2, current_round_status: 'inprogress', status: 'inprogress', tour_code: 'pga', tour_full_name: 'PGA Tour', course_timezone: 'Australia/Sydney', winner_id: null });
const hole = (n: number, avg: number) => ({ hole_no: n, par: 4, yards: 400, stroke_index: null, rounds: 80, avg_to_par: avg, avg_gross: 4 + avg, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 20, par: 60, bogey: 20, double: n === 1 ? 0 : 0 } });
const analysis = { available: true, total_players: 80, rounds_present: [1, 2], holes: Array.from({ length: 18 }, (_, i) => hole(i + 1, i === 11 ? 0.41 : i === 13 ? -0.71 : 0.05)) };
const tees = [
  { teeTime: '2026-11-28T01:30:00Z', startingHole: 1, players: [{ id: 'x', name: 'Early Player' }, { id: 'c', name: 'Cameron Smith' }] },
  { teeTime: '2026-11-28T02:00:00Z', startingHole: 1, players: [{ id: 'e', name: 'Min Woo Lee' }, { id: 'd', name: 'Daniel Hillier' }] },
  { teeTime: '2026-11-28T02:10:00Z', startingHole: 1, players: [{ id: 'b', name: 'Tom McKibbin' }, { id: 'y', name: 'Other Player' }] },
  { teeTime: '2026-11-28T02:20:00Z', startingHole: 1, players: [{ id: 'a', name: 'Nicolai Von Dellingshausen' }, { id: 'z', name: 'Third Player' }] },
];

vi.mock('@/features/tourhub/components/TourHubShell', () => ({ TourHubShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/TourPageShell', () => ({ TourPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/overview-v3/useTournamentPulse', () => ({ useTournamentPulse: () => ({ state: 'live' }) }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: meta(), isLoading: false, isError: false, isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: env.team ? team : stroke }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime', () => ({ useLeaderboardRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentStatusRealtime', () => ({ useTournamentStatusRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: Array.from({ length: 156 }, (_, i) => ({ player_id: `f${i}`, full_name: `Field ${i}` })) }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: { topContenders: [{ playerId: 'b', playerName: 'Tom McKibbin' }, { playerId: 'c', playerName: 'Cameron Smith' }], darkHorses: [] }, ready: true }) }));
vi.mock('@/features/tourhub/hooks/useTournamentLastYearTop4', () => ({ useTournamentLastYearTop4: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set(['x']) }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis', () => ({ useTournamentHoleAnalysis: (id: string | null) => ({ data: id ? analysis : undefined, isFetched: true, isSuccess: !!id }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () => ({ useTournamentCourseHoles: () => ({ data: [], isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds', () => ({ useDrawnRounds: () => ({ data: [1, 2, 3] }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll', () => ({ useTeeTimesAll: (_id: string, round: number) => ({ data: round === 3 ? tees : [], isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/tournament-v2/data/usePickTeeTimes', () => ({ usePickTeeTimes: () => ({ data: null, isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts', () => ({ useTournamentWeekFacts: () => ({ data: null, isLoading: false }) }));
vi.mock('@/features/tourhub/hooks/useEventMoments', async (orig) => ({ ...(await orig<object>()), useEventMoments: () => ({ data: [{ id: 'm1', tournament_id: 'e', player_id: 'a', moment_type: 'eagle', headline: 'Eagle from 220 yards', description: null, sort_order: 1, created_at: '', player: { id: 'a', full_name: 'Nicolai Von Dellingshausen', country: 'GER' } }], isLoading: false }) }));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: () => null }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/PicksSheet', () => ({ PicksSheet: () => null }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ viewingTournamentId: 'overview-other', viewingTourSlug: 'pga' }) }));
vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet', () => ({ FullBoardSheet: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet', () => ({ AllTeeTimesSheet: (p: { open: boolean }) => (p.open ? <div data-all-tees-sheet /> : null) }));
vi.mock('@/features/tourhub/tournament-v2/sections/CourseSection', async (orig) => ({ ...(await orig<object>()), HolesSheet: (p: { open: boolean }) => (p.open ? <div data-holes-sheet /> : null) }));

import { TournamentPage } from '@/features/tourhub/tournament-v2/TournamentPage';
import { HybridPhotoFrame } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { HybridCourse } from '@/features/tourhub/components/overview-v3/OverviewHybridSections';
import { liveFactsLine } from '@/features/tourhub/tournament-v2/data/liveHybridRules';

const i18n = i18next.createInstance();
void i18n.use(initReactI18next).init({ lng: 'en', resources: { en: { tourhub: enTourhub } }, interpolation: { escapeValue: false }, initAsync: false });
const wrap = (node: React.ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><I18nextProvider i18n={i18n}><Routes><Route path="/tourhub/tournament/:tournamentId" element={node} /></Routes></I18nextProvider></MemoryRouter></QueryClientProvider>);
const page = () => wrap(<TournamentPage />);
const before = (a: Element | null, b: Element | null) => !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
afterEach(() => { cleanup(); env.team = false; });

describe('Brief 57 live tournament page', () => {
  it('1. renders the hybrid order and none of the retired live sections', () => {
    const { container: c } = page();
    const order = ['[data-overview-photo-band]', '[data-overview-hybrid-tiles]', '[data-overview-hybrid-board]', '[data-overview-movement]', '[data-hybrid-race]', '[data-overview-picks]', '[data-hybrid-tees]', '[data-hybrid-course]', '[data-hybrid-moments]'].map(s => c.querySelector(s));
    order.forEach((el, i) => expect(el, `section ${i}`).not.toBeNull());
    for (let i = 1; i < order.length; i += 1) expect(before(order[i - 1], order[i])).toBe(true);
    expect(c.querySelector('[data-overview-photo-band] [data-overview-glass-card]')?.textContent).toContain('LEADER');
    const race = c.querySelector('[data-hybrid-race-card]')!;
    expect(race.querySelector('svg.tv-chart')).not.toBeNull();
    expect(race.querySelector('[data-race-lead-tiles] [data-round-lead]')).not.toBeNull();
    for (const gone of ['[data-tv-section="numbers"]', '.tv-figures', '.tv-hero', '[data-tv-section="board"]', '[data-picks-layout]:not([data-picks-layout="hybrid-rail"])']) expect(c.querySelector(gone), gone).toBeNull();
    expect(c.querySelector('[data-hero-board-row]')?.closest('[data-overview-hybrid-board]')).not.toBeNull();
    const head = c.querySelector('[data-overview-hybrid-board] [data-hero-head]')!;
    expect(head.querySelector('[data-hero-head-action]')?.textContent).toMatch(/^Full board\b/);
    expect(head.querySelector('[data-hero-head-live]')).not.toBeNull();
  });
  it('2. facts line: four segments, missing ones omitted, the overview photo has none', () => {
    expect(liveFactsLine({ field: 156, purse: 1500000, par: 72, yards: 6910 })).toBe('156 players · $1.5M · Par 72 · 6,910 yards');
    expect(liveFactsLine({ field: 156, purse: null, par: 72, yards: null })).toBe('156 players · Par 72');
    const { container } = page();
    expect(container.querySelector('[data-hybrid-photo-facts]')?.textContent).toBe('156 players · $1.5M · Par 72 · 6,910 yards');
    cleanup();
    const overview = render(<HybridPhotoFrame title="T" kicker="K" image={null} onOpen={() => {}} stateKey="live" />);
    expect(overview.container.querySelector('[data-hybrid-photo-facts]')).toBeNull();
    expect(overview.container.querySelector('[data-overview-photo-band]')?.getAttribute('role')).toBe('button');
  });
  it('3. tee card: your groups first, tags, live totals, footer, no subtitle rows, All tee times opens the sheet', () => {
    const { container } = page();
    const card = container.querySelector('[data-hybrid-tees]') as HTMLElement;
    const groups = card.querySelectorAll('[data-hybrid-tee-group]');
    expect(groups[0].textContent).toContain('Early Player');
    expect(card.querySelector('[data-hybrid-tee-player="x"] [data-tee-tag="following"]')).not.toBeNull();
    expect(card.querySelector('[data-hybrid-tee-player="b"] [data-tee-tag="ourPick"]')).not.toBeNull();
    expect(card.querySelector('[data-hybrid-tee-player="a"] [data-tee-total]')?.textContent).toBe('−13');
    expect(card.querySelector('[data-hybrid-tee-footer]')?.children).toHaveLength(2);
    expect(card.querySelector('.tv-subtitle')).toBeNull();
    fireEvent.click(within(card).getByText(/^All tee times/));
    expect(container.querySelector('[data-all-tees-sheet]')).not.toBeNull();
  });
  it('4. page course card has its head, split and HolesSheet; the overview card is unchanged', () => {
    const { container } = page();
    const course = container.querySelector('[data-hybrid-course]') as HTMLElement;
    expect(course.querySelector('[data-hero-head-eyebrow]')?.textContent).toContain('THE COURSE · SO FAR');
    expect(course.querySelector('[data-hero-head-title]')?.textContent).toBe('The 12th is playing hardest');
    expect(course.querySelectorAll('[data-split]')).toHaveLength(3);
    expect(course.querySelector('[data-split="double"]')).toBeNull();
    expect(course.querySelectorAll('[data-split-key]')).toHaveLength(4);
    expect(course.textContent).toContain('Field average to par in round 2.');
    fireEvent.click(within(course).getByText(/^All 18 holes/));
    expect(container.querySelector('[data-holes-sheet]')).not.toBeNull();
    cleanup();
    const overview = wrap(<HybridCourse analysis={analysis as never} tournamentId="e" />);
    const o = overview.container.querySelector('[data-hybrid-course]')!;
    expect(o.querySelector('[data-hero-head-eyebrow]')?.textContent).toContain('The course');
    expect(o.querySelector('[data-hero-head-action]')?.textContent).toMatch(/^Guide\b/);
    expect(o.querySelector('[data-hybrid-course-split]')).toBeNull();
    expect(o.textContent).toContain('HARDEST TODAY');
    expect(o.textContent).toContain('Field average to par. Lighter is harder, red is under par.');
  });
  it('5. team live page: pairs with both flags and team tiles', () => {
    env.team = true;
    const { container } = page();
    const row = container.querySelector('[data-hybrid-board-row]') as HTMLElement;
    expect(row.textContent).toContain('/');
    expect(row.querySelectorAll('.ov48-flags > *')).toHaveLength(2);
    expect(container.querySelector('[data-hybrid-tile="teams"]')).not.toBeNull();
  });
  it('6. moments cards are 150×190 covers with the two text lines', () => {
    const { container } = page();
    const card = container.querySelector('[data-hybrid-moments] .tv57-moment')!;
    expect(card.querySelector('[data-moment-line="1"]')?.textContent).toBe('Eagle from 220 yards');
    expect(card.querySelector('[data-moment-line="2"]')?.textContent).toBe('Nicolai Von Dellingshausen');
    const css = readFileSync('src/features/tourhub/tournament-v2/tournamentPage.css', 'utf8').replace(/\s+/g, '');
    expect(css).toMatch(/\.tv57-moment\{[^}]*width:150px;height:190px;border-radius:18px/);
  });
});
