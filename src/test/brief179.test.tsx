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

/** Brief 179: a comma is accepted as the decimal point in the own-handicap field. Setup and mocks are EP3's, copied whole. */
const box = () => within(screen.getByTestId('ep-sheet-handicap')).getByRole('textbox') as HTMLInputElement;
const typeHcp = (value: string) => fireEvent.change(box(), { target: { value } });
const done = () => screen.getByRole('button', { name: 'Done' });
describe('Brief 179', () => {
  it.each([['6,4', '6.4'], ['12,40', '12.40'], ['+1,2', '+1.2'], ['6.4', '6.4'], ['6,4,1', '6.41'], ['1+2', '12'], [' 6,4 ', '6.4'], ['', '']])('1. ownHandicapInput(%j) is %j', (raw, kept) => { expect(ownHandicapInput(raw)).toBe(kept); });
  it('2. typing 6,4 shows 6.4, Save is enabled and the existing handicap save writes manual_handicap_index 6.4', async () => {
    mount(); open('handicap'); typeHcp('6,4');
    expect(box().value).toBe('6.4'); expect(box()).toHaveAttribute('inputmode', 'decimal'); expect(done()).toBeEnabled();
    fireEvent.click(done()); await waitFor(() => expect(h.save).toHaveBeenCalledWith('handicap', { handicapIndex: '6.4' })); expect(h.save).toHaveBeenCalledTimes(1);
    const { handicapIndex } = h.save.mock.calls[0][1] as { handicapIndex: string };
    const { result } = renderHook(() => useProfileSave('me'), { wrapper });
    await result.current.save({ ...form, handicapIndex }, { profileFields: 'handicap' });
    expect(h.update).toHaveBeenCalledWith({ manual_handicap_index: 6.4, updated_at: expect.any(String) });
  });
  it('3. typing 60 still leaves Save disabled', () => {
    mount(); open('handicap'); typeHcp('60');
    expect(box().value).toBe('60'); expect(validOwnHandicap('60')).toBe(false); expect(done()).toBeDisabled();
    fireEvent.click(done()); expect(h.save).not.toHaveBeenCalled();
    typeHcp('6,0'); expect(box().value).toBe('6.0'); expect(done()).toBeEnabled();
  });
  it('4. typing +1,2 turns the plus switch on, shows 1.2 and saves +1.2', async () => {
    mount(); open('handicap'); typeHcp('+1,2');
    expect(box().value).toBe('1.2'); expect(screen.getByRole('switch', { name: 'Plus handicap' })).toHaveAttribute('aria-checked', 'true'); expect(done()).toBeEnabled();
    fireEvent.click(done()); await waitFor(() => expect(h.save).toHaveBeenCalledWith('handicap', { handicapIndex: '+1.2' }));
  });
  it('5. the connected sheet is unchanged: no own-handicap input and Done does not save', () => {
    mount({}, connection, 1.5, 6.4); open('handicap');
    expect(within(screen.getByTestId('ep-sheet-handicap')).queryByRole('textbox')).toBeNull(); expect(done()).toBeEnabled();
    fireEvent.click(done()); expect(h.save).not.toHaveBeenCalled(); expect(h.update).not.toHaveBeenCalled();
  });
});
