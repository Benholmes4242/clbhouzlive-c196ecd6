/** Brief 57A — tournament page, final: the hybrid layout. */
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
import type { WeekFacts } from '@/features/tourhub/tournament-v2/data/weekFactsRules';

const env = vi.hoisted(() => ({ facts: null as unknown, boardOpen: false }));
const P = (id: string, full_name: string) => ({ id, sr_id: `sr-${id}`, full_name, country_code: 'AUS' });
const rows: BoardEntry[] = [
  { id: 'e1', position: 1, score: -16, thru: 18, round_1: -4, round_2: -8, round_3: -4, round_4: 0, player: P('a', 'Nicolai Von Dellingshausen') },
  { id: 'e2', position: 2, position_tied: true, score: -14, thru: 18, round_1: -2, round_2: -1, round_3: -4, round_4: -7, player: P('b', 'Nicolai Højgaard') },
  { id: 'e3', position: 2, position_tied: true, score: -14, thru: 18, round_1: -7, round_2: -1, round_3: -3, round_4: -3, player: P('c', 'Haydn Barron') },
  { id: 'e4', position: 4, score: -12, thru: 18, round_1: -3, round_2: -5, round_3: -3, round_4: -1, player: P('d', 'Tom McKibbin') },
] as BoardEntry[];
const facts: WeekFacts = {
  champion_player_id: 'a', champion_surname: 'Von Dellingshausen', rounds: 4, par: 72,
  path: [3, 1, 1, 1].map((position, i) => ({ round: i + 1, position, tied: false, to_par: -4, back: null, lead_by: 1 })),
  playoff: false, margin: 2,
  hole_types: [{ par: 3, to_par: -3, rank: 1, tied: true, field: 69 }, { par: 4, to_par: -5, rank: 9, tied: true, field: 69 }, { par: 5, to_par: -8, rank: 13, tied: true, field: 69 }],
  low_round: { to_par: -9, strokes: 63, players: 1, surname: 'Smith' }, most_birdies: { count: 23, players: 1, surname: 'Barron' },
  field_avg: null, field_size: 156, cut: { line: 0, made: 69 }, hardest: null, easiest: null,
} as WeekFacts;
const hole = (n: number, avg: number, yards: number | null = 400) => ({ hole_no: n, par: n === 14 ? 5 : 4, yards, stroke_index: null, rounds: 80, avg_to_par: avg, avg_gross: 4 + avg, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 20, par: 60, bogey: 20, double: 0 } });
const analysis = { available: true, total_players: 80, rounds_present: [1, 2, 3, 4], holes: Array.from({ length: 18 }, (_, i) => hole(i + 1, i === 2 ? 0.33 : i === 13 ? -0.71 : 0.05, i === 13 ? null : 400)) };

vi.mock('@/features/tourhub/components/TourHubShell', () => ({ TourHubShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/TourPageShell', () => ({ TourPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/overview-v3/useTournamentPulse', () => ({ useTournamentPulse: () => ({ state: 'completed' }) }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: { id: 'e', name: 'BMW Australian PGA Championship', event_type: 'stroke', winner_id: 'sr-a', start_date: '2026-11-26', end_date: '2026-11-29', venue_name: 'The Lakes', venue_par: 72, venue_yardage: 6910, purse: 1500000, current_round: 4, status: 'closed', tour_code: 'dpwt', tour_full_name: 'DP World Tour' }, isLoading: false, isError: false, isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: rows }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime', () => ({ useLeaderboardRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentStatusRealtime', () => ({ useTournamentStatusRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: { topContenders: [{ playerId: 'd', playerName: 'Tom McKibbin' }], darkHorses: [] }, ready: true }) }));
vi.mock('@/features/tourhub/hooks/useTournamentLastYearTop4', () => ({ useTournamentLastYearTop4: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set() }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis', () => ({ useTournamentHoleAnalysis: (id: string | null) => ({ data: id ? analysis : undefined, isFetched: true, isSuccess: !!id }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () => ({ useTournamentCourseHoles: () => ({ data: [], isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds', () => ({ useDrawnRounds: () => ({ data: [1, 2, 3, 4] }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll', () => ({ useTeeTimesAll: () => ({ data: [], isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/tournament-v2/data/usePickTeeTimes', () => ({ usePickTeeTimes: () => ({ data: null, isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts', () => ({ useTournamentWeekFacts: () => ({ data: env.facts, isLoading: false, isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/hooks/useEventMoments', async (orig) => ({ ...(await orig<object>()), useEventMoments: () => ({ data: [], isLoading: false }) }));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: () => null }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/PicksSheet', () => ({ PicksSheet: () => null }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ viewingTournamentId: 'other', viewingTourSlug: 'pga' }) }));
vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet', () => ({ FullBoardSheet: (p: { open: boolean }) => (p.open ? <div data-full-board-sheet /> : null) }));
vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet', () => ({ AllTeeTimesSheet: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/CourseSection', async (orig) => ({ ...(await orig<object>()), HolesSheet: () => null }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/ChampionStrip', () => ({ ChampionStrip: () => <div data-test-champion-strip /> }));
vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard', async (orig) => ({ ...(await orig<object>()), MiniBoard: () => <div data-test-mini-board /> }));

import { TournamentPage } from '@/features/tourhub/tournament-v2/TournamentPage';
import { overviewStrokeCard } from '@/features/tourhub/components/overview-v3/OverviewHybridPhoto';
import { finalPageTiles } from '@/features/tourhub/tournament-v2/data/finalHybridRules';
import { hybridCompletedTiles } from '@/features/tourhub/components/overview-v3/hybridOverviewRules';
import { wonTitle } from '@/features/tourhub/components/overview-v3/heroHeadRules';
import { HybridHoleTypes } from '@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid';
import { playedCourse, holeDetail } from '@/features/tourhub/tournament-v2/data/tournamentRules';

const i18n = i18next.createInstance();
void i18n.use(initReactI18next).init({ lng: 'en', resources: { en: { tourhub: enTourhub } }, interpolation: { escapeValue: false }, initAsync: false });
const t = i18n.getFixedT('en', 'tourhub') as unknown as (k: string, o?: Record<string, unknown>) => string;
const page = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><I18nextProvider i18n={i18n}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage />} /></Routes></I18nextProvider></MemoryRouter></QueryClientProvider>);
const before = (a: Element | null, b: Element | null) => !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const tm = { id: 'e', name: 'T', status: 'closed', startDate: '2026-11-26', endDate: '2026-11-29', tourSlug: 'dpwt', tourName: 'DP World Tour', venuePar: 72, eventType: 'stroke', winnerId: 'sr-a' } as never;
afterEach(() => { cleanup(); env.facts = facts; });
env.facts = facts;

describe('Brief 57A final tournament page', () => {
  it('1. page order, and none of the retired completed sections', () => {
    const { container: c } = page();
    const order = ['[data-overview-photo-band]', '[data-overview-hybrid-tiles]', '[data-overview-hybrid-board]', '[data-hybrid-won]', '[data-hybrid-hole-types]', '[data-overview-picks]', '[data-hybrid-course]', '[data-tv-section="moments"]'].map(s => c.querySelector(s));
    order.forEach((el, i) => expect(el, `section ${i}`).not.toBeNull());
    for (let i = 1; i < order.length; i += 1) expect(before(order[i - 1], order[i]), `order ${i}`).toBe(true);
    for (const gone of ['[data-test-champion-strip]', '[data-test-mini-board]', '[data-completed-week]', '[data-cw-section="top"]', '[data-cw-section="week"]', '[data-tv-section="numbers"]', '.tv-figures', '[data-overview-movement]']) expect(c.querySelector(gone), gone).toBeNull();
  });
  it('2. glass card: champion without ring, margin sub-line, playoff, no resolvable champion', () => {
    const card = overviewStrokeCard(tm, rows, true, 4)!;
    expect(card.label).toBe('CHAMPION');
    expect(card.sub).toBe('Won by two · 72 on Sunday');
    expect(card.figure).toBe('−16');
    const { container } = page();
    const glass = container.querySelector('[data-overview-glass-card]')!;
    expect(glass.textContent).toContain('CHAMPION');
    const tied = rows.map(r => r.id === 'e2' ? { ...r, score: -16, position: 1 } : r);
    expect(overviewStrokeCard(tm, tied, true, 4)?.sub).toBe('Won in a playoff');
    const none = rows.map(r => ({ ...r, position: 1, score: -16 }));
    expect(overviewStrokeCard({ ...(tm as object), winnerId: null } as never, none, true, 4)?.label).toBe('FINAL');
  });
  it('3. tiles: four from week facts, three without most birdies, null facts fall back, no cut gives Field', () => {
    const base = hybridCompletedTiles(rows, rows[0], { status: 'complete', currentRound: 4, cutRound: 2, cutline: null });
    expect(finalPageTiles(facts, base).map(c => [c.label, c.value])).toEqual([['Winning margin', '2'], ['Low round', '63'], ['Most birdies', '23'], ['Made the cut', '69']]);
    expect(finalPageTiles({ ...facts, most_birdies: null }, base)).toHaveLength(3);
    expect(finalPageTiles(null, base)).toBe(base);
    expect(finalPageTiles({ ...facts, cut: null }, base).at(-1)).toMatchObject({ label: 'Field', value: '156' });
    expect(finalPageTiles({ ...facts, playoff: true, margin: 0 }, base)[0].value).toBe('PO');
    const { container } = page();
    expect(container.querySelectorAll('[data-overview-hybrid-tiles] [data-hybrid-tile]').length).toBeGreaterThanOrEqual(4);
  });
  it('4. board: R1–R4, trophy, cut footer, All <n> opens FullBoardSheet', () => {
    const { container } = page();
    const board = container.querySelector('[data-overview-hybrid-board]') as HTMLElement;
    expect(board.querySelector('[data-hero-head-eyebrow]')?.textContent).toMatch(/final leaderboard/i);
    for (const r of ['R1', 'R2', 'R3', 'R4']) expect(board.textContent).toContain(r);
    expect(board.querySelector('[aria-label="Champion"]')).not.toBeNull();
    expect(board.querySelector('[data-hybrid-cut]')?.textContent).toContain('made it');
    const action = board.querySelector('[data-hero-head-action]') as HTMLElement;
    expect(action.textContent).toMatch(/^All 4\b/);
    fireEvent.click(within(board).getByText(/^All 4/));
    expect(container.querySelector('[data-full-board-sheet]')).not.toBeNull();
  });
  it('5. wonTitle rule, and the overview How it was won reads the same rule', () => {
    const w = (positions: number[], playoff = false) => wonTitle(t, { positions, playoff, weekday: r => ['Thursday', 'Friday', 'Saturday', 'Sunday'][r - 1] });
    expect(w([1, 1, 1, 1])).toBe('Led from start to finish');
    expect(w([3, 1, 1, 1])).toBe('Led from Friday, never caught');
    expect(w([5, 6, 4, 1])).toBe('Came from fourth on Sunday');
    expect(w([20, 18, 14, 1])).toBe('Came from 14th on Sunday');
    expect(w([1, 3, 2, 1])).toBe('Back in front on Sunday');
    expect(w([1, 1, 1, 1], true)).toBe('Won in a playoff');
    const { container } = page();
    expect(container.querySelector('[data-hybrid-won] [data-hero-head-title]')?.textContent).toBe('Led from Friday, never caught');
    const band = readFileSync('src/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand.tsx', 'utf8');
    expect(band).toMatch(/title=\{wonTitleFromFacts\(t as never, weekFacts/);
  });
  it('6. after-round lead tiles sit inside the chart card for rounds 1..n−1', () => {
    const { container } = page();
    const card = container.querySelector('[data-hybrid-won-card]')!;
    expect(card.querySelector('[data-cw-section="path"]')).not.toBeNull();
    expect([...card.querySelectorAll('[data-race-lead-tiles] [data-round-lead]')].map(n => n.getAttribute('data-round-lead'))).toEqual(['1', '2', '3']);
  });
  it('7. hole-type tiles; hidden when hole types are null', () => {
    const v = render(<I18nextProvider i18n={i18n}><HybridHoleTypes facts={facts} /></I18nextProvider>);
    const tiles = v.container.querySelectorAll('[data-hybrid-tile]');
    expect(tiles).toHaveLength(3);
    expect(tiles[0].textContent).toContain('−3');
    expect(tiles[0].textContent).toContain('T1');
    expect(tiles[0].querySelector('.ov48-under')).not.toBeNull();
    cleanup();
    const none = render(<I18nextProvider i18n={i18n}><HybridHoleTypes facts={{ ...facts, hole_types: null }} /></I18nextProvider>);
    expect(none.container.querySelector('[data-hybrid-hole-types]')).toBeNull();
  });
  it('8. yardage fix: no "-yard" and no "yds ·" without yards', () => {
    const played = playedCourse(analysis.holes as never, 'completed')!;
    const text = played.parts.map(p => p.text).join('');
    expect(text).toContain(', a par 5, played easiest');
    expect(text).not.toContain('-yard');
    expect(holeDetail({ yards: null, birdie: 6, bogey: 20 })).toBe('6% birdie or better · 20% bogey or worse');
    expect(holeDetail({ yards: 0, birdie: 6, bogey: 20 })).not.toContain('yds');
    expect(holeDetail({ yards: 540, birdie: 6, bogey: 20 })).toBe('540 yds · 6% birdie or better · 20% bogey or worse');
    const { container } = page();
    const lead = container.querySelector('[data-hybrid-course-lead]')!;
    expect(lead.textContent).not.toContain('-yard');
    expect(lead.textContent).toContain('a par 5, played easiest');
  });
});
