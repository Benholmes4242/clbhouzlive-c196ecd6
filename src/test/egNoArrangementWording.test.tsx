/** Ben's ruling, 15 Dec 2026: a country is available now or not available yet, nothing else.
 * No flag, group, ordering or line in the handicap connection flow may imply an arrangement
 * with a body clbhouz has not signed with. Joining a list and being told is all that happens. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CountryScreen } from '@/components/profile/handicap/whs/connect/CountryScreen';
import { WelcomeHandicap } from '@/features/onboarding/WelcomeHandicap';
import { WHS_COUNTRIES } from '@/lib/whs/whsCountries';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: vi.fn(() => ({ select: () => ({ eq: () => Promise.resolve({ data: [], error: null }) }) })),
  rpc: vi.fn(() => Promise.resolve({ data: {}, error: null })),
} }));

const wrap = (ui: React.ReactElement) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);
const notYet = WHS_COUNTRIES.filter(c => !c.supported);
const FLOW = [
  'src/lib/whs/whsCountries.ts',
  'src/components/profile/handicap/whs/connect/CountryScreen.tsx',
  'src/components/profile/handicap/whs/connect/ComingSoonScreen.tsx',
  'src/features/onboarding/WelcomeHandicap.tsx',
  'src/locales/en/auth.json',
  'src/components/profile/handicap/whs/connect/EmptyStateScreen.tsx',
];

describe('handicap bodies: available now or not available yet, nothing implied', () => {
  it('a country carries no status beyond supported', () => {
    const allowed = new Set(['id', 'name', 'iso', 'body', 'pickerBody', 'bodyShort', 'supported']);
    for (const c of WHS_COUNTRIES) for (const key of Object.keys(c)) expect(allowed.has(key), `${c.id}.${key}`).toBe(true);
  });
  it('the not-available list is in catalogue order, with no country listed ahead of another', () => {
    const { container } = wrap(<CountryScreen onSelect={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Show all/ }));
    const ids = Array.from(container.querySelectorAll('[data-country-row]')).map(el => el.getAttribute('data-country-row'));
    expect(ids).toEqual(notYet.map(c => c.id));
  });
  it('first sign-in lists only what can be connected now, in one group', async () => {
    const { container } = wrap(<WelcomeHandicap userId="member" connectCountryId={null} onOpenConnect={vi.fn()} onConnected={vi.fn()} />);
    for (const c of WHS_COUNTRIES.filter(x => x.supported)) expect(await screen.findByRole('button', { name: c.name })).toBeTruthy();
    for (const c of notYet) expect(screen.queryByRole('button', { name: c.name })).toBeNull();
    expect(container.querySelectorAll('.welcome-group-label')).toHaveLength(1);
  });
  it.each(FLOW)('%s says nothing of an agreement, a partnership or records being opened', (file) => {
    expect(readFileSync(file, 'utf8')).not.toMatch(/partnership|agreed|coming soon|opened|open now|not open yet|straight from|on the way/i);
  });
});
