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
import { FaqSection } from '@/pages/gate/home/HomeSections';
import { copyFor } from '../../supabase/functions/notify-handicap-waitlist/selection';
import { CC_BODY_POSITIONS, CC_BODY_POSITION, ccBodyChip } from '@/features/admin/pages/cc3Rules';
import enHandicap from '@/locales/en/handicap.json';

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

  const BANNED = /partnership|agreed|coming (soon|next)|opened|\bopen\b|straight from|on the way|to follow|once it/i;
  it('the connect intro says one thing: join the list, if and when', () => {
    expect(enHandicap.whsConnect.intro.seatCountries).toBe('Join the list for your country and we\u2019ll let you know if and when it goes live.');
    const screenSource = readFileSync('src/components/profile/handicap/whs/connect/EmptyStateScreen.tsx', 'utf8');
    expect(screenSource).not.toMatch(/available now|more countries|connectReach/);
    expect(JSON.stringify(enHandicap.whsConnect.intro)).not.toMatch(/available now|more countries/);
  });
  it('the public homepage answer names England only and promises nothing', () => {
    const { container } = render(<FaqSection />);
    const button = [...container.querySelectorAll('.qa button')].find(x => x.textContent === 'Which handicap can I connect?') as HTMLElement;
    const answer = container.querySelector(`#${button.getAttribute('aria-controls')}`)?.textContent ?? '';
    expect(answer).toContain('if and when');
    expect(answer).not.toMatch(BANNED);
    for (const c of notYet) expect(answer, c.name).not.toContain(c.name);
  });
  it('the waiting-list notification and email say available, never open', () => {
    const copy = copyFor('gb-eng')!;
    expect(copy.title).toBe('England is now available on clbhouz');
    expect(copy.subject).toBe('England is now available on clbhouz');
    expect(`${copy.title} ${copy.subject} ${copy.message}`).not.toMatch(BANNED);
  });
  it.each(['en', 'en-XA', 'de', 'es', 'ja', 'ko'])('%s stores no line saying clbhouz connects to a body directly', (locale) => {
    expect(readFileSync(`src/locales/${locale}/handicap.json`, 'utf8')).not.toMatch(/governing body directly/i);
  });
  it('the first sign-in sheet keeps complete body names and drops only the apps line', async () => {
    wrap(<WelcomeHandicap userId="member" connectCountryId={null} onOpenConnect={vi.fn()} onConnected={vi.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: /more countries/ }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('[data-country-live="gb-eng"] .connect-country-live-name')?.textContent).toBe('England Golf');
    expect(dialog.querySelector('.connect-country-live-kicker')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Show all/ }));
    expect(dialog.querySelector('[data-country-row="fr"] .connect-country-copy span')?.textContent).toBe('Fédération Française de Golf');
    expect(dialog.querySelector('[data-country-row="pt"] .connect-country-copy span')?.textContent).toBe('Federação Portuguesa de Golfe');
    expect(dialog.querySelector('[data-country-row="es"] .connect-country-copy span')?.textContent).toBe('Federación Española de Golf');
  });
  it('the full-page list keeps its apps line while only the sheet wraps every body name', () => {
    const { container } = wrap(<CountryScreen onSelect={vi.fn()} />);
    expect(container.querySelector('.connect-country-live-kicker')?.textContent).toBe('England Golf · iGolf · iPlay');
    expect(readFileSync('src/styles/welcome.css', 'utf8')).toContain('.welcome-country-sheet .connect-country-copy b,.welcome-country-sheet .connect-country-row .connect-country-copy span{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}');
  });
  it('admin labels use one scale, England live and the five recorded conversations', () => {
    expect([...CC_BODY_POSITIONS]).toEqual(['NO CONTACT', 'IN CONVERSATION', 'AGREEMENT DRAFTED', 'SIGNED', 'LIVE']);
    for (const body of ['Scottish Golf', 'Golf Ireland', 'Wales Golf', 'USGA', 'FFGolf']) expect(ccBodyChip(body, false), body).toBe('IN CONVERSATION');
    expect(CC_BODY_POSITION['England Golf']).toBe('LIVE');
    expect(ccBodyChip('England Golf', false)).toBe('LIVE');
    expect(ccBodyChip('England Golf', true)).toBe('LIVE');
    expect(readFileSync('src/features/admin/pages/cc3Rules.ts', 'utf8')).not.toMatch(/IN TALKS|IN PLAY/);
  });
});
