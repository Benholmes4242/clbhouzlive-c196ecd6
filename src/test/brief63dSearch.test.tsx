/** Brief 63D: Leaderboards tab search (mock63d). Structure only; the
 * react-i18next mock is the canonical one (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { liveTabSearchFoot } from '@/features/tourhub/leaderboard/liveTabRules';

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
  // Live-state search fixture: the cut round is still in progress; assertions unchanged.
  f.entries = [{ ...row('p1', 1, -13, 'Jordan Smith'), thru: 12, today: -13 }, { ...row('p2', 2, -10, 'Adam Scott'), thru: 15, today: -10 }, row('p3', 3, 2, 'Cam Smith')];
};
const open = (v: ReturnType<typeof mount>) => fireEvent.click(v.container.querySelector('[data-lb63-search]')!);
const type = (v: ReturnType<typeof mount>, q: string) => fireEvent.change(v.container.querySelector('.lb63-search-field input')!, { target: { value: q } });

describe('Brief 63D search', () => {
  it('opens, filters and clears', () => {
    setup();
    const v = mount();
    expect(v.container.querySelector('.lb63-search-field')).toBeNull();
    open(v);
    const input = v.container.querySelector('.lb63-search-field input')!;
    expect(document.activeElement).toBe(input);
    type(v, 'smith');
    expect([...v.container.querySelectorAll('[data-lb63-board] [data-lb63-row]')].map(r => r.getAttribute('data-lb63-row'))).toEqual(['p1', 'p3']);
    expect(v.container.querySelector('[data-lb63-board] [data-lb63-head]')).not.toBeNull();
    open(v);
    expect(v.container.querySelector('.lb63-search-field')).toBeNull();
    expect(v.container.querySelectorAll('[data-lb63-board] [data-lb63-row]').length).toBe(3);
  });
  it('hides the cut line while searching', () => {
    setup();
    const v = mount();
    expect(v.container.querySelector('[data-lb63-cut]')).not.toBeNull();
    expect(v.container.querySelector('[data-lb63-your-players]')).not.toBeNull();
    open(v); type(v, 'smith');
    expect(v.container.querySelector('[data-lb63-cut]')).toBeNull();
    expect(v.container.querySelector('[data-lb63-your-players]')).toBeNull();
  });
  it('footnote count, including the singular', () => {
    const t = (k: string, o?: Record<string, unknown>) => `${k}:${o?.n}:${o?.query}`;
    expect(liveTabSearchFoot(t, 1, 'scott')).toBe('liveTab.search.matchOne:1:scott');
    expect(liveTabSearchFoot(t, 2, 'smith')).toBe('liveTab.search.matchOther:2:smith');
  });
  it('shows the no-match state inside the card', () => {
    setup();
    const v = mount();
    open(v); type(v, 'zzz');
    expect(v.container.querySelector('[data-lb63-board] [data-lb63d-empty]')).not.toBeNull();
    expect(v.container.querySelectorAll('[data-lb63-board] [data-lb63-row]').length).toBe(0);
  });
});
