/**
 * Phase 2, step 2 (16 Dec 2026): where consent sits in the connect flow.
 * After England is chosen and before any credential is typed. The real consent
 * screen is rendered; only the network write of the consent record is mocked.
 * Conformed 17 Dec 2026 to the signed-off screen brief: the button reads
 * Connect, tapping it records the consent, and the connect request carries
 * that record's id.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const DOCS = [
  { slug: 'privacy', title: 'Privacy Policy', version_id: '11111111-1111-4111-8111-111111111111', effective_date: null },
  { slug: 'terms', title: 'Terms of Service', version_id: '22222222-2222-4222-8222-222222222222', effective_date: null },
  { slug: 'handicap-data', title: 'Handicap and Third-Party Data Policy', version_id: '33333333-3333-4333-8333-333333333333', effective_date: null },
];
const mockApi = vi.hoisted(() => ({
  callConnectWhs: vi.fn(),
  fetchConsentDocuments: vi.fn(),
  recordConsent: vi.fn(),
}));
vi.mock('@/lib/whs/api', () => ({ callConnectWhs: mockApi.callConnectWhs, fetchConsentDocuments: mockApi.fetchConsentDocuments, recordConsent: mockApi.recordConsent }));
vi.mock('@/hooks/useLegalDocuments', () => ({ useLegalDocument: () => ({ data: null, isFetched: false, isError: false }) }));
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

async function tickAndConnect() {
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: /^Connect$/ }));
  await screen.findByLabelText('Membership number');
}

beforeEach(() => {
  mockApi.callConnectWhs.mockReset();
  mockApi.fetchConsentDocuments.mockReset();
  mockApi.fetchConsentDocuments.mockResolvedValue(DOCS);
  mockApi.recordConsent.mockReset();
  mockApi.recordConsent.mockResolvedValue({ consent_id: 'c-1' });
});
afterEach(cleanup);

describe('consent comes before sign-in', () => {
  it('after England is chosen the consent screen shows, with no credential field', async () => {
    const { container } = renderConnect();
    expect(container.querySelector('[data-connect-consent]')).not.toBeNull();
    expect(screen.queryByLabelText('Membership number')).toBeNull();
    expect(screen.queryByLabelText('Password')).toBeNull();
  });

  it('the sign-in fields appear only after the box is ticked and Connect pressed', async () => {
    const { container } = renderConnect();
    await tickAndConnect();
    expect(container.querySelector('[data-connect-consent]')).toBeNull();
    expect(screen.getByLabelText('Membership number')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
  });

  it('the connect request carries the id of the consent recorded at the tap', async () => {
    mockApi.callConnectWhs.mockResolvedValue({ ok: false, error_code: 'eg_unavailable' });
    renderConnect();
    await tickAndConnect();
    fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' })); });
    expect(mockApi.callConnectWhs).toHaveBeenCalledTimes(1);
    const [, , consent] = mockApi.callConnectWhs.mock.calls[0];
    expect(consent).toEqual({ consent_id: 'c-1' });
    expect(mockApi.recordConsent).toHaveBeenCalledTimes(1);
    expect(mockApi.recordConsent.mock.invocationCallOrder[0]).toBeLessThan(mockApi.callConnectWhs.mock.invocationCallOrder[0]);
  });

  it('a server refusal of the consent returns to the consent screen, unticked', async () => {
    mockApi.callConnectWhs.mockResolvedValue({ ok: false, error_code: 'consent_required' });
    const { container } = renderConnect();
    await tickAndConnect();
    fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' })); });
    expect(container.querySelector('[data-connect-consent]')).not.toBeNull();
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
  });

  it('"Sign in again" on a live connection opens on the sign-in screen and sends no consent', async () => {
    mockApi.callConnectWhs.mockResolvedValue({ ok: false, error_code: 'eg_unavailable' });
    const { container } = renderConnect({ reauth: { onExit: () => {} } });
    expect(container.querySelector('[data-connect-consent]')).toBeNull();
    fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' })); });
    expect(mockApi.callConnectWhs.mock.calls[0][2]).toBeNull();
    expect(mockApi.fetchConsentDocuments).not.toHaveBeenCalled();
  });
});
