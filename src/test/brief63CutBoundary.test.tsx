/** Brief 63D: Leaderboards tab search (mock63d). Structure only; the
 * react-i18next mock is the canonical one (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { hybridCutFooter } from '@/features/tourhub/components/overview-v3/hybridOverviewRules';
import { liveTabCutEntries, liveTabCutInput } from '@/features/tourhub/leaderboard/liveTabRules';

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
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set(['p1']), toggle: vi.fn() }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: null }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: [], isError: false }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () => ({ useTournamentCourseHoles: () => ({ data: [], isError: false }) }));
vi.mock('@/features/tourhub/components/overview-v3/useOverviewRoundState', () => ({ useOverviewRoundState: () => ({ result: null, meta: null }) }));
vi.mock('@/features/tourhub/components/overview-v3/OverviewHybridPhoto', () => ({ OverviewHybridPhoto: (p: unknown) => { f.hero(p); return <div data-testid="shared-hero" />; } }));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: () => null }));


const row = (id: string, position: number, score: number, name: string): BoardEntry => ({ id, position, score, thru: 18, today: score, today_round: 2, round_1: 0, round_2: score, player: { id, full_name: name } } as BoardEntry);
const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub?tab=live']}><LeaderboardTab /></MemoryRouter></QueryClientProvider>);
afterEach(() => cleanup());
const setup = () => {
  f.meta = { current_round: 2, status: 'inprogress', cut_round: 2, projected_cutline: 0, start_date: '2026-11-26', end_date: '2026-11-29', course_timezone: 'Australia/Sydney', venue_city: 'Sydney' };
  f.entries = [row('p1', 1, -13, 'Jordan Smith'), row('p2', 2, -10, 'Adam Scott'), row('p3', 3, 2, 'Cam Smith')];
};
describe('Completed cut-round boundary before MC flags', () => {
  it('renders the actual even-par cut with two made it for the original search fixture', () => {
    setup();
    const originalRows = f.entries;
    const input = liveTabCutInput({status: 'inprogress', currentRound: 2, cutRound: 2, projectedCutline: 0}, 2);
    expect(hybridCutFooter(input, liveTabCutEntries(f.entries, input, 2))).toEqual({kind: 'actual', line: 'E', count: 2});
    const v = mount();
    const hero = f.hero.mock.calls.at(-1)?.[0] as { betweenTab?: unknown } | undefined;
    expect(hero?.betweenTab).not.toBeNull();
    expect(hero?.betweenTab).toBeDefined();
    const cut = v.container.querySelector('[data-lb63-cut="actual"]');
    expect(cut).not.toBeNull();
    expect(cut?.nextElementSibling?.getAttribute('data-lb63-row')).toBe('p3');
    expect(v.container.querySelector('[data-hybrid-tile="madeCut"] b')?.textContent).toBe('2/3');
    expect(f.entries).toBe(originalRows);
    expect(f.entries.map(e => e.status)).toEqual([undefined, undefined, undefined]);
    expect(liveTabCutEntries(originalRows, input, null)).toBe(originalRows);
    expect(liveTabCutEntries(originalRows, input, 3)).toBe(originalRows);
  });
});
