import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CountryScreen } from '@/components/profile/handicap/whs/connect/CountryScreen';
import { ComingSoonScreen } from '@/components/profile/handicap/whs/connect/ComingSoonScreen';
import { WHS_COUNTRIES } from '@/lib/whs/whsCountries';
import { WelcomeHandicap } from '@/features/onboarding/WelcomeHandicap';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
const st = vi.hoisted(() => ({ joined: [] as string[], fail: false, counts: {} as Record<string, number>, upsert: vi.fn(), del: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: vi.fn(() => ({
    select: () => ({ eq: () => Promise.resolve({ data: st.joined.map(country_id => ({ country_id })), error: null }) }),
    upsert: (row: { country_id: string }) => { st.upsert(row); if (!st.fail) st.joined.push(row.country_id); return Promise.resolve({ error: st.fail ? { code: '500', message: 'no' } : null }); },
    delete: () => ({ eq: () => ({ eq: (_c: string, id: string) => { st.del(id); st.joined = st.joined.filter(j => j !== id); return Promise.resolve({ error: null }); } }) }),
  })),
  rpc: vi.fn(() => Promise.resolve({ data: st.counts, error: null })),
} }));

const ireland = WHS_COUNTRIES.find(c => c.id === 'ie') ?? WHS_COUNTRIES.find(c => !c.supported)!;
const wrap = (ui: React.ReactElement) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>{ui}</QueryClientProvider>);
const row = (container: HTMLElement) => container.querySelector(`[data-country-row="${ireland.id}"]`) as HTMLElement | null;
beforeEach(() => { vi.clearAllMocks(); Object.assign(st, { joined: [], fail: false, counts: {} }); });

describe('Brief 77B waiting list', () => {
  it('(a) a row tap joins and opens the confirmation; a second tap does not leave', async () => {
    const onWaitlist = vi.fn();
    const { container } = wrap(<CountryScreen onSelect={vi.fn()} onWaitlist={onWaitlist} />);
    fireEvent.click(screen.getByRole('button', { name: /Show all/ }));
    await waitFor(() => expect(row(container)).not.toBeNull());
    fireEvent.click(row(container)!);
    await waitFor(() => expect(onWaitlist).toHaveBeenCalledWith(ireland, true));
    expect(st.upsert).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(row(container)!.querySelector('[data-waitlist-pill="on"]')).not.toBeNull());
    fireEvent.click(row(container)!);
    await waitFor(() => expect(onWaitlist).toHaveBeenCalledTimes(2));
    expect(onWaitlist).toHaveBeenLastCalledWith(ireland, false);
    expect(st.del).not.toHaveBeenCalled();
    expect(st.upsert).toHaveBeenCalledTimes(1);
  });
  it('(b) a failed insert shows the inline retry line and no confirmation', async () => {
    st.fail = true;
    const onWaitlist = vi.fn();
    const { container } = wrap(<CountryScreen onSelect={vi.fn()} onWaitlist={onWaitlist} />);
    fireEvent.click(screen.getByRole('button', { name: /Show all/ }));
    fireEvent.click(row(container)!);
    await waitFor(() => expect(row(container)!.querySelector('[data-join-error]')).not.toBeNull());
    expect(row(container)!.querySelector('[data-waitlist-pill="join"]')).not.toBeNull();
    expect(onWaitlist).not.toHaveBeenCalled();
  });
  it('(c) Leave calls leave and returns to the list', async () => {
    st.joined = [ireland.id];
    const onLeft = vi.fn();
    const { container } = wrap(<ComingSoonScreen country={ireland} onChangeCountry={vi.fn()} onLeft={onLeft} />);
    fireEvent.click(container.querySelector('[data-waitlist-leave]')!);
    expect(onLeft).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(st.del).toHaveBeenCalledWith(ireland.id));
  });
  it('(d) the count tile is hidden when the RPC omits the country', async () => {
    const { container, unmount } = wrap(<ComingSoonScreen country={ireland} onChangeCountry={vi.fn()} />);
    await waitFor(() => expect(container.querySelectorAll('[data-coming-tiles] .ov48-tile')).toHaveLength(1));
    expect(container.querySelector('[data-hybrid-tile="waiting"]')).toBeNull();
    unmount();
    st.counts = { [ireland.id]: 24 };
    const second = wrap(<ComingSoonScreen country={ireland} onChangeCountry={vi.fn()} />);
    await waitFor(() => expect(second.container.querySelector('[data-hybrid-tile="waiting"]')).not.toBeNull());
  });
  it('(e) the England card renders both who-it-is-for columns', () => {
    const { container } = wrap(<CountryScreen onSelect={vi.fn()} />);
    const card = container.querySelector('[data-country-live="gb-eng"]');
    expect(card?.querySelectorAll('[data-country-who] > div')).toHaveLength(2);
  });
  it('(f) onboarding: a second tap on a joined row never calls leave()', async () => {
    const agreed = WHS_COUNTRIES.find(c => !c.supported && c.comingSoon)!;
    wrap(<WelcomeHandicap userId="member" connectCountryId={null} onOpenConnect={vi.fn()} onConnected={vi.fn()} />);
    const button = await screen.findByRole('button', { name: agreed.name });
    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'));
    expect(st.upsert).toHaveBeenCalledTimes(1);
    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'));
    expect(st.del).not.toHaveBeenCalled();
    expect(st.upsert).toHaveBeenCalledTimes(1);
  });
});
