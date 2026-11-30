/** Brief 63E: Leaderboards tab with nothing live (mock63e). Structure only;
 * canonical react-i18next mock (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { nextUpTitle } from '@/features/tourhub/leaderboard/NothingLive';

const f = vi.hoisted(() => ({ live: { data: [] as unknown[], isLoading: false, isError: false, refetch: () => {} }, coming: [] as unknown[] }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '', i18n: { language: 'en' } }), Trans: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(async () => ({ data: [], error: null })), from: vi.fn(() => ({ select: () => ({ eq: async () => ({ data: [], error: null }) }) })), channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn() })), removeChannel: vi.fn() } }));
vi.mock('@/features/tourhub/hooks/useLiveTournaments', () => ({ useLiveTournaments: () => f.live }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set(), toggle: vi.fn() }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: null }) }));
vi.mock('@/features/tourhub/components/overview-v3/useOverviewRoundState', () => ({ useOverviewRoundState: () => ({ result: null, meta: null }) }));
vi.mock('@/features/tourhub/overview/data/useComingUp', () => ({ useComingUp: () => ({ data: f.coming, isSuccess: true }) }));

const ev = (id: string, start: string, slug = 'pga') => ({ id, name: `Event ${id}`, start_date: start, end_date: start, tour_slug: slug, venue_name: `Venue ${id}`, venue_city: 'City' });
const Loc = () => <div data-testid="loc">{useLocation().pathname + useLocation().search}</div>;
const mount = () => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={['/tourhub?tab=live']}><Routes><Route path="*" element={<><LeaderboardTab /><Loc /></>} /></Routes></MemoryRouter></QueryClientProvider>);
afterEach(() => { cleanup(); f.live = { data: [], isLoading: false, isError: false, refetch: () => {} }; f.coming = []; });

describe('Brief 63E nothing live', () => {
  it('renders the card and Next up from the schedule', () => {
    f.coming = [ev('a', '2099-12-03'), ev('b', '2099-12-04'), ev('c', '2099-12-12'), ev('d', '2099-12-20')];
    const v = mount();
    expect(v.container.querySelector('[data-lb63e-card]')).not.toBeNull();
    expect(v.container.querySelector('[data-lb63e-next]')).not.toBeNull();
    expect(v.container.querySelectorAll('[data-lb63e-row]').length).toBe(3);
  });
  it('links rows to tournament pages and the footer to the schedule', () => {
    f.coming = [ev('a', '2099-12-03')];
    const v = mount();
    fireEvent.click(v.container.querySelector('[data-lb63e-row]')!);
    expect(v.getByTestId('loc').textContent).toBe('/tourhub/tournament/a');
  });
  it('footer opens the schedule', () => {
    f.coming = [ev('a', '2099-12-03')];
    const v = mount();
    fireEvent.click(v.container.querySelector('[data-lb63e-schedule]')!);
    expect(v.getByTestId('loc').textContent).toBe('/tourhub?tab=schedule');
  });
  it('an empty schedule leaves only the card', () => {
    const v = mount();
    expect(v.container.querySelector('[data-lb63e-card]')).not.toBeNull();
    expect(v.container.querySelector('[data-lb63e-next]')).toBeNull();
  });
  it('the error state is unchanged', () => {
    f.live = { data: [], isLoading: false, isError: true, refetch: () => {} };
    const v = mount();
    expect(v.container.querySelector('[data-lb63e]')).toBeNull();
  });
  it('titles use today, tomorrow or the weekday', () => {
    const now = new Date(2026, 10, 30, 12);
    expect(nextUpTitle('Hero World Challenge', '2026-11-30', now)).toMatch(/starts today$/);
    expect(nextUpTitle('Hero World Challenge', '2026-12-01', now)).toMatch(/starts tomorrow$/);
    expect(nextUpTitle('Hero World Challenge', '2026-12-03', now)).toMatch(/starts Thursday$/);
  });
});
