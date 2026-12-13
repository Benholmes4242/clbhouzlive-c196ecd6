import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { readFileSync } from 'node:fs';
import type { ProfileFormData } from '@/components/profile/profile-wizard/types';
import type { WhsConnection } from '@/lib/whs/types';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({
  picker: vi.fn(), save: vi.fn(async (_f: unknown, _p: unknown) => true),
  home: { state: 'none', pendingName: null } as { state: string; pendingName: string | null },
  top: [] as { course_id: string }[], coach: null as Record<string, unknown> | null,
  update: vi.fn(), insert: vi.fn(), del: vi.fn(), from: vi.fn(),
  rpc: vi.fn(async (_n: string, _a: unknown) => ({ data: { ok: true, count: 1 }, error: null })),
}));
vi.mock('@/features/home-club/homeClubPickerStore', () => ({ openHomeClubPicker: h.picker }));
vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => h.home }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: h.top }) }));
vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: true, isError: false }), useMyPastCoaches: () => ({ data: [], isSuccess: true, isError: false }), useCoachFinder: () => ({ data: { following: [], results: [] }, searchQuery: '', isSuccess: true, isError: false, isPending: false, isSearching: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
vi.mock('@/components/profile/courses/AddCourseModal', () => ({ AddCourseModal: ({ onClose, userId, initialTab }: { onClose: () => void; userId: string; initialTab: string }) => <div data-testid="top-editor" data-user={userId} data-tab={initialTab}><button onClick={() => { h.top = [{ course_id: 'a' }, { course_id: 'b' }]; onClose(); }}>Finish editor</button></div> }));
vi.mock('@/utils/r2OnlyUpload', () => ({ uploadToR2Only: vi.fn() }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (n: string, a: unknown) => h.rpc(n, a), from: (table: string) => {
  h.from(table);
  const chain = { select: () => chain, eq: () => chain, not: () => chain, order: () => chain, limit: () => chain, maybeSingle: async () => ({ data: { region: 'Bromley', sub_country: 'Kent' }, error: null }), single: async () => ({ data: { id: 'me' }, error: null }), update: (p: unknown) => { h.update(p); return chain; }, insert: (p: unknown) => { h.insert(p); return chain; }, delete: () => { h.del(table); return chain; }, then: (r: (v: unknown) => unknown) => r({ data: [], error: null }) };
  return chain;
} } }));

import { EditProfileGolf, type GolfPatch } from '@/features/edit-profile/EditProfileGolf';
import { useProfileSave } from '@/hooks/useProfileSave';
import { ownHandicapInput, validOwnHandicap } from '@/features/edit-profile/golfRules';

const form: ProfileFormData = { displayName: 'Ben', username: 'ben', firstName: 'Ben', lastName: 'Holmes', bio: '', city: '', country: '', gender: 'male', profilePhotoUrl: null, headerPhotoUrl: null, profilePhotoBlob: null, headerPhotoBlob: null, homeClubName: '', primaryClubId: null, additionalClubs: [], handicapIndex: '', homeClubVisibility: 'private', additionalClubsVisibility: 'friends', topTenVisibility: 'private', isPublic: false, isCreator: false, websites: [], instagramHandle: '', twitterHandle: '', tiktokHandle: '', youtubeHandle: '' };
const connection: WhsConnection = { id: 'whs', passport_id: 1, membership_number: '123', last_synced_at: '2026-10-29T08:00:00Z', last_sync_status: 'success', last_sync_error: null, consecutive_failures: 0, initial_sync_complete: true, created_at: '2026-01-01', provider: 'england_golf' };
const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
const mount = (patch: GolfPatch = {}, conn: WhsConnection | null = null, eg: number | null = null, manual: number | null = null) => render(<Routes><Route path="/" element={<EditProfileGolf userId="me" form={{ ...form, ...patch }} connection={conn} egHandicapIndex={eg} manualHandicapIndex={manual} onSave={h.save} />} /><Route path="/manage/handicap" element={<div data-testid="manage-handicap" />} /></Routes>, { wrapper });
const open = (key: string) => { const row = screen.getByTestId('ep-golf').querySelector(`[data-row="${key}"]`); if (!row) throw new Error(`Missing ${key}`); fireEvent.click(row); };
const choose = async (id: string, name: string) => { const args = h.picker.mock.calls.at(-1)?.[0] as { onSelected: (club: { id: string; name: string }) => void }; args.onSelected({ id, name }); await waitFor(() => expect(h.save).toHaveBeenCalled()); };
beforeEach(() => { vi.clearAllMocks(); h.home = { state: 'none', pendingName: null }; h.top = []; h.coach = null; h.save.mockResolvedValue(true); });
afterEach(cleanup);
/** Brief 182: a "Plus handicap" switch on the own-handicap tile. Setup and mocks are Brief 179's (EP3's), copied whole. */
const sheet = () => screen.getByTestId('ep-sheet-handicap');
const box = () => within(sheet()).getByRole('textbox') as HTMLInputElement;
const typeHcp = (value: string) => fireEvent.change(box(), { target: { value } });
const done = () => screen.getByRole('button', { name: 'Done' });
const plusSwitch = () => within(sheet()).getByRole('switch', { name: 'Plus handicap' });
const sign = () => sheet().querySelector('.ep7-plus-sign');
const savedWith = (value: string) => waitFor(() => expect(h.save).toHaveBeenCalledWith('handicap', { handicapIndex: value }));
describe('Brief 182', () => {
  it('1. a member with no saved handicap sees the switch off, the placeholder "e.g. 12.4" and no + sign', () => {
    mount(); open('handicap');
    expect(plusSwitch()).toHaveAttribute('aria-checked', 'false'); expect(plusSwitch().className).toBe('bizc-switch'); expect(plusSwitch()).toHaveAttribute('type', 'button');
    expect(box()).toHaveAttribute('placeholder', 'e.g. 12.4'); expect(box().value).toBe(''); expect(sign()).toBeNull();
    expect(box()).toHaveAttribute('inputmode', 'decimal'); expect(box()).toHaveAttribute('aria-label', 'Your own handicap');
  });
  it('1. the markup is the mock’s: a div tile, the field in its own label, the switch row outside it', () => {
    mount(); open('handicap');
    const tile = sheet().querySelector('.ep7-tile.ep7-fld') as HTMLElement;
    expect(tile.tagName).toBe('DIV'); expect(tile.style.marginTop).toBe('12px');
    const [label, row] = [...tile.children];
    expect(tile.children).toHaveLength(2); expect(label.tagName).toBe('LABEL'); expect((label as HTMLElement).style.display).toBe('block');
    expect(label.querySelector('.ep7-lab')?.textContent).toBe('Or enter your own'); expect(label.querySelector('.ep7-in input')).toBe(box());
    expect(row.className).toBe('ep7-plus'); expect(row.querySelector('b')?.textContent).toBe('Plus handicap'); expect(row.querySelector('small')?.textContent).toBe('Better than scratch');
    expect(row.contains(plusSwitch())).toBe(true); expect(plusSwitch().closest('label')).toBeNull(); expect(plusSwitch().querySelector('i[aria-hidden="true"]')).not.toBeNull();
  });
  it('2. typing 6.4 with the switch off saves 6.4', async () => {
    mount(); open('handicap'); typeHcp('6.4');
    expect(box().value).toBe('6.4'); expect(sign()).toBeNull(); expect(done()).toBeEnabled();
    fireEvent.click(done()); await savedWith('6.4'); expect(h.save).toHaveBeenCalledTimes(1);
  });
  it('3. switch on then 1,2: + sign, placeholder "e.g. 1.2" when empty, value 1.2, saves +1.2', async () => {
    mount(); open('handicap'); fireEvent.click(plusSwitch());
    expect(plusSwitch()).toHaveAttribute('aria-checked', 'true'); expect(box()).toHaveAttribute('placeholder', 'e.g. 1.2'); expect(box().value).toBe('');
    const mark = sign() as HTMLElement;
    expect(mark.textContent).toBe('+'); expect(mark).toHaveAttribute('aria-hidden', 'true'); expect(mark.nextElementSibling).toBe(box());
    typeHcp('1,2'); expect(box().value).toBe('1.2'); expect(done()).toBeEnabled();
    fireEvent.click(done()); await savedWith('+1.2'); expect(h.save).toHaveBeenCalledTimes(1);
  });
  it('3. switch on with nothing typed saves nothing new (empty stays empty)', () => {
    mount(); open('handicap'); fireEvent.click(plusSwitch());
    expect(done()).toBeEnabled(); fireEvent.click(done()); expect(h.save).not.toHaveBeenCalled();
  });
  it('4. a saved -1.2 opens with the switch on and 1.2 in the box; Done closes without saving until something changes', async () => {
    mount({}, null, null, -1.2); open('handicap');
    expect(plusSwitch()).toHaveAttribute('aria-checked', 'true'); expect(box().value).toBe('1.2'); expect(sign()).not.toBeNull();
    fireEvent.click(done()); expect(h.save).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByTestId('ep-sheet-handicap')).toBeNull());
    open('handicap'); typeHcp('1.5'); fireEvent.click(done()); await savedWith('+1.5');
  });
  it('5. turning the switch off on a saved plus handicap and saving writes 1.2', async () => {
    mount({}, null, null, -1.2); open('handicap'); fireEvent.click(plusSwitch());
    expect(plusSwitch()).toHaveAttribute('aria-checked', 'false'); expect(sign()).toBeNull(); expect(box().value).toBe('1.2');
    fireEvent.click(done()); await savedWith('1.2');
  });
  it('6. with the switch on, 10.1 is invalid and 10 is valid; off, 54 is valid and 54.1 is not', () => {
    mount(); open('handicap'); fireEvent.click(plusSwitch());
    typeHcp('10.1'); expect(done()).toBeDisabled(); fireEvent.click(done()); expect(h.save).not.toHaveBeenCalled();
    typeHcp('10'); expect(done()).toBeEnabled();
    fireEvent.click(plusSwitch()); typeHcp('54'); expect(done()).toBeEnabled(); typeHcp('54.1'); expect(done()).toBeDisabled();
  });
  it('7. typing "+" turns the switch on; the box never holds a "+"', async () => {
    mount(); open('handicap'); typeHcp('+');
    expect(plusSwitch()).toHaveAttribute('aria-checked', 'true'); expect(box().value).toBe('');
    typeHcp('+2,5'); expect(box().value).toBe('2.5'); expect(plusSwitch()).toHaveAttribute('aria-checked', 'true');
    typeHcp('3'); expect(box().value).toBe('3'); expect(plusSwitch()).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(done()); await savedWith('+3');
  });
  it('8. the connected sheet still has no own-handicap tile or switch', () => {
    mount({}, connection, 1.5, -1.2); open('handicap');
    expect(within(sheet()).queryByRole('textbox')).toBeNull(); expect(within(sheet()).queryByRole('switch', { name: 'Plus handicap' })).toBeNull();
    expect(sheet().querySelector('.ep7-plus')).toBeNull(); expect(sheet().querySelector('.ep7-fld')).toBeNull();
    fireEvent.click(done()); expect(h.save).not.toHaveBeenCalled();
  });
  it('9. CSS guard: the four rules exist with those values', () => {
    const css = readFileSync('src/features/edit-profile/edit-profile-167.css', 'utf8');
    for (const rule of [
      '.ep7-plus{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px -14px -11px;padding:11px 14px 12px;border-top:1px solid rgba(255,255,255,.08)}',
      '.ep7-plus b{display:block;font-size:14px;font-weight:600;color:#F8FAFC}',
      '.ep7-plus small{display:block;margin-top:2px;font-size:12px;font-weight:500;color:rgba(248,250,252,.5)}',
      '.ep7-plus-sign{font-size:16px;font-weight:600;color:#F8FAFC;margin-right:-5px}',
    ]) expect(css).toContain(rule);
    expect(readFileSync('src/features/edit-profile/EditProfileGolf.tsx', 'utf8')).not.toContain('or +1.2');
  });
});
