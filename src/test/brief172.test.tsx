/** Brief 172: sign-up Back over an empty step 3, and a verified pro's own
 * ?tab=rounds. Mock set copied whole from brief170.test.tsx. No network. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const h = vi.hoisted(() => ({
  userId: 'me', picker: vi.fn(), lock: vi.fn(), unlock: vi.fn(), save: vi.fn(), track: vi.fn(), setField: vi.fn(), rpc: vi.fn(), gate: vi.fn(() => false),
  profile: { id: 'me', first_name: 'Ben', last_name: 'Holmes', has_completed_onboarding: false } as Record<string, unknown>,
  kind: 'normal' as 'normal' | 'teaching_pro' | 'tour_pro', pending: false,
  clubStatus: { isLoading: true } as Record<string, unknown>, regions: [] as unknown[], golfers: true,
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
vi.mock('@/features/onboarding/WelcomeGolfers', () => ({ WelcomeGolfers: (p: { onEmpty: () => void }) => { React.useEffect(() => { if (!h.golfers) p.onEmpty(); }, []); return <div data-testid="golfers" />; } }));
vi.mock('@/features/onboarding/WelcomeHandicap', () => ({ WelcomeHandicap: (p: { onOpenConnect: (c: { id: string }) => void; onSyncingChange: (s: boolean) => void }) => <><button onClick={() => p.onOpenConnect({ id: 'gb-eng' })}>open-connect</button><button onClick={() => p.onSyncingChange(true)}>start-sync</button></> }));
vi.mock('@/features/onboarding/WelcomeFirstLook', () => ({ WelcomeFirstLook: () => <div data-first-look /> }));
vi.mock('@/features/onboarding/WelcomeCourseCard', () => ({ WelcomeCourseCard: (p: { course: { name: string } }) => <div data-testid="course-card">{p.course.name}</div> }));
vi.mock('@/features/onboarding/WelcomeCropper', () => ({ WelcomeCropper: () => null }));
vi.mock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => ({ verified: false, pending: false, declined: false, kind: null, tour: null, tourCode: null, club: null, body: null, reviewReason: null, request: null, isLoading: false }), useInvalidateMyProStatus: () => vi.fn() }));
vi.mock('@/features/pro-verification/ProDetailsSheet', () => ({ ProDetailsSheet: () => null }));
// Profile page (set copied from proOwnerClubs.test.tsx).
vi.mock('@/lib/openWithOrigin', () => ({ openWithOrigin: vi.fn() }));
vi.mock('@/hooks/useUserProfile.tsx', () => ({ /* as the real hook: no profile until the username has resolved to an id */ useUserProfile: (id?: string) => ({ data: id ? { id: 'me', username: 'ellie', display_name: 'Ellie', user_type: 'personal', is_public: true, websites: [] } : undefined, isLoading: false, isError: false }) }));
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
vi.mock('@/components/profile/rounds/useProfileRounds', () => ({ /* as the real hook: no figure while its read is disabled (own profile) */ useProfileRoundsCount: (_id: unknown, enabled: boolean) => ({ data: enabled ? 0 : undefined }), useProfileRounds: () => ({ data: [], isSuccess: true }), isFullEighteen: () => false }));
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

// Brief 172: the Rounds tab body is not under test; only whether it is the tab shown.
vi.mock('@/components/profile/rounds/ProfileRoundsTab', () => ({ default: () => <div data-testid="rounds-body" /> }));

import Welcome from '@/pages/Welcome';
import ProfilePageV2 from '@/pages/ProfilePageV2';
import { Top100DebugProvider } from '@/context/Top100DebugContext';
import { readWelcomeProgress, writeWelcomeProgress, type WelcomeCourse, type WelcomeProgress } from '@/features/onboarding/welcomeRules';

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } });
const COURSE: WelcomeCourse = { id: 'course', name: 'Park', region: 'Kent', club_id: 'club' };
const welcome = (progress: WelcomeProgress) => { writeWelcomeProgress('me', progress); return render(<QueryClientProvider client={client()}><MemoryRouter initialEntries={['/']}><Welcome /></MemoryRouter></QueryClientProvider>); };
const stepNow = () => document.querySelector('[data-welcome-step]')?.getAttribute('data-welcome-step');
const back = () => screen.getByRole('button', { name: 'Back' });
const completedTracks = () => h.track.mock.calls.filter(c => c[0] === 'onboarding_step_completed');
const Probe = () => <div data-testid="loc">{useLocation().search}</div>;
const page = (search = '') => render(<QueryClientProvider client={client()}><Top100DebugProvider><MemoryRouter initialEntries={[`/profile/ellie${search}`]}><Probe /><Routes><Route path="/profile/:username" element={<ProfilePageV2 />} /><Route path="*" element={null} /></Routes></MemoryRouter></Top100DebugProvider></QueryClientProvider>);
const tab = (id: string) => document.querySelector(`[data-pf98-tab="${id}"]`);
const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 50)); });

beforeEach(() => {
  localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks();
  h.userId = 'me'; h.kind = 'normal'; h.pending = false; h.golfers = true; h.clubStatus = { isLoading: true }; h.regions = [];
  h.profile = { id: 'me', first_name: 'Ben', last_name: 'Holmes', has_completed_onboarding: false };
  h.save.mockResolvedValue(true); h.gate.mockReturnValue(false); h.rpc.mockImplementation(() => Promise.resolve({ data: [], error: null }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Brief 172 §1 stored progress', () => {
  it('round-trips skippedGolfers: true', () => {
    writeWelcomeProgress('me', { completed: 3, course: COURSE, follows: 0, skippedGolfers: true });
    expect(readWelcomeProgress('me')).toEqual({ completed: 3, course: COURSE, follows: 0, skippedGolfers: true });
  });
  it.each([{ stored: { completed: 3, course: null, follows: 2 } }, { stored: { completed: 3, course: null, follows: 2, skippedGolfers: false } }])('a stored value without a true flag returns no skippedGolfers key', ({ stored }) => {
    localStorage.setItem('clbhouz.welcome.me', JSON.stringify(stored));
    const read = readWelcomeProgress('me');
    expect(read).toEqual({ completed: 3, course: null, follows: 2 });
    expect('skippedGolfers' in read).toBe(false);
  });
});

describe('Brief 172 §1 Back over an empty step 3', () => {
  it('nobody to suggest: step 3 advances to 4 and stores the flag; Back shows the course step and completed is unchanged', async () => {
    h.golfers = false; welcome({ completed: 2, course: COURSE, follows: 0 });
    await waitFor(() => expect(stepNow()).toBe('4'));
    expect(readWelcomeProgress('me')).toEqual({ completed: 3, course: COURSE, follows: 0, skippedGolfers: true });
    expect(completedTracks()).toHaveLength(1);
    fireEvent.click(back());
    await waitFor(() => expect(stepNow()).toBe('2'));
    await settle();
    expect(stepNow()).toBe('2');
    expect(screen.getByTestId('course-card')).toBeInTheDocument();
    expect(screen.queryByTestId('golfers')).toBeNull();
    expect(readWelcomeProgress('me').completed).toBe(3);
    expect(completedTracks()).toHaveLength(1); expect(h.save).not.toHaveBeenCalled();
  });
  it('continuing from step 2 afterwards runs step 3 as normal; Continue there clears the flag', async () => {
    welcome({ completed: 3, course: COURSE, follows: 0, skippedGolfers: true });
    fireEvent.click(back());
    await waitFor(() => expect(stepNow()).toBe('2'));
    fireEvent.click(document.querySelector('.welcome-primary') as HTMLElement);
    await waitFor(() => expect(stepNow()).toBe('3'));
    await settle();
    expect(stepNow()).toBe('3'); expect(screen.getByTestId('golfers')).toBeInTheDocument();
    fireEvent.click(document.querySelector('.welcome-primary') as HTMLElement);
    await waitFor(() => expect(stepNow()).toBe('4'));
    expect('skippedGolfers' in readWelcomeProgress('me')).toBe(false);
    fireEvent.click(back());
    await waitFor(() => expect(stepNow()).toBe('3'));
  });
  it('continuing from step 2 with still nobody to suggest skips again and sets the flag again', async () => {
    h.golfers = false; welcome({ completed: 3, course: COURSE, follows: 0, skippedGolfers: true });
    fireEvent.click(back());
    await waitFor(() => expect(stepNow()).toBe('2'));
    fireEvent.click(document.querySelector('.welcome-primary') as HTMLElement);
    await waitFor(() => expect(stepNow()).toBe('4'));
    expect(readWelcomeProgress('me').skippedGolfers).toBe(true);
  });
  it('with golfers: Continue to step 4, Back shows step 3 and it stays on step 3', async () => {
    welcome({ completed: 2, course: COURSE, follows: 0 });
    await settle();
    expect(stepNow()).toBe('3');
    fireEvent.click(document.querySelector('.welcome-primary') as HTMLElement);
    await waitFor(() => expect(stepNow()).toBe('4'));
    expect('skippedGolfers' in readWelcomeProgress('me')).toBe(false);
    fireEvent.click(back());
    await waitFor(() => expect(stepNow()).toBe('3'));
    await settle();
    expect(stepNow()).toBe('3'); expect(screen.getByTestId('golfers')).toBeInTheDocument();
    expect(readWelcomeProgress('me').completed).toBe(3);
  });
  it('step 4 with the connect body open: Back still closes the connect body first', async () => {
    welcome({ completed: 3, course: COURSE, follows: 0, skippedGolfers: true });
    fireEvent.click(screen.getByRole('button', { name: 'open-connect' }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Sign in to/));
    fireEvent.click(back());
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Got an official handicap?'));
    expect(stepNow()).toBe('4');
    fireEvent.click(back());
    await waitFor(() => expect(stepNow()).toBe('2'));
  });
});

describe("Brief 172 §2 a pro's own ?tab=rounds", () => {
  it("a verified teaching pro's own profile lands on the default tab and the URL loses tab", async () => {
    h.kind = 'teaching_pro'; page('?tab=rounds');
    await screen.findByTestId('hero');
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent(/^$/));
    expect(tab('rounds')).toBeNull(); expect(screen.queryByTestId('rounds-body')).toBeNull();
    await waitFor(() => expect(tab('overview')).toHaveAttribute('aria-pressed', 'true'));
  });
  it("a member's own profile at ?tab=rounds stays on Rounds", async () => {
    page('?tab=rounds');
    await screen.findByTestId('hero');
    await waitFor(() => expect(tab('rounds')).toHaveAttribute('aria-pressed', 'true'));
    await settle();
    expect(tab('rounds')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('loc')).toHaveTextContent('?tab=rounds');
    expect(screen.getByTestId('rounds-body')).toBeInTheDocument();
  });
  it("a pending pro's own profile at ?tab=rounds stays on Rounds", async () => {
    h.pending = true; page('?tab=rounds');
    await screen.findByTestId('hero');
    await waitFor(() => expect(tab('rounds')).toHaveAttribute('aria-pressed', 'true'));
    await settle();
    expect(tab('rounds')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('loc')).toHaveTextContent('?tab=rounds');
    expect(screen.getByTestId('rounds-body')).toBeInTheDocument();
  });
});
