/** Brief 199 — Edit business, Profile tab audit fixes (phase 1). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { socialHandle } from '@/components/business/editor/businessContactRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
type Hours = Record<string, { open: string; close: string; closed: boolean }>;
const fx = vi.hoisted(() => ({
  business: {} as Record<string, unknown>,
  role: 'owner', rows: 1, update: vi.fn(),
  maps: [] as { removed: boolean }[],
}));
const base = () => ({ id: 'b1', name: 'Sundridge Park Golf Club', category: 'Other', country: 'England', club_id: null as string | null, description: '', founded_year: null, address_label: '', address_line1: '', city: 'London', location: '', lat: null as number | null, lng: null as number | null, phone: '', email: '', website: '', booking_url: '', primary_action: null as string | null, show_opening_hours: false, opening_hours: null as Hours | null, amenities: [] as string[], social_links: {} as Record<string, string>, logo_url: null as string | null, cover_image_url: null as string | null });
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ update: (payload: unknown) => { fx.update(payload); return { eq: () => ({ select: async () => ({ data: Array.from({ length: fx.rows }, () => ({ id: 'b1' })), error: null }) }) }; } }) } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: fx.business, isLoading: false, error: null }) }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: { role: fx.role }, isLoading: false }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessImageUpload', () => ({ useBusinessImageUpload: () => ({ uploadLogo: vi.fn(), uploadCover: vi.fn(), removeLogo: vi.fn(), removeCover: vi.fn() }) }));
vi.mock('@/components/business/RequestAccessModal', () => ({ RequestAccessModal: () => null }));
vi.mock('@/components/business/RequestClubModal', () => ({ RequestClubModal: () => null }));
vi.mock('@/components/map/MapPreview', () => ({ MapPreview: () => <div /> }));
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

const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/business/b1/edit']}><Routes><Route path="/business/:id/edit" element={<BusinessProfileEditor />} /></Routes></MemoryRouter></QueryClientProvider>);
const open = (name: string) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${name} `) }));
const done = () => fireEvent.click(screen.getByRole('button', { name: 'Done' }));
const css = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');
const EDIT_CSS = 'src/components/business/editor/business-edit.css';
const WHERE_CSS = 'src/components/business/editor/business-where-contact.css';

beforeEach(() => { fx.business = base(); fx.role = 'owner'; fx.rows = 1; fx.update.mockClear(); fx.maps.length = 0; vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ features: [] }) }))); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); document.head.querySelectorAll('style[data-b199]').forEach(n => n.remove()); });

describe('§1 facility chips inside the portalled sheet', () => {
  it('declares the --be2-* set on .bizc-sheet-root with unchanged values', () => {
    const rule = css(EDIT_CSS).split('\n').find(line => line.includes('--be2-outline'));
    expect(rule?.startsWith('.be1-shell,.bizc-sheet-root{')).toBe(true);
    expect(rule).toContain('--be2-outline:rgba(255,255,255,.18)');
  });
  it('resolves --be2-outline under the sheet root the facilities sheet renders into', () => {
    const style = document.createElement('style'); style.dataset.b199 = ''; style.textContent = css(EDIT_CSS); document.head.appendChild(style);
    mount(); open('Facilities');
    const root = screen.getByTestId('be4-profile-sheet').closest('.bizc-sheet-root') as HTMLElement;
    expect(root.parentElement).toBe(document.body);
    expect(root.closest('.be1-shell')).toBeNull();
    expect(getComputedStyle(root).getPropertyValue('--be2-outline').trim()).toBe('rgba(255,255,255,.18)');
  });
});

describe('§2 pin modal', () => {
  it('builds the map once after the dialog mounts and removes it on close', async () => {
    const view = render(<PinDropModal open onOpenChange={() => {}} onConfirm={() => {}} />);
    await waitFor(() => expect(fx.maps).toHaveLength(1));
    view.rerender(<PinDropModal open onOpenChange={() => {}} onConfirm={() => {}} />);
    expect(fx.maps).toHaveLength(1);
    view.rerender(<PinDropModal open={false} onOpenChange={() => {}} onConfirm={() => {}} />);
    await waitFor(() => expect(fx.maps[0].removed).toBe(true));
  });
  it('Cancel closes without confirming', async () => {
    const change = vi.fn(); const confirm = vi.fn();
    render(<PinDropModal open onOpenChange={change} onConfirm={confirm} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(change).toHaveBeenCalledWith(false); expect(confirm).not.toHaveBeenCalled();
  });
  it('carries no amber in its source or rendered styles', async () => {
    const source = css('src/components/business/PinDropModal.tsx');
    for (const amber of ['#f59e0b', '#d97706', '#e8920f', '#F7931E', 'hsl(38']) expect(source.toLowerCase()).not.toContain(amber.toLowerCase());
    render(<PinDropModal open onOpenChange={() => {}} onConfirm={() => {}} />);
    const modal = await screen.findByTestId('pin-drop-modal');
    expect(modal.outerHTML).not.toMatch(/247,\s*147,\s*30|245,\s*158,\s*11|217,\s*119,\s*6/);
    expect(within(modal).getByRole('button', { name: 'Use this location' })).toHaveStyle({ borderRadius: '999px' });
  });
});

describe('§3/§4 field padding rules', () => {
  it('gives the address input 28px right padding while its clear button shows', () => {
    expect(css(WHERE_CSS)).toContain('.be3-fld .relative:has(>button)>input{padding-right:28px!important}');
  });
  it('excludes the dial-code search input from the be3 field reset', () => {
    const sheet = css(WHERE_CSS);
    expect(sheet).toContain('.be3-fld input:not([data-dial-search])');
    expect(sheet).not.toMatch(/\.be3-fld input,/);
    expect(css('src/components/business/PhoneInputWithDialCode.tsx')).toContain('data-dial-search=""');
  });
});

describe('§5 photo actions', () => {
  for (const kind of ['cover', 'logo'] as const) {
    it(`no ${kind}: opens the picker directly with no sheet`, () => {
      mount(); const picker = screen.getByTestId(`be2-${kind}-picker`) as HTMLInputElement; const click = vi.spyOn(picker, 'click');
      fireEvent.click(screen.getAllByRole('button', { name: kind === 'logo' ? 'Add a logo' : 'Add cover' })[0]);
      expect(click).toHaveBeenCalledOnce(); expect(screen.queryByTestId('be2-photo-actions')).toBeNull();
    });
    it(`with a ${kind}: titled sheet, no Done, both rows`, () => {
      fx.business[kind === 'logo' ? 'logo_url' : 'cover_image_url'] = '/p.jpg'; mount();
      fireEvent.click(screen.getByRole('button', { name: kind === 'logo' ? 'Edit logo' : 'Change cover' }));
      const sheet = screen.getByTestId('be2-photo-actions');
      expect(sheet.querySelector('.bizc-sheet-title')?.textContent).toBe(kind === 'logo' ? 'Logo' : 'Cover');
      expect(sheet.querySelector('.bizc-sheet-done')).toBeNull();
      expect(within(sheet).getAllByRole('button').map(b => b.textContent)).toEqual(['Choose a new photo', `Remove ${kind}`]);
    });
  }
  it('badge shows Plus without a logo and Pencil with one', () => {
    const a = mount(); expect(a.container.querySelector('.be2-plus svg')?.getAttribute('class')).toContain('lucide-plus'); cleanup();
    fx.business.logo_url = '/l.jpg'; const b = mount(); const svg = b.container.querySelector('.be2-plus svg');
    expect(svg?.getAttribute('class')).toContain('lucide-pencil'); expect(svg?.getAttribute('width')).toBe('12');
  });
});

describe('§6 read-only reasons', () => {
  const reasonOf = (label: string) => { const row = screen.getByText(label, { selector: '.ep-row-label' }).closest('.ep-row') as HTMLElement; return { row, reason: row.querySelector('.be2-reason'), value: row.querySelector('.ep-row-value') }; };
  it('club: Name reads From your club on its own line', () => {
    fx.business.club_id = 'c1'; fx.business.address_label = 'Bromley, England'; mount();
    const { reason, value } = reasonOf('Name'); expect(reason?.textContent).toBe('From your club'); expect(value?.contains(reason as Node)).toBe(false); expect(value?.textContent).not.toContain(' · ');
    expect(reasonOf('Address').reason).toBeNull();
  });
  it('editor Name reads Owners and admins only; Category reads Set when created', () => {
    fx.role = 'editor'; mount();
    expect(reasonOf('Name').reason?.textContent).toBe('Owners and admins only');
    expect(reasonOf('Category').reason?.textContent).toBe('Set when created');
  });
});

describe('§7 main button sheet', () => {
  it('Book reads Coming soon, never a version name', () => { mount(); open('Main button'); const book = screen.getAllByRole('radio')[0]; expect(book.textContent).toContain('Coming soon'); expect(screen.getByTestId('be4-profile-sheet').textContent).not.toMatch(/v2/); });
  it('None is last, checked when primary_action is null, and saves null', async () => {
    fx.business.phone = '+442079460000'; fx.business.primary_action = 'call'; mount(); open('Main button');
    const radios = screen.getAllByRole('radio'); const none = radios[radios.length - 1];
    expect(none.textContent).toBe('NoneNo main button. Golfers see Follow only.'); expect(none).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(none); await waitFor(() => expect(fx.update).toHaveBeenCalledExactlyOnceWith({ primary_action: null }));
  });
  it('None is checked when nothing is chosen', () => { mount(); open('Main button'); const radios = screen.getAllByRole('radio'); expect(radios[radios.length - 1]).toHaveAttribute('aria-checked', 'true'); });
  it('Directions says To your pin on… only with a pin', () => {
    Object.assign(fx.business, { lat: 51.4, lng: 0.05, address_label: 'Bromley Road, Bromley', address_line1: 'Bromley Road' }); mount(); open('Main button');
    expect(screen.getAllByRole('radio')[4].textContent).toContain('To your pin on Bromley Road');
  });
  it('Directions from a text location reads To {first part}', () => {
    fx.business.location = 'Bromley, Kent, England'; mount(); open('Main button');
    const directions = screen.getAllByRole('radio')[4]; expect(directions.textContent).toContain('To Bromley'); expect(directions.textContent).not.toContain('pin');
  });
  it('Directions without a location keeps Pin your address first', () => { mount(); open('Main button'); expect(screen.getAllByRole('radio')[4].textContent).toContain('Pin your address first'); });
});

describe('§8 hours sheet', () => {
  const stored = (): Hours => ({ Mon: { open: '09:00', close: '17:00', closed: true }, Tue: { open: '07:30', close: '19:00', closed: false }, Wed: { open: '08:00', close: '18:00', closed: false }, Thu: { open: '08:00', close: '18:00', closed: false }, Fri: { open: '08:00', close: '18:00', closed: false }, Sat: { open: '08:00', close: '18:00', closed: false }, Sun: { open: '10:00', close: '16:00', closed: true } });
  it('dims the day list and helper while hidden, and undims when shown', () => {
    mount(); open('Hours'); const sheet = screen.getByTestId('be4-profile-sheet');
    expect(sheet.querySelector('.be4-hours')).toHaveAttribute('data-off', 'true'); expect(within(sheet).getByText('Tap a day to change it.')).toHaveAttribute('data-off', 'true');
    expect(css(EDIT_CSS)).toContain('.be4-sheet [data-off=true]{opacity:.45}');
    fireEvent.click(screen.getByRole('switch')); expect(sheet.querySelector('.be4-hours')).toHaveAttribute('data-off', 'false');
  });
  it('copy label names the first open day and leaves closed days closed', async () => {
    fx.business.opening_hours = stored(); mount(); open('Hours'); fireEvent.click(screen.getByRole('button', { name: /^Tue / }));
    fireEvent.click(screen.getByRole('button', { name: "Copy Tuesday's hours to every open day" })); done();
    await waitFor(() => expect(fx.update).toHaveBeenCalledOnce());
    const hours = fx.update.mock.calls[0][0].opening_hours as Hours;
    expect(hours.Mon).toEqual({ open: '09:00', close: '17:00', closed: true }); expect(hours.Sun).toEqual({ open: '10:00', close: '16:00', closed: true });
    for (const day of ['Tue', 'Wed', 'Thu', 'Fri', 'Sat']) expect(hours[day]).toEqual({ open: '07:30', close: '19:00', closed: false });
  });
  it('untouched seeded defaults are not written', async () => {
    mount(); open('Hours'); fireEvent.click(screen.getByRole('switch')); done();
    await waitFor(() => expect(fx.update).toHaveBeenCalledExactlyOnceWith({ show_opening_hours: true }));
  });
  it('a changed day on unstored hours writes them', async () => {
    mount(); open('Hours'); fireEvent.click(screen.getByRole('button', { name: /^Mon / })); fireEvent.change(screen.getByLabelText('Mon opens'), { target: { value: '09:00' } }); done();
    await waitFor(() => expect(fx.update).toHaveBeenCalledOnce()); expect(Object.keys(fx.update.mock.calls[0][0]).sort()).toEqual(['opening_hours', 'show_opening_hours']);
  });
});

describe('§9 social handles', () => {
  for (const [field, input, out] of [
    ['instagram', 'https://www.instagram.com/clbhouz/?hl=en', 'clbhouz'],
    ['instagram', '@@clbhouz', 'clbhouz'],
    ['tiktok', 'https://www.tiktok.com/@clbhouz', 'clbhouz'],
    ['tiktok', 'tiktok.com/clbhouz/', 'clbhouz'],
    ['twitter', 'https://x.com/clbhouz?s=21', 'clbhouz'],
    ['twitter', 'twitter.com/clbhouz/#top', 'clbhouz'],
  ] as const) it(`${field}: ${input} → ${out}`, () => expect(socialHandle(field, input)).toBe(out));
  it('pasted links save the handle; YouTube and Facebook save as typed', async () => {
    mount(); open('Socials'); const fields = screen.getAllByRole('textbox');
    expect(fields[3]).toHaveAttribute('placeholder', 'youtube.com/@yourchannel');
    fireEvent.change(fields[0], { target: { value: 'https://www.instagram.com/clbhouz/?hl=en' } });
    fireEvent.change(fields[3], { target: { value: 'https://youtube.com/@clbhouz/' } });
    fireEvent.change(fields[4], { target: { value: 'facebook.com/clbhouz/' } }); done();
    await waitFor(() => expect(fx.update).toHaveBeenCalledExactlyOnceWith({ social_links: { instagram: 'clbhouz', tiktok: null, twitter: null, facebook: 'facebook.com/clbhouz/', youtube: 'https://youtube.com/@clbhouz/' } }));
  });
});

describe('§10 placeholders, helper, website and counter', () => {
  it('Established placeholder', () => { mount(); open('Established'); expect(screen.getByRole('textbox', { name: 'Year' })).toHaveAttribute('placeholder', 'e.g. 1998'); });
  it('Email placeholder and helper', () => { mount(); open('Email'); expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('placeholder', 'hello@yourbusiness.co.uk'); expect(screen.getByText('Golfers can email you from your profile. Leave it empty to hide it.')).toBeInTheDocument(); });
  it('Website gains https:// and the row shows it without', async () => {
    mount(); open('Website'); const input = screen.getByRole('textbox', { name: 'Website' }); expect(input).toHaveAttribute('placeholder', 'yourwebsite.co.uk');
    fireEvent.change(input, { target: { value: 'sundridgepark.co.uk' } }); done();
    await waitFor(() => expect(fx.update).toHaveBeenCalledExactlyOnceWith({ website: 'https://sundridgepark.co.uk' }));
    await waitFor(() => expect(screen.getByRole('button', { name: /^Website / }).textContent).toContain('sundridgepark.co.uk'));
    expect(screen.getByRole('button', { name: /^Website / }).textContent).not.toContain('https://');
  });
  it('About counter reads ABOUT_LIMIT formatted en-GB', () => {
    mount(); open('About'); expect(screen.getByText('0 / 2,500')).toBeInTheDocument();
    expect(css('src/components/business/editor/BusinessEditPreview.tsx')).toContain("ABOUT_LIMIT.toLocaleString('en-GB')");
  });
});

describe('§12 club-linked address and pin', () => {
  it('opens Address and Move pin, saves the address fields, and keeps Name read-only', async () => {
    fx.business.club_id = 'c1'; fx.business.address_label = 'Old club address'; fx.business.city = 'Ashford';
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ results: [{ label: '1 Bromley Road, Bromley BR1 1AA', primary: '1 Bromley Road', secondary: 'Bromley BR1 1AA', place_id: 'addr-1', lat: 51.4, lng: 0.05, precision: 'address', city: 'Bromley', region: 'Kent', country: 'United Kingdom', postcode: 'BR1 1AA' }] }) })));
    mount();
    expect(screen.queryByRole('button', { name: /^Name / })).toBeNull();
    expect(screen.getByText('Name').closest('.ep-row')?.textContent).toContain('From your club');
    open('Address'); expect(screen.getByRole('dialog', { name: 'Address' })).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Start typing a street or postcode'), { target: { value: '1 Bromley Road' } });
    fireEvent.click(await screen.findByRole('button', { name: /1 Bromley Road Bromley BR1 1AA/ })); done();
    await waitFor(() => expect(fx.update).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ location: '1 Bromley Road, Bromley BR1 1AA', address_label: '1 Bromley Road, Bromley BR1 1AA', city: 'Bromley', region: 'Kent', postcode: 'BR1 1AA', country: 'United Kingdom', lat: 51.4, lng: 0.05, mapbox_place_id: 'addr-1', location_precision: 'address', location_updated_at: expect.any(String) })));
    await waitFor(() => expect(screen.queryByTestId('be3-contact-sheet')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Move pin' })); expect(await screen.findByTestId('pin-drop-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByTestId('pin-drop-modal')).toBeNull());
    expect(screen.queryByRole('button', { name: /^Name / })).toBeNull();
  });
});

describe('§11 zero-row updates fail', () => {
  for (const [sheet, act] of [
    ['Established', () => fireEvent.change(screen.getByRole('textbox', { name: 'Year' }), { target: { value: '1998' } })],
    ['Email', () => fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), { target: { value: 'hi@example.com' } })],
    ['Facilities', () => {}],
  ] as const) it(`${sheet}: no row back shows Couldn't save and keeps the sheet open`, async () => {
    fx.rows = 0; mount(); open(sheet); act(); done();
    await waitFor(() => expect(screen.getByRole('button', { name: "Couldn't save. Try again." })).toBeInTheDocument());
    expect(screen.getByRole('dialog', { name: sheet })).toBeInTheDocument();
  });
  it('a returned row still reads All changes saved', async () => { mount(); open('Facilities'); done(); await waitFor(() => expect(fx.update).toHaveBeenCalledOnce()); await waitFor(() => expect(screen.getByRole('button', { name: 'All changes saved' })).toBeInTheDocument()); });
});
