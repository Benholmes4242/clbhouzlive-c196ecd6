/** Brief 115 — pure club rules and the signed-off club-only composition. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import type { BusinessProfile } from '@/hooks/useBusinessProfile';
import type { BusinessReviewStats } from '@/hooks/useBusinessReviewStats';
import type { BusinessMember } from '@/hooks/useBusinessTeam';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import type { ProMember } from '@/features/pro-verification/proMembersCache';
import { byPar, clubOverPar, playsLead, playsTitle, reviewGlass, sayLead, scoringMix, shortCourse } from '@/lib/business/clubFormat';
import { BusinessProfileHero } from '@/components/business/hero/BusinessProfileHero';
import { ClubHowItPlays, type BusinessClubCourse } from '@/components/business/ClubHowItPlays';
import { ClubWhatGolfersSay } from '@/components/business/ClubWhatGolfersSay';
import { BusinessFollowersCard } from '@/components/business/BusinessFollowersCard';
import { ClubTeamSection } from '@/components/business/club/ClubTeamSection';
import { ClubVisiting } from '@/components/business/ClubVisiting';
import { ClubFromTheClub } from '@/components/business/ClubFromTheClub';
import BusinessProfilePage from '@/pages/BusinessProfilePage';

const state = vi.hoisted(() => ({
  viewer: 'me' as string | null,
  business: null as BusinessProfile | null,
  courses: [] as unknown[],
  membership: null as unknown,
  team: [] as BusinessMember[],
  postsCount: 0,
  followers: 214,
  rounds: null as number | null,
  memberCount: 39 as number | null,
  memberError: false,
  stats: {} as Record<string, unknown>,
  holes: {} as Record<string, unknown>,
  players: [] as unknown[],
  review: null as BusinessReviewStats | null,
  reviewLoading: false,
  latest: null as unknown,
  followerGolf: null as unknown,
  pros: new Map<string, ProMember>(),
  coaching: {} as Record<string, unknown>,
  coachCalls: [] as string[],
  feedProps: null as Record<string, unknown> | null,
  start: vi.fn(),
  toast: vi.fn(),
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => { const q: Record<string, unknown> = {}; for (const name of ['select','eq','in','order','limit','single','maybeSingle']) q[name] = () => q; q.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) => Promise.resolve({ data: table === 'golf_courses' ? state.courses : [], error: null }).then(ok, fail); return q; },
  rpc: async (name: string) => ({ data: name === 'get_business_follower_golf' ? state.followerGolf : null, error: null }),
} }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: state.viewer ? { id: state.viewer } : null, loading: false }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: state.business, isLoading: false, error: null, refetch: vi.fn() }) }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: state.membership, isSuccess: true, isError: false }) }));
vi.mock('@/hooks/useBusinessPosts', () => ({ useBusinessPostsCount: () => ({ data: state.postsCount }), useBusinessPosts: () => ({ data: [] }) }));
vi.mock('@/hooks/useBusinessFollow', () => ({ useBusinessFollowersCount: () => ({ data: state.followers }) }));
vi.mock('@/hooks/useBusinessTeam', async original => ({ ...(await original<Record<string, unknown>>()), useBusinessTeam: () => ({ data: state.team }) }));
vi.mock('@/features/business/profilePeople/hooks', async importOriginal => ({
  ...(await importOriginal<typeof import('@/features/business/profilePeople/hooks')>()),
  useBusinessPeople: () => ({ data: state.team.filter(m => m.is_public === true).map(m => ({ kind: 'member' as const, user_id: m.user_profile_id, display_name: m.user_profile?.display_name ?? null, username: m.user_profile?.username ?? null, profile_photo_url: m.user_profile?.profile_photo_url ?? null, job_title: m.job_title, role: m.role })), isError: false }),
}));
vi.mock('@/hooks/useBusinessReviewStats', () => ({ useBusinessReviewStats: () => ({ data: state.review, isLoading: state.reviewLoading, isPending: state.reviewLoading }) }));
vi.mock('@/hooks/useClubRoundsTracked', () => ({ useClubRoundsTracked: () => state.rounds }));
vi.mock('@/hooks/useBusinessClubMemberCount', () => ({ useBusinessClubMemberCount: () => ({ data: state.memberCount, isError: state.memberError }) }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: (id: string) => ({ data: state.stats[id] === 'pending' ? undefined : state.stats[id] ?? null, isLoading: state.stats[id] === 'pending', isError: false }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: (id: string) => ({ data: state.holes[id] }) }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useBoardCoursePlayers', () => ({ useBoardCoursePlayers: () => ({ data: state.players, isLoading: false, isError: false }) }));
vi.mock('@/hooks/useClubLatestReview', () => ({ useClubLatestReview: () => ({ data: state.latest, isLoading: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: state.pros, isLoading: false }) }));
vi.mock('@/features/coach/hooks', async original => ({ ...(await original<Record<string, unknown>>()), useCoachResults: (target: { coachUserId?: string }) => { const id = target?.coachUserId; if (id && !state.coachCalls.includes(id)) state.coachCalls.push(id); return { data: id ? state.coaching[id] : undefined, isSuccess: true, isError: false }; } }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useHandicapTrend: () => ({ data: null }) }));
vi.mock('@/components/business/verification/useVerificationEvidence', () => ({ useVerificationEvidence: () => ({ line: null, signals: [] }) }));
vi.mock('@/hooks/useHeaderVisibility', () => ({ useHideHeader: () => {}, useHeaderVisibility: () => ({}), useHeaderVariant: () => ({}) }));
vi.mock('@/features/chrome-v2/useIslandBackName', () => ({ useIslandBackName: () => {} }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/hooks/useFollowState', () => ({ useFollowState: () => ({ isFollowing: false }) }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutate: vi.fn() }) }));
vi.mock('@/hooks/messaging/useStartConversation', () => ({ useStartConversation: () => ({ start: state.start, isStarting: false }) }));
vi.mock('@/lib/businessAnalyticsTracking', () => ({ trackBusinessProfileVisit: vi.fn(), trackBusinessAction: vi.fn() }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/utils/median/openExternalUrl', () => ({ openExternalUrl: vi.fn() }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign((...args: unknown[]) => state.toast(...args), { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }) }));
vi.mock('@/lib/business/shareBusinessProfile', () => ({ shareBusinessProfile: vi.fn(), withShareSource: (url: string) => url }));
vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: (props: Record<string, unknown>) => { state.feedProps = props; return <div data-posts-stub>{props.emptyOverride as React.ReactNode}</div>; } }));
vi.mock('@/components/business/BusinessTeamTab', () => ({ BusinessTeamTab: () => <div data-team-sheet /> }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/shared/AvatarLightbox', () => ({ AvatarLightbox: () => null }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: ({ userId }: { userId?: string }) => <span data-avatar={userId} /> }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => children }));

const east: BusinessClubCourse = { id: 'east', name: 'Sundridge Park Golf Club (East Course)', region: 'Kent', country: 'England' };
const west: BusinessClubCourse = { ...east, id: 'west', name: 'Sundridge Park Golf Club (West Course)' };
const courseStats = (rounds: number, extra: Record<string, unknown> = {}) => ({ course_id: 'x', rounds_tracked: rounds, avg_over_par: 15.3, harder_than_pct: 77, your_rounds: 0, your_best: null, your_best_at: null, circle_played: 0, top100_rank: null, top100_list: null, hardest_hole_no: 4, hardest_hole_par: 4, hardest_hole_plays: rounds, ...extra });
const hole = (n: number, over: Partial<CourseHole> = {}): CourseHole => ({ hole_no: n, par: 4, yards: 400 + n, stroke_index: n, rounds: 10, avg_to_par: .5, avg_gross: 4.5, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 1, par: 5, bogey: 3, double: 1 }, ...over });
const analysis = (holes: CourseHole[]) => ({ available: true, total_rounds: 10, holes });
const reviewStats = (over: Partial<BusinessReviewStats> = {}): BusinessReviewStats => ({ totalReviews: 9, avgRating: 8.4, distribution: [], subRatings: { design: 8.1, condition: 8.2, facilities: 8.3, clubhouse: 8.9 }, recentReviews: 0, reviewTrend: 0, courses: [{ id: 'east', name: east.name, avgRating: 8.4, reviewCount: 9, recentCount: 0 }, { id: 'west', name: west.name, avgRating: 0, reviewCount: 0, recentCount: 0 }], ...over });
const business = (over: Partial<BusinessProfile> = {}): BusinessProfile => ({ id: 'biz', name: 'Sundridge Park Golf Club', slug: 'sundridge', category: 'Golf Club', location: null, lat: null, lng: null, club_id: 'club', club_key: null, club_name: null, address_label: null, address_line1: null, address_line2: null, city: 'Bromley', region: 'Kent', postcode: null, country: 'England', mapbox_place_id: null, location_precision: null, location_updated_at: null, description: null, website: null, email: null, phone: null, logo_url: null, cover_image_url: null, is_verified: false, is_deleted: false, deleted_at: null, created_at: null, updated_at: null, founded_year: null, booking_url: null, opening_hours: null, social_links: null, amenities: null, show_opening_hours: false, primary_action: null, ...over });
const member = (id: string, over: Partial<BusinessMember> = {}): BusinessMember => ({ id, user_profile_id: id, role: 'editor', created_at: id, is_public: true, job_title: null, user_profile: { id, display_name: `Member ${id}`, username: id, profile_photo_url: null }, ...over });
const text = (parts: ReturnType<typeof playsLead>) => parts.map(part => part.text).join('');
const bold = (parts: ReturnType<typeof playsLead>) => parts.filter(part => part.bold).map(part => part.text);

function Loc() { const location = useLocation(); return <span data-loc>{location.pathname}{location.search}</span>; }
function mount(ui: React.ReactNode, route = '/') {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[route]}><Routes><Route path="*" element={<>{ui}<Loc /></>} /></Routes></MemoryRouter></QueryClientProvider>);
}
function node<T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) { const el = root.querySelector(selector); if (!(el instanceof HTMLElement)) throw new Error(`Missing ${selector}`); return el as T; }

beforeEach(() => {
  Object.assign(state, { viewer: 'me', business: null, courses: [], membership: null, team: [], postsCount: 0, followers: 214, rounds: null, memberCount: 39, memberError: false, stats: {}, holes: {}, players: [], review: null, reviewLoading: false, latest: null, followerGolf: null, pros: new Map(), coaching: {}, coachCalls: [], feedProps: null });
  vi.clearAllMocks();
});
afterEach(cleanup);

describe('clubFormat pure rules', () => {
  it('shortCourse removes only a trailing Course after within-club naming', () => { expect(shortCourse(east.name)).toBe('East'); expect(shortCourse('Royal Ascot Golf Club')).toBe('Royal Ascot Golf Club'); });
  it('clubOverPar weights measured averages by rounds and ignores nulls', () => { expect(clubOverPar([{ name: 'A', rounds_tracked: 10, avg_over_par: 10 }, { name: 'B', rounds_tracked: 30, avg_over_par: 20 }, { name: 'C', rounds_tracked: 99, avg_over_par: null }])).toBe(17.5); expect(clubOverPar([{ name: 'A', rounds_tracked: 2 }])).toBeNull(); });
  it('playsLead compares hardest and easiest with bold values and percentile', () => { const parts = playsLead([{ name: east.name, rounds_tracked: 10, avg_over_par: 15.3, harder_than_pct: 77 }, { name: west.name, rounds_tracked: 10, avg_over_par: 14.7 }]); expect(text(parts)).toBe('The East plays 0.6 shots harder than the West, and harder than 77% of courses.'); expect(bold(parts)).toEqual(['East', '0.6', '77%']); });
  it('comparison omits an absent percentile', () => { expect(text(playsLead([{ name: east.name, rounds_tracked: 2, avg_over_par: 2 }, { name: west.name, rounds_tracked: 2, avg_over_par: 1 }]))).toBe('The East plays 1.0 shots harder than the West.'); });
  it('same scoring uses the rounds-weighted signed average', () => { expect(text(playsLead([{ name: east.name, rounds_tracked: 1, avg_over_par: 1.78 }, { name: west.name, rounds_tracked: 3, avg_over_par: 1.8 }]))).toBe('The West and the East play the same, +1.8 over par on average.'); });
  it('one course and one round use singular plus early-data copy', () => { expect(text(playsLead([{ name: east.name, rounds_tracked: 1 }]))).toBe('From 1 round logged here so far. Early data: every new round sharpens it.'); });
  it('no rounds names the short club and explains the future section', () => { expect(text(playsLead([], 'Royal Ascot Golf Club'))).toContain('how Royal Ascot Golf Club scores'); });
  it('playsTitle covers none, multiple and single-course percentile/fallback states', () => { expect(playsTitle([])).toBe('No rounds logged here yet'); expect(playsTitle([{ name: 'A', rounds_tracked: 1000 }, { name: 'B', rounds_tracked: 2 }])).toBe('Two courses, 1,002 rounds'); expect(playsTitle([{ name: 'A', rounds_tracked: 2, harder_than_pct: 77 }])).toBe('Harder than 77% of courses'); expect(playsTitle([{ name: 'A', rounds_tracked: 1 }])).toBe('1 round logged here'); });
  it('scoringMix is rounds-weighted and includes every better-than-birdie bucket', () => { const result = scoringMix([hole(1, { rounds: 10, dist: { ace: 1, albatross: 1, eagle: 2, birdie: 6, par: 0, bogey: 0, double: 0 } }), hole(2, { rounds: 30, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 0, par: 30, bogey: 0, double: 0 } })]); expect(result).toEqual({ birdie: 25, par: 75, bogey: 0, double: 0 }); });
  it('scoringMix largest remainders sum to exactly 100 and empty is null', () => { const result = scoringMix([hole(1, { rounds: 1, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 1, par: 0, bogey: 0, double: 0 } }), hole(2, { rounds: 1, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 0, par: 1, bogey: 0, double: 0 } }), hole(3, { rounds: 1, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 0, par: 0, bogey: 1, double: 0 } })]); expect(result).toEqual({ birdie: 34, par: 33, bogey: 33, double: 0 }); expect(Object.values(result!).reduce((a, b) => a + b, 0)).toBe(100); expect(scoringMix([])).toBeNull(); });
  it('byPar weights each par and signs one decimal', () => { expect(byPar([hole(1, { par: 3, rounds: 10, avg_to_par: .2 }), hole(2, { par: 3, rounds: 30, avg_to_par: .8 }), hole(3, { par: 4, rounds: 10, avg_to_par: -.28 })])).toEqual([{ par: 3, value: '+0.7' }, { par: 4, value: '−0.3' }]); });
  it('sayLead handles singular and first-order highest/lowest ties', () => { expect(text(sayLead(reviewStats({ totalReviews: 1 })))).toBe('From 1 review. The clubhouse scores highest, the design lowest.'); expect(text(sayLead(reviewStats({ subRatings: { design: 8, condition: 8, facilities: 7, clubhouse: 7 } })))).toContain('The design scores highest, the facilities lowest.'); });
  it('sayLead omits the clause with fewer than two distinct values', () => { expect(text(sayLead(reviewStats({ subRatings: { design: 8, condition: 8, facilities: 8, clubhouse: 8 } })))).toBe('From 9 reviews.'); });
  it('reviewGlass has review grammar, highest sub-rating and one-decimal figure', () => { expect(reviewGlass(reviewStats())).toEqual({ name: 'From 9 reviews', sub: 'Clubhouse scores highest, 8.9', figure: '8.4' }); expect(reviewGlass(reviewStats({ totalReviews: 1, subRatings: { design: null, condition: null, facilities: null, clubhouse: null } }))).toEqual({ name: 'From 1 review', sub: null, figure: '8.4' }); expect(reviewGlass(null)).toBeNull(); });
});

describe('hero glass, actions and tiles', () => {
  const props = () => ({ name: 'Club', placeLine: 'Golf club · Kent', followers: 1, posts: 9, isFollowing: false, onAvatarTap: vi.fn(), onFollowers: vi.fn(), onPosts: vi.fn(), onFollowToggle: vi.fn(), onMessage: vi.fn(), onOpenCoaching: vi.fn(), renderMore: (trigger: React.ReactElement) => trigger, soonAction: { label: 'Tee times', onTap: vi.fn() } });
  it('visitor columns and Tee times Soon cell retain native buttons', () => { mount(<BusinessProfileHero {...props()} />); expect([...document.querySelectorAll('[data-biz110-action]')].map(el => el.getAttribute('data-biz110-action'))).toEqual(['follow', 'business', 'message', 'more']); expect(node('[data-tee-soon] [data-soon-tag]').textContent).toBe('SOON'); expect(node('[data-biz110-social]').textContent).not.toContain('posts'); const css = readFileSync('src/styles/business-profile-110.css', 'utf8'); expect(css).toMatch(/\.biz110-actions \{ grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\) 44px 44px/); });
  it('team columns put Post and More at 44px and leave Edit to the menu', () => { mount(<BusinessProfileHero {...props()} clubTeam={{ onYourCourses: vi.fn(), onInsights: vi.fn(), onPost: vi.fn(), onEdit: vi.fn(), canPost: true }} />); const actions = node('[data-club115-actions="team"]'); expect(actions.style.gridTemplateColumns).toBe('repeat(2,minmax(0,1fr)) repeat(2,44px)'); expect([...actions.querySelectorAll('[data-biz110-action]')].map(el => el.getAttribute('data-biz110-action'))).toEqual(['your-courses', 'insights', 'post', 'more']); expect(actions.textContent).not.toContain('Edit'); });
  it('club glass slot uses the shared markup', () => { mount(<BusinessProfileHero {...props()} glass={<button className="ov48-glass pf98-glass" data-club115-glass>Golfer rating</button>} />); expect(node('[data-club115-glass]').className).toContain('pf98-glass'); });
  it('page glass and three tiles settle from existing reads', async () => { state.business = business(); state.courses = [east, west]; state.review = reviewStats(); state.rounds = 20; state.stats = { east: courseStats(10, { avg_over_par: 10 }), west: courseStats(10, { avg_over_par: 20 }) }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club115-glass]')).not.toBeNull()); expect(node('[data-club115-glass]').textContent).toContain('From 9 reviews'); expect(node('[data-club115-tiles]').textContent).toContain('+15.0'); });
  it('early rounds caption, member fallback and two tiles without over par', async () => { state.business = business(); state.courses = [east]; state.rounds = 5; state.memberCount = null; state.stats = { east: courseStats(5, { avg_over_par: null }) }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club115-tile="rounds"]')).not.toBeNull()); expect(node('[data-club115-tile="rounds"]').textContent).toContain('Early data'); expect(node('[data-club115-tile="members"] b').textContent).toBe('—'); expect(document.querySelectorAll('[data-club115-tile]')).toHaveLength(2); expect(node('[data-club115-tiles]').style.gridTemplateColumns).toBe('repeat(2,minmax(0,1fr))'); });
  it('zero rounds has no tiles; pending rounds reserve three bones', async () => { state.business = business(); state.courses = [east]; state.rounds = 0; state.stats = { east: courseStats(0) }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club-how-it-plays]')).not.toBeNull()); expect(document.querySelector('[data-club115-tiles]')).toBeNull(); cleanup(); state.rounds = null; state.stats = { east: 'pending' }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelectorAll('[data-club115-tile-bone]')).toHaveLength(3)); expect(document.querySelector('[data-shell87="club-how-it-plays"]')).not.toBeNull(); });
  it('team page keeps Edit as the first menu item rather than an action cell', async () => { state.business = business(); state.courses = [east]; state.rounds = 0; state.stats = { east: courseStats(0) }; state.membership = { role: 'owner', canManage: true, canViewInsights: true }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club115-actions="team"]')).not.toBeNull()); expect(document.querySelector('[data-club115-actions="team"] [data-biz110-action="edit"]')).toBeNull(); const trigger = node('[data-club115-actions="team"] [data-biz110-action="more"]'); trigger.focus(); fireEvent.keyDown(trigger, { key: 'Enter' }); const edit = await waitFor(() => { const items = [...document.querySelectorAll('[role="menuitem"]')]; if (!items.length || items[0].textContent !== 'Edit profile') throw new Error('Edit is not first'); return items[0] as HTMLElement; }); fireEvent.click(edit); expect(node('[data-loc]').textContent).toBe('/business/biz/edit'); });
});

describe('How it plays', () => {
  beforeEach(() => { state.stats = { east: courseStats(1722), west: courseStats(1533) }; });
  it('switch defaults to the first course and selection swaps the one card', async () => { mount(<ClubHowItPlays isClub courses={[east, west]} clubName="Sundridge Park Golf Club" onOpen={vi.fn()} />); await waitFor(() => expect(document.querySelector('[data-club-plays-course="east"]')).not.toBeNull()); expect(document.querySelector('[data-club-plays-course="west"]')).toBeNull(); expect(node('[data-club115-switch] button').getAttribute('aria-pressed')).toBe('true'); fireEvent.click(document.querySelectorAll('[data-club115-switch] button')[1]); expect(document.querySelector('[data-club-plays-course="west"]')).not.toBeNull(); expect(document.querySelector('[data-club-plays-course="east"]')).toBeNull(); });
  it('zero rounds has only the head and empty sentence', async () => { state.stats = { east: courseStats(0) }; mount(<ClubHowItPlays isClub courses={[east]} onOpen={vi.fn()} />); await waitFor(() => expect(document.querySelector('[data-club115-course-empty]')).not.toBeNull()); expect(document.querySelector('[data-club-plays-cells]')).toBeNull(); expect(document.querySelector('[data-club-plays-strip]')).toBeNull(); expect(document.querySelector('.club115-course-foot')).toBeNull(); });
  it('without analysis retains head, cells and foot only', async () => { mount(<ClubHowItPlays isClub courses={[east]} onOpen={vi.fn()} />); await waitFor(() => expect(document.querySelector('[data-club-plays-cells]')).not.toBeNull()); expect(document.querySelector('[data-club-plays-strip]')).toBeNull(); expect(document.querySelector('[data-club115-mix]')).toBeNull(); expect(document.querySelector('.club115-course-foot')).not.toBeNull(); });
  it('renders extremes, exact mix, by-par and Top 100', async () => { const holes = Array.from({ length: 18 }, (_, i) => hole(i + 1, { par: i % 3 === 0 ? 3 : i % 3 === 1 ? 4 : 5, avg_to_par: i === 17 ? 1.5 : i === 0 ? -.2 : .4 })); state.holes = { east: analysis(holes) }; state.stats = { east: courseStats(20, { top100_rank: 42 }) }; mount(<ClubHowItPlays isClub courses={[east]} onOpen={vi.fn()} />); await waitFor(() => expect(document.querySelector('[data-club115-mix]')).not.toBeNull()); expect(document.querySelectorAll('[data-club115-extreme]')).toHaveLength(2); expect(node('[data-club115-extreme="hardest"] em').textContent).toBe('+1.5'); expect(node('[data-club115-extreme="easiest"] em').textContent).toBe('−0.2'); expect(node('[data-club115-mix]').textContent).toContain('10% birdie or better'); expect(document.querySelectorAll('[data-club115-bypar] > .club115-par-cells > div')).toHaveLength(3); expect(node('.club115-top100').textContent).toBe('TOP 100'); });
  it('four-course switch is horizontally scrollable', () => { const courses = [east, west, { ...east, id: 'c3', name: 'Third Course' }, { ...east, id: 'c4', name: 'Fourth Course' }]; mount(<ClubHowItPlays isClub courses={courses} onOpen={vi.fn()} />); expect(node('[data-club115-switch]').className).toContain('club115-switch-scroll'); });
});

describe('What golfers say', () => {
  it('with reviews renders head, subratings, latest review, course rows and Rate', () => { state.review = reviewStats(); state.latest = { id: 'r', course_id: 'east', user_id: 'u', rating: 8.8, review: 'A lovely course.', review_date: '2026-12-01', user_profiles: { id: 'u', username: 'ben', display_name: 'Ben', profile_photo_url: null } }; mount(<ClubWhatGolfersSay isClub businessId="biz" businessName="Sundridge Park Golf Club" courses={[east, west]} viewerId="me" />); expect(node('[data-club-what-say] .cp86-title').textContent).toBe('Rated 8.4 out of 10'); expect(document.querySelectorAll('[data-category-bar]')).toHaveLength(4); fireEvent.click(node('[data-club-say-profile]')); expect(node('[data-loc]').textContent).toBe('/profile/ben'); expect(node('[data-club-say-rate]').textContent).toContain('Played it? Add your rating.'); });
  it('without reviews shows the invitation but gates Rate for guests and team', () => { const { rerender } = render(<MemoryRouter><ClubWhatGolfersSay isClub businessId="biz" businessName="Sundridge Park Golf Club" courses={[east]} viewerId={undefined} /><Loc /></MemoryRouter>); expect(node('[data-club-what-say] .cp86-title').textContent).toBe('No one has reviewed Sundridge Park yet'); expect(document.querySelector('[data-club-say-rate]')).toBeNull(); rerender(<MemoryRouter><ClubWhatGolfersSay isClub businessId="biz" businessName="Sundridge Park Golf Club" courses={[east]} viewerId="me" isTeamMember /><Loc /></MemoryRouter>); expect(document.querySelector('[data-club-say-rate]')).toBeNull(); });
  it('signed-in non-team Rate opens the existing single-course route', () => { mount(<ClubWhatGolfersSay isClub businessId="biz" businessName="Sundridge Park Golf Club" courses={[east]} viewerId="me" />); fireEvent.click(node('[data-club-say-rate]')); expect(node('[data-loc]').textContent).toBe('/courses/east/rate'); });
});

describe('followers and team', () => {
  it('club followers drop every own course but retain bands and exact foot', async () => { state.followerGolf = { handicap_count: 10, bands: { under5: 1, b5: 2, b10: 3, b15: 2, b20: 2 }, courses: [{ course_id: 'east', name: 'East', rounds: 99, golfers: 5, thumbnail_image: null }, { course_id: 'other', name: 'Other', rounds: 10, golfers: 3, thumbnail_image: null }] }; mount(<BusinessFollowersCard isClub club businessId="biz" clubCourseIds={['east', 'west']} />); await waitFor(() => expect(document.querySelector('[data-followers-course="other"]')).not.toBeNull()); expect(document.querySelector('[data-followers-course="east"]')).toBeNull(); expect(node('[data-followers-mix]')).not.toBeNull(); expect(node('[data-followers-foot]').textContent).toContain("other than this club's own courses"); expect(node('.biz110-list-head').textContent).toContain('Where else they play'); });
  it('no other courses omits only the course card', async () => { state.followerGolf = { handicap_count: 10, bands: { under5: 1, b5: 2, b10: 3, b15: 2, b20: 2 }, courses: [{ course_id: 'east', name: 'East', rounds: 99, golfers: 5, thumbnail_image: null }] }; mount(<BusinessFollowersCard isClub club businessId="biz" clubCourseIds={['east']} />); await waitFor(() => expect(document.querySelector('[data-followers-mix]')).not.toBeNull()); expect(document.querySelector('[data-followers-courses]')).toBeNull(); });
  it('team orders teaching then tour then others, caps five and reads coaching only for visible teachers', async () => { const members = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => member(id)); state.team = members; state.pros = new Map([['c', { user_id: 'c', pro_kind: 'teaching_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }], ['a', { user_id: 'a', pro_kind: 'tour_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }], ['f', { user_id: 'f', pro_kind: 'teaching_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }]]); state.coaching = { c: { coached: 3, n: 2, avg_change: -1.2 }, f: { coached: 2, n: 2, avg_change: -2 } }; mount(<ClubTeamSection businessId="biz" members={members} isTeam={false} viewerId="me" />); await waitFor(() => expect(document.querySelector('[data-club115-team-result]')).not.toBeNull()); expect([...document.querySelectorAll('[data-club115-team-row]')].map(row => row.getAttribute('data-club115-team-row'))).toEqual(['c', 'f', 'a', 'b', 'd']); expect(state.coachCalls).toEqual(['c', 'f']); expect(node('[data-club115-team-result]').textContent).toContain('−1.2'); expect(node('[data-club115-team-result]').textContent).toContain('2 GOLFERS'); expect(node('.club115-team-all').textContent).toContain('See all 6'); });
  it('non-teaching rows never read coaching and hidden results show a chevron', () => { const members = [member('a')]; state.team = members; state.pros = new Map([['a', { user_id: 'a', pro_kind: 'tour_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }]]); mount(<ClubTeamSection businessId="biz" members={members} isTeam={false} />); expect(state.coachCalls).toEqual([]); expect(node('.club115-team-chevron')).not.toBeNull(); });
  it('team-only Add your team opens management', () => { mount(<ClubTeamSection businessId="biz" members={[]} isTeam />); fireEvent.click(node('[data-club115-team-empty] button')); expect(node('[data-loc]').textContent).toBe('/business/biz/team'); });
  it('visitors see no empty-team prompt', () => { mount(<ClubTeamSection businessId="biz" members={[]} isTeam={false} />); expect(document.querySelector('[data-club115-team-empty]')).toBeNull(); });
});

describe('Visiting, Posts and signed-out page', () => {
  it('club Visiting has no booking or team row and formats phone', () => { mount(<ClubVisiting clubVariant business={business({ booking_url: 'https://book.test', phone: '+447778352280' })} publicTeamCount={5} firstCourseRegion="Kent" />); expect(document.querySelector('[data-visiting-row="book"]')).toBeNull(); expect(document.querySelector('[data-visiting-row="team"]')).toBeNull(); expect(node('[data-visiting-row="phone"] i').textContent).toBe('07778 352280'); });
  it('Posts uses the 110 count, title and six-preview contract', () => { mount(<ClubFromTheClub businessId="biz" businessName="Sundridge Park Golf Club" postsCount={8} isOwner={false} kicker="Posts" title="From Sundridge Park Golf Club" />); expect(node('[data-club-feed] .ov48-kicker').textContent).toBe('Posts · 8'); expect(node('[data-club-feed] .cp86-title').textContent).toBe('From Sundridge Park Golf Club'); expect(state.feedProps).toMatchObject({ previewCount: 6, layout: 'mediaFirst', hideFilter: true }); });
  it.each(['follow', 'message'])('signed-out club page hides personal/team controls and sends %s to sign-in', async action => { state.viewer = null; state.business = business(); state.courses = [east]; state.rounds = 0; state.stats = { east: courseStats(0) }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-biz110-action="follow"]')).not.toBeNull()); expect(document.querySelector('[data-club-you]')).toBeNull(); expect(document.querySelector('[data-club-say-rate]')).toBeNull(); expect(document.querySelector('[data-band-you]')).toBeNull(); expect(document.querySelector('[data-club115-team-empty]')).toBeNull(); fireEvent.click(node(`[data-biz110-action="${action}"]`)); expect(node('[data-loc]').textContent).toBe('/auth'); expect(state.start).not.toHaveBeenCalled(); });
});
