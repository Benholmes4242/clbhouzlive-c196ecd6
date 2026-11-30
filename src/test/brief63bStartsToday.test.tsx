/** Brief 63B: Leaderboards tab, starts today (mock63b). Structure only; the
 * react-i18next mock is the canonical one (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';

const f = vi.hoisted(() => ({
  entries: [] as BoardEntry[],
  meta: {} as Record<string, unknown>,
  tees: [] as unknown[],
  teeRound: vi.fn(),
  hero: vi.fn(),
  groups: [] as unknown[],
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '', i18n: { language: 'en' } }), Trans: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(async () => ({ data: [], error: null })), from: vi.fn(() => ({ select: () => ({ eq: async () => ({ data: [], error: null }) }) })), channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn() })), removeChannel: vi.fn() } }));
vi.mock('@/features/tourhub/hooks/useLiveTournaments', () => ({ useLiveTournaments: () => ({ data: [{ id: 'a', name: 'Australian PGA', status: 'inprogress', currentRound: 1, tourSlug: 'dpwt', leaderName: 'Lead Er', leaderCount: 1, leaderToPar: -13 }], isLoading: false }) }));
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

vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll', () => ({ useTeeTimesAll: (_id: string, _r: number, o?: { enabled?: boolean }) => ({ data: o?.enabled === false ? [] : f.groups }) }));
vi.mock('@/features/tourhub/hooks/useTournamentLastYearTop4', () => ({ useTournamentLastYearTop4: () => ({ data: [], isError: false, winningScore: -25 }) }));
vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet', () => ({ AllTeeTimesSheet: () => null }));
vi.mock('@/features/tourhub/components/PlayerAvatar', () => ({ PlayerAvatar: () => <span /> }));

const blank = (id: string): BoardEntry => ({ id, position: null, score: null, thru: null, today: null, round_1: null, round_2: null, round_3: null, round_4: null, player: { id, full_name: `Player ${id}` } } as unknown as BoardEntry);
const group = (iso: string, ids: string[]) => ({ teeTime: iso, startingHole: 1, players: ids.map(id => ({ id, name: `Player ${id}` })) });
const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub?tab=live']}><LeaderboardTab /></MemoryRouter></QueryClientProvider>);
afterEach(() => { cleanup(); f.hero.mockClear(); });

describe('Brief 63B starts today', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
  const setup = () => {
    f.meta = { current_round: 1, status: 'inprogress', start_date: '2026-12-03', end_date: '2026-12-06', course_timezone: 'America/Nassau', venue_city: 'Bahamas', purse: 5000000 };
    f.entries = ids.map(blank);
    f.groups = [0, 1, 2, 3, 4].map(i => group(`2026-12-03T${16 + i}:30:00Z`, ids.slice(i * 2, i * 2 + 2)));
  };
  it('shows the starts-today kicker, first-tee glass card, upcoming tiles and the tee sheet', () => {
    setup();
    const v = mount();
    const hero = f.hero.mock.calls.at(-1)![0] as { state: { kind: string }; startsTodayTab: { name: string; sub: string } | null };
    expect(hero.state.kind).toBe('upcoming');
    expect(hero.startsTodayTab).not.toBeNull();
    const tiles = [...v.container.querySelectorAll('[data-overview-hybrid-tiles] [data-hybrid-tile]')].map(el => el.getAttribute('data-hybrid-tile'));
    expect(tiles).toEqual(['field', 'purse', 'wonAt']);
    expect(v.container.querySelector('[data-lb63b-tee-head]')).not.toBeNull();
    expect(v.container.querySelectorAll('[data-hybrid-tee-group]').length).toBe(3);
    expect(v.container.querySelector('[data-lb63b-more]')).not.toBeNull();
    // Rulings 63–63E item 7: the tab lists latest first, so the last group out (20:30Z, 15:30 Nassau) is the top row.
    expect(v.container.querySelector('[data-hybrid-tee-group] b')?.textContent).toBe('15:30');
    expect(v.container.querySelector('[data-lb63-board]')).toBeNull();
  });
  it('omits a tile with no value', () => {
    setup();
    f.meta = { ...f.meta, purse: null };
    const v = mount();
    const tiles = [...v.container.querySelectorAll('[data-overview-hybrid-tiles] [data-hybrid-tile]')].map(el => el.getAttribute('data-hybrid-tile'));
    expect(tiles).toEqual(['field', 'wonAt']);
  });
  it('a single score flips the page to the board', () => {
    setup();
    f.entries = [{ ...blank('a'), position: 1, score: -1, thru: 1, today: -1, round_1: -1 } as unknown as BoardEntry, ...ids.slice(1).map(blank)];
    const v = mount();
    expect(v.container.querySelector('[data-lb63-board]')).not.toBeNull();
    expect(v.container.querySelector('[data-lb63b-tee-head]')).toBeNull();
    const hero = f.hero.mock.calls.at(-1)![0] as { startsTodayTab: unknown };
    expect(hero.startsTodayTab ?? null).toBeNull();
  });
});
