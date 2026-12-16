/**
 * Brief 77C: sign-in fit note, wrong-country error and connecting screen.
 * Structure only; the canonical t mock returns defaultValue or ''.
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const mockApi = vi.hoisted(() => {
  const state: { deferred: { resolve: (v: unknown) => void } | null } = { deferred: null };
  return {
    state,
    callConnectWhs: vi.fn(
      () =>
        new Promise((resolve) => {
          state.deferred = { resolve };
        }),
    ),
  };
});
vi.mock('@/lib/whs/api', () => ({ callConnectWhs: mockApi.callConnectWhs }));
// Phase 2 step 2 (16 Dec 2026): consent now sits before sign-in and is covered by whsConnectConsentFlow.test.tsx. It is given at once here so these checks still begin on the sign-in screen.
vi.mock('@/components/profile/handicap/whs/connect/ConsentScreen', async () => { const R = await import('react'); return { default: ({ onConsent }: { onConsent: (c: unknown) => void }) => { R.useLayoutEffect(() => { onConsent({ ticked_at: new Date().toISOString(), documents: [], statement: 'given in test' }); }, []); return null; } }; });
vi.mock('@/lib/whs/useSelectedCountry', () => ({
  useSelectedCountry: () => ({ country: null, setCountryId: () => {} }),
}));
vi.mock('@/lib/whs/hooks', () => ({
  useWhsConnection: () => ({ data: null }),
  whsKeys: { connection: (id: string) => ['whs-connection', id] },
}));
vi.mock('@/hooks/useSupabaseSession', () => ({
  useSupabaseSession: () => ({ user: { id: 'u1' }, loading: false }),
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ update: () => ({ eq: () => Promise.resolve({ error: null }) }) }) },
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => {} } }));

import { WhsConnectScreen } from '@/components/profile/handicap/whs/WhsConnectScreen';


function renderConnect(props: Partial<React.ComponentProps<typeof WhsConnectScreen>> = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <WhsConnectScreen layout="embedded" initialCountryId="gb-eng" completeOnSuccess={false} hideChrome onConnected={vi.fn()} {...props} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function failWith(code: string) {
  fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
  fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' }));
  await screen.findByText('', { selector: '[data-step-state="current"] .connect-step-dot' });
  await act(async () => {
    mockApi.state.deferred!.resolve({ ok: false, error_code: code });
  });
}

beforeEach(() => {
  mockApi.callConnectWhs.mockClear();
  mockApi.state.deferred = null;
});
afterEach(cleanup);

describe('Brief 77C sign in and connecting', () => {
  it('the fit-note link returns to the country stage', () => {
    const { container } = renderConnect();
    fireEvent.click(container.querySelector('[data-connect-fit-link]')!);
    expect(screen.queryByLabelText('Membership number')).toBeNull();
    expect(container.querySelector('[data-connect-fit]')).toBeNull();
  });

  it('the eg_auth_failed link returns to the country stage', async () => {
    const { container } = renderConnect();
    await failWith('eg_auth_failed');
    const link = container.querySelector('[data-connect-error="rejected"] [data-connect-error-link]');
    expect(link).not.toBeNull();
    fireEvent.click(link!);
    expect(screen.queryByLabelText('Membership number')).toBeNull();
  });

  it.each(['eg_unavailable', 'internal_error', 'eg_connection_refreshing'])('%s renders no link', async (code) => {
    const { container } = renderConnect();
    await failWith(code);
    expect(container.querySelector('[data-connect-error]')).not.toBeNull();
    expect(container.querySelector('[data-connect-error-link]')).toBeNull();
  });

  it('the syncing screen renders no percentage text', async () => {
    const { container } = renderConnect();
    fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' }));
    await screen.findByText('', { selector: '[data-step-state="current"] .connect-step-dot' });
    expect(container.querySelectorAll('.connect-step').length).toBe(4);
    expect(container.textContent).not.toMatch(/\d\s*%|percent/i);
    expect(container.querySelector('[role="progressbar"], progress')).toBeNull();
  });
  it('ruling 8: a failed sign-in keeps the membership number and clears only the password', async () => {
    renderConnect();
    await failWith('eg_auth_failed');
    expect(screen.getByLabelText('Membership number')).toHaveValue('1234567890');
    expect(screen.getByLabelText('Password')).toHaveValue('');
  });
});
