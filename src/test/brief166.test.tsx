/** Brief 166 — Edit profile and sign-up: privacy, saving and error fixes. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { readFileSync } from 'node:fs';
import type { ProfileFormData } from '@/components/profile/profile-wizard/types';

type Reply = { data: unknown; error: unknown };
const h = vi.hoisted(() => ({
  toastError: vi.fn(), toastSuccess: vi.fn(),
  from: vi.fn(), update: vi.fn(), insert: vi.fn(), del: vi.fn(),
  rpc: vi.fn(),
  row: null as Record<string, unknown> | null,
  single: { data: { id: 'me' }, error: null } as { data: unknown; error: unknown },
  singleRejects: null as Error | null,
  writeError: null as unknown,
  pro: { verified: false, pending: false, declined: false, kind: null as string | null, tour: null as string | null, tourCode: null, club: null, body: null, reviewReason: null, request: null },
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: h.toastError, success: h.toastSuccess }) }));
vi.mock('@/utils/r2OnlyUpload', () => ({ uploadToR2Only: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: { getUser: async () => ({ data: { user: { id: 'me' } }, error: null }) },
  /* Brief 173: the own row and the privacy-ruled club columns come through the
     read functions; they answer the same h.row the user_profiles read gave. */
  rpc: (name: string, args: unknown) => {
    const recorded = h.rpc(name, args);
    if (name === 'get_my_profile') return Promise.resolve({ data: h.row ? [{ id: 'me', ...h.row }] : [], error: null });
    if (name === 'get_profile_private') return Promise.resolve({ data: h.row ? [{ id: (args as { p_ids: string[] }).p_ids[0], ...h.row }] : [], error: null });
    return recorded;
  },
  from: (table: string) => {
    h.from(table);
    const chain = {
      select: () => chain, eq: () => chain, ilike: () => chain, not: () => chain, order: () => chain, limit: () => chain,
      neq: async () => ({ count: 0, error: null }),
      update: (p: unknown) => { h.update(p); return chain; },
      insert: (p: unknown) => { h.insert(p); return chain; },
      delete: () => { h.del(table); return chain; },
      maybeSingle: async () => ({ data: table === 'golf_clubs' ? (h.row?.primary_club ?? null) : h.row, error: null }),
      single: async () => { if (h.singleRejects) throw h.singleRejects; return h.single; },
      then: (resolve: (v: unknown) => unknown) => resolve({ data: null, count: null, error: h.writeError }),
    };
    return chain;
  },
} }));
/* Welcome is rendered at screen one only (case 7); its other screens and the
   pro sheet are mocked whole, as ob1Welcome.test.tsx does. */
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me', user_metadata: { full_name: 'Auth Name' } }, loading: false }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'me', first_name: 'Ben', last_name: 'Holmes', has_completed_onboarding: false }, loading: false, isError: false }) }));
vi.mock('@/hooks/useProfileForm', () => ({ useProfileForm: () => ({ form: { firstName: 'Ben', lastName: 'Holmes', homeClubName: '', profilePhotoUrl: null }, setField: vi.fn() }) }));
vi.mock('@/hooks/useCourseSearch', () => ({ useCourseSearch: () => ({ data: [], loading: false, error: null }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: vi.fn() }));
vi.mock('@/hooks/useHeaderVisibility', () => ({ useHideHeader: vi.fn() }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/profile/edit-v2/ProfilePhotoCard', () => ({ ProfilePhotoCard: () => null }));
vi.mock('@/lib/whs/hooks', async () => ({ ...(await vi.importActual<typeof import('@/lib/whs/hooks')>('@/lib/whs/hooks')), useWhsConnection: () => ({ data: null, isSuccess: true, isError: false }) }));
vi.mock('@/features/onboarding/WelcomeCropper', () => ({ WelcomeCropper: () => null }));
vi.mock('@/features/onboarding/WelcomeCourseCard', () => ({ WelcomeCourseCard: () => null }));
vi.mock('@/features/onboarding/WelcomeGolfers', () => ({ WelcomeGolfers: () => null }));
vi.mock('@/features/onboarding/WelcomeHandicap', () => ({ WelcomeHandicap: () => null }));
vi.mock('@/features/onboarding/WelcomeFirstLook', () => ({ WelcomeFirstLook: () => null }));
vi.mock('@/features/pro-verification/ProDetailsSheet', () => ({ ProDetailsSheet: () => null }));
vi.mock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => ({ ...h.pro, isLoading: false }), useInvalidateMyProStatus: () => vi.fn() }));

import { useProfileClubs } from '@/components/profile/hooks/useProfileClubs';
import { useMyAskerLabel } from '@/features/pro-profile/useProAsk';
import { useProfileSave } from '@/hooks/useProfileSave';
import { useSetHomeClub } from '@/features/home-club/useSetHomeClub';
import { socialHandle } from '@/features/edit-profile/linkPrivacyRules';
import { writeWelcomeProgress } from '@/features/onboarding/welcomeRules';
import Welcome from '@/pages/Welcome';

const form: ProfileFormData = { displayName: 'Ben', username: 'ben', firstName: 'Ben', lastName: 'Holmes', bio: '', city: '', country: '', gender: 'male', profilePhotoUrl: null, headerPhotoUrl: null, profilePhotoBlob: null, headerPhotoBlob: null, homeClubName: 'Home', primaryClubId: 'home', additionalClubs: [], handicapIndex: '', homeClubVisibility: 'private', additionalClubsVisibility: 'friends', topTenVisibility: 'private', isPublic: false, isCreator: false, websites: [], instagramHandle: '', twitterHandle: '', tiktokHandle: '', youtubeHandle: '' };
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client()}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
const clubRow = (visibility: string) => ({ primary_club_id: 'club', home_club: 'Park', home_club_visibility: visibility, primary_club: { id: 'club', name: 'Park Golf Club' } });
const clubsRpc = (reply: Reply) => h.rpc.mockImplementation(async (name: string) => name === 'get_home_clubs_for_user' ? reply : { data: null, error: null });
const clubs = async (viewer: string) => { const view = renderHook(() => useProfileClubs('owner', viewer), { wrapper }); await waitFor(() => expect(view.result.current.isLoading).toBe(false)); return view.result.current; };
const RAW = 'duplicate key value violates unique constraint "x"';

beforeEach(() => {
  vi.clearAllMocks(); localStorage.clear();
  h.row = null; h.single = { data: { id: 'me' }, error: null }; h.singleRejects = null; h.writeError = null;
  h.pro = { ...h.pro, pending: false, verified: false, kind: null, tour: null };
  h.rpc.mockImplementation(async () => ({ data: null, error: null }));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Brief 166', () => {
  it('(1) home club follows the server ruling for visitors, always shows for the owner and fails closed', async () => {
    h.row = clubRow('public');
    clubsRpc({ data: { user_id: 'owner', primary_club: null, additional_count: 0, additional_preview: [], primary_visible: false, additional_visible: false }, error: null });
    expect((await clubs('visitor')).homeClub).toBeNull();
    cleanup();

    h.row = clubRow('friends');
    clubsRpc({ data: { user_id: 'owner', primary_club: { id: 'club', name: 'Park Golf Club' }, additional_count: 0, additional_preview: [], primary_visible: true, additional_visible: false }, error: null });
    expect((await clubs('visitor')).homeClub).toEqual({ id: 'club', name: 'Park Golf Club', isPrimary: true });
    cleanup();

    h.row = clubRow('private');
    clubsRpc({ data: { user_id: 'owner', primary_club: null, additional_count: 0, additional_preview: [], primary_visible: false, additional_visible: false }, error: null });
    expect((await clubs('owner')).homeClub).toEqual({ id: 'club', name: 'Park Golf Club', isPrimary: true });
    cleanup();

    h.row = clubRow('public');
    clubsRpc({ data: null, error: { message: 'boom' } });
    expect((await clubs('visitor')).homeClub).toBeNull();
    cleanup();
    expect((await clubs('owner')).homeClub).not.toBeNull();
  });

  it.each([['friends', false], ['followers', false], ['public', true]] as const)('(2) asker label: %s club is public %s', async (visibility, expected) => {
    h.row = { home_club: 'Park', home_club_visibility: visibility };
    const view = renderHook(() => useMyAskerLabel('me', true), { wrapper });
    await waitFor(() => expect(view.result.current.isSuccess).toBe(true));
    expect(view.result.current.data).toEqual({ club: 'Park', public: expected });
  });

  it('(3) other clubs save through set_my_other_clubs, without the home club or duplicates', async () => {
    h.rpc.mockImplementation(async () => ({ data: { ok: true, count: 2 }, error: null }));
    const { result } = renderHook(() => useProfileSave('me'), { wrapper });
    const saved = await result.current.save({ ...form, additionalClubs: [{ id: '1', clubId: 'park', name: 'Park' }, { id: '2', clubId: 'home', name: 'Home' }, { id: '3', clubId: 'park', name: 'Park' }, { id: '4', clubId: 'links', name: 'Links' }] }, { profileFields: 'additionalClubs' });
    expect(saved).toBe(true);
    expect(h.rpc).toHaveBeenCalledWith('set_my_other_clubs', { p_club_ids: ['park', 'links'] });
    expect(h.from).not.toHaveBeenCalledWith('user_home_clubs');
    expect(h.update).not.toHaveBeenCalled();
  });

  it('(4) a refused other-clubs save returns false with the fixed message', async () => {
    h.rpc.mockImplementation(async () => ({ data: { ok: false, reason: 'not_signed_in' }, error: null }));
    const { result } = renderHook(() => useProfileSave('me'), { wrapper });
    expect(await result.current.save({ ...form, additionalClubs: [{ id: '1', clubId: 'park', name: 'Park' }] }, { profileFields: 'additionalClubs' })).toBe(false);
    expect(h.toastError).toHaveBeenCalledWith("Couldn't save. Try again.");
  });

  it('(5) a rejected save never shows the server text', async () => {
    h.singleRejects = new Error(RAW);
    const { result } = renderHook(() => useProfileSave('me'), { wrapper });
    expect(await result.current.save({ ...form, bio: 'Hello' }, { profileFields: 'bio' })).toBe(false);
    expect(h.toastError).toHaveBeenCalledTimes(1);
    expect(h.toastError).toHaveBeenCalledWith("Couldn't save. Try again.");
    expect(JSON.stringify(h.toastError.mock.calls)).not.toContain('duplicate key');
  });

  it('(6) a failed home club save shows the fixed message', async () => {
    h.writeError = new Error(RAW);
    const { result } = renderHook(() => useSetHomeClub(), { wrapper });
    result.current.mutate({ id: 'park', name: 'Park' });
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith("Couldn't save your home club. Try again."));
    expect(JSON.stringify(h.toastError.mock.calls)).not.toContain('duplicate key');
  });

  it('(7) a failed pro withdrawal on Welcome shows the fixed message', async () => {
    h.pro = { ...h.pro, pending: true, kind: 'tour_pro', tour: 'PGA TOUR' };
    h.rpc.mockImplementation(async (name: string) => name === 'withdraw_pro_verification' ? { data: null, error: { message: RAW } } : { data: null, error: null });
    writeWelcomeProgress('me', { completed: 0, course: null, follows: 0 });
    render(<QueryClientProvider client={client()}><MemoryRouter><Welcome /></MemoryRouter></QueryClientProvider>);
    fireEvent.click(screen.getByRole('switch', { name: 'Golf professional profile' }));
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith("Couldn't withdraw your request. Try again."));
    expect(h.rpc).toHaveBeenCalledWith('withdraw_pro_verification', undefined);
    expect(JSON.stringify(h.toastError.mock.calls)).not.toContain('duplicate key');
  });

  it.each([
    ['https://www.instagram.com/benholmes/?hl=en', 'benholmes'],
    ['instagram.com/benholmes', 'benholmes'],
    ['https://youtube.com/@benholmes', 'benholmes'],
    ['tiktok.com/@ben.golf', 'ben.golf'],
    ['https://x.com/ben_h', 'ben_h'],
    ['@@ben', 'ben'],
    [' ben ', 'ben'],
    ['', ''],
  ])('(8) socialHandle(%j) is %j', (raw, handle) => expect(socialHandle(raw)).toBe(handle));

  it('(9) the socials save writes handles, never links, to all four columns', async () => {
    const { result } = renderHook(() => useProfileSave('me'), { wrapper });
    await result.current.save({ ...form, instagramHandle: 'https://www.instagram.com/benholmes/?hl=en', twitterHandle: 'https://x.com/ben_h', tiktokHandle: 'tiktok.com/@ben.golf', youtubeHandle: 'https://youtube.com/@benholmes' }, { profileFields: 'socials' });
    expect(h.update).toHaveBeenCalledWith({ instagram_handle: 'benholmes', twitter_handle: 'ben_h', tiktok_handle: 'ben.golf', youtube_handle: 'benholmes', updated_at: expect.any(String) });
  });

  it('(10) useProfileSave has no direct other-clubs write and cannot finish onboarding', () => {
    const source = readFileSync('src/hooks/useProfileSave.ts', 'utf8');
    expect(source).not.toContain(".from('user_home_clubs')");
    expect(source).not.toContain('has_completed_onboarding');
    expect(source).toContain('// Brief 166: no full-form save. Every caller saves one part.');
  });
});
