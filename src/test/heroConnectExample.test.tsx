import React from 'react';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
vi.mock('@/features/amateur-ranking/useAmateurRanking', () => ({ useAmateurSummary: () => ({ data: null, isSuccess: true }), useAmateurHistory: () => ({ data: [], isSuccess: true }), useAmateurEvents: () => ({ data: [], isSuccess: true }), useAmateurCareer: () => ({ data: [], isSuccess: true }) }));
import { createInstance } from 'i18next';
import profileEnglish from '../../src/locales/en/profile.json';

vi.mock('@/features/coach/BusinessCoachCards', async importOriginal => ({ ...(await importOriginal<typeof import('@/features/coach/BusinessCoachCards')>()), CoachProfileLine: () => null }));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const f = vi.hoisted(() => ({
  decline: vi.fn(),
  navigate: vi.fn(),
  history: [] as Array<{ observed_at: string; handicap_index: number }>,
  state: { linked: false, connected: false, settled: true, connection: null, trend: null, anyError: false },
}));
vi.mock('react-router-dom', async (importOriginal) => ({
  ...await importOriginal<typeof import('react-router-dom')>(),
  useNavigate: () => f.navigate,
}));
vi.mock('@/lib/whs/useDeclineHandicapChip', () => ({ useDeclineHandicapChip: () => f.decline }));
vi.mock('@/lib/whs/useHandicapChipState', () => ({ useHandicapChipState: () => f.state }));
vi.mock('@/lib/whs/hooks', () => ({
  useWhsConnection: () => ({ data: null, isFetched: true, isError: false }),
  useHandicapTrend: () => ({ data: { current: 28.7 }, isFetched: true, isError: false }),
  useHandicapHistory: () => ({ data: f.history, isFetched: true, isError: false }),
}));
vi.mock('@/hooks/useHandicapTrend12mo', () => ({ useHandicapTrend12mo: () => ({ delta: null, direction: 'flat' }) }));
vi.mock('@/lib/whs/usePercentile', () => ({ useHandicapPercentile: () => ({ data: null }) }));
vi.mock('@/components/profile/rounds/useProfileRounds', () => ({ useProfileRounds: () => ({ isSuccess: true, data: [] }), isFullEighteen: () => false }));
vi.mock('@/hooks/gam/useProfileAchievementFigures', () => ({ useProfileAchievementFigures: () => ({ isFetched: true, data: null }) }));
vi.mock('@/components/profile/hooks/useProfileClubs', () => ({ useProfileClubs: () => ({ homeClub: null, secondaryClubs: [], isPrivate: false, isLoading: false }) }));
vi.mock('@/components/profile/hooks/useClubCoverPhoto', () => ({ useClubCoverPhoto: () => ({ coverPhoto: null, isLoading: false }), default: () => ({ coverPhoto: null, isLoading: false }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [], isLoading: false }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/utils/median/openExternalUrl', () => ({ openExternalUrl: vi.fn() }));

import { ProfileHero } from '@/components/profile/hero/ProfileHero';
import { CONNECT_EXAMPLE, EXAMPLE_DISPLAY_STYLE, HeroConnectExample } from '@/components/profile/hero/HeroConnectExample';
import { HeroHandicapDisplay } from '@/components/profile/hero/HeroHandicapDisplay';
import { analyticsEvents } from '@/utils/analyticsEvents';

function hero(p: { hideConnectPrompt?: boolean; isSelf?: boolean; indexValue?: number } = {}) {
  return <MemoryRouter><ProfileHero userId="u1" viewerUserId="u1" displayName="Alex Doe" isSelf={p.isSelf ?? true} hideConnectPrompt={p.hideConnectPrompt} indexValue={p.indexValue ?? 41.9} onStatTap={() => {}} /></MemoryRouter>;
}
const panel = () => screen.queryByTestId('hero-connect-panel');
const english = createInstance();
void english.init({ lng: 'en', defaultNS: 'profile', resources: { en: { profile: profileEnglish } } });
const t = english.getFixedT('en', 'profile');
beforeEach(() => {
  f.state = { linked: false, connected: false, settled: true, connection: null, trend: null, anyError: false };
  f.decline.mockReset().mockResolvedValue(undefined);
  f.navigate.mockReset();
  f.history = [];
  vi.mocked(analyticsEvents.track).mockClear();
});

describe('CE1 fixed connected example', () => {
  it('renders the simple glass connect panel without an example display or chart', () => {
    render(<MemoryRouter><HeroConnectExample t={t} /></MemoryRouter>);
    const card = screen.getByTestId('hero-connect-panel');
    expect(card.querySelector('.pf98-connect-title')).not.toBeNull();
    expect(card.querySelector('.pf98-connect-copy')).not.toBeNull();
    expect(within(card).getByRole('button', { name: 'Connect' })).toBeTruthy();
    expect(card.querySelector('[data-example-display], [data-example-chart]')).toBeNull();
  });
  it('renders no example axis strings or counting sentence', () => {
    render(<MemoryRouter><HeroConnectExample t={t} /></MemoryRouter>);
    const text = screen.getByTestId('hero-connect-panel').textContent ?? '';
    expect(text).not.toContain('90 days ago');
    expect(text).not.toContain('Today');
    expect(text).not.toContain('Two of these five count towards your index: the green ones.');
    expect(text).not.toContain('Green rounds lowered it.');
  });
  it('retains the connected axis and known counting sentence', () => {
    const view = render(<HeroHandicapDisplay
      t={t} shownIndex={CONNECT_EXAMPLE.index} deltaLines={CONNECT_EXAMPLE.movements.map((line) => ({ ...line }))}
      slot={null} verdict={null} series={[...CONNECT_EXAMPLE.series]} chartColor="currentColor" chartFillTop={0.28}
      axisWindow="90 days" windowDays={90} bars={CONNECT_EXAMPLE.rounds.map((round) => ({ ...round }))}
      byId={new Map(CONNECT_EXAMPLE.rounds.map((round) => [round.id, round]))}
      countingKnown countingN={2} countingIds={new Set(CONNECT_EXAMPLE.rounds.slice(0, 2).map((round) => round.id))} tilesWord="five" isSelf
      onStatTap={() => {}} tap={() => () => {}} navigate={f.navigate}
    />);
    expect(view.container.textContent).toContain('90 days ago');
    expect(view.container.textContent).toContain('Today');
    expect(view.container.textContent).toContain('Two of these five count towards your index: the green ones.');
  });
  it('Connect calls onConnect with no example tiles or analytics', () => {
    const onConnect = vi.fn();
    render(<MemoryRouter><HeroConnectExample t={t} onConnect={onConnect} /></MemoryRouter>);
    const card = screen.getByTestId('hero-connect-panel');
    expect(card.querySelectorAll('[data-example-form-tile]')).toHaveLength(0);
    fireEvent.click(within(card).getByRole('button', { name: 'Connect' }));
    expect(onConnect).toHaveBeenCalledTimes(1);
    expect(analyticsEvents.track).not.toHaveBeenCalled();
    expect(f.navigate).not.toHaveBeenCalled();
  });
  it('has no example chart or chart navigation', () => {
    render(hero());
    expect(screen.getByTestId('hero-connect-panel').querySelector('[data-example-chart]')).toBeNull();
    expect(analyticsEvents.track).not.toHaveBeenCalled();
    expect(f.navigate).not.toHaveBeenCalled();
  });
  it('has no example index figure or index navigation', () => {
    render(hero());
    expect(screen.getByTestId('hero-connect-panel').querySelector('[data-example-index]')).toBeNull();
    expect(analyticsEvents.track).not.toHaveBeenCalled();
    expect(f.navigate).not.toHaveBeenCalled();
  });
  it('appears for an unconnected member on their own profile', () => {
    render(hero());
    expect(panel()).not.toBeNull();
  });
  it('moves the chart analytics and Handicap action to Overview, without example handles in Hero', () => {
    f.state.linked = true;
    f.state.connected = true;
    const view = render(hero());
    expect(view.container.querySelector('[data-example-chart], [data-example-index], [data-pf98-form-chart]')).toBeNull();
    const overview = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
    expect(overview).toContain("analyticsEvents.track('profile_index_chart_tap', { window_days: 90 }); onOpenHandicap();");
  });
  it('is absent when the hide setting is set', () => {
    render(hero({ hideConnectPrompt: true }));
    expect(panel()).toBeNull();
  });
  it('is absent on another member’s profile', () => {
    render(hero({ isSelf: false }));
    expect(panel()).toBeNull();
  });
  it('is absent for a connected member', () => {
    f.state.linked = true;
    f.state.connected = true;
    render(hero());
    expect(panel()).toBeNull();
  });
  it('does not appear while connection reads remain unsettled', () => {
    f.state.settled = false;
    render(hero());
    expect(panel()).toBeNull();
  });
  it('does not invent an example index or print member figures in the disconnected card', () => {
    const view = render(hero());
    const example = screen.getByTestId('hero-connect-panel');
    expect(within(example).queryByText('12.4')).toBeNull();
    expect(within(example).queryByText('41.9')).toBeNull();
    expect(within(example).queryByText('28.7')).toBeNull();
    view.rerender(hero({ indexValue: 7.1 }));
    expect(within(example).queryByText('12.4')).toBeNull();
    expect(within(example).queryByText('7.1')).toBeNull();
  });
  it('keeps the real glass panel without an example pill', () => {
    const view = render(hero());
    expect(panel()).not.toBeNull();
    expect(panel()?.querySelectorAll('[data-example-pill]')).toHaveLength(0);
    view.rerender(hero({ hideConnectPrompt: true }));
    expect(view.container.querySelector('[data-example-pill]')).toBeNull();
    view.rerender(hero());
    expect(panel()).not.toBeNull();
    expect(panel()?.querySelectorAll('[data-example-pill]')).toHaveLength(0);
  });
  it('supplies both movements and five approved round figures', () => {
    expect(CONNECT_EXAMPLE.index).toBe(12.4);
    expect(CONNECT_EXAMPLE.movements.map(({ delta, window }) => [delta, window])).toEqual([[-0.8, '90 days'], [-2.1, '12 months']]);
    expect(CONNECT_EXAMPLE.rounds.map(({ gross_score }) => gross_score)).toEqual([86, 91, 84, 88, 90]);
    expect(CONNECT_EXAMPLE.rounds.map(({ value }) => value)).toEqual([3.5, 5.4, -0.2, 0.8, 1.2]);
    render(hero());
    const tiles = panel()?.querySelectorAll('[data-example-form-tile]');
    expect(tiles).toHaveLength(0);
  });
  it('Hide calls the decline hook once and waits for the loaded flag, even after its promise resolves', async () => {
    const view = render(hero());
    fireEvent.click(screen.getByRole('button', { name: 'Hide this' }));
    expect(f.decline).toHaveBeenCalledTimes(1);
    await f.decline.mock.results[0]?.value;
    expect(panel()).not.toBeNull();
    view.rerender(hero({ hideConnectPrompt: true }));
    expect(panel()).toBeNull();
    view.unmount();
    render(hero({ hideConnectPrompt: true }));
    expect(panel()).toBeNull();
  });
});