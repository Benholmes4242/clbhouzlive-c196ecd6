/**
 * Phase 2, step 2 (16 Dec 2026): where consent sits in the connect flow.
 * After England is chosen and before any credential is typed. The real consent
 * screen is rendered; only the network read of the document versions is mocked.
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
}));
vi.mock('@/lib/whs/api', () => ({ callConnectWhs: mockApi.callConnectWhs, fetchConsentDocuments: mockApi.fetchConsentDocuments }));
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

async function tickAndContinue() {
  await screen.findByRole('button', { name: 'Privacy Policy' });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
}

beforeEach(() => {
  mockApi.callConnectWhs.mockReset();
  mockApi.fetchConsentDocuments.mockReset();
  mockApi.fetchConsentDocuments.mockResolvedValue(DOCS);
});
afterEach(cleanup);

describe('consent comes before sign-in', () => {
  it('after England is chosen the consent screen shows, with no credential field', async () => {
    const { container } = renderConnect();
    expect(container.querySelector('[data-connect-consent]')).not.toBeNull();
    expect(screen.queryByLabelText('Membership number')).toBeNull();
    expect(screen.queryByLabelText('Password')).toBeNull();
  });

  it('the sign-in fields appear only after the box is ticked and Continue pressed', async () => {
    const { container } = renderConnect();
    await tickAndContinue();
    expect(container.querySelector('[data-connect-consent]')).toBeNull();
    expect(screen.getByLabelText('Membership number')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
  });

  it('the connect request carries the versions shown and the tick time', async () => {
    mockApi.callConnectWhs.mockResolvedValue({ ok: false, error_code: 'eg_unavailable' });
    renderConnect();
    await tickAndContinue();
    fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' })); });
    expect(mockApi.callConnectWhs).toHaveBeenCalledTimes(1);
    const [, , consent] = mockApi.callConnectWhs.mock.calls[0];
    expect(consent.documents).toEqual(DOCS.map((d) => ({ slug: d.slug, version_id: d.version_id })));
    expect(Number.isFinite(Date.parse(consent.ticked_at))).toBe(true);
  });

  it('a server refusal of the consent returns to the consent screen, unticked', async () => {
    mockApi.callConnectWhs.mockResolvedValue({ ok: false, error_code: 'consent_documents_changed' });
    const { container } = renderConnect();
    await tickAndContinue();
    fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' })); });
    expect(container.querySelector('[data-connect-consent]')).not.toBeNull();
    await screen.findByRole('button', { name: 'Privacy Policy' });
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
