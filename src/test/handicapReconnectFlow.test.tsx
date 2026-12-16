import React from 'react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ConnectWhsResponse, WhsConnection } from '@/lib/whs/types';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const f = vi.hoisted(() => ({
  connection: null as WhsConnection | null,
  connectionFetched: true,
  ownSettled: true,
  noHandicap: false,
  sessionLoading: false,
  deferred: null as null | { resolve: (value: ConnectWhsResponse) => void },
  callConnectWhs: vi.fn(),
  callDisconnectWhs: vi.fn(),
  callDeleteWhsData: vi.fn(),
  track: vi.fn(),
}));

vi.mock('@/hooks/useSupabaseSession', () => ({
  useSupabaseSession: () => ({ user: { id: 'member' }, loading: f.sessionLoading }),
}));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({
  useOwnHandicapState: () => ({
    settled: f.ownSettled,
    noHandicap: f.noHandicap,
    proKind: null,
    proPending: false,
    pro: false,
  }),
}));
vi.mock('@/lib/whs/hooks', () => ({
  useWhsConnection: () => ({ data: f.connection, isFetched: f.connectionFetched }),
  useHandicapHistory: () => ({ data: [], isFetching: false }),
  useScoringBreakdownAllCourses: () => ({ data: null }),
  useNemesisHoles: () => ({ data: [] }),
  whsKeys: {
    connection: (id: string) => ['whs-connection', id],
    friendLeaderboard: (id: string) => ['whs-friend-leaderboard', id],
    friendWindowRankings: (id: string) => ['whs-friend-window-rankings', id],
    friendsActivity: (id: string) => ['whs-friends-activity', id],
    friendCourseBests: (id: string) => ['whs-friend-course-bests', id],
    trend: (id: string) => ['whs-trend', id],
    lastRound: (id: string) => ['whs-last-round', id],
    counters: (id: string) => ['whs-counters', id],
    allScores: (id: string) => ['whs-all-scores', id],
  },
}));
// Phase 2 step 2 (16 Dec 2026): consent now sits before sign-in and is covered by whsConnectConsentFlow.test.tsx. It is given at once here so these checks still begin on the sign-in screen.
vi.mock('@/components/profile/handicap/whs/connect/ConsentScreen', async () => { const R = await import('react'); return { default: ({ onConsent }: { onConsent: (c: unknown) => void }) => { R.useLayoutEffect(() => { onConsent({ ticked_at: new Date().toISOString(), documents: [], statement: 'given in test' }); }, []); return null; } }; });
vi.mock('@/lib/whs/api', () => ({
  callConnectWhs: f.callConnectWhs,
  callDisconnectWhs: f.callDisconnectWhs,
  callDeleteWhsData: f.callDeleteWhsData,
}));
vi.mock('@/lib/whs/useSelectedCountry', async () => {
  const { getCountryById } = await import('@/lib/whs/whsCountries');
  return {
    useSelectedCountry: () => ({ country: getCountryById('gb-eng'), setCountryId: () => {} }),
  };
});
vi.mock('@/lib/whs/useDeclineHandicapChip', () => ({ useDeclineHandicapChip: () => vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ update: () => ({ eq: () => Promise.resolve({ error: null }) }) }) },
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: f.track } }));
vi.mock('@/components/profile/handicap/whs/connect/useImportedCounts', () => ({
  useImportedCounts: () => ({ data: { rounds: 0, courses: 0, friends: 0 }, isFetching: false }),
}));
vi.mock('@/components/manage/ManagePageShell', () => ({
  ManagePageShell: ({ children }: { children: React.ReactNode }) => <div data-manage-shell>{children}</div>,
}));
vi.mock('@/components/profile/handicap/whs/connect/ManageScreen', () => ({
  default: ({ onDisconnect }: { onDisconnect: () => void }) => (
    <div data-manage-screen><button data-disconnect-open onClick={onDisconnect} /></div>
  ),
}));
vi.mock('@/components/settings/sheets/DisconnectConfirmSheet', () => ({
  default: ({ open, onConfirm }: { open: boolean; onConfirm: () => void }) => (
    open ? <button data-disconnect-confirm onClick={onConfirm} /> : null
  ),
}));
vi.mock('@/components/settings/sheets/DeleteAllDataConfirmSheet', () => ({
  default: () => null,
}));
vi.mock('@/features/pro-verification/ProHandicapNote', () => ({
  ProHandicapNote: () => <div data-pro-handicap-note />,
}));

import HandicapManagePage from '@/pages/manage/HandicapManagePage';

const CONNECTION: WhsConnection = {
  id: 'connection-1',
  passport_id: 1,
  membership_number: '1234567890',
  last_synced_at: null,
  last_sync_status: null,
  last_sync_error: null,
  consecutive_failures: 0,
  initial_sync_complete: false,
  created_at: '2026-12-03T00:00:00Z',
  provider: 'england_golf',
};

function LocationProbe() {
  const location = useLocation();
  return <div data-current-location>{`${location.pathname}${location.search}`}</div>;
}

function mountPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const tree = (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[{ pathname: '/manage/handicap', state: { preselectCountryId: 'gb-eng' } }]}>
        <HandicapManagePage />
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>
  );
  const view = render(tree);
  return { ...view, rerenderPage: () => view.rerender(tree) };
}

function fillAndSubmit(container: HTMLElement) {
  fireEvent.change(container.querySelector('input[autocomplete="username"]')!, { target: { value: '1234567890' } });
  fireEvent.change(container.querySelector('input[type="password"]')!, { target: { value: 'secret' } });
  fireEvent.click(container.querySelector('button[type="submit"]')!);
}

async function resolveConnect(value: ConnectWhsResponse) {
  await act(async () => {
    f.deferred!.resolve(value);
    await Promise.resolve();
  });
}

beforeEach(() => {
  f.connection = null;
  f.connectionFetched = true;
  f.ownSettled = true;
  f.noHandicap = false;
  f.sessionLoading = false;
  f.deferred = null;
  f.callConnectWhs.mockReset().mockImplementation(() => new Promise<ConnectWhsResponse>((resolve) => {
    f.deferred = { resolve };
  }));
  f.callDisconnectWhs.mockReset().mockImplementation(async () => {
    f.connection = null;
    return { ok: true };
  });
  f.callDeleteWhsData.mockReset().mockResolvedValue({ ok: true });
  f.track.mockClear();
});

afterEach(cleanup);

describe('Brief 88 handicap reconnect flow', () => {
  it('keeps the syncing mount when a revived row and an unsettled handicap read arrive mid-submit', async () => {
    const view = mountPage();
    fillAndSubmit(view.container);
    await waitFor(() => expect(view.container.querySelector('[data-connect-steps]')).not.toBeNull());

    f.connection = CONNECTION;
    f.ownSettled = false;
    view.rerenderPage();

    expect(view.container.querySelector('[data-connect-steps]')).not.toBeNull();
    expect(view.container.querySelector('[data-connect-intro]')).toBeNull();
    expect(view.container.querySelector('[data-manage-screen]')).toBeNull();

    await resolveConnect({ ok: true, name: 'Ben Holmes', handicap_index: 12.4, home_club: null });
    await waitFor(() => expect(view.container.querySelector('[data-done-index]')).not.toBeNull());
    expect(view.container.querySelector('[data-connect-steps]')).toBeNull();
  });

  it('keeps reconnecting after an in-page disconnect when the connection row returns mid-submit', async () => {
    f.connection = CONNECTION;
    const view = mountPage();
    expect(view.container.querySelector('[data-manage-screen]')).not.toBeNull();

    fireEvent.click(view.container.querySelector('[data-disconnect-open]')!);
    fireEvent.click(view.container.querySelector('[data-disconnect-confirm]')!);
    await waitFor(() => expect(view.container.querySelector('input[autocomplete="username"]')).not.toBeNull());

    fillAndSubmit(view.container);
    await waitFor(() => expect(view.container.querySelector('[data-connect-steps]')).not.toBeNull());
    f.connection = CONNECTION;
    f.ownSettled = false;
    view.rerenderPage();

    expect(view.container.querySelector('[data-connect-steps]')).not.toBeNull();
    expect(view.container.querySelector('[data-manage-screen]')).toBeNull();

    await resolveConnect({ ok: true, name: 'Ben Holmes', handicap_index: 12.4, home_club: null });
    await waitFor(() => expect(view.container.querySelector('[data-done-index]')).not.toBeNull());
  });

  it('treats already_connected as completion and navigates without rendering a form error', async () => {
    const view = mountPage();
    fillAndSubmit(view.container);
    await waitFor(() => expect(view.container.querySelector('[data-connect-steps]')).not.toBeNull());
    f.connection = CONNECTION;

    await resolveConnect({ ok: false, error_code: 'already_connected' });

    await waitFor(() => expect(view.container.querySelector('[data-current-location]')?.textContent).toBe('/profile?tab=handicap'));
    expect(view.container.querySelector('[data-connect-error]')).toBeNull();
    expect(f.track).toHaveBeenCalledWith('whs_connect_failed', expect.objectContaining({ category: 'already_connected' }));
  });
});
