/** Brief 167 — Edit profile and sign-up set-up redesign (mock167, frames 1–39). */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ProfileFormData } from '@/components/profile/profile-wizard/types';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
type Course = { id: string; name: string; region?: string; club_id: string | null };
const h = vi.hoisted(() => ({
  profile: null as Record<string, unknown> | null,
  save: vi.fn(async (_f: unknown, _o: unknown): Promise<boolean | 'username_taken'> => true),
  rpc: vi.fn(async (_n: string, _a?: unknown): Promise<{ data: unknown; error: unknown }> => ({ data: null, error: null })),
  update: vi.fn(), taken: 0,
  setHv: vi.fn(async (_v: string): Promise<boolean> => true), hv: 'public',
  own: { settled: true, noHandicap: false, pro: false },
  pro: { verified: false, pending: false, declined: false, kind: null as string | null, tour: null, tourCode: null, club: null, body: null, reviewReason: null, request: null, isLoading: false, unknown: false },
  home: { state: 'none', pendingName: null as string | null, hasOpenRequest: false, isLoading: false },
  top: [] as { position: number; name: string }[],
  picker: vi.fn(),
  courses: [] as Course[],
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me', user_metadata: {} }, loading: false }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: h.profile, loading: false, isError: false, refetch: vi.fn() }) }));
vi.mock('@/hooks/useProfileSave', () => ({ useProfileSave: () => ({ save: h.save, isSaving: false }) }));
vi.mock('@/hooks/usePrivacySettings', () => ({ usePrivacySettings: () => ({ handicapVisibility: h.hv, setHandicapVisibilityLevel: h.setHv, isUpdatingHandicapVisibility: false }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null, isSuccess: true, isError: false, isLoading: false }), useHandicapTrend: () => ({ data: undefined, isPending: false, isError: false }), whsKeys: {} }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => h.own }));
vi.mock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => h.pro, useInvalidateMyProStatus: () => vi.fn() }));
vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => h.home }));
vi.mock('@/features/home-club/homeClubPickerStore', () => ({ openHomeClubPicker: h.picker }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: h.top, isLoading: false }) }));
vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: null, isSuccess: true, isError: false }), useMyPastCoaches: () => ({ data: [], isSuccess: true, isError: false }), useCoachFinder: () => ({ data: { following: [], results: [] }, searchQuery: '', isSuccess: true, isError: false, isPending: false, isSearching: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
vi.mock('@/components/settings/SettingsTabContent', () => ({ SettingsTabContent: () => <div data-testid="settings-tab-content" /> }));
vi.mock('@/components/profile/courses/AddCourseModal', () => ({ AddCourseModal: () => <div data-testid="top-editor" /> }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: vi.fn() }));
vi.mock('@/hooks/useHeaderVisibility', () => ({ useHideHeader: vi.fn() }));
vi.mock('@/hooks/useCourseSearch', () => ({ useCourseSearch: () => ({ data: h.courses, loading: false, error: null, refetch: vi.fn() }) }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: null, isPending: false, isError: false }) }));
vi.mock('@/hooks/useSocialCounts', () => ({ useSocialCounts: () => ({ data: { followers: 0, following: 0, friends: 0 }, isPending: false, isError: false }) }));
vi.mock('@/components/profile/handicap/whs/connect/useImportedCounts', () => ({ useImportedCounts: () => ({ data: null, isPending: false, isError: false }) }));
vi.mock('@/features/onboarding/WelcomeCropper', () => ({ WelcomeCropper: () => null }));
vi.mock('@/features/onboarding/WelcomeGolfers', () => ({ WelcomeGolfers: () => <div data-testid="step-three" />, useFollowAll: () => ({ all: vi.fn(), busy: false, done: false }) }));
vi.mock('@/features/onboarding/WelcomeHandicap', () => ({ WelcomeHandicap: () => <div data-testid="step-four" /> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: (name: string, args?: unknown) => h.rpc(name, args),
  from: () => {
    const chain = {
      select: () => chain, eq: () => chain, ilike: () => chain, not: () => chain, order: () => chain, limit: () => chain, in: () => chain,
      neq: async () => ({ count: h.taken-- > 0 ? 1 : 0, error: null }),
      update: (p: unknown) => { h.update(p); return chain; },
      maybeSingle: async () => ({ data: null, error: null }),
      single: async () => ({ data: { id: 'me' }, error: null }),
      then: (resolve: (v: unknown) => unknown) => resolve({ data: [], count: 10, error: null }),
    };
    return chain;
  },
} }));

import EditProfile from '@/pages/EditProfile';
import Welcome from '@/pages/Welcome';
import { EditProfileGolf } from '@/features/edit-profile/EditProfileGolf';
import { CompletionCard } from '@/features/edit-profile/EditProfileCompletion';
import { completionItems, type CompletionInputs } from '@/features/edit-profile/completionRules';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import { ProDetailsSheet } from '@/features/pro-verification/ProDetailsSheet';
import { writeWelcomeProgress, type WelcomeCourse } from '@/features/onboarding/welcomeRules';

const base = { id: 'me', display_name: 'Benjamin Holmes', first_name: 'Benjamin', last_name: 'Holmes', username: 'benjaminholmes', username_changed_at: null, bio: 'Golf, every minute.', city: 'London', country: 'England', gender: 'male', home_club: 'Sundridge Park', primary_club_id: 'park', manual_handicap_index: 1.9, eg_handicap_index: null, header_photo_url: 'https://x/c.jpg', profile_photo_url: 'https://x/a.jpg', handicap_visibility: 'public', has_completed_onboarding: true };
const form: ProfileFormData = { displayName: 'Ben', username: 'ben', firstName: 'Ben', lastName: 'Holmes', bio: '', city: '', country: '', gender: 'male', profilePhotoUrl: null, headerPhotoUrl: null, profilePhotoBlob: null, headerPhotoBlob: null, homeClubName: 'Park', primaryClubId: 'park', additionalClubs: [{ id: 'a', clubId: 'a', name: 'Shortlands' }], handicapIndex: '', homeClubVisibility: 'public', additionalClubsVisibility: 'public', topTenVisibility: 'public', isPublic: true, isCreator: false, websites: [], instagramHandle: '', twitterHandle: '', tiktokHandle: '', youtubeHandle: '' };
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
const wrap = (ui: React.ReactNode, path = '/edit-profile') => render(<QueryClientProvider client={client()}><MemoryRouter initialEntries={[path]}><Routes><Route path="/edit-profile" element={ui} /><Route path="/welcome" element={ui} /><Route path="/profile/:username" element={<div data-testid="profile-page" />} /><Route path="/" element={<div data-testid="home" />} /></Routes></MemoryRouter></QueryClientProvider>);
const page = () => wrap(<EditProfile />);
const row = (group: string, key: string) => { const el = screen.getByTestId(group).querySelector(`[data-row="${key}"]`); if (!el) throw new Error(`Missing ${key}`); fireEvent.click(el); };
const flush = () => act(async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); });
const closeSheet = () => fireEvent.click(document.querySelector('.bizc-sheet-scrim')!);
const welcome = (step: number, course: WelcomeCourse | null = null) => { writeWelcomeProgress('me', { completed: step - 1, course, follows: 0 }); return wrap(<Welcome />, '/welcome'); };

beforeEach(() => {
  localStorage.clear(); vi.clearAllMocks();
  h.profile = { ...base }; h.save.mockResolvedValue(true); h.rpc.mockResolvedValue({ data: null, error: null }); h.taken = 0; h.hv = 'public'; h.setHv.mockResolvedValue(true);
  h.own = { settled: true, noHandicap: false, pro: false }; h.pro = { ...h.pro, verified: false, pending: false, kind: null };
  h.home = { state: 'none', pendingName: null, hasOpenRequest: false, isLoading: false }; h.top = []; h.courses = [];
});
afterEach(() => { cleanup(); vi.useRealTimers(); document.head.querySelectorAll('style[data-ep167-test]').forEach(n => n.remove()); });

describe('Brief 167 (1) page status', () => {
  const editBio = (value: string) => { row('ep-you', 'bio'); fireEvent.change(screen.getByRole('textbox', { name: 'Bio' }), { target: { value } }); fireEvent.click(within(screen.getByTestId('ep-sheet-bio')).getByRole('button', { name: 'Done' })); };
  it('nothing shows when idle; the pill reads Saving…, then Saved, and is gone after 1.5 seconds', async () => {
    vi.useFakeTimers();
    let resolve!: (v: boolean) => void; h.save.mockImplementation(() => new Promise<boolean>(r => { resolve = r; }));
    page(); expect(screen.queryByTestId('ep-saved')).toBeNull();
    editBio('New bio'); await flush();
    expect(screen.getByTestId('ep-saved')).toHaveAttribute('data-state', 'saving');
    expect(screen.getByTestId('ep-saved').textContent).toBe('Saving…');
    resolve(true); await flush();
    expect(screen.getByTestId('ep-saved')).toHaveAttribute('data-state', 'saved');
    expect(screen.getByTestId('ep-saved').textContent).toBe('Saved');
    act(() => { vi.advanceTimersByTime(1499); });
    expect(screen.getByTestId('ep-saved')).toHaveAttribute('data-leaving', 'false');
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByTestId('ep-saved')).toHaveAttribute('data-leaving', 'true');
    act(() => { vi.advanceTimersByTime(200); });
    expect(screen.queryByTestId('ep-saved')).toBeNull();
  });
  it('a failed save names the field and Try again re-runs the same save', async () => {
    h.save.mockResolvedValueOnce(false);
    page(); editBio('New bio');
    const bar = await waitFor(() => { const el = screen.getByTestId('ep-saved'); expect(el).toHaveAttribute('data-state', 'error'); return el; });
    expect(bar.textContent).toContain("Couldn't save your bio.");
    expect(bar.closest('main')?.firstElementChild).toBe(bar);
    fireEvent.click(within(bar).getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(h.save).toHaveBeenCalledTimes(2));
    expect(h.save.mock.calls[1]).toEqual(h.save.mock.calls[0]);
    expect(h.save.mock.calls[1][1]).toEqual({ profileFields: 'bio' });
    await waitFor(() => expect(screen.getByTestId('ep-saved')).toHaveAttribute('data-state', 'saved'));
    expect(screen.queryByText("Couldn't save your bio.")).toBeNull();
  });
});

describe('Brief 167 (2) identity card', () => {
  it('the badge is a camera with a photo and a plus without one', () => {
    page(); expect(screen.getByTestId('ep-avatar-badge')).toHaveAttribute('data-icon', 'camera'); expect(screen.getByTestId('ep-avatar-badge').querySelector('svg.lucide-camera')).not.toBeNull(); cleanup();
    h.profile = { ...base, profile_photo_url: null }; page();
    expect(screen.getByTestId('ep-avatar-badge')).toHaveAttribute('data-icon', 'plus'); expect(screen.getByTestId('ep-avatar-badge').querySelector('svg.lucide-plus')).not.toBeNull();
  });
  it('View profile goes to /profile/{username}', () => { page(); fireEvent.click(screen.getByRole('button', { name: 'View profile' })); expect(screen.getByTestId('profile-page')).toBeInTheDocument(); });
  it('with no cover the band reads Add a cover photo', () => {
    h.profile = { ...base, header_photo_url: null }; page();
    expect(screen.getByTestId('ep-cover')).toHaveAttribute('data-empty', 'true'); expect(screen.getByTestId('ep-cover').textContent).toBe('Add a cover photo');
    expect(screen.getByTestId('ep-cover').querySelector('img')).toBeNull();
  });
});

describe('Brief 167 (3) completion card', () => {
  const none: CompletionInputs = { avatar: null, cover: null, bio: '', homeClub: false, pendingClub: false, handicap: null, linked: false };
  it('counts exactly five items in order, four for pros', () => {
    expect(completionItems(none).map(i => i.key)).toEqual(['avatar', 'cover', 'bio', 'homeClub', 'handicap']);
    expect(completionItems(none).map(i => i.label)).toEqual(['Add a photo', 'Add a cover photo', 'Add a bio', 'Add your home club', 'Connect your handicap']);
    expect(completionItems({ ...none, pro: true }).map(i => i.key)).toEqual(['avatar', 'cover', 'bio', 'homeClub']);
    expect(completionItems({ ...none, pendingClub: true }).find(i => i.key === 'homeClub')?.done).toBe(true);
  });
  it('is absent when every item is done', () => { render(<CompletionCard inputs={{ avatar: '/a', cover: '/c', bio: 'b', homeClub: true, pendingClub: false, handicap: 1 }} loading={false} onAction={vi.fn()} />); expect(screen.queryByTestId('ep-completion')).toBeNull(); });
  it('shows N of 5 and only the next two items', () => {
    const onAction = vi.fn(); render(<CompletionCard inputs={{ ...none, cover: '/c', bio: 'b' }} loading={false} onAction={onAction} />);
    expect(screen.getByTestId('ep-completion-count').textContent).toBe('2 of 5');
    expect(screen.getAllByRole('button').map(b => b.textContent)).toEqual(['Add a photo', 'Add your home club']);
    expect(screen.getByRole('progressbar').children).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: 'Add your home club' })); expect(onAction).toHaveBeenCalledWith('homeClub');
    cleanup(); render(<CompletionCard inputs={{ ...none, pro: true }} loading={false} onAction={vi.fn()} />);
    expect(screen.getByTestId('ep-completion-count').textContent).toBe('0 of 4');
  });
});

describe('Brief 167 (4) section labels', () => {
  it('You, Profile type, Your golf and Links compute to rgb(248, 250, 252)', () => {
    const style = document.createElement('style'); style.setAttribute('data-ep167-test', ''); style.textContent = readFileSync('src/features/edit-profile/edit-profile-167.css', 'utf8'); document.head.appendChild(style);
    page(); const labels = Array.from(document.querySelectorAll<HTMLElement>('main[data-ep-profile] .ep7-eb'));
    expect(labels.map(l => l.textContent)).toEqual(['You', 'Profile type', 'Your golf', 'Links']);
    for (const label of labels) expect(getComputedStyle(label).color).toBe('rgb(248, 250, 252)');
  });
});

describe('Brief 167 (5) privacy lines', () => {
  it.each([['public', 'Everyone'], ['followers', 'Followers & Friends'], ['friends', 'Friends only'], ['private', 'Only me']])('a stored %s reads %s on Home club, Other clubs and Top 10', (value, label) => {
    h.profile = { ...base, home_club_visibility: value, additional_clubs_visibility: value, top_ten_visibility: value }; page();
    for (const key of ['homeClubVisibility', 'additionalClubsVisibility', 'topTenVisibility']) { const line = screen.getByTestId(`ep-privacy-${key}`); expect(line.textContent).toBe(label); expect(line).toHaveAttribute('data-privacy', value); expect(line.querySelector('svg')).not.toBeNull(); }
  });
  it.each([['public', 'Everyone'], ['friends', 'Friends only'], ['private', 'Only me']])('Handicap maps %s to %s', (value, label) => { h.hv = value; page(); expect(screen.getByTestId('ep-privacy-handicap').textContent).toBe(label); });
  it("a pro's Handicap row reads Not needed · PRO with no privacy line and opens nothing", () => {
    h.own = { settled: true, noHandicap: true, pro: true }; page();
    expect(screen.getByTestId('ep-golf-handicap-pro').textContent).toBe('Not needed · PRO');
    expect(screen.queryByTestId('ep-privacy-handicap')).toBeNull();
    fireEvent.click(screen.getByTestId('ep-golf-handicap-pro')); expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('ep-privacy-homeClubVisibility')).toBeInTheDocument();
  });
});

describe('Brief 167 (6) no Who sees what', () => {
  it('has no such heading, and the footer link switches to the Settings tab', () => {
    page(); expect(screen.queryByText('Who sees what')).toBeNull(); expect(screen.queryByTestId('ep-visibility')).toBeNull();
    const foot = screen.getByTestId('ep-privacy-foot'); expect(foot.textContent).toBe('More privacy choices are in Settings');
    fireEvent.click(foot);
    expect(screen.getByTestId('settings-tab-content')).toBeInTheDocument(); expect(screen.getAllByRole('tab')[1]).toHaveAttribute('aria-selected', 'true');
  });
});

describe('Brief 167 (7) each sheet saves its own privacy choice', () => {
  const golfSave = vi.fn(async (_f: unknown, _p: unknown) => true);
  const golf = () => render(<QueryClientProvider client={client()}><MemoryRouter><EditProfileGolf userId="me" form={form} connection={null} egHandicapIndex={null} manualHandicapIndex={1.9} onSave={golfSave} /></MemoryRouter></QueryClientProvider>);
  beforeEach(() => golfSave.mockClear());
  it.each([['homeClub', 'ep-sheet-home', 'homeClubVisibility'], ['additionalClubs', 'ep-sheet-additionalClubs', 'additionalClubsVisibility'], ['topTen', 'ep-sheet-topTen', 'topTenVisibility']] as const)('%s sheet saves %3$s on a choice', async (key, sheet, field) => {
    golf(); row('ep-golf', key);
    const radios = within(screen.getByTestId(sheet)).getAllByRole('radio'); expect(radios.map(r => r.textContent)).toEqual(['Everyone', 'Followers & Friends', 'Friends only', 'Only me']);
    fireEvent.click(radios[3]);
    await waitFor(() => expect(golfSave).toHaveBeenCalledWith(field, { [field]: 'private' })); expect(golfSave).toHaveBeenCalledTimes(1);
  });
  it('the Handicap sheet calls setHandicapVisibilityLevel and drives the page pill', async () => {
    page(); row('ep-golf', 'handicap');
    const radios = within(screen.getByTestId('ep-sheet-handicap')).getAllByRole('radio'); expect(radios.map(r => r.textContent)).toEqual(['Everyone', 'Friends only', 'Only me']);
    fireEvent.click(radios[2]);
    await waitFor(() => expect(h.setHv).toHaveBeenCalledWith('private')); expect(h.save).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByTestId('ep-saved')).toHaveAttribute('data-state', 'saved'));
  });
  it('a refused handicap choice shows the bar naming the privacy choice', async () => {
    h.setHv.mockResolvedValueOnce(false); page(); row('ep-golf', 'handicap');
    fireEvent.click(within(screen.getByTestId('ep-sheet-handicap')).getAllByRole('radio')[1]);
    await waitFor(() => expect(screen.getByTestId('ep-saved').textContent).toContain("Couldn't save your privacy choice."));
  });
});

describe('Brief 167 (8) sheet look', () => {
  it('every Edit profile sheet carries data-ep167', () => {
    h.profile = { ...base, additional_clubs: [{ id: 'a', club_id: 'a', name: 'Shortlands' }] }; page();
    const sheets: [string, () => void][] = [
      ['ep-photo-actions', () => fireEvent.click(screen.getByTestId('ep-avatar'))], ['ep-photo-actions', () => fireEvent.click(screen.getByTestId('ep-cover'))],
      ...(['name', 'username', 'bio', 'location', 'gender'] as const).map(k => [`ep-sheet-${k}`, () => row('ep-you', k)] as [string, () => void]),
      ['ep-sheet-handicap', () => row('ep-golf', 'handicap')], ['ep-sheet-home', () => row('ep-golf', 'homeClub')], ['ep-sheet-topTen', () => row('ep-golf', 'topTen')],
      ['ep-sheet-coach', () => fireEvent.click(document.querySelector('[data-your-coach]') as HTMLElement)],
      ['ep-sheet-websites', () => row('ep-links', 'websites')], ['ep-sheet-socials', () => row('ep-links', 'socials')],
    ];
    for (const [id, open] of sheets) { open(); const sheet = screen.getByTestId(id); expect(sheet).toHaveClass('bizc-sheet'); expect(sheet.hasAttribute('data-ep167')).toBe(true); expect(sheet.querySelector('.ep7-sbody')).not.toBeNull(); closeSheet(); expect(screen.queryByTestId(id)).toBeNull(); }
  });
  it('the Other clubs sheet carries it too', () => { render(<QueryClientProvider client={client()}><MemoryRouter><EditProfileGolf userId="me" form={form} connection={null} egHandicapIndex={null} manualHandicapIndex={null} onSave={async () => true} /></MemoryRouter></QueryClientProvider>); row('ep-golf', 'additionalClubs'); expect(screen.getByTestId('ep-sheet-additionalClubs').hasAttribute('data-ep167')).toBe(true); });
  it('a business-editor BizcSheet does not', () => { render(<BizcSheet title="About" testId="biz" onDone={vi.fn()}><p>x</p></BizcSheet>); expect(screen.getByTestId('biz').hasAttribute('data-ep167')).toBe(false); expect(screen.getByTestId('biz').querySelector('.ep7-sbody')).toBeNull(); });
});

describe('Brief 167 (9) Gender sheet', () => {
  it('uses the options tile with radios', () => {
    page(); row('ep-you', 'gender'); const tile = screen.getByTestId('ep7-gender-options');
    expect(tile).toHaveClass('ep7-tile'); const radios = within(tile).getAllByRole('radio');
    expect(radios.map(r => r.textContent)).toEqual(['Male', 'Female', 'Prefer not to say']);
    for (const r of radios) { expect(r).toHaveClass('ep7-o'); expect(r.querySelector('.ep7-rad')).not.toBeNull(); }
    expect(radios[0]).toHaveAttribute('aria-checked', 'true'); expect(radios[1]).toHaveAttribute('aria-checked', 'false');
    expect(document.querySelector('.ep-opts')).toBeNull();
  });
});

describe('Brief 167 (10) username too soon', () => {
  const soon = () => { h.profile = { ...base, username_changed_at: new Date(Date.now() - 2 * 86_400_000).toISOString() }; page(); row('ep-you', 'username'); };
  it('shows the previous-link note when get_my_previous_username returns a name', async () => {
    h.rpc.mockImplementation(async (name: string) => ({ data: name === 'get_my_previous_username' ? 'benholmes' : null, error: null })); soon();
    expect((await screen.findByTestId('ep-previous-link')).textContent).toBe('Your old link, clbhouz.co.uk/profile/benholmes, keeps working for 90 days.');
    expect(within(screen.getByTestId('ep-sheet-username')).getByRole('button', { name: 'Done' })).not.toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Username' })).toHaveAttribute('readonly');
  });
  it.each([['null', { data: null, error: null }], ['an error', { data: null, error: { message: 'x' } }]])('leaves the note out on %s', async (_label, reply) => {
    h.rpc.mockResolvedValue(reply); soon();
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_my_previous_username', undefined)); await flush();
    expect(screen.queryByTestId('ep-previous-link')).toBeNull(); expect(screen.getByTestId('ep-sheet-username')).toBeInTheDocument();
  });
});

describe('Brief 167 (11) Golf professional sheet', () => {
  it('is titled Get your PRO label', () => { render(<QueryClientProvider client={client()}><ProDetailsSheet userId="me" open onClose={vi.fn()} /></QueryClientProvider>); expect(document.getElementById('pds-title')?.textContent).toBe('Get your PRO label'); expect(screen.queryByText('Tell us about your golf')).toBeNull(); });
});

describe('Brief 167 (12) Welcome', () => {
  it.each([[1, false], [2, true], [3, true], [4, true], [5, false]] as const)('step %i shows Skip the rest: %s', async (step, shown) => {
    welcome(step); await waitFor(() => expect(document.querySelector('[data-welcome-step]')).toHaveAttribute('data-welcome-step', String(step))); await flush();
    expect(!!screen.queryByRole('button', { name: 'Skip the rest' })).toBe(shown); expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
  });
  it('a taken name shows the suggestion and tapping it fills the field', async () => {
    welcome(1); const input = document.querySelector('#welcome-username') as HTMLInputElement;
    await waitFor(() => expect(input).toHaveValue('benjaminholmes'));
    h.taken = 1; fireEvent.change(input, { target: { value: 'bholmes' } });
    const alert = await screen.findByRole('alert'); expect(alert.textContent).toBe('That username is taken. How about bholmes1?');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    fireEvent.click(within(alert).getByRole('button', { name: 'bholmes1' }));
    expect(input).toHaveValue('bholmes1');
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });
  it('an invalid name shows the rule', async () => { welcome(1); const input = document.querySelector('#welcome-username') as HTMLInputElement; await waitFor(() => expect(input).toHaveValue('benjaminholmes')); fireEvent.change(input, { target: { value: 'a!' } }); expect((await screen.findByRole('alert')).textContent).toBe('3 to 20 lowercase letters, numbers, _ or .'); });
  it('step 1 has the optional card heading and both switches with their labels', () => {
    welcome(1); const card = document.querySelector('[data-welcome-optional]') as HTMLElement;
    expect(card.querySelector('.welcome-opt-head')?.textContent).toBe('Are you either of these?Optional');
    expect(within(card).getAllByRole('switch').map(s => s.getAttribute('aria-label'))).toEqual(['Content creator profile', 'Golf professional profile']);
    expect(card.textContent).toContain('Your videos come first on your profile.'); expect(card.textContent).toContain("A PRO label, once we've checked. No handicap needed.");
    expect(document.querySelector('.welcome-creator')).toBeNull();
  });
  const clubless: Course = { id: 'pp', name: 'Sundridge Pitch and Putt', club_id: null };
  const pickClubless = async () => { h.courses = [clubless]; welcome(2); fireEvent.change(screen.getByRole('textbox', { name: 'Search courses' }), { target: { value: 'sundridge' } }); const result = await screen.findByRole('button', { name: /Sundridge Pitch and Putt/ }); expect(result.textContent).toContain('Not linked to a club yet'); fireEvent.click(result); };
  it('a club-less course says so, offers Continue and Pick a different course, and saves nothing', async () => {
    await pickClubless();
    expect(document.querySelector('[data-welcome-no-club]')?.textContent).toBe("This course isn't linked to a club yet, so it can't be your home club. You can set your home club from Edit profile any time.");
    expect(document.querySelector('.welcome-stats')).toBeNull(); expect(document.querySelector('[data-welcome-home-club]')).toBeNull();
    expect(screen.queryByRole('button', { name: 'This is my course' })).toBeNull(); expect(screen.getByRole('button', { name: 'Pick a different course' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(document.querySelector('[data-welcome-step]')).toHaveAttribute('data-welcome-step', '3'));
    expect(h.save).not.toHaveBeenCalled(); expect(h.update).not.toHaveBeenCalled();
  });
  it('Pick a different course clears the pick and focuses the search', async () => {
    await pickClubless(); fireEvent.click(screen.getByRole('button', { name: 'Pick a different course' }));
    expect(document.querySelector('.welcome-course-card')).toBeNull(); expect(screen.getByRole('textbox', { name: 'Search courses' })).toBe(document.activeElement);
    expect(screen.getByRole('button', { name: 'This is my course' })).toBeDisabled(); expect(h.save).not.toHaveBeenCalled();
  });
  it('step 5 has no home-course line for a club-less course, and has it for a course with a club', async () => {
    welcome(5, clubless); await screen.findByText('This is how golfers will see you.'); expect(document.querySelector('[data-welcome-home-course]')).toBeNull(); cleanup();
    welcome(5, { id: 'e', name: 'Sundridge Park (East)', club_id: 'park' }); await screen.findByText('This is how golfers will see you.'); expect(document.querySelector('[data-welcome-home-course]')?.textContent).toBe('Sundridge Park (East)');
  });
});

describe('Brief 167b', () => {
  it('on the Edit profile page, both Profile type rows share one card, Creator first', () => {
    page(); const creator = screen.getByTestId('ep-profile-type'); const pro = screen.getByTestId('ep-pro'); const card = creator.closest('.ep7-rows');
    expect(card).not.toBeNull(); expect(pro.closest('.ep7-rows')).toBe(card);
    expect(Array.from(card!.children).filter(c => c.classList.contains('ep7-row'))).toEqual([creator, pro]);
    expect(creator.style.marginBottom).toBe('');
  });
  it('the pro Handicap row has no chevron and opens nothing', () => {
    h.own = { settled: true, noHandicap: true, pro: true }; page();
    const row = document.querySelector('[data-row="handicap-pro"]') as HTMLElement;
    expect(row.textContent).toBe('HandicapNot needed · PRO'); expect(row.querySelector('svg')).toBeNull(); expect(row.tagName).toBe('DIV');
    expect(document.querySelector('[data-row="homeClub"] svg.ep7-cv')).not.toBeNull();
    fireEvent.click(row); expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('the step 5 Start here label computes to rgb(248, 250, 252)', async () => {
    const style = document.createElement('style'); style.setAttribute('data-ep167-test', ''); style.textContent = readFileSync('src/styles/welcome.css', 'utf8'); document.head.appendChild(style);
    welcome(5); await screen.findByText('This is how golfers will see you.');
    const label = document.querySelector('.welcome-final-sec') as HTMLElement;
    expect(label.textContent).toBe('Start here'); expect(getComputedStyle(label).color).toBe('rgb(248, 250, 252)');
  });
});
