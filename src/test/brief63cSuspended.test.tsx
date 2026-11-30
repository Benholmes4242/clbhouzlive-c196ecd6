/** Brief 63C: Leaderboards tab suspended (mock63c). Structure only; the
 * react-i18next mock is the canonical one (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { liveTabSuspendedSub } from '@/features/tourhub/leaderboard/liveTabRules';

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


const row = (id: string, position: number, score: number): BoardEntry => ({ id, position, score, thru: 9, today: score, today_round: 2, round_1: 0, round_2: score, player: { id, full_name: `Player ${id}` } } as BoardEntry);
const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub?tab=live']}><LeaderboardTab /></MemoryRouter></QueryClientProvider>);
const base = { current_round: 2, status: 'inprogress', cut_round: 2, start_date: '2026-11-26', end_date: '2026-11-29', course_timezone: 'Australia/Sydney', venue_city: 'Sydney' };
afterEach(() => { cleanup(); f.hero.mockClear(); });

describe('Brief 63C suspended', () => {
  it('shows the suspended hero, the note card and no board live dot', () => {
    f.meta = { ...base, current_round_status: 'suspended' };
    f.entries = [row('p1', 1, -13), row('p2', 2, -10)];
    const v = mount();
    const hero = f.hero.mock.calls.at(-1)![0] as { state: { kind: string }; betweenTab: { sub: string | null } | null };
    expect(hero.state.kind).toBe('suspended');
    expect(hero.betweenTab).not.toBeNull();
    const note = v.container.querySelector('[data-lb63c-note]')!;
    expect(note).not.toBeNull();
    expect(note.nextElementSibling?.matches('[data-overview-hybrid-tiles]') || !!note.parentElement?.querySelector('[data-lb63c-note] ~ [data-overview-hybrid-tiles]')).toBe(true);
    expect(v.container.querySelector('[data-lb63-board] .ov48-live, [data-lb63-board] [data-live]')).toBeNull();
    expect(v.container.querySelectorAll('[data-lb63-row]').length).toBeGreaterThan(0);
  });
  it('clearing the flag returns the page to the live state', () => {
    f.meta = { ...base, current_round_status: 'inprogress' };
    f.entries = [row('p1', 1, -13), row('p2', 2, -10)];
    const v = mount();
    const hero = f.hero.mock.calls.at(-1)![0] as { state: { kind: string }; betweenTab: unknown };
    expect(hero.state.kind).toBe('live');
    expect(hero.betweenTab).toBeNull();
    expect(v.container.querySelector('[data-lb63c-note]')).toBeNull();
  });
  it('leader sub-line reads lead words when play stopped', () => {
    const t = (k: string, o?: Record<string, unknown>) => k === 'liveTab.suspended.leadStopped' ? `${o?.lead} when play stopped` : k === 'liveTab.between.clear' ? `${o?.words} clear` : k === 'numberLanguage.words.3' ? 'three' : k;
    expect(liveTabSuspendedSub(t, [row('a', 1, -13), row('b', 2, -10)])).toBe('Three clear when play stopped');
  });
});

describe('Brief 63C suspended hero kicker', () => {
  it('amber suspended kicker with no live dot', async () => {
    const { OverviewHybridPhoto } = await vi.importActual<typeof import('@/features/tourhub/components/overview-v3/OverviewHybridPhoto')>('@/features/tourhub/components/overview-v3/OverviewHybridPhoto');
    const v = render(<OverviewHybridPhoto tournament={{ id: 'a', name: 'Australian PGA', status: 'inprogress', startDate: '2026-11-26', endDate: '2026-11-29', tourSlug: 'dpwt', tourName: 'DP World Tour' } as never}
      state={{ kind: 'suspended', round: 2, totalRounds: 4, reason: '' } as never} rows={[row('p1', 1, -13), row('p2', 2, -10)]} image={null} dates={null} startDay={null} roundState={null} first={null} zone={null} fieldSize={2} countdown={[]} betweenTab={{ sub: 'Three clear when play stopped' }} />);
    expect(v.container.querySelector('.ov48-kicker-suspended')).not.toBeNull();
    expect(v.container.querySelector('.ov48-kicker-live')).toBeNull();
  });
});
