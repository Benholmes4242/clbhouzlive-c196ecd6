/**
 * Brief 77F: every immersive connect stage puts ConnectBand first in its scroll
 * content, with no spacer above it and the top chrome floating (absolute).
 * Structure only; the canonical t mock returns defaultValue or ''.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const mockApi = vi.hoisted(() => {
  const state: { resolve: ((v: unknown) => void) | null } = { resolve: null };
  return { state, callConnectWhs: vi.fn(() => new Promise((r) => { state.resolve = r; })) };
});
vi.mock('@/lib/whs/api', () => ({ callConnectWhs: mockApi.callConnectWhs }));
// Phase 2 step 2 (16 Dec 2026): consent now sits before sign-in and is covered by whsConnectConsentFlow.test.tsx. It is given at once here so these checks still begin on the sign-in screen.
vi.mock('@/components/profile/handicap/whs/connect/ConsentScreen', async () => { const R = await import('react'); return { default: ({ onConsent }: { onConsent: (c: unknown) => void }) => { R.useLayoutEffect(() => { onConsent({ ticked_at: new Date().toISOString(), documents: [], statement: 'given in test' }); }, []); return null; } }; });
vi.mock('@/lib/whs/useSelectedCountry', () => ({ useSelectedCountry: () => ({ country: null, setCountryId: () => {} }) }));
vi.mock('@/lib/whs/hooks', () => ({
  useWhsConnection: () => ({ data: null }),
  whsKeys: { connection: (id: string) => ['whs-connection', id] },
  useHandicapHistory: () => ({ data: [], isFetching: false }),
  useScoringBreakdownAllCourses: () => ({ data: null }),
  useNemesisHoles: () => ({ data: [] }),
}));
vi.mock('@/components/profile/handicap/whs/connect/useImportedCounts', () => ({ useImportedCounts: () => ({ data: null, isFetching: false }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'u1' }, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ update: () => ({ eq: () => Promise.resolve({ error: null }) }) }) } }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => {} } }));

import { WhsConnectScreen, ConnectTopChrome } from '@/components/profile/handicap/whs/WhsConnectScreen';
import { ConnectBand, CONNECT_BAND_TOP } from '@/components/profile/handicap/whs/connect/ConnectBand';

afterEach(cleanup);

function mountPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><MemoryRouter><WhsConnectScreen layout="page" initialCountryId="gb-eng" completeOnSuccess={false} onConnected={vi.fn()} /></MemoryRouter></QueryClientProvider>);
}

/** Band is the first child of the scroll content, nothing but floating chrome precedes the scroller. */
function assertBandFirst(container: HTMLElement) {
  const band = container.querySelector('[data-connect-band="immersive"]') as HTMLElement;
  expect(band).not.toBeNull();
  const scroller = band.parentElement!.matches('[data-connect-intro]') ? band.parentElement!.parentElement! : band.parentElement!;
  const content = band.parentElement!;
  expect(content.firstElementChild).toBe(band);
  const wrapper = scroller.parentElement!;
  for (const el of Array.from(wrapper.children)) {
    if (el === scroller) break;
    expect((el as HTMLElement).style.position).toBe('absolute');
  }
  expect(container.querySelector('[data-connect-chrome-spacer],[data-testid="connect-done-spacer"]')).toBeNull();
  return band;
}

describe('Brief 77F connect band alignment', () => {
  it.each(['intro', 'country', 'form', 'comingSoon', 'sync', 'declined', 'done'])('%s top chrome floats (position absolute) on the immersive host', (s) => {
    const { container } = render(<MemoryRouter><ConnectTopChrome stage={s} title="Handicap" onBack={() => {}} immersive /></MemoryRouter>);
    expect((container.firstElementChild as HTMLElement).style.position).toBe('absolute');
    expect(container.querySelector('[data-testid="connect-done-spacer"]')).toBeNull();
  });

  it('form, sync and done put the band first with the intro band top, no spacer above', async () => {
    /* jsdom drops max()/env() styles, so the shared top is proven by every stage using
       the same immersive ConnectBand the intro uses; pixel tops come from the 390x844 run. */
    const introBand = render(<ConnectBand kicker="k" title="t" />).container.querySelector('[data-connect-band]')!;
    const introTop = introBand.getAttribute('data-connect-band');
    cleanup();
    expect(CONNECT_BAND_TOP).toContain('+ 18px');

    const { container } = mountPage();
    expect(assertBandFirst(container).getAttribute('data-connect-band')).toBe(introTop);
    fireEvent.change(screen.getByLabelText('Membership number'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Connect to England Golf' }));
    await screen.findByText('', { selector: '[data-step-state="current"] .connect-step-dot' });
    expect(assertBandFirst(container).getAttribute('data-connect-band')).toBe(introTop);
    await act(async () => { mockApi.state.resolve!({ ok: true, name: 'Sam Jones', handicap_index: 4.2, home_club: null }); });
    expect(assertBandFirst(container).getAttribute('data-connect-band')).toBe(introTop);
  });

  it('the host source holds no 77A spacer', () => {
    const src = readFileSync('src/components/profile/handicap/whs/WhsConnectScreen.tsx', 'utf8');
    expect(src).not.toContain('data-connect-chrome-spacer');
    expect(src).not.toContain('connect-done-spacer');
  });

  it('the You row reads "Your index goes here"', () => {
    const en = JSON.parse(readFileSync('src/locales/en/handicap.json', 'utf8'));
    const find = (o: Record<string, unknown>): unknown => { for (const [k, v] of Object.entries(o)) { if (k === 'seatYouLine') return v; if (v && typeof v === 'object') { const r = find(v as Record<string, unknown>); if (r !== undefined) return r; } } return undefined; };
    expect(find(en)).toBe('Your index goes here');
    expect(readFileSync('src/components/profile/handicap/whs/connect/EmptyStateScreen.tsx', 'utf8')).toContain("defaultValue: 'Your index goes here'");
  });
});
