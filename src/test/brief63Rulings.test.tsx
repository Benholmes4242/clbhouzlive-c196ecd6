/** Rulings for Briefs 63–63E: items 3 and 5. Structure only; the
 * react-i18next mock is the canonical one (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { liveTabYourPlayersTitle } from '@/features/tourhub/leaderboard/liveTabRules';
import { HybridTiles } from '@/features/tourhub/components/overview-v3/OverviewHybridSections';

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

describe('Rulings 63–63E', () => {
  it('item 3: every followed player below the cut', () => {
    const t = (k: string, o?: Record<string, unknown>) => k === 'liveTab.yourPlayers.wrongSide' ? `${o?.name} wrong` : k === 'liveTab.yourPlayers.wrongSideMany' ? `${o?.n} wrong` : k === 'liveTab.yourPlayers.position' ? `${o?.name} ${o?.pos}` : k.startsWith('numberLanguage.positions.') ? `pos${k.split('.').pop()}` : k;
    const all = () => true;
    expect(liveTabYourPlayersTitle(t as never, [row('a', 80, 4, { player: { id: 'a', full_name: 'Adam Scott' } })], all)).toBe('Scott wrong');
    expect(liveTabYourPlayersTitle(t as never, [row('a', 80, 4), row('b', 90, 5)], all)).toBe('2 wrong');
    const mixed = [row('a', 3, -8, { player: { id: 'a', full_name: 'Jon Rahm' } }), row('b', 90, 5, { player: { id: 'b', full_name: 'Cam Smith' } })];
    expect(liveTabYourPlayersTitle(t as never, mixed, e => e.id === 'b')).toBe('Rahm pos3, Smith wrong');
  });
  it('item 5: the ring label matches its visible label in every state', () => {
    for (const label of ['Made the cut', 'Under par', 'Finished today']) {
      const v = render(<HybridTiles cells={[{ key: 'ring', label, value: '2', finished: 2, playing: 3 }]} />);
      expect(v.container.querySelector('svg')?.getAttribute('aria-label')).toBe(`${label}: 2 of 3`);
      cleanup();
    }
  });
});
