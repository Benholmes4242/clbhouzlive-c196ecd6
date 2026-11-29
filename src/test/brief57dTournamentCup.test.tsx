/** Brief 57D — Cup/Match raw points stay confined to the hybrid photo. */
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

const env = vi.hoisted(() => ({ format: 'cup' as 'cup' | 'match' | 'team', phase: 'live' as 'live' | 'completed', cupCount: 2, playerRow: false, available: true }));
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
const cup: BoardEntry[] = [{ id: 'eu', position: null, score: 9.5, team: { display_name: 'EUROPE', members: [] } }, { id: 'us', position: null, score: 6.5, team: { display_name: 'USA', members: [] } }] as unknown as BoardEntry[];
const meta = () => ({ id: 'e', name: env.format === 'team' ? 'Zurich Classic' : env.format === 'match' ? 'Match Play Championship' : 'Ryder Cup (test fixture)', event_type: env.format, start_date: '2026-11-26', end_date: '2026-11-29', venue_name: 'The Lakes', venue_city: 'Sydney', venue_par: 72, venue_yardage: 6910, purse: 1500000, current_round: 2, current_round_status: 'inprogress', status: env.phase === 'completed' ? 'closed' : 'inprogress', tour_code: 'pga', tour_full_name: 'PGA Tour', course_timezone: 'Australia/Sydney', winner_id: null });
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
vi.mock('@/features/tourhub/components/overview-v3/useTournamentPulse', () => ({ useTournamentPulse: () => ({ state: env.phase }) }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: meta(), isLoading: false, isError: false, isFetched: true, isSuccess: true }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: env.format === 'team' ? team : env.format === 'match' ? stroke.map(e => ({ ...e, score: null })) : [...cup.slice(0, env.cupCount), ...(env.playerRow ? [stroke[0]] : [])] }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime', () => ({ useLeaderboardRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentStatusRealtime', () => ({ useTournamentStatusRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: Array.from({ length: 156 }, (_, i) => ({ player_id: `f${i}`, full_name: `Field ${i}` })) }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: { topContenders: [{ playerId: 'b', playerName: 'Tom McKibbin' }, { playerId: 'c', playerName: 'Cameron Smith' }], darkHorses: [] }, ready: true }) }));
vi.mock('@/features/tourhub/hooks/useTournamentLastYearTop4', () => ({ useTournamentLastYearTop4: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set(['x']) }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis', () => ({ useTournamentHoleAnalysis: (id: string | null) => ({ data: id && env.available ? analysis : undefined, isFetched: true, isSuccess: !!id }) }));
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
afterEach(() => { cleanup(); env.format = 'cup'; env.phase = 'live'; env.cupCount = 2; env.playerRow = false; env.available = true; });


describe('Brief 57D Cup and Match', () => {
  it.each(['live', 'completed'] as const)('cup %s reads both match points from raw rows, then course and moments only', phase => {
    env.phase = phase;
    const { container: c } = page();
    const card = c.querySelector('[data-overview-cup]');
    expect(Array.from(card?.querySelectorAll('.ov48-glass-label') ?? []).map(e => e.textContent)).toEqual(['EUROPE', 'USA']);
    expect(Array.from(card?.querySelectorAll('.ov48-glass-figure') ?? []).map(e => e.textContent)).toEqual(['9½', '6½']);
    const photo = c.querySelector('[data-overview-photo-band]');
    const course = c.querySelector('[data-hybrid-course]');
    const moments = c.querySelector('[data-hybrid-moments]');
    expect(before(photo, course)).toBe(true);
    expect(before(course, moments)).toBe(true);
    expect(c.querySelector('[data-overview-hybrid-tiles],[data-overview-hybrid-board],[data-overview-movement],[data-hybrid-race],[data-overview-picks],[data-hybrid-tees],[data-tv-section="champion"]')).toBeNull();
    expect(c.querySelector('[data-overview-photo-band]')?.getAttribute('data-state')).not.toBe('upcoming');
  });
  it.each([0, 1, 2])('cup with only %s team rows below the two-team prerequisite has no glass', n => {
    env.cupCount = n === 2 ? 1 : n;
    env.playerRow = n === 2;
    const { container: c } = page();
    expect(c.querySelector('[data-overview-glass-card]')).toBeNull();
    expect(c.querySelector('[data-overview-photo-band]')).not.toBeNull();
  });
  it.each(['live', 'completed'] as const)('match %s has no glass or contest board', phase => {
    env.format = 'match'; env.phase = phase;
    const { container: c } = page();
    expect(c.querySelector('[data-overview-glass-card],[data-overview-hybrid-board],[data-overview-hybrid-tiles],[data-overview-picks]')).toBeNull();
    expect(c.querySelector('[data-hybrid-course]')).not.toBeNull();
    expect(c.querySelector('[data-hybrid-moments]')).not.toBeNull();
  });
  it.each(['live', 'completed'] as const)('team %s still has the paired stroke board and tiles', phase => {
    env.format = 'team'; env.phase = phase;
    const { container: c } = page();
    const row = c.querySelector('[data-hybrid-board-row]');
    expect(row?.textContent).toContain('Lowry / McIlroy');
    expect(row?.querySelectorAll('.ov48-flags > *')).toHaveLength(2);
    expect(c.querySelector('[data-overview-hybrid-tiles]')).not.toBeNull();
    expect(c.querySelector('[data-overview-cup]')).toBeNull();
  });
  it('cup omits unavailable course analysis and keeps moments', () => {
    env.available = false;
    const { container: c } = page();
    expect(c.querySelector('[data-hybrid-course],[data-tv-section="course"]')).toBeNull();
    expect(c.querySelector('[data-hybrid-moments]')).not.toBeNull();
  });
  it('cup course opens the canonical holes sheet', () => {
    const { container: c } = page();
    const course = c.querySelector('[data-hybrid-course]');
    if (!(course instanceof HTMLElement)) throw new Error('course missing');
    fireEvent.click(within(course).getByText(/^All 18 holes/));
    expect(c.querySelector('[data-holes-sheet]')).not.toBeNull();
  });
});
