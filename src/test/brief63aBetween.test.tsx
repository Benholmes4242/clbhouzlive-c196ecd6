/** Brief 63A: Leaderboards tab between rounds (mock63a). Structure only; the
 * react-i18next mock is the canonical one (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { liveTabBetweenRing, liveTabBetweenSub, liveTabFirstTee } from '@/features/tourhub/leaderboard/liveTabRules';

const f = vi.hoisted(() => ({
  entries: [] as BoardEntry[],
  meta: {} as Record<string, unknown>,
  tees: [] as unknown[],
  teeRound: vi.fn(),
  hero: vi.fn(),
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '', i18n: { language: 'en' } }), Trans: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(async () => ({ data: [], error: null })), from: vi.fn(() => ({ select: () => ({ eq: async () => ({ data: [], error: null }) }) })), channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn() })), removeChannel: vi.fn() } }));
vi.mock('@/features/tourhub/hooks/useLiveTournaments', () => ({ useLiveTournaments: () => ({ data: [{ id: 'a', name: 'Australian PGA', status: 'inprogress', currentRound: 2, tourSlug: 'dpwt', leaderName: 'Lead Er', leaderCount: 1, leaderToPar: -13 }], isLoading: false }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: f.entries, isLoading: false }), useTourTeeTimesEnriched: (_id: string, round: number) => { f.teeRound(round); return { data: f.tees }; } }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: f.meta }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set(), toggle: vi.fn() }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: null }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: [], isError: false }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () => ({ useTournamentCourseHoles: () => ({ data: [], isError: false }) }));
vi.mock('@/features/tourhub/components/overview-v3/useOverviewRoundState', () => ({ useOverviewRoundState: () => ({ result: null, meta: null }) }));
vi.mock('@/features/tourhub/components/overview-v3/OverviewHybridPhoto', () => ({ OverviewHybridPhoto: (p: unknown) => { f.hero(p); return <div data-testid="shared-hero" />; } }));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: () => null }));

const row = (id: string, position: number | null, score: number, extra: Partial<BoardEntry> = {}): BoardEntry => ({ id, position, score, thru: 18, today: score, today_round: 2, round_1: 0, round_2: score, player: { id, full_name: `Player ${id}` }, ...extra });
const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub?tab=live']}><LeaderboardTab /></MemoryRouter></QueryClientProvider>);
const base = { current_round: 2, status: 'inprogress', cut_round: 2, start_date: '2026-11-26', end_date: '2026-11-29', course_timezone: 'Australia/Sydney', venue_city: 'Sydney' };
afterEach(() => { cleanup(); f.hero.mockClear(); f.teeRound.mockClear(); f.tees = []; });

describe('Brief 63A between rounds', () => {
  it('switches the hero, tiles, TEE column, title and MC rows after the cut', () => {
    f.meta = { ...base, current_round: 3, cutline: -1 };
    f.entries = [row('p1', 1, -13), row('p2', 2, -10), row('p3', null, 0, { status: 'MC' })];
    f.tees = [{ tee_time: '2026-11-28T02:10:00Z', players: [{ player: { id: 'p1' } }] }, { tee_time: '2026-11-27T20:30:00Z', players: [{ player: { id: 'p2' } }] }];
    const v = mount();
    expect(f.teeRound).toHaveBeenCalledWith(3);
    const hero = f.hero.mock.calls.at(-1)![0] as { betweenTab: unknown };
    expect(hero.betweenTab).not.toBeNull();
    const tiles = v.container.querySelector('[data-overview-hybrid-tiles]')!;
    expect(tiles.querySelector('[data-hybrid-tile="madeCut"] b')?.textContent).toBe('2/3');
    expect(tiles.querySelector('[data-hybrid-tile="underPar"]')).toBeNull();
    expect(tiles.querySelector('[data-hybrid-tile="low"] b')?.textContent).toBe('−13');
    expect(tiles.querySelector('[data-hybrid-tile="finished"]')).toBeNull();
    const board = v.container.querySelector('[data-lb63-board]')!;
    expect(board.querySelector('.ov48-live, [data-live]')).toBeNull();
    const cells = [...board.querySelectorAll('[data-lb63-row] [data-tee]')].map(c => c.textContent);
    expect(cells).toEqual(['13:10', '07:30', '']);
    const mc = board.querySelector('[data-lb63-row="p3"]')!;
    expect(mc.classList.contains('lb63-out')).toBe(true);
    expect(board.querySelector('[data-lb63-cut="actual"]')).not.toBeNull();
  });
  it('before any cut the ring becomes Under par', () => {
    f.meta = { ...base, cut_round: 3 };
    f.entries = [row('p1', 1, -4), row('p2', 2, 1), row('p3', 3, -1)];
    const v = mount();
    const tiles = v.container.querySelector('[data-overview-hybrid-tiles]')!;
    expect(tiles.querySelector('[data-hybrid-tile="underPar"] b')?.textContent).toBe('2/3');
    expect(tiles.querySelector('[data-hybrid-tile="madeCut"]')).toBeNull();
    expect(liveTabBetweenRing([row('a', 1, -1), row('b', null, 2, { status: 'MC' })], true)).toEqual({ key: 'madeCut', count: 1, field: 2 });
  });
  it('tee times use the course time zone, not the device', () => {
    f.meta = { ...base, course_timezone: 'America/New_York' };
    f.entries = [row('p1', 1, -5)];
    f.tees = [{ tee_time: '2026-11-27T20:30:00Z', players: [{ player: { id: 'p1' } }] }];
    const v = mount();
    expect(v.container.querySelector('[data-lb63-board] [data-tee]')?.textContent).toBe('15:30');
    expect(liveTabFirstTee({ a: '13:10', b: '07:30' })).toBe('07:30');
  });
  it('leader sub-line reads lead words after the holes played', () => {
    const t = (k: string, o?: Record<string, unknown>) => k === 'liveTab.between.leadAfter' ? `${o?.lead} after ${o?.holes} holes` : k === 'liveTab.between.clear' ? `${o?.words} clear` : k === 'liveTab.between.tied' ? 'Tied for the lead' : k === 'numberLanguage.words.3' ? 'three' : k;
    expect(liveTabBetweenSub(t, [row('a', 1, -13), row('b', 2, -10)], 2)).toBe('Three clear after 36 holes');
    expect(liveTabBetweenSub(t, [row('a', 1, -5), row('b', 1, -5)], 1)).toBe('Tied for the lead after 18 holes');
  });
});
