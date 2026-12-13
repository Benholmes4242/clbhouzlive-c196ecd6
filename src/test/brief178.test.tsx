/** Brief 178: country code for a text invite. Setup and mocks are Brief 163's, copied whole. */
import React from 'react';
import { readFileSync, existsSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
const h = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn(), share: vi.fn(), track: vi.fn(), gate: vi.fn(), guest: false }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain = { select: vi.fn(), eq: vi.fn(), maybeSingle: vi.fn(async () => ({ data: { first_name: 'Benjamin', display_name: 'Wrong Username', created_at: new Date().toISOString() }, error: null })) };
  chain.select.mockReturnValue(chain); chain.eq.mockReturnValue(chain);
  return { supabase: { rpc: h.rpc, functions: { invoke: h.invoke }, from: vi.fn(() => chain), auth: { getSession: vi.fn(async () => ({ data: { session: null } })), onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })) } } };
});
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false, session: null }) }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => h.guest }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ useGuestActionGate: () => h.gate }));
vi.mock('@/lib/whs/share', async original => ({ ...await original<typeof import('@/lib/whs/share')>(), shareInvite: h.share }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
import { InviteFriendsSheet } from '@/components/invite/InviteFriendsSheet';
import { buildInviteContact, validInviteContact, isoFlag, matchDialPrefix } from '@/components/invite/memberInviteRules';
import { COUNTRIES } from '@/constants/countries';
const originalLocation = window.location;
const source = (p: string) => readFileSync(p, 'utf8');
const empty = { invited: 0, joined: 0, rows: [] };
const ok = { ok: true, channel: 'sms', contact: '+447700900123', message: "Hi Ben, it's Benjamin. https://clbhouz.co.uk/i/7KD2QXA", first_name: 'Leon', is_reminder: false };
beforeEach(() => {
  localStorage.clear(); h.guest = false; h.gate.mockReset().mockReturnValue(false); h.rpc.mockReset(); h.invoke.mockReset(); h.share.mockReset().mockResolvedValue(true); h.track.mockReset();
  h.rpc.mockImplementation(async (name: string) => ({ data: name === 'get_my_member_invites' ? empty : name === 'create_generic_invite' ? { ok: true, share_url: 'https://clbhouz.co.uk/i/generic' } : ok, error: null }));
  h.invoke.mockResolvedValue({ data: { ...ok, channel: 'email' }, error: null });
  Object.defineProperty(window, 'location', { configurable: true, value: { ...originalLocation, href: '' } });
});
afterEach(() => { cleanup(); Object.defineProperty(window, 'location', { configurable: true, value: originalLocation }); vi.unstubAllGlobals(); });
function mount() { const onClose = vi.fn(); render(<MemoryRouter><InviteFriendsSheet open onClose={onClose} source="settings" /></MemoryRouter>); return onClose; }
const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const send = () => document.querySelector('[data-invite-send]') as HTMLButtonElement;
const email = () => fireEvent.click(document.querySelectorAll('.mi-segments button')[1]);
const type = (value: string) => fireEvent.change(field('mi-contact'), { target: { value } });
const dial = () => document.querySelector('[data-invite-dial]') as HTMLButtonElement;
const search = () => document.querySelector('.mi-cc-search input') as HTMLInputElement;
const rows = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.mi-cc-row'));
const codes = () => rows().map(r => r.getAttribute('data-country'));
const find = (value: string) => fireEvent.change(search(), { target: { value } });
const pick = (iso: string) => fireEvent.click(document.querySelector(`.mi-cc-row[data-country="${iso}"]`)!);
const created = () => h.rpc.mock.calls.filter(([name]) => name === 'create_member_invite').map(([, args]) => args);
const CSS_RULES = [
  '.mi-dial{display:flex;align-items:center;gap:6px;align-self:stretch;margin:0 10px 0 -14px;padding:0 10px 0 14px;border:0;border-right:1px solid rgba(255,255,255,.14);border-radius:14px 0 0 14px;background:none;color:#F8FAFC;font-size:15px;font-variant-numeric:tabular-nums}',
  '.mi-dial svg{color:rgba(248,250,252,.62)}',
  '.mi-dial-flag{font-size:17px;line-height:1}',
  '.mi-cc-search{margin:14px 16px 0;gap:10px;color:rgba(248,250,252,.62)}',
  '.mi-cc-search input{flex:1;min-width:0;border:0;outline:none;background:none;color:#F8FAFC;font:inherit;font-size:15px;padding:0}',
  '.mi-cc-list{margin-top:8px}',
  '.mi-cc-row{display:flex;align-items:center;gap:12px;width:100%;height:52px;padding:0 16px;border:0;border-top:1px solid rgba(255,255,255,.06);background:none;color:#F8FAFC;text-align:left}',
  '.mi-cc-row:first-child{border-top:0}',
  '.mi-cc-flag{font-size:22px;line-height:1;width:28px;text-align:center}',
  '.mi-cc-name{flex:1;min-width:0;font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.mi-cc-code{font-size:15px;color:rgba(248,250,252,.62);font-variant-numeric:tabular-nums}',
  '.mi-cc-tick{width:18px;display:flex;color:#F8FAFC}',
  '.mi-cc-none{margin:16px;font-size:14px;color:rgba(248,250,252,.62)}',
];
describe('Brief 178', () => {
  it('1. opens with the GB flag and +44 on the dial button, and no fixed prefix', () => {
    mount();
    expect(dial()).not.toBeNull(); expect(dial().tagName).toBe('BUTTON'); expect(dial()).toHaveAttribute('type', 'button');
    expect(dial().querySelector('.mi-dial-flag')).toHaveTextContent('🇬🇧'); expect(dial()).toHaveTextContent('+44'); expect(dial().querySelector('svg')).not.toBeNull();
    expect(document.querySelector('.mi-prefix')).toBeNull(); expect(document.querySelector('.mi-cc-row')).toBeNull();
  });
  it('2. a UK number still sends +447700900123', async () => {
    mount(); type('07700 900123'); fireEvent.click(send());
    await waitFor(() => expect(created()).toHaveLength(1));
    expect(created()[0]).toEqual({ p_channel: 'sms', p_contact: '+447700900123', p_first_name: '' });
  });
  it('3. picking Saudi Arabia shows +966, returns focus to the number and sends +966501234567', async () => {
    mount(); fireEvent.click(dial()); expect(document.querySelector('#country-code-title')).not.toBeNull();
    find('sau'); expect(codes()).toEqual(['SA']); pick('SA');
    expect(document.querySelector('.mi-cc-row')).toBeNull(); expect(document.querySelector('#country-code-title')).toBeNull();
    expect(dial()).toHaveTextContent('+966'); expect(dial().querySelector('.mi-dial-flag')).toHaveTextContent('🇸🇦');
    expect(document.activeElement).toBe(field('mi-contact'));
    type('050 123 4567'); expect(send()).toBeEnabled(); expect(field('mi-contact')).toHaveAttribute('aria-invalid', 'false');
    fireEvent.click(send()); await waitFor(() => expect(created()).toHaveLength(1));
    expect(created()[0]).toEqual({ p_channel: 'sms', p_contact: '+966501234567', p_first_name: '' });
  });
  it('4. search finds Saudi Arabia by word start, dial code and two-letter code; no match shows the none line', () => {
    mount(); fireEvent.click(dial());
    find('966'); expect(codes()).toEqual(['SA']);
    find('+966'); expect(codes()).toEqual(['SA']);
    find('sa'); expect(codes()).toContain('SA');
    find('sau'); expect(codes()).toEqual(['SA']); find('bissau'); expect(codes()).toEqual(['GW']); find('arabia'); expect(codes()).toEqual(['SA']); find('audi'); expect(rows()).toHaveLength(0);
    find('united'); expect(codes()).toEqual(['GB', 'AE', 'US']);
    find('SAUDI'); expect(codes()).toEqual(['SA']);
    find('zzz'); expect(rows()).toHaveLength(0); expect(document.querySelector('.mi-cc-none')).not.toBeNull();
    find(''); expect(rows()).toHaveLength(COUNTRIES.length); expect(document.querySelector('.mi-cc-none')).toBeNull();
  });
  it('5. the selected country is first and alone carries the tick and aria-pressed; the rest run A to Z', () => {
    mount(); fireEvent.click(dial());
    expect(rows()[0]).toHaveAttribute('data-country', 'GB');
    expect(rows().filter(r => r.getAttribute('aria-pressed') === 'true')).toEqual([rows()[0]]);
    expect(document.querySelectorAll('.mi-cc-tick svg')).toHaveLength(1); expect(rows()[0].querySelector('.mi-cc-tick svg')).not.toBeNull();
    const names = rows().slice(1).map(r => r.querySelector('.mi-cc-name')!.textContent!);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en'))); expect(names).not.toContain('United Kingdom');
    expect(rows()[0].querySelector('.mi-cc-code')).toHaveTextContent('+44');
    pick('SA'); fireEvent.click(dial());
    expect(rows()[0]).toHaveAttribute('data-country', 'SA'); expect(search().value).toBe('');
    expect(rows().filter(r => r.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
  });
  it('6. a pasted number with its code switches the country and keeps the rest', () => {
    mount();
    type('+971 50 123 4567'); expect(dial()).toHaveTextContent('+971'); expect(dial().querySelector('.mi-dial-flag')).toHaveTextContent('🇦🇪'); expect(field('mi-contact').value).toBe('50 123 4567'); expect(send()).toBeEnabled();
    type('+1 868 555 0100'); expect(dial()).toHaveTextContent('+1868'); expect(dial().querySelector('.mi-dial-flag')).toHaveTextContent('🇹🇹'); expect(field('mi-contact').value).toBe('555 0100');
    type('+1 415 555 0100'); expect(dial().querySelector('.mi-dial-flag')).toHaveTextContent('🇺🇸'); expect(dial().textContent).toContain('+1'); expect(field('mi-contact').value).toBe('415 555 0100');
  });
  it('7. fewer than 8 digits waits for blur; no match leaves the value as typed', () => {
    mount();
    type('+9'); expect(dial()).toHaveTextContent('+44'); expect(field('mi-contact').value).toBe('+9');
    fireEvent.blur(field('mi-contact')); expect(dial()).toHaveTextContent('+44'); expect(field('mi-contact').value).toBe('+9');
    type('+966 50'); expect(dial()).toHaveTextContent('+44'); expect(field('mi-contact').value).toBe('+966 50');
    fireEvent.blur(field('mi-contact')); expect(dial()).toHaveTextContent('+966'); expect(field('mi-contact').value).toBe('50');
    type('+999 123 456 789'); expect(dial()).toHaveTextContent('+966'); expect(field('mi-contact').value).toBe('+999 123 456 789');
    fireEvent.blur(field('mi-contact')); expect(field('mi-contact').value).toBe('+999 123 456 789');
  });
  it('8. a short Saudi number shows the existing error; the UK rule still rejects a landline', () => {
    mount(); fireEvent.click(dial()); pick('SA');
    type('50 12'); expect(document.querySelector('.mi-field-error')).toBeNull(); fireEvent.blur(field('mi-contact'));
    expect(document.querySelector('.mi-field-error')).not.toBeNull(); expect(document.querySelector('.mi-field.bad')).not.toBeNull(); expect(send()).toBeDisabled();
    fireEvent.click(dial()); pick('GB'); expect(document.querySelector('.mi-field-error')).toBeNull();
    expect(validInviteContact('sms', '+4402071234567')).toBe(false); expect(validInviteContact('sms', '020 7123 4567')).toBe(false);
    expect(validInviteContact('sms', '50 12', '+966')).toBe(false); expect(validInviteContact('sms', '050 123 4567', '+966')).toBe(true);
    type('+4402071234567'); expect(dial()).toHaveTextContent('+44'); fireEvent.blur(field('mi-contact'));
    expect(document.querySelector('.mi-field-error')).not.toBeNull(); expect(send()).toBeDisabled();
  });
  it('9. matchDialPrefix, isoFlag and the dial-code build rules', () => {
    expect(matchDialPrefix('00966 50 123 4567', 'GB')).toEqual({ iso: 'SA', dialCode: '+966', rest: '50 123 4567' });
    expect(matchDialPrefix('0044 7700 900123', 'US')).toEqual({ iso: 'GB', dialCode: '+44', rest: '7700 900123' });
    expect(matchDialPrefix('  +1 868 555 0100', 'GB')).toEqual({ iso: 'TT', dialCode: '+1868', rest: '555 0100' });
    expect(matchDialPrefix('+1 415 555 0100', 'GB')?.iso).toBe('US');
    expect(matchDialPrefix('+1 204 555 0100', 'CA')?.iso).toBe('CA');
    expect(matchDialPrefix('+7 701 555 0100', 'RU')?.iso).toBe('RU');
    expect(matchDialPrefix('+7 701 555 0100', 'GB')?.iso).toBe(COUNTRIES.find(c => c.dialCode === '+7')!.code);
    expect(matchDialPrefix('07700 900123', 'GB')).toBeNull(); expect(matchDialPrefix('+999 123', 'GB')).toBeNull(); expect(matchDialPrefix('+', 'GB')).toBeNull(); expect(matchDialPrefix('', 'GB')).toBeNull();
    expect(isoFlag('GB')).toBe('🇬🇧'); expect(isoFlag('SA')).toBe('🇸🇦'); expect([...isoFlag('US')]).toHaveLength(2);
    expect(isoFlag('GBR')).toBe(''); expect(isoFlag('')).toBe(''); expect(isoFlag('4!')).toBe(''); expect(isoFlag('G')).toBe('');
    expect(buildInviteContact('sms', '050 123 4567', '+966')).toBe('+966501234567'); expect(buildInviteContact('sms', '(050) 123-4567', '+971')).toBe('+971501234567');
    expect(buildInviteContact('sms', '07700 900123')).toBe('+447700900123'); expect(buildInviteContact('sms', '+1 415 555 0100', '+966')).toBe('+1 415 555 0100');
    expect(buildInviteContact('email', 'Leon@Example.com', '+966')).toBe('Leon@Example.com'); expect(validInviteContact('email', 'Leon@Example.com', '+966')).toBe(true);
  });
  it('10. the picker sits above the invite sheet at zIndexBase 10010', () => {
    mount(); fireEvent.click(dial());
    const picker = document.querySelector('[role="dialog"][aria-labelledby="country-code-title"]') as HTMLElement;
    const invite = document.querySelector('[role="dialog"][aria-labelledby="invite-friends-title"]') as HTMLElement;
    expect(picker.style.zIndex).toBe('10011'); expect((picker.previousElementSibling as HTMLElement).style.zIndex).toBe('10010'); expect(invite.style.zIndex).toBe('10001');
    expect(picker.style.maxHeight).toBe('85dvh'); expect(picker.style.borderTopLeftRadius).toBe('24px');
    expect(source('src/components/invite/CountryCodeSheet.tsx')).toMatch(/zIndexBase=\{10010\}/);
    expect(search()).not.toBe(document.activeElement); expect(search()).toHaveAttribute('type', 'search');
  });
  it('11. the prefix rule is gone and the §4 rules exist exactly', () => {
    const css = source('src/components/invite/memberInvites.css');
    expect(css).not.toContain('.mi-prefix');
    CSS_RULES.forEach(rule => expect(css.split('\n')).toContain(rule));
    expect(source('src/components/invite/InviteFriendsSheet.tsx')).not.toContain('mi-prefix');
  });
  it('12. the English common.json carries the four country keys', () => {
    const invite = JSON.parse(source('src/locales/en/common.json')).invite;
    expect(invite.countryCode).toBe('Country code'); expect(invite.countrySearch).toBe('Search countries or codes');
    expect(invite.countryNone).toBe('No country matches that.'); expect(invite.countryButton).toBe('Country code, {{country}} {{code}}. Change');
  });
});
