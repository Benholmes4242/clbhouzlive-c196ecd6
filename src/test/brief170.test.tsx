/** Brief 170: six fixes from Ben's walk-through. Sign-up Back, hero home-club
 * prompt removal, club search on the keyboard, no Rounds tab for pros, the
 * Posts "+ New post" picker request and the chart feat row. No network. */
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import type { BrowseRegion } from '@/components/courses/useStatBrowse';

const h = vi.hoisted(() => ({
  userId: 'me', picker: vi.fn(), lock: vi.fn(), unlock: vi.fn(), save: vi.fn(), track: vi.fn(), setField: vi.fn(), rpc: vi.fn(), gate: vi.fn(() => false),
  profile: { id: 'me', first_name: 'Ben', last_name: 'Holmes', has_completed_onboarding: false } as Record<string, unknown>,
  kind: 'normal' as 'normal' | 'teaching_pro' | 'tour_pro', pending: false,
  clubStatus: { isLoading: true } as Record<string, unknown>, regions: [] as unknown[],
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: unknown = new Proxy(function () {}, { get(_t, k) {
    if (k === 'then') return (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null, count: 0 }).then(resolve);
    if (k === 'single' || k === 'maybeSingle') return async () => ({ data: { id: 'me', status: h.pending ? 'pending' : null, deleted_at: null }, error: null });
    return () => chain;
  } });
  return { supabase: { from: () => chain, rpc: h.rpc, channel: () => chain, removeChannel: () => {}, auth: { getSession: async () => ({ data: { session: null }, error: null }), getUser: async () => ({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } } };
});
vi.mock('@/features/home-club/homeClubPickerStore', () => ({ openHomeClubPicker: h.picker }));
vi.mock('@/lib/bodyScrollLock', async original => ({ ...await original<typeof import('@/lib/bodyScrollLock')>(), lockBodyScroll: h.lock, unlockBodyScroll: h.unlock }));
vi.mock('@/features/guest/useGuestActionGate', async original => ({ ...await original<typeof import('@/features/guest/useGuestActionGate')>(), gateGuestActionNow: h.gate }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: h.userId, is_anonymous: false, user_metadata: {} }, loading: false }) }));
// Welcome (set copied from ob1Welcome.test.tsx; the three step bodies are stubbed whole).
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: h.profile, loading: false, isError: false }) }));
vi.mock('@/hooks/useProfileForm', () => ({ useProfileForm: () => ({ form: { firstName: 'Ben', lastName: 'Holmes', homeClubName: '', profilePhotoUrl: null, isCreator: false }, setField: h.setField }) }));
vi.mock('@/hooks/useProfileSave', () => ({ useProfileSave: () => ({ save: h.save, isSaving: false }) }));
vi.mock('@/hooks/useCourseSearch', () => ({ useCourseSearch: () => ({ data: [], loading: false, error: null }) }));
vi.mock('@/hooks/useBottomNavVisibility', async original => ({ ...await original<typeof import('@/hooks/useBottomNavVisibility')>(), useHideBottomNav: vi.fn() }));
vi.mock('@/hooks/useHeaderVisibility', async original => ({ ...await original<typeof import('@/hooks/useHeaderVisibility')>(), useHideHeader: vi.fn() }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null, isSuccess: true, isError: false, isLoading: false }), useHandicapTrend: () => ({ data: null, isPending: false }), useHandicapHistory: () => ({ data: [], isPending: false }) }));
vi.mock('@/features/onboarding/WelcomeGolfers', () => ({ WelcomeGolfers: () => <div data-testid="golfers" /> }));
vi.mock('@/features/onboarding/WelcomeHandicap', () => ({ WelcomeHandicap: (p: { onOpenConnect: (c: { id: string }) => void; onSyncingChange: (s: boolean) => void }) => <><button onClick={() => p.onOpenConnect({ id: 'gb-eng' })}>open-connect</button><button onClick={() => p.onSyncingChange(true)}>start-sync</button></> }));
vi.mock('@/features/onboarding/WelcomeFirstLook', () => ({ WelcomeFirstLook: () => <div data-first-look /> }));
vi.mock('@/features/onboarding/WelcomeCourseCard', () => ({ WelcomeCourseCard: (p: { course: { name: string } }) => <div data-testid="course-card">{p.course.name}</div> }));
vi.mock('@/features/onboarding/WelcomeCropper', () => ({ WelcomeCropper: () => null }));
vi.mock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => ({ verified: false, pending: false, declined: false, kind: null, tour: null, tourCode: null, club: null, body: null, reviewReason: null, request: null, isLoading: false }), useInvalidateMyProStatus: () => vi.fn() }));
vi.mock('@/features/pro-verification/ProDetailsSheet', () => ({ ProDetailsSheet: () => null }));
// Profile page (set copied from proOwnerClubs.test.tsx).
vi.mock('@/lib/openWithOrigin', () => ({ openWithOrigin: vi.fn() }));
vi.mock('@/hooks/useUserProfile.tsx', () => ({ useUserProfile: () => ({ data: { id: 'me', username: 'ellie', display_name: 'Ellie', user_type: 'personal', is_public: true, websites: [] }, isLoading: false, isError: false }) }));
vi.mock('@/components/friend-sheet/FriendSheetProvider', () => ({ useOpenFriendSheet: () => ({ open: vi.fn() }) }));
vi.mock('@/components/friend-sheet/useMemberTapResolver', () => ({ compareRouteFor: (id: string) => `/compare/${id}`, useMemberTapResolver: () => ({ resolve: vi.fn() }) }));
vi.mock('@/hooks/usePersonalPostsCount', () => ({ usePersonalPostsCount: () => ({ data: 0 }) }));
vi.mock('@/hooks/usePersonalReviewsCount', () => ({ usePersonalReviewsCount: () => ({ data: 0, isFetched: true, isError: false }) }));
vi.mock('@/hooks/useProfileAchievements', () => ({ useProfileAchievements: () => ({ data: [], isLoading: false }) }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false }) }));
vi.mock('@/hooks/useFollowState', () => ({ useFollowState: () => ({ isFollowing: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/hooks/messaging/useStartConversation', () => ({ useStartConversation: () => ({ start: vi.fn(), isStarting: false }) }));
vi.mock('@/hooks/useFriendship', () => ({ useFriendship: () => ({ status: 'none', isUpdating: false, sendRequest: vi.fn(), cancelRequest: vi.fn(), acceptRequest: vi.fn(), declineRequest: vi.fn(), unfriend: vi.fn() }) }));
vi.mock('@/hooks/useSocialCounts', () => ({ useSocialCounts: () => ({ data: {}, isFetched: true, isError: false }) }));
vi.mock('@/hooks/useRealtimeSocialCounts', () => ({ useRealtimeSocialCounts: () => {} }));
vi.mock('@/hooks/useBlockActions', () => ({ useBlockActions: () => ({ blockUser: vi.fn() }) }));
vi.mock('@/hooks/useMyBusinesses', () => ({ useMyBusinesses: () => ({ data: [] }) }));
vi.mock('@/hooks/useUserCourseSummary', () => ({ useUserCourseSummary: () => ({ totalCoursesPlayed: 0, isCoursesError: false }) }));
vi.mock('@/hooks/profile/useMemberRoundTotal', () => ({ useMemberRoundTotal: () => ({ total: 0, state: 'ok' }) }));
vi.mock('@/components/profile/rounds/useProfileRounds', () => ({ useProfileRoundsCount: () => ({ data: 0 }), useProfileRounds: () => ({ data: [], isSuccess: true }), isFullEighteen: () => false }));
vi.mock('@/components/profile/hooks/useProfileClubs', () => ({ useProfileClubs: () => ({ homeClub: null, secondaryClubs: [], isLoading: false }) }));
vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => h.clubStatus }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(h.kind === 'normal' ? [] : [['me', { user_id: 'me', pro_kind: h.kind, pro_tour: h.kind === 'tour_pro' ? 'Alps Tour' : null, pro_tour_code: null, pro_club: null, pro_player_id: h.kind === 'tour_pro' ? 'player' : null }]]), isLoading: false }) }));
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: () => <div data-testid="hero" /> }));
vi.mock('@/features/pro-profile/ProProfileBuildOne', () => ({ ProProfileBuildOne: () => <div data-testid="hero" /> }));
vi.mock('@/features/pro-verification/ProfileTourTab', () => ({ ProfileTourTab: () => null }));
vi.mock('@/features/coach/BusinessCoachCards', () => ({ CoachProfileLine: () => null }));
vi.mock('@/components/profile/hero/ProfileTopTenRail', () => ({ ProfileTopTenRail: () => null }));
vi.mock('@/components/shared/AvatarLightbox', () => ({ AvatarLightbox: () => null }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: () => null }));
vi.mock('@/components/profile/handicap/whs/sections/compare/CompareMount', () => ({ default: () => null }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: (p: { onSetHomeClub?: () => void }) => <button onClick={p.onSetHomeClub}>overview-add-home-club</button> }));
// The real hero (case 5), set copied from coach108.test.tsx.
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurRanking', () => ({ useAmateurSummary: () => ({ data: null, isSuccess: true, isPending: false }), useAmateurHistory: () => ({ data: [], isSuccess: true }) }));
vi.mock('@/hooks/useHandicapTrend12mo', () => ({ useHandicapTrend12mo: () => ({ delta: null, direction: 'flat' }) }));
vi.mock('@/lib/whs/useHandicapChipState', () => ({ useHandicapChipState: () => ({ settled: true, connected: false, linked: false }) }));
vi.mock('@/lib/whs/usePercentile', () => ({ useHandicapPercentile: () => ({ data: null }) }));
vi.mock('@/components/profile/hooks/useClubCoverPhoto', () => ({ useClubCoverPhoto: () => ({ coverPhoto: null, isLoading: false }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [] }) }));
// By region (set copied from byRegionRotation.test.tsx).
vi.mock('@/components/courses/useStatBrowse', async original => ({ ...await original<typeof import('@/components/courses/useStatBrowse')>(), useCourseBrowseTruth: () => ({ data: { regions: h.regions }, isLoading: false, isFetched: true }) }));
vi.mock('@/components/courses/browse/PageLoadGate', async original => ({ ...await original<typeof import('@/components/courses/browse/PageLoadGate')>(), useSectionReady: () => {} }));
// Posts tab (case 12): the three reads that decide the empty state.
vi.mock('@/components/posts-tab/hooks/useProfilePosts', () => ({ useProfilePosts: () => ({ posts: [], isLoading: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn(), refetch: vi.fn() }) }));
vi.mock('@/features/review-v2/hooks/usePendingReviews', () => ({ usePendingReviews: () => ({ data: [] }) }));
vi.mock('@/uploads/usePendingPostsForActor', () => ({ usePendingPostsForActor: () => [] }));

import Welcome from '@/pages/Welcome';
import ProfilePageV2 from '@/pages/ProfilePageV2';
import { Top100DebugProvider } from '@/context/Top100DebugContext';
import KeyboardSearchSheet from '@/features/composer-flow/KeyboardSearchSheet';
import { HomeClubPrompt } from '@/features/home-club/HomeClubPrompt';
import { ByRegionSection } from '@/components/courses/browse/ByRegionSection';
import { heroKicker } from '@/lib/profile/profile98Rules';
import { useComposerFlowStore } from '@/features/composer-flow/composerFlowStore';
import { RoundTilePlot } from '@/components/feed/roundTilePlot';
import { readWelcomeProgress, writeWelcomeProgress, type WelcomeCourse } from '@/features/onboarding/welcomeRules';
const { ProfileHero: RealHero } = await vi.importActual<typeof import('@/components/profile/hero/ProfileHero')>('@/components/profile/hero/ProfileHero');
const { default: RealPostsTab } = await vi.importActual<typeof import('@/components/posts-tab/PostsTabContent')>('@/components/posts-tab/PostsTabContent');

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } });
const wrap = (ui: React.ReactNode, at = '/') => render(<QueryClientProvider client={client()}><MemoryRouter initialEntries={[at]}>{ui}</MemoryRouter></QueryClientProvider>);
const COURSE: WelcomeCourse = { id: 'course', name: 'Park', region: 'Kent', club_id: 'club' };
const welcome = (step: number, course: WelcomeCourse | null = null) => { writeWelcomeProgress('me', { completed: step - 1, course, follows: 0 }); return wrap(<Welcome />); };
const stepNow = () => document.querySelector('[data-welcome-step]')?.getAttribute('data-welcome-step');
const back = () => screen.queryByRole('button', { name: 'Back' });
const completedTracks = () => h.track.mock.calls.filter(c => c[0] === 'onboarding_step_completed');
const page = (search = '') => render(<QueryClientProvider client={client()}><Top100DebugProvider><MemoryRouter initialEntries={[`/profile/ellie${search}`]}><Routes><Route path="/profile/:username" element={<ProfilePageV2 />} /><Route path="*" element={null} /></Routes></MemoryRouter></Top100DebugProvider></QueryClientProvider>);
const tab = (id: string) => document.querySelector(`[data-pf98-tab="${id}"]`);
function Shell({ mode, open = true }: { mode: 'review' | 'club'; open?: boolean }) { const [query, change] = useState(''); return <KeyboardSearchSheet mode={mode} open={open} onClose={() => {}} title="Search" placeholder="Search" clearLabel="Clear" closeLabel="Close" query={query} onQueryChange={change} testId="shell"><div data-testid="rows">Rows<button type="button">A club</button></div></KeyboardSearchSheet>; }
const backdrop = () => screen.getByTestId('shell').closest('.post-or-review-surface')?.parentElement as HTMLElement;
const viewport = (height: number) => { Object.defineProperty(window, 'innerHeight', { value: 844, configurable: true }); Object.defineProperty(window, 'visualViewport', { value: { height, offsetTop: 0, addEventListener: () => {}, removeEventListener: () => {} }, configurable: true }); };
const hole = (holeNo: number, par: number, strokes: number) => ({ holeNo, par, strokes, sheetStrokes: strokes });
const shapeOf = (holes: ReturnType<typeof hole>[]): HoleShape => { const series = [0]; let cum = 0; for (const x of holes) { cum += x.strokes - x.par; series.push(cum); } return { coursePar: 72, series, holes } as unknown as HoleShape; };

const innerHeight0 = window.innerHeight;
beforeEach(() => {
  localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks();
  h.userId = 'me'; h.kind = 'normal'; h.pending = false; h.clubStatus = { isLoading: true }; h.regions = [];
  h.profile = { id: 'me', first_name: 'Ben', last_name: 'Holmes', has_completed_onboarding: false };
  h.save.mockResolvedValue(true); h.gate.mockReturnValue(false); h.rpc.mockImplementation(() => Promise.resolve({ data: [], error: null }));
  useComposerFlowStore.setState({ handoff: null, reopenRequested: false });
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); Object.defineProperty(window, 'visualViewport', { value: undefined, configurable: true }); Object.defineProperty(window, 'innerHeight', { value: innerHeight0, configurable: true }); });

describe('Brief 170 §1 sign-up Back', () => {
  it('step 2 shows Back; it returns to step 1 with the name given this session, and completed is unchanged', async () => {
    welcome(1);
    fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Benny' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(stepNow()).toBe('2'));
    expect(readWelcomeProgress('me').completed).toBe(1);
    const tracked = completedTracks().length, saved = h.save.mock.calls.length;
    fireEvent.click(back() as HTMLElement);
    expect(stepNow()).toBe('1');
    expect(screen.getByLabelText('First name')).toHaveValue('Benny');
    expect(document.querySelector('#welcome-username')).toHaveValue('bennyholmes');
    expect(readWelcomeProgress('me').completed).toBe(1);
    expect(completedTracks()).toHaveLength(tracked); expect(h.save).toHaveBeenCalledTimes(saved);
    // Nothing changed: the primary button moves forward again without an error.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(stepNow()).toBe('2'));
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('after a reload, Back to step 1 shows the saved username and reads it as available', async () => {
    h.profile = { ...h.profile, username: 'benjy', username_is_custom: true };
    welcome(2);
    fireEvent.click(back() as HTMLElement);
    expect(document.querySelector('#welcome-username')).toHaveValue('benjy');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled());
  });
  it('a sign-up placeholder username is never shown as saved', async () => {
    h.profile = { ...h.profile, username: 'user12345', username_is_custom: false };
    welcome(2);
    fireEvent.click(back() as HTMLElement);
    await waitFor(() => expect(document.querySelector('#welcome-username')).toHaveValue('benholmes'));
  });
  it('step 2 shows the picked course again after going back from step 3', () => {
    welcome(3, COURSE);
    fireEvent.click(back() as HTMLElement);
    expect(stepNow()).toBe('2'); expect(screen.getByTestId('course-card')).toHaveTextContent('Park');
    expect(readWelcomeProgress('me').completed).toBe(2);
  });
  it('steps 3 and 4 show Back, going to 2 and 3', () => {
    welcome(3); fireEvent.click(back() as HTMLElement); expect(stepNow()).toBe('2'); cleanup();
    welcome(4); fireEvent.click(back() as HTMLElement); expect(stepNow()).toBe('3');
    expect(readWelcomeProgress('me').completed).toBe(3); expect(completedTracks()).toHaveLength(0);
  });
  it('step 1 and step 5 have no Back', () => {
    welcome(1); expect(back()).toBeNull(); cleanup();
    welcome(5); expect(stepNow()).toBe('5'); expect(back()).toBeNull();
  });
  it('while syncing there is no Back', () => {
    welcome(4); expect(back()).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'start-sync' }));
    expect(back()).toBeNull();
  });
  it('step 4 with the connect body open: Back closes it and stays on step 4', async () => {
    welcome(4);
    fireEvent.click(screen.getByRole('button', { name: 'open-connect' }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Sign in to/));
    fireEvent.click(back() as HTMLElement);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Got an official handicap?'));
    expect(stepNow()).toBe('4');
  });
});

describe('Brief 170 §2 hero home club prompt', () => {
  it('heroKicker never returns the prompt, in any combination', () => {
    for (const isSelf of [true, false]) for (const proKind of [undefined, 'teaching_pro', 'tour_pro']) for (const homeClubName of ['Park', null]) for (const location of ['Kent', null]) for (const proClub of ['Ashford', null]) for (const proTour of ['Alps Tour', null]) {
      const line = heroKicker({ isSelf, proKind, homeClubName, location, proClub, proTour });
      expect(line ?? '').not.toContain('Add your home club');
    }
  });
  it('an owner with no club reads as a visitor does', () => {
    expect(heroKicker({ isSelf: true, location: 'Kent' })).toBe('Kent');
    expect(heroKicker({ isSelf: true })).toBeNull();
    expect(heroKicker({ isSelf: true, proKind: 'teaching_pro' })).toBe('Teaching pro');
    expect(heroKicker({ isSelf: true, proKind: 'tour_pro' })).toBeNull();
  });
  it('ProfileHero for an owner with no home club renders no prompt', () => {
    const { container } = wrap(<RealHero userId="me" viewerUserId="me" displayName="Ben" isSelf indexValue={null} onStatTap={() => {}} onEdit={() => {}} />);
    expect(container.querySelector('.pf98')).not.toBeNull();
    expect(container.querySelector('.pf98-add-home')).toBeNull();
    expect(container.textContent).not.toContain('Add your home club');
  });
});

describe('Brief 170 §3 club search on the keyboard', () => {
  it('club mode focuses without autofocus, with preventScroll, and locks the page while open', () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    const view = render(<Shell mode="club" />);
    const input = screen.getByRole('searchbox');
    expect(input).not.toHaveAttribute('autofocus');
    expect(input).toBe(document.activeElement);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(h.lock).toHaveBeenCalledTimes(1); expect(h.unlock).not.toHaveBeenCalled();
    view.rerender(<Shell mode="club" open={false} />);
    expect(h.unlock).toHaveBeenCalledTimes(1);
  });
  it('unmounting an open club sheet releases the lock', () => {
    const view = render(<Shell mode="club" />);
    view.unmount();
    expect(h.lock).toHaveBeenCalledTimes(1); expect(h.unlock).toHaveBeenCalledTimes(1);
  });
  it('lifts by the keyboard height, and not at all when the viewport is whole', () => {
    viewport(508);
    render(<Shell mode="club" />);
    expect(backdrop().style.paddingBottom).toBe('336px');
    cleanup(); viewport(844);
    render(<Shell mode="club" />);
    expect(backdrop().style.paddingBottom).toBe('');
  });
  it('a tap on the sheet drops the keyboard; a tap on a control does not', () => {
    render(<Shell mode="club" />);
    const input = screen.getByRole('searchbox');
    fireEvent.pointerDown(screen.getByRole('button', { name: 'A club' }));
    expect(input).toBe(document.activeElement);
    fireEvent.pointerDown(input);
    expect(input).toBe(document.activeElement);
    fireEvent.pointerDown(screen.getByTestId('rows'));
    expect(input).not.toBe(document.activeElement);
  });
  it('review mode: no focus call, no lock, no lift', () => {
    viewport(508);
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    render(<Shell mode="review" />);
    expect(focus).not.toHaveBeenCalled();
    expect(h.lock).not.toHaveBeenCalled();
    expect(backdrop().style.paddingBottom).toBe('');
  });
  const OPTIONS = { keyboardSearch: true, appearance: 'editProfile' };
  it('the Overview Home club card opens the keyboard search', async () => {
    page();
    fireEvent.click(await screen.findByRole('button', { name: 'overview-add-home-club' }));
    expect(h.picker).toHaveBeenCalledWith(OPTIONS);
  });
  it('HomeClubPrompt opens the keyboard search', () => {
    h.clubStatus = { isLoading: false, state: 'none', hasOpenRequest: false };
    render(<HomeClubPrompt userId="me" />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose your club' }));
    expect(h.picker).toHaveBeenCalledWith(OPTIONS);
  });
  it('ByRegionSection opens the keyboard search', () => {
    h.clubStatus = { clubId: null, isLoading: false, isFetched: true };
    h.regions = Array.from({ length: 6 }, (_, i): BrowseRegion => ({ region: `Region ${i}`, subCountry: null, courses: 3, rounds: 100 - i, avgToPar: 5, imageUrl: null, imageCourseId: `c${i}`, imageCourseName: null }));
    wrap(<ByRegionSection />);
    fireEvent.click(screen.getByRole('button', { name: 'Set home club' }));
    expect(h.picker).toHaveBeenCalledWith(OPTIONS);
  });
});

describe('Brief 170 §4 no Rounds tab for pros', () => {
  it("a verified teaching pro's own profile has no Rounds tab", async () => {
    h.kind = 'teaching_pro'; page();
    await screen.findByTestId('hero');
    await waitFor(() => expect(tab('courses')).not.toBeNull());
    expect(tab('rounds')).toBeNull();
  });
  it('a member with a pending pro request still has it', async () => {
    h.pending = true; page();
    await screen.findByTestId('hero');
    await waitFor(() => expect(tab('rounds')).not.toBeNull());
  });
  it('a verified tour pro still has none', async () => {
    h.kind = 'tour_pro'; page('?tab=activity'); // Posts: the linked-pro Overview reads are not under test
    await screen.findByTestId('hero');
    await waitFor(() => expect(tab('courses')).not.toBeNull());
    expect(tab('rounds')).toBeNull();
  });
});

describe('Brief 170 §5 Posts "+ New post"', () => {
  it('requestPicker with no handoff raises the flag', () => {
    useComposerFlowStore.getState().requestPicker();
    expect(useComposerFlowStore.getState().reopenRequested).toBe(true);
  });
  it('requestReopen with no handoff still does nothing', () => {
    useComposerFlowStore.getState().requestReopen();
    expect(useComposerFlowStore.getState().reopenRequested).toBe(false);
  });
  it('the own empty Posts tab: "+ New post" raises the flag', () => {
    wrap(<RealPostsTab actorType="personal" actorId="me" isOwnProfile variant="golfer" ownerFirstName="Ben" />);
    fireEvent.click(document.querySelector('[data-pp99-new-post]') as HTMLElement);
    expect(h.gate).toHaveBeenCalledWith('post');
    expect(useComposerFlowStore.getState().reopenRequested).toBe(true);
  });
  it('a guest is gated and the flag stays down', () => {
    h.gate.mockReturnValue(true);
    wrap(<RealPostsTab actorType="personal" actorId="me" isOwnProfile variant="golfer" ownerFirstName="Ben" />);
    fireEvent.click(document.querySelector('[data-pp99-new-post]') as HTMLElement);
    expect(useComposerFlowStore.getState().reopenRequested).toBe(false);
  });
});

describe('Brief 170 §6 chart feat row', () => {
  it('with an eagle, the mark is in flow above the svg', () => {
    const { container } = render(<RoundTilePlot shape={shapeOf([hole(1, 5, 3), ...Array.from({ length: 17 }, (_, i) => hole(i + 2, 4, 4))])} />);
    const plot = container.querySelector('[data-feed-round-plot]') as HTMLElement;
    const mark = container.querySelector('[data-feed-round-feat]') as HTMLElement;
    expect(mark.style.position).not.toBe('absolute');
    expect(mark.style.height).toBe('12px'); expect(mark.style.marginBottom).toBe('4px'); expect(mark.style.justifyContent).toBe('flex-end');
    expect(plot.firstElementChild).toBe(mark);
    expect(mark.compareDocumentPosition(plot.querySelector('svg') as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(plot.querySelector('svg')?.getAttribute('height')).toBe('80'); expect(plot.style.marginTop).toBe('10px');
  });
  it('with no feat, the first child of the plot is the svg', () => {
    const { container } = render(<RoundTilePlot shape={shapeOf(Array.from({ length: 18 }, (_, i) => hole(i + 1, 4, 4)))} />);
    const plot = container.querySelector('[data-feed-round-plot]') as HTMLElement;
    expect(plot.firstElementChild?.tagName.toLowerCase()).toBe('svg');
  });
});
