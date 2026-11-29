import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import enTourhub from '../../src/locales/en/tourhub.json';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';

/* Brief 47A: the 27 Nov strokes, holes 1–16 real, 17–18 the mock's illustrative ties. */
const PARS = [4, 4, 4, 3, 5, 4, 5, 3, 4, 4, 4, 3, 5, 4, 4, 4, 3, 4];
const STROKES: Record<string, number[]> = {
  koepka: [3, 5, 3, 4, 3, 3, 3, 4, 3, 5, 5, 4, 2, 4, 4, 4, 3, 4],
  clark: [4, 5, 2, 4, 4, 2, 3, 5, 4, 6, 5, 3, 3, 3, 4, 4, 3, 4],
  koivun: [3, 5, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 3, 4, 4, 3, 3, 4],
  thomas: [4, 4, 3, 4, 4, 2, 4, 5, 4, 5, 5, 4, 3, 4, 3, 3, 3, 4],
};
const NAMES: Record<string, string> = { koepka: 'Brooks Koepka', clark: 'Wyndham Clark', koivun: 'Jackson Koivun', thomas: 'Justin Thomas' };
const holesFor = (id: string, upTo = 18) => PARS.map((par, i) => ({ player_id: id, round_number: 1, hole_number: i + 1, strokes: i < upTo ? STROKES[id][i] : null, par, starting_hole: 1 }));
const field = (upTo = 18) => Object.keys(STROKES).map((id) => ({ id, name: NAMES[id], holes: holesFor(id, upTo) }));

const env = vi.hoisted(() => ({ name: 'The Farmers Insurance Skins Game', phase: 'completed' as 'live' | 'completed', winner: 'koivun' as string | null }));
vi.mock('@/features/tourhub/leaderboard/useBoardHoles', () => ({
  useBoardHoles: (tid: string | null) => {
    const ids = ['koepka', 'clark', 'koivun', 'thomas'];
    const data = tid ? ids.flatMap((id) => holesFor(id, 18)) : undefined;
    return { data, isError: false, isLoading: false, isSuccess: !!data, byPlayer: new Map(tid ? ids.map((id) => [id, holesFor(id, 18)]) : []) };
  },
}));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: () => null }));

import { skinsFromScorecards, skinsLeadLine, skinsTableTitle, skinsHolesLabel, skinsBiggestPot, skinsPlayoffNote, type SkinsResult } from '@/features/tourhub/skins/skinsRules';
import { SkinsHoleByHole, SkinsFactBand } from '@/features/tourhub/skins/SkinsSections';

const entries: BoardEntry[] = Object.keys(STROKES).map((id, i) => ({ id: `e-${id}`, position: i + 1, score: -7 + i, thru: 18, player: { id, full_name: NAMES[id], country_code: 'USA', sr_id: `sr-${id}` } }));
afterEach(() => { cleanup(); env.name = 'The Farmers Insurance Skins Game'; env.phase = 'completed'; env.winner = 'koivun'; });

/* 5. Tournament page. */
vi.mock('@/features/tourhub/components/TourHubShell', () => ({ TourHubShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/TourPageShell', () => ({ TourPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/overview-v3/useTournamentPulse', () => ({ useTournamentPulse: () => ({ state: env.phase }) }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: { id: 'e', name: env.name, event_type: 'stroke', start_date: '2026-11-27', end_date: '2026-11-27', venue_name: 'Atlantic Fields Club', venue_par: 71, current_round: 1, status: env.phase === 'completed' ? 'closed' : 'inprogress', tour_code: 'pga', winner_id: env.winner ? `sr-${env.winner}` : null }, isLoading: false }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: entries }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime', () => ({ useLeaderboardRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentStatusRealtime', () => ({ useTournamentStatusRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: null }) }));
vi.mock('@/features/tourhub/hooks/useTournamentLastYearTop4', () => ({ useTournamentLastYearTop4: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set() }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis', () => ({ useTournamentHoleAnalysis: () => ({ data: analysis }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () => ({ useTournamentCourseHoles: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds', () => ({ useDrawnRounds: () => ({ data: [1] }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll', () => ({ useTeeTimesAll: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/ChampionStrip', () => ({ ChampionStrip: (p: { score: string; scoreLabel?: string }) => <div data-tv-section="champion" data-score={p.score} data-label={p.scoreLabel} /> }));
vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard', () => ({ MiniBoard: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet', () => ({ FullBoardSheet: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet', () => ({ AllTeeTimesSheet: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/MomentsSection', () => ({ MomentsSection: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/TournamentV3Sections', async (orig) => ({ ...(await orig<object>()), TournamentHero: () => <div data-tv-section="hero" data-standard-hero />, RaceSection: () => <div data-tv-section="race" />, FieldSection: () => <div data-tv-section="field" />, CourseV3Section: () => <div data-tv-section="course" />, NumbersSection: () => <div data-tv-section="numbers" />, TeeV3Section: () => <div data-tv-section="tees" />, SectionHead: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/CompletedWeekBlock', () => ({ CompletedWeekBlock: () => null }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts', () => ({ useTournamentWeekFacts: () => ({ data: null, isLoading: false }) }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/PhotoBand', () => ({ PhotoBand: (p: { skins?: { lead: string; kicker: string; count: number | null; progress: unknown } | null }) => <div data-photo-band data-skins-lead={p.skins?.lead} data-kicker={p.skins?.kicker} data-count={String(p.skins?.count)} data-progress={String(!!p.skins?.progress)} /> }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ viewingTournamentId: null, viewingTourSlug: 'pga' }) }));
vi.mock('@/features/tourhub/hooks/useTournamentTeeTimes', () => ({ useTournamentTeeTimes: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/overview/data/useTournamentVenueRecord', () => ({ useTournamentVenueRecord: () => ({ data: null }) }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/PicksSheet', () => ({ PicksSheet: () => null }));

import { TournamentPage } from '@/features/tourhub/tournament-v2/TournamentPage';

const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const i18n = i18next.createInstance();
void i18n.use(initReactI18next).init({ lng: 'en', resources: { en: { tourhub: enTourhub } }, interpolation: { escapeValue: false }, initAsync: false });
const page = () => render(<QueryClientProvider client={qc()}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><I18nextProvider i18n={i18n}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage />} /></Routes></I18nextProvider></MemoryRouter></QueryClientProvider>);
const sections = (c: HTMLElement) => Array.from(c.querySelectorAll('[data-tv-section]')).map((n) => n.getAttribute('data-tv-section'));


const done = (champion: string | null = 'koivun', upTo = 18) => skinsFromScorecards(field(upTo), { finished: true, championId: champion });
const sk = (r: SkinsResult) => Object.fromEntries(r.players.map((p) => [p.surname, p.skins]));
/* A field with no carry at the end: Koepka alone birdies the 18th (worth 3). */
const noCarry = () => field(18).map((p) => p.id === 'koepka' ? { ...p, holes: p.holes.map((h) => h.hole_number === 18 ? { ...h, strokes: 3 } : h) } : p);


const analysis = { available: true, total_players: 4, rounds_present: [1], holes: PARS.map((par, i) => ({ hole_no: i + 1, par, yards: null, stroke_index: null, rounds: 4, avg_to_par: i === 0 ? 1 : i === 1 ? -1 : 0, avg_gross: par, dist: { ace: 0, albatross: 0, eagle: 0, birdie: i === 1 ? 4 : 0, par: i > 1 ? 4 : 0, bogey: i === 0 ? 4 : 0, double: 0 } })) };
import { overviewSkinsCard } from '@/features/tourhub/components/overview-v3/OverviewHybridPhoto';
import { skinsFactCells } from '@/features/tourhub/skins/SkinsSections';
describe('Brief 57C skins hybrid', () => {
  it('finished order and retired bands', () => {
    const { container } = page();
    expect(sections(container)).toEqual(['hero', 'tiles', 'skins', 'hole-by-hole', 'course', 'moments']);
    expect(container.querySelector('[data-photo-band],[data-skins-band],[data-tv-section="champion"]')).toBeNull();
    expect(container.querySelector('[data-tv-section="hero"] [data-hybrid-facts]')).toBeNull();
  });
  it('finished playoff glass uses provider champion and skins', () => {
    const card = overviewSkinsCard(done(), entries, 'pga', true, 'sr-koivun');
    expect(card).toMatchObject({ label: 'CHAMPION', name: 'Jackson Koivun', figure: 7, unit: 'SKINS', sub: 'Took the last 4 in a playoff', champion: true });
  });
  it('finished non-playoff glass uses skin margin', () => {
    const result = skinsFromScorecards(noCarry(), { finished: true, championId: 'koepka' });
    expect(overviewSkinsCard(result, entries, 'pga', true, 'sr-koepka')).toMatchObject({ label: 'CHAMPION', name: 'Brooks Koepka', figure: 9, sub: 'Won by 6 skins' });
  });
  it('live glass carries the next-hole state', () => {
    const result = skinsFromScorecards(field(16));
    expect(overviewSkinsCard(result, entries, 'pga', false, null)).toMatchObject({ label: 'SKINS LEADER', figure: 6, unit: 'SKINS', sub: 'One skin carries to the 17th, worth 2.' });
  });
  it('finished tiles use total, ties, biggest pot and playoff', () => {
    expect(skinsFactCells(done(), true)).toEqual([['Skins', '19'], ['Holes tied', '8'], ['Biggest pot', '5'], ['Playoff', '4']]);
    expect(skinsFactCells(skinsFromScorecards(noCarry(), { finished: true }), true)[3]).toEqual(['Playoff', '–']);
  });
  it('live tiles use awarded, carry, next worth and tied holes', () => {
    const result = skinsFromScorecards(field(16));
    expect(skinsFactCells(result)).toEqual([['Skins won', '15'], ['Carrying', '1'], ['Next hole', '2'], ['Holes tied', '6']]);
  });
  it('champion table sits inside the shared card with playoff ending', () => {
    const { container } = page();
    const card = container.querySelector('[data-tv-section="skins"] .ov48-skins-card');
    expect(card?.querySelectorAll('[data-skins-row]')).toHaveLength(4);
    expect(card?.querySelector('[data-skins-row="koivun"] .skins-hw')?.textContent).toBe('4, 10, 11, Playoff');
  });
  it('one-round course uses player-round count and timeless labels', () => {
    const { container } = page();
    expect(container.querySelector('.ov48-heat-key')?.textContent).toBe('Field average to par from the 4 players’ rounds. Lighter is harder, red is under par.');
    expect(Array.from(container.querySelectorAll('.ov48-heat-label')).map(n => n.textContent)).toEqual(['HARDEST', 'EASIEST']);
  });
  it('standard event never renders skins composition', () => {
    env.name = 'BMW Australian PGA Championship';
    const { container } = page();
    expect(container.querySelector('[data-skins-page],[data-skins-table]')).toBeNull();
  });
});
