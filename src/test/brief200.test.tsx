/** Brief 200 — Edit business, Profile tab redesign (phase 2). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { hoursSummary, mainButtonFoot, socialMarks } from '@/components/business/editor/profileTabRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
type Hours = Record<string, { open: string; close: string; closed: boolean }>;
type Funnel = { isSuccess: boolean; isLoading?: boolean; isError?: boolean; data?: { opened: { value: number }; tapped: { value: number } } };
const fx = vi.hoisted(() => ({
  business: {} as Record<string, unknown> | null,
  loading: false, error: null as Error | null, refetch: vi.fn(),
  role: 'owner', rows: 1, update: vi.fn(), wait: null as Promise<void> | null,
  funnel: { isSuccess: false } as Funnel, funnelArgs: vi.fn(),
  maps: [] as { removed: boolean }[], mapProps: vi.fn(),
}));
const day = (open: string, close: string, closed = false) => ({ open, close, closed });
const week = (weekday: [string, string], sat: [string, string] | null, sun: [string, string] | null): Hours => ({
  Mon: day(...weekday), Tue: day(...weekday), Wed: day(...weekday), Thu: day(...weekday), Fri: day(...weekday),
  Sat: sat ? day(...sat) : day('08:00', '18:00', true), Sun: sun ? day(...sun) : day('08:00', '18:00', true),
});
const base = () => ({ id: 'b1', name: 'Fairway Coffee', category: 'Restaurant / Cafe', country: 'England', is_verified: false, club_id: null as string | null, description: '', founded_year: null as number | null, address_label: '', address_line1: '', city: 'Sevenoaks', location: '', lat: null as number | null, lng: null as number | null, phone: '', email: '', website: '', booking_url: '', primary_action: null as string | null, show_opening_hours: false, opening_hours: null as Hours | null, amenities: [] as string[], social_links: {} as Record<string, string>, logo_url: null as string | null, cover_image_url: null as string | null });
const complete = () => ({ ...base(), name: 'Westerham Golf Club', category: 'Golf Club', city: 'Westerham', is_verified: true, logo_url: '/logo.jpg', cover_image_url: '/cover.jpg', description: 'A club.', founded_year: 1998, address_label: 'Valence Park, Westerham', lat: 51.27, lng: 0.07, phone: '+441959567100', website: 'https://westerhamgc.co.uk', primary_action: 'call', show_opening_hours: true, opening_hours: week(['07:30', '19:00'], ['07:30', '19:00'], ['08:00', '17:00']) });
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ update: (payload: unknown) => { fx.update(payload); return { eq: () => ({ select: async () => { if (fx.wait) await fx.wait; return { data: Array.from({ length: fx.rows }, () => ({ id: 'b1' })), error: null }; } }) }; } }) } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: fx.loading ? undefined : fx.business ?? undefined, isLoading: fx.loading, error: fx.error, refetch: fx.refetch }) }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: { role: fx.role, canViewInsights: true }, isLoading: false }) }));
vi.mock('@/hooks/useBusinessInsightsFunnel', () => ({ useBusinessInsightsFunnel: (id: string, days: number) => { fx.funnelArgs(id, days); return fx.funnel; } }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessImageUpload', () => ({ useBusinessImageUpload: () => ({ uploadLogo: vi.fn(), uploadCover: vi.fn(), removeLogo: vi.fn(), removeCover: vi.fn() }) }));
vi.mock('@/components/business/RequestAccessModal', () => ({ RequestAccessModal: () => null }));
vi.mock('@/components/business/RequestClubModal', () => ({ RequestClubModal: () => null }));
vi.mock('@/components/map/MapPreview', () => ({ MapPreview: (props: unknown) => { fx.mapProps(props); return <div data-testid="map-preview" />; } }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn(), warning: vi.fn() }) }));
vi.mock('@/config/maps', () => ({ MAP_CONFIG: { TOKEN: 'token', STYLE_URL: 'style' }, applyClbhouzMapStyle: vi.fn() }));
vi.mock('mapbox-gl/dist/mapbox-gl.css', () => ({}));
vi.mock('mapbox-gl', () => {
  class Map { removed = false; constructor() { fx.maps.push(this); } on() { return this; } once() { return this; } addControl() { return this; } resize() { return this; } flyTo() { return this; } remove() { this.removed = true; } }
  class Marker { setLngLat() { return this; } addTo() { return this; } on() { return this; } getLngLat() { return { lat: 0, lng: 0 }; } }
  class NavigationControl {}
  const api = { Map, Marker, NavigationControl, accessToken: '' };
  return { default: api, ...api };
});
import BusinessProfileEditor from '@/pages/BusinessProfileEditor';
import { PinDropModal } from '@/components/business/PinDropModal';

const Where = () => <div data-testid="where">{useLocation().pathname}</div>;
const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/business/b1/edit']}><Routes><Route path="/business/:id/edit" element={<BusinessProfileEditor />} /><Route path="*" element={<Where />} /></Routes></MemoryRouter></QueryClientProvider>);
const funnel = (opened: number, tapped: number): Funnel => ({ isSuccess: true, data: { opened: { value: opened }, tapped: { value: tapped } } });
const rowOf = (label: string) => screen.getByText(label, { selector: '.ep-row-label' }).closest('.ep-row') as HTMLElement;
const card = () => screen.getByTestId('be2-completion');
const line = () => screen.queryByTestId('be2-funnel');
const src = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

beforeEach(() => { fx.business = base(); fx.loading = false; fx.error = null; fx.role = 'owner'; fx.rows = 1; fx.wait = null; fx.funnel = { isSuccess: false }; fx.update.mockClear(); fx.refetch.mockClear(); fx.funnelArgs.mockClear(); fx.mapProps.mockClear(); fx.maps.length = 0; vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ features: [] }) }))); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('§1 What golfers see', () => {
  it('leads the page with the group label and drops the small text inside the card', () => {
    const view = mount();
    const labels = [...view.container.querySelectorAll('.ep-group')].map(node => node.textContent);
    expect(labels).toEqual(['What golfers see', 'Business', 'Where', 'Contact', 'On your profile', 'Links']);
    expect(view.container.querySelector('.be2-top')?.textContent).not.toContain('What golfers see');
    expect(view.container.querySelector('.be2-preview small')).toBeNull();
  });
  it('cover chip reads Add cover with none and Change cover with one', () => {
    const a = mount(); expect(a.container.querySelector('.be2-cover-chip')?.textContent).toBe('Add cover'); expect(a.container.querySelector('.be2-cover img')).toBeNull(); cleanup();
    fx.business!.cover_image_url = '/cover.jpg'; const b = mount();
    expect(b.container.querySelector('.be2-cover-chip')?.textContent).toBe('Change cover');
    expect(screen.getByRole('button', { name: 'Change cover' })).toBeInTheDocument();
    expect(b.container.querySelector('.be2-cover img')?.getAttribute('src')).toBe('/cover.jpg');
  });
  it('draws the first letter with no logo and the photo with one', () => {
    const a = mount(); expect(a.container.querySelector('.be2-logo-face b')?.textContent).toBe('F'); expect(a.container.querySelector('.be2-logo img')).toBeNull(); cleanup();
    fx.business!.logo_url = '/logo.jpg'; const b = mount();
    expect(b.container.querySelector('.be2-logo-face')).toBeNull(); expect(b.container.querySelector('.be2-logo img')).not.toBeNull();
  });
  it('badge is a 13px Plus with no logo and a 12px Pencil with one', () => {
    const a = mount(); const plus = a.container.querySelector('.be2-plus svg'); expect(plus?.getAttribute('class')).toContain('lucide-plus'); expect(plus?.getAttribute('width')).toBe('13'); cleanup();
    fx.business!.logo_url = '/logo.jpg'; const b = mount(); const pencil = b.container.querySelector('.be2-plus svg');
    expect(pencil?.getAttribute('class')).toContain('lucide-pencil'); expect(pencil?.getAttribute('width')).toBe('12');
  });
  it('shows the verified tick after the name only when verified', () => {
    const a = mount(); expect(a.container.querySelector('.be2-name .verified-badge')).toBeNull(); expect(a.container.querySelector('.be2-name')?.textContent).toBe('Fairway Coffee'); cleanup();
    fx.business!.is_verified = true; const b = mount();
    const name = b.container.querySelector('.be2-name') as HTMLElement;
    expect(name.querySelector('.verified-badge')?.getAttribute('aria-label')).toBe('Verified');
    expect(name.querySelector('.verified-badge')?.previousElementSibling?.textContent).toBe('Fairway Coffee');
  });
  it('prints category and town on the line under the name', () => {
    const view = mount(); expect(view.container.querySelector('.be2-line')?.textContent).toBe('Restaurant / Cafe · Sevenoaks');
  });
  it('shows Follow alone with no main button, and the main button before Follow with one', () => {
    const a = mount(); expect([...a.container.querySelectorAll('.be2-preview > span')].map(n => n.textContent)).toEqual(['Follow']); cleanup();
    fx.business = { ...base(), website: 'https://fairway.coffee', primary_action: 'website' }; const b = mount();
    expect([...b.container.querySelectorAll('.be2-preview > span')].map(n => n.className)).toEqual(['be2-action', 'be2-follow']);
    expect(b.container.querySelector('.be2-action')?.textContent).toBe('Website');
  });
});

describe('§2 strength card', () => {
  it('reads the existing funnel for this business over 30 days', () => { mount(); expect(fx.funnelArgs).toHaveBeenCalledWith('b1', 30); });
  it('new business: 8 things left, 0 of 8, no bar done, eight chips', () => {
    mount();
    expect(within(card()).getByRole('heading').textContent).toBe('8 things left');
    expect(card().querySelector('.be2-count')?.textContent).toBe('0 of 8');
    expect([...card().querySelectorAll('.be2-bars i')].map(bar => bar.getAttribute('data-done'))).toEqual(Array(8).fill('false'));
    expect(card().querySelectorAll('.be2-chips button')).toHaveLength(8);
    expect(card().querySelector('.be2-insights')).toBeNull();
  });
  it('marks bars in checklist order and counts what is done', () => {
    fx.business = { ...base(), logo_url: '/l.jpg', description: 'About', founded_year: 2025, address_label: '60 Cannon Street, London', lat: 51.5, lng: -0.09, website: 'https://clbhouz.co.uk' }; mount();
    expect(within(card()).getByRole('heading').textContent).toBe('3 things left');
    expect(card().querySelector('.be2-count')?.textContent).toBe('5 of 8');
    expect([...card().querySelectorAll('.be2-bars i')].map(bar => bar.getAttribute('data-done'))).toEqual(['true', 'false', 'true', 'true', 'true', 'false', 'true', 'false']);
    expect([...card().querySelectorAll('.be2-chips button')].map(chip => chip.textContent)).toEqual(['Add a cover', 'Add a phone number', 'Show your hours']);
  });
  it('one left reads 1 thing left', () => {
    fx.business = { ...complete(), cover_image_url: null }; mount();
    expect(within(card()).getByRole('heading').textContent).toBe('1 thing left'); expect(card().querySelector('.be2-count')?.textContent).toBe('7 of 8');
  });
  it('opened and tapped: both figures in bold', () => {
    fx.business = { ...base(), website: 'https://fairway.coffee', primary_action: 'website' }; fx.funnel = funnel(22, 4); mount();
    expect(line()?.textContent).toBe('22 golfers opened your profile in the last 30 days, and 4 tapped a button.');
    expect([...line()!.querySelectorAll('b')].map(b => b.textContent)).toEqual(['22 golfers', '4']);
  });
  it('one golfer is singular and thousands are grouped', () => {
    fx.business = { ...base(), website: 'https://fairway.coffee', primary_action: 'website' }; fx.funnel = funnel(1, 1); mount();
    expect(line()?.textContent).toBe('1 golfer opened your profile in the last 30 days, and 1 tapped a button.'); cleanup();
    fx.funnel = funnel(1234, 1050); mount();
    expect([...line()!.querySelectorAll('b')].map(b => b.textContent)).toEqual(['1,234 golfers', '1,050']);
  });
  it('tapped 0 with a main button reads none', () => {
    fx.business = { ...base(), website: 'https://fairway.coffee', primary_action: 'website' }; fx.funnel = funnel(41, 0); mount();
    expect(line()?.textContent).toBe('41 golfers opened your profile in the last 30 days, and none tapped a button.');
    expect(line()!.querySelectorAll('b')[1].textContent).toBe('none');
  });
  it('tapped 0 with no main button says why', () => {
    fx.funnel = funnel(41, 0); mount();
    expect(line()?.textContent).toBe('41 golfers opened your profile in the last 30 days, and none tapped a button: there is no main button yet.');
  });
  it.each([
    ['opened 0', funnel(0, 0)],
    ['still loading', { isSuccess: false, isLoading: true } as Funnel],
    ['a failed read', { isSuccess: false, isError: true } as Funnel],
  ])('%s keeps the plain line', (_name, state) => {
    fx.funnel = state; mount();
    expect(line()?.textContent).toBe('Golfers act on a profile they can trust.'); expect(line()!.querySelector('b')).toBeNull();
  });
  it('complete: the card stays with all bars white, the funnel line, See Insights and no chips', () => {
    fx.business = complete(); fx.funnel = funnel(63, 11); mount();
    expect(within(card()).getByRole('heading').textContent).toBe('Your profile is complete');
    expect(card().querySelector('.be2-count')?.textContent).toBe('8 of 8');
    expect([...card().querySelectorAll('.be2-bars i')].map(bar => bar.getAttribute('data-done'))).toEqual(Array(8).fill('true'));
    expect(line()?.textContent).toBe('63 golfers opened your profile in the last 30 days, and 11 tapped a button.');
    expect(card().querySelector('.be2-chips')).toBeNull();
    fireEvent.click(within(card()).getByRole('button', { name: 'See Insights' }));
    expect(screen.getByTestId('where').textContent).toBe('/business/b1/insights');
  });
  it('complete with nobody having opened it: no line at all', () => {
    fx.business = complete(); fx.funnel = funnel(0, 0); mount();
    expect(line()).toBeNull(); expect(within(card()).getByRole('button', { name: 'See Insights' })).toBeInTheDocument();
  });
});

describe('§3 Business rows', () => {
  it('read-only rows end with a 12px lock and their reason; editable rows with a 16px chevron', () => {
    fx.role = 'editor'; mount();
    for (const [label, reason] of [['Name', 'Owners and admins only'], ['Category', 'Set when created']]) {
      const row = rowOf(label); const lock = row.querySelector('svg.lucide-lock');
      expect(lock?.getAttribute('width')).toBe('12'); expect(row.querySelector('svg.lucide-chevron-right')).toBeNull();
      expect(row.querySelector('.be2-reason')?.textContent).toBe(reason); expect(row.tagName).toBe('DIV');
    }
    for (const label of ['About', 'Established']) {
      const row = rowOf(label); expect(row.querySelector('svg.lucide-lock')).toBeNull();
      expect(row.querySelector('svg.lucide-chevron-right')?.getAttribute('width')).toBe('16');
    }
  });
  it('an owner of an unlinked business can open Name; a club-linked Name is locked', () => {
    mount(); expect(rowOf('Name').tagName).toBe('BUTTON'); expect(rowOf('Name').querySelector('svg.lucide-lock')).toBeNull(); cleanup();
    fx.business!.club_id = 'c1'; mount();
    expect(rowOf('Name').querySelector('.be2-reason')?.textContent).toBe('From your club'); expect(rowOf('Name').querySelector('svg.lucide-lock')).not.toBeNull();
  });
});

describe('§4 Where', () => {
  it('with a pin: the map leads the card, Move pin opens Drop a pin, and there is no Map pin row', async () => {
    fx.business = { ...base(), address_label: '60 Cannon Street, London EC4N 6NP', lat: 51.51, lng: -0.09 }; const view = mount();
    const map = screen.getByTestId('be3-pinmap');
    expect(map.getAttribute('data-pin')).toBe('true');
    expect(map.parentElement?.firstElementChild).toBe(map); expect(map.nextElementSibling).toBe(rowOf('Address'));
    expect(fx.mapProps).toHaveBeenCalledWith(expect.objectContaining({ lat: 51.51, lng: -0.09, height: 120, markerColor: '#F8FAFC', interactive: false, showExpandButton: false }));
    expect(screen.queryByText('Map pin')).toBeNull();
    expect(view.container.querySelector('.be3-groups .be-gfoot')?.textContent).toBe('Golfers get directions to this pin.');
    fireEvent.click(within(map).getByRole('button', { name: 'Move pin' }));
    expect(await screen.findByTestId('pin-drop-modal')).toBeInTheDocument();
  });
  it('zero coordinates are a pin', () => {
    fx.business = { ...base(), address_label: 'Null Island', lat: 0, lng: 0 }; mount();
    expect(screen.getByTestId('be3-pinmap').getAttribute('data-pin')).toBe('true');
  });
  it('without a pin: the panel says so and Place your pin opens Drop a pin', async () => {
    const view = mount(); const panel = screen.getByTestId('be3-pinmap');
    expect(panel.getAttribute('data-pin')).toBe('false'); expect(panel.textContent).toBe('No pin yetPlace your pin');
    expect(fx.mapProps).not.toHaveBeenCalled(); expect(screen.queryByText('Map pin')).toBeNull();
    expect(panel.nextElementSibling).toBe(rowOf('Address'));
    expect(view.container.querySelector('.be3-groups .be-gfoot')?.textContent).toBe('Golfers get directions once your pin is placed.');
    fireEvent.click(within(panel).getByRole('button', { name: 'Place your pin' }));
    expect(await screen.findByTestId('pin-drop-modal')).toBeInTheDocument();
  });
});

describe('§6 On your profile', () => {
  it('summarises hours by runs of equal days, single days and closed runs', () => {
    expect(hoursSummary(week(['07:30', '19:00'], ['07:30', '19:00'], ['08:00', '17:00']), true)).toBe('Mon–Sat 07:30–19:00 · Sun 08:00–17:00');
    expect(hoursSummary(week(['08:00', '18:00'], ['08:00', '18:00'], null), true)).toBe('Mon–Sat 08:00–18:00 · Sun closed');
    expect(hoursSummary(week(['09:00', '17:00'], null, null), true)).toBe('Mon–Fri 09:00–17:00 · Sat–Sun closed');
    const split = week(['09:00', '17:00'], ['10:00', '16:00'], ['10:00', '16:00']); split.Wed = day('09:00', '13:00'); split.Mon = day('09:00', '17:00', true);
    expect(hoursSummary(split, true)).toBe('Mon closed · Tue 09:00–17:00 · Wed 09:00–13:00 · Thu–Fri 09:00–17:00 · Sat–Sun 10:00–16:00');
    expect(hoursSummary(week(['08:00', '18:00'], ['08:00', '18:00'], ['08:00', '18:00']), true)).toBe('Mon–Sun 08:00–18:00');
  });
  it('is Hidden when not shown or when no day is open', () => {
    expect(hoursSummary(week(['08:00', '18:00'], null, null), false)).toBeNull();
    const shut = week(['08:00', '18:00'], null, null); for (const key of Object.keys(shut)) shut[key].closed = true;
    expect(hoursSummary(shut, true)).toBeNull();
    mount(); const value = rowOf('Hours').querySelector('.ep-row-value') as HTMLElement;
    expect(value.textContent).toBe('Hidden'); expect(value.className).toContain('ph');
  });
  it('the Hours row prints the summary on up to two lines', () => {
    fx.business = complete(); mount(); const value = rowOf('Hours').querySelector('.ep-row-value') as HTMLElement;
    expect(value.textContent).toBe('Mon–Sat 07:30–19:00 · Sun 08:00–17:00'); expect(value.className).toContain('two'); expect(value.className).not.toContain('ph');
  });
  it('facilities read None yet, or the chosen tags as pills in the order chosen', () => {
    mount(); expect(rowOf('Facilities').querySelector('.ep-row-value')?.textContent).toBe('None yet'); expect(rowOf('Facilities').querySelector('.be4-tags')).toBeNull(); cleanup();
    fx.business = { ...base(), amenities: ['Parking', 'Takeaway', 'Outdoor seating'] }; mount();
    expect([...rowOf('Facilities').querySelectorAll('.be4-tags i')].map(tag => tag.textContent)).toEqual(['Parking', 'Takeaway', 'Outdoor seating']);
  });
  it('foot line: add a contact first when the business has none', () => {
    expect(mainButtonFoot(false, {})).toBe('Add a phone, email or website to give golfers a main button.');
    mount(); expect(screen.getByTestId('be4-main-foot').textContent).toBe('Add a phone, email or website to give golfers a main button.');
  });
  it('foot line: choose a main button once a phone, email or website exists', () => {
    for (const contact of [{ phone: '1' }, { email: 'a@b.co' }, { website: 'x.co' }]) expect(mainButtonFoot(false, contact)).toBe('Choose a main button so golfers have one thing to tap.');
    fx.business = { ...base(), email: 'hello@fairway.coffee' }; mount();
    expect(screen.getByTestId('be4-main-foot').textContent).toBe('Choose a main button so golfers have one thing to tap.');
  });
  it('no foot line once there is a main button', () => {
    expect(mainButtonFoot(true, {})).toBeNull();
    fx.business = { ...base(), website: 'https://fairway.coffee', primary_action: 'website' }; mount();
    expect(screen.queryByTestId('be4-main-foot')).toBeNull(); expect(rowOf('Main button').querySelector('.ep-row-value')?.textContent).toBe('Website');
  });
});

describe('§7 Links', () => {
  it('none linked keeps the placeholder', () => {
    mount(); const value = rowOf('Socials').querySelector('.ep-row-value') as HTMLElement;
    expect(value.textContent).toBe('Add Instagram, X and more'); expect(value.className).toContain('ph'); expect(value.querySelector('i')).toBeNull();
  });
  it('draws one square per linked network in the fixed order, then the count', () => {
    expect(socialMarks({ facebook: 'f', youtube: 'y', twitter: 'x', tiktok: 't', instagram: 'i' })).toEqual(['IG', 'TT', 'X', 'YT', 'f']);
    expect(socialMarks({ facebook: 'f', youtube: '', twitter: ' ', tiktok: '', instagram: 'i' })).toEqual(['IG', 'f']);
    fx.business = { ...base(), social_links: { facebook: 'facebook.com/fairway', instagram: 'fairway' } }; mount();
    const value = rowOf('Socials').querySelector('.be4-socs') as HTMLElement;
    expect([...value.querySelectorAll('i')].map(mark => mark.textContent)).toEqual(['IG', 'f']);
    expect(value.querySelector('small')?.textContent).toBe('2 linked'); expect(value.lastElementChild?.tagName).toBe('SMALL');
  });
});

describe('§8 save line', () => {
  const status = () => document.querySelector('.be2-saved') as HTMLElement;
  const saveFacilities = () => { fireEvent.click(rowOf('Facilities')); fireEvent.click(screen.getByRole('button', { name: 'Done' })); };
  it('sits after the last group and reads All changes saved with its dot', () => {
    const view = mount(); expect(status().textContent).toBe('All changes saved'); expect(status().getAttribute('data-state')).toBe('saved'); expect(status().querySelector('i')).not.toBeNull();
    const groups = view.container.querySelector('.be4-groups') as HTMLElement;
    expect(groups.compareDocumentPosition(status()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('reads Saving… with no dot while a sheet writes, then saved again', async () => {
    let finish: () => void = () => {}; fx.wait = new Promise<void>(done => { finish = done; }); mount(); saveFacilities();
    await waitFor(() => expect(status().textContent).toBe('Saving…')); expect(status().querySelector('i')).toBeNull(); expect(status().getAttribute('data-state')).toBe('saving');
    finish(); await waitFor(() => expect(status().textContent).toBe('All changes saved'));
  });
  it('a refused save reads the error with no dot, keeps the sheet open, and a tap retries', async () => {
    fx.rows = 0; mount(); saveFacilities();
    await waitFor(() => expect(status().textContent).toBe("Couldn't save. Try again.")); expect(status().getAttribute('data-state')).toBe('error'); expect(status().querySelector('i')).toBeNull();
    expect(screen.getByTestId('be4-profile-sheet')).toBeInTheDocument();
    fx.rows = 1; fireEvent.click(status());
    await waitFor(() => expect(fx.update).toHaveBeenCalledTimes(2)); await waitFor(() => expect(status().textContent).toBe('All changes saved'));
  });
  it('styles the line centred, 13px/600, error in #FF6B60', () => {
    const css = src('src/components/business/editor/business-edit.css');
    const rule = css.split('\n').find(row => row.startsWith('.be1-shell .be2-saved{')) ?? '';
    expect(rule).toContain('justify-content:center'); expect(rule).toContain('font-size:13px'); expect(rule).toContain('font-weight:600'); expect(rule).toContain('gap:7px');
    expect(css).toContain('.be1-shell .be2-saved[data-state=error]{color:#FF6B60}');
    expect(css).toContain('.be1-shell .be4-status .ep-saved{margin:20px 0 0}');
  });
});

describe('§9 sheets', () => {
  it('Main button has no Done, six options ending None, and choosing one saves and closes', async () => {
    fx.business = { ...base(), category: 'Other', email: 'hello@fairway.coffee' }; mount(); fireEvent.click(rowOf('Main button'));
    const sheet = screen.getByTestId('be4-profile-sheet');
    expect(sheet.querySelector('.bizc-sheet-done')).toBeNull();
    expect(sheet.querySelector('.be4-sub')?.textContent).toBe('The one button golfers see first on your profile.');
    const options = within(sheet).getAllByRole('radio');
    expect(options.map(option => option.querySelector('b')?.textContent)).toEqual(['Book', 'Call', 'Email', 'Website', 'Directions', 'None']);
    expect(options[0].querySelector('small')?.textContent).toBe('Coming soon');
    fireEvent.click(options[2]);
    await waitFor(() => expect(fx.update).toHaveBeenCalledExactlyOnceWith({ primary_action: 'email' }));
    await waitFor(() => expect(screen.queryByTestId('be4-profile-sheet')).toBeNull());
  });
  it('Hours keeps Done, and the copy button sits between the week and the helper', () => {
    mount(); fireEvent.click(rowOf('Hours')); const sheet = screen.getByTestId('be4-profile-sheet');
    expect(sheet.querySelector('.bizc-sheet-done')?.textContent).toBe('Done');
    expect(sheet.querySelector('.be4-hours')?.getAttribute('data-off')).toBe('true');
    fireEvent.click(within(sheet).getByRole('button', { name: /^Mon/ }));
    const copy = within(sheet).getByRole('button', { name: "Copy Monday's hours to every open day" });
    expect(copy.previousElementSibling?.className).toContain('be4-hours'); expect(copy.nextElementSibling?.textContent).toBe('Tap a day to change it.');
  });
});

describe('§10 Drop a pin, full screen', () => {
  it('is a full-screen layer on body, not the old dialog', async () => {
    render(<PinDropModal open onOpenChange={() => {}} onConfirm={() => {}} />);
    const layer = await screen.findByTestId('pin-drop-modal');
    expect(layer.parentElement).toBe(document.body); expect(layer.className).toBe('pind'); expect(layer.getAttribute('role')).toBe('dialog');
    expect(layer.querySelector('.pind-title')?.textContent).toBe('Drop a pin');
    const css = src('src/components/business/pin-drop.css');
    expect(css).toMatch(/\.pind\{position:fixed;inset:0;z-index:70;[^}]*background:#0B0B0D/);
    expect(src('src/components/business/PinDropModal.tsx')).not.toContain('@/components/ui/dialog');
  });
  it('carries the new placeholder, the location link and both footer lines', async () => {
    render(<PinDropModal open onOpenChange={() => {}} onConfirm={() => {}} />);
    const layer = await screen.findByTestId('pin-drop-modal');
    expect(within(layer).getByPlaceholderText('Search for a place or postcode')).toBeInTheDocument();
    expect(within(layer).getByRole('button', { name: 'Search' })).toBeDisabled();
    expect(within(layer).getByRole('button', { name: 'Use my current location' }).querySelector('svg')?.getAttribute('width')).toBe('14');
    const foot = layer.querySelector('.pind-foot') as HTMLElement;
    await waitFor(() => expect(foot.querySelector('b')?.textContent).toMatch(/^-?\d|Pinned location/));
    expect(foot.querySelector('span')?.textContent).toBe('Drag the pin onto your door');
    expect(within(foot).getByRole('button', { name: 'Use this location' })).toBeInTheDocument();
  });
  it('prints the address it will save and confirms it', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ features: [{ place_name: 'Garden Road, Bromley, BR1 3NE, United Kingdom' }] }) })));
    const confirm = vi.fn(); const change = vi.fn();
    render(<PinDropModal open onOpenChange={change} onConfirm={confirm} initialCenter={{ lat: 51.41, lng: 0.02 }} />);
    await waitFor(() => expect(screen.getByTestId('pin-drop-address').textContent).toBe('Garden Road, Bromley, BR1 3NE, United Kingdom'));
    fireEvent.click(screen.getByRole('button', { name: 'Use this location' }));
    expect(confirm).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ label: 'Garden Road, Bromley, BR1 3NE, United Kingdom', lat: 51.41, lng: 0.02, precision: 'pin' }));
    expect(change).toHaveBeenCalledWith(false);
  });
  it('Cancel and Escape close without saving; closed renders nothing', async () => {
    const change = vi.fn(); const confirm = vi.fn();
    const view = render(<PinDropModal open onOpenChange={change} onConfirm={confirm} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' })); expect(change).toHaveBeenCalledWith(false);
    change.mockClear(); fireEvent.keyDown(document, { key: 'Escape' }); expect(change).toHaveBeenCalledWith(false);
    expect(confirm).not.toHaveBeenCalled();
    view.rerender(<PinDropModal open={false} onOpenChange={change} onConfirm={confirm} />);
    expect(screen.queryByTestId('pin-drop-modal')).toBeNull();
  });
});

describe('§11 loading', () => {
  it('keeps the real header and tabs and draws the tab’s own shapes, with no spinner', () => {
    fx.loading = true; const view = mount();
    expect(view.container.querySelector('.ep-title')?.textContent).toBe('Edit business');
    expect(screen.getAllByRole('tab').map(tab => tab.textContent)).toEqual(['Profile', 'Settings']);
    const shell = screen.getByTestId('be-loading');
    const shape = (node: Element) => { const style = (node as HTMLElement).style; return [style.width, style.height, style.marginTop, style.borderRadius].join(' '); };
    expect([...shell.querySelectorAll('.be-sk')].map(shape)).toEqual([
      '30% 9px 0px 4px',
      '68px 68px 0px 23px', '55% 22px 10px 8px', '35% 13px 8px 8px', '96px 34px 0px 17px', '80px 34px 0px 17px',
      '40% 18px 0px 8px', '100% 4px 14px 2px', '85% 12px 14px 8px',
      '20% 9px 0px 4px',
      ...Array(4).fill(['26% 13px 0px 8px', '45% 13px 0px 8px']).flat(),
    ]);
    expect(shell.querySelector('.be-sk-cover')).not.toBeNull(); expect(shell.querySelectorAll('.ep-rows .ep-row')).toHaveLength(4);
    expect(view.container.querySelector('.animate-spin, [role="progressbar"]')).toBeNull();
    expect(src('src/pages/BusinessProfileEditor.tsx')).not.toContain('ManagePageSkeleton');
    const css = src('src/components/business/editor/business-edit.css');
    expect(css).toContain('.be-sk{display:block;background:rgba(255,255,255,.06)}'); expect(css).toContain('.be-sk-cover{height:120px;background:var(--ep-inset)}');
  });
});

describe('§12 failed load and not found', () => {
  it('failed load: a card under the header with Retry', () => {
    fx.business = null; fx.error = new Error('network'); const view = mount();
    expect(view.container.querySelector('.ep-title')?.textContent).toBe('Edit business'); expect(screen.getAllByRole('tab')).toHaveLength(2);
    const notice = screen.getByTestId('be-notice');
    expect(notice.getAttribute('data-kind')).toBe('failed');
    expect(within(notice).getByRole('heading').textContent).toBe("Couldn't load this business");
    expect(notice.querySelector('p')?.textContent).toBe('Check your connection and try again.');
    expect(within(notice).getAllByRole('button').map(button => button.textContent)).toEqual(['Retry']);
    fireEvent.click(within(notice).getByRole('button', { name: 'Retry' })); expect(fx.refetch).toHaveBeenCalledOnce();
  });
  it.each([
    ['the not-found sentinel', new Error('Business not found')],
    ['no row and no error', null],
  ])('not found (%s): a card with an outlined Go back', (_name, error) => {
    fx.business = null; fx.error = error; mount();
    const notice = screen.getByTestId('be-notice');
    expect(notice.getAttribute('data-kind')).toBe('not-found');
    expect(within(notice).getByRole('heading').textContent).toBe('Business not found');
    expect(notice.querySelector('p')?.textContent).toBe('This business may have been removed.');
    const buttons = within(notice).getAllByRole('button'); expect(buttons.map(button => button.textContent)).toEqual(['Go back']);
    expect(buttons[0].className).toContain('ghost');
  });
});
