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
  profileUpdate: vi.fn(),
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
  supabase: { from: () => ({ update: (v: unknown) => { f.profileUpdate(v); return { eq: () => Promise.resolve({ error: null }) }; } }) },
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: f.track } }));
vi.mock('@/components/profile/handicap/whs/connect/useImportedCounts', () => ({
  useImportedCounts: () => ({ data: { rounds: 0, courses: 0, friends: 0 }, isFetching: false }),
}));
vi.mock('@/components/manage/ManagePageShell', () => ({
  ManagePageShell: ({ children }: { children: React.ReactNode }) => <div data-manage-shell>{children}</div>,
}));
vi.mock('@/components/profile/handicap/whs/connect/ManageScreen', () => ({
  default: ({ onDisconnect, onReconnect }: { onDisconnect: () => void; onReconnect?: () => void }) => (
    <div data-manage-screen><button data-disconnect-open onClick={onDisconnect} /><button data-sign-in-again onClick={onReconnect} /></div>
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
  f.profileUpdate.mockClear();
});

afterEach(cleanup);

// "Sign in again" is shown when England Golf turns away the saved password.
// It opens the sign-in form for the connected member, never the Disconnect sheet.
describe('Sign in again opens a sign-in, not Disconnect', () => {
  it('shows the sign-in form and leaves the Disconnect sheet closed', () => {
    f.connection = CONNECTION;
    const view = mountPage();
    fireEvent.click(view.container.querySelector('[data-sign-in-again]')!);

    expect(view.container.querySelector('input[autocomplete="username"]')).not.toBeNull();
    expect(view.container.querySelector('input[type="password"]')).not.toBeNull();
    expect(view.container.querySelector('[data-disconnect-confirm]')).toBeNull();
    expect(view.container.querySelector('[data-manage-screen]')).toBeNull();
    // Already connected to England: no "held elsewhere, choose your country" line.
    expect(view.container.querySelector('[data-connect-fit]')).toBeNull();
  });

  it('returns to the manage screen on success without disconnecting or touching the handicap chip choice', async () => {
    f.connection = CONNECTION;
    const view = mountPage();
    fireEvent.click(view.container.querySelector('[data-sign-in-again]')!);
    fillAndSubmit(view.container);
    await waitFor(() => expect(f.callConnectWhs).toHaveBeenCalledTimes(1));

    await resolveConnect({ ok: true, name: 'Ben Holmes', handicap_index: 12.4, home_club: null });

    await waitFor(() => expect(view.container.querySelector('[data-manage-screen]')).not.toBeNull());
    expect(f.callDisconnectWhs).not.toHaveBeenCalled();
    expect(f.profileUpdate).not.toHaveBeenCalled();
    expect(view.container.querySelector('[data-done-index]')).toBeNull();
  });

  it('keeps the form and shows the error when England Golf rejects the new password', async () => {
    f.connection = CONNECTION;
    const view = mountPage();
    fireEvent.click(view.container.querySelector('[data-sign-in-again]')!);
    fillAndSubmit(view.container);
    await waitFor(() => expect(f.callConnectWhs).toHaveBeenCalledTimes(1));

    await resolveConnect({ ok: false, error_code: 'eg_auth_failed' });

    await waitFor(() => expect(view.container.querySelector('[data-connect-error]')).not.toBeNull());
    expect(view.container.querySelector('input[type="password"]')).not.toBeNull();
    expect(f.callDisconnectWhs).not.toHaveBeenCalled();
  });
});
