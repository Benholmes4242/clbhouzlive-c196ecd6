/** Brief 215: pros and their clubs. Mocked RPC boundary, real queries, providers
 * and interactions. Dates run under America/Los_Angeles against a fixed
 * 17 Dec 2026 (Ben's ruling: no year within twelve months either way). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import type { ProfileListing, ProfilePerson } from '@/features/business/profilePeople/api';
import type { ClubProViewer, CourseClubPros } from '@/features/business/proClub/api';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

const f = vi.hoisted(() => {
  process.env.TZ = 'America/Los_Angeles';
  return {
    rpc: vi.fn(), error: vi.fn(), success: vi.fn(), user: { id: 'viewer' } as { id: string } | null,
    course: null as unknown, courseError: false, courseHeld: false, admin: [] as unknown[], mine: [] as unknown[], proClub: null as unknown, proClubError: false,
    writeError: null as null | { message: string; details?: string }, askResult: { id: 'new', status: 'pending' } as unknown,
    pros: new Map<string, { user_id: string; pro_kind: string; pro_tour: string | null; pro_club: string | null }>(),
    coach: {} as Record<string, unknown>,
  };
});
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: f.rpc, from: () => { const q = { select: () => q, or: () => q, eq: () => q, limit: async () => ({ data: [], error: null }) }; return q; } } }));
vi.mock('@/lib/toast', () => ({ toast: { error: f.error, success: f.success } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user, session: f.user ? { user: f.user } : null, loading: false }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: (ids: (string | null | undefined)[]) => ({ members: new Map(ids.filter((id): id is string => !!id && f.pros.has(id)).map(id => [id, f.pros.get(id)])), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurRanking', () => ({ useAmateurSummary: () => ({ data: null, isSuccess: true }), useAmateurHistory: () => ({ data: [], isSuccess: true }) }));
vi.mock('@/features/coach/hooks', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), useCoachResults: (target: { coachUserId?: string }) => ({ data: target.coachUserId ? f.coach[target.coachUserId] ?? null : null, isError: false }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: null, isLoading: false, isError: false }), useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/hooks/useHandicapTrend12mo', () => ({ useHandicapTrend12mo: () => ({ delta: null, direction: 'flat' }) }));
vi.mock('@/lib/whs/useHandicapChipState', () => ({ useHandicapChipState: () => ({ settled: true, connected: false, linked: false }) }));
vi.mock('@/lib/whs/usePercentile', () => ({ useHandicapPercentile: () => ({ data: null }) }));
vi.mock('@/components/profile/rounds/useProfileRounds', () => ({ useProfileRounds: () => ({ isSuccess: true, data: [] }) }));
vi.mock('@/components/profile/hooks/useProfileClubs', () => ({ useProfileClubs: () => ({ homeClub: null }) }));
vi.mock('@/components/profile/hooks/useClubCoverPhoto', () => ({ useClubCoverPhoto: () => ({ coverPhoto: null, isLoading: false }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [] }) }));
vi.mock('@/hooks/useBusinessTeamActivity', () => ({ useBusinessTeamActivity: () => ({ isSuccess: true, data: null }) }));
vi.mock('@/components/business/useResendInvite', () => ({ useResendInvite: () => ({ resend: vi.fn(), resending: {} }) }));
/* Brief 215c: the real module, with the fill observed (jsdom drops a gradient from an inline style). */
vi.mock('@/lib/avatarFallback', async importOriginal => { const real = await importOriginal<typeof import('@/lib/avatarFallback')>(); return { ...real, avatarFallbackFill: vi.fn(real.avatarFallbackFill) }; });

import { CourseProsSection, proRowSub } from '@/components/courses/course-detail/CourseProsSection';
import { ClubTeamSection } from '@/components/business/club/ClubTeamSection';
import { AskToBeListedSheet } from '@/features/business/proClub/AskToBeListedSheet';
import { ClubProViewerCard } from '@/features/business/proClub/ClubProViewerCard';
import { ProRequestRows } from '@/features/business/proClub/ProRequestRows';
import { clubStateSuffix } from '@/features/business/proClub/FindYourClubSheet';
import { FindYourClubSheet } from '@/features/business/proClub/FindYourClubSheet';
import { AVATAR_FALLBACK_INK, avatarFallbackFill } from '@/lib/avatarFallback';
import { askAgainDay, sentDay } from '@/features/business/proClub/dates';
import { TeamNeedsYouCard } from '@/components/business/TeamNeedsYouCard';
import { ProfileOnlySection } from '@/features/business/profilePeople/ProfileOnlySection';
import { SettingsProfileListingsCard } from '@/features/business/profilePeople/SettingsProfileListingsCard';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { resolveKind } from '@/features/activity-v2/components/ledgerKinds';
import { CATEGORIES as NOTIFICATION_CATEGORIES } from '@/lib/notifications/notificationCategories';
import { ProfileHero } from '@/components/profile/hero/ProfileHero';
import type { ProMember } from '@/features/pro-verification/proMembersCache';

const NOW = new Date('2026-12-17T12:00:00Z');
const BUSINESS = { id: 'biz', name: 'Moortown Golf Club', slug: 'moortown', logo_url: null };
const PROS = [
  { user_id: 'mark', display_name: 'Mark Pritchard', username: 'mark', profile_photo_url: null, job_title: 'Head Professional', pro_kind: 'teaching_pro', pro_tour: null, source: 'listing' },
  { user_id: 'jess', display_name: 'Jess Hall', username: 'jess', profile_photo_url: null, job_title: 'Teaching Professional', pro_kind: 'teaching_pro', pro_tour: null, source: 'listing' },
  { user_id: 'alfie', display_name: 'Alfie Hayes', username: 'alfie', profile_photo_url: null, job_title: 'Touring Professional', pro_kind: 'tour_pro', pro_tour: 'DP World Tour', source: 'listing' },
];
const viewer = (over: Partial<ClubProViewer> = {}): ClubProViewer => ({ is_pro: true, pro_kind: 'teaching_pro', on_team: false, can_ask: false, listing: null, ...over });
const listingOf = (over: Partial<NonNullable<ClubProViewer['listing']>>) => ({ id: 'l1', status: 'pending' as const, asked_by: 'person' as const, job_title: 'Head Professional', created_at: '2026-12-16T23:30:00Z', ask_again_from: null, ...over });
const payload = (over: Partial<CourseClubPros> = {}): CourseClubPros => ({ business: BUSINESS, pros: PROS, viewer: null, ...over });
const person = (over: Partial<ProfilePerson> = {}): ProfilePerson => ({ id: 'p1', user_id: 'mark', display_name: 'Mark Pritchard', username: 'mark', profile_photo_url: null, job_title: 'Head Professional', status: 'pending', created_at: '2026-12-17T09:00:00Z', responded_at: null, asked_by: 'person', is_pro: true, pro_kind: 'teaching_pro', responded_by: null, responded_by_name: null, can_edit: true, ...over });
const mine = (over: Partial<ProfileListing> = {}): ProfileListing => ({ id: 'p1', business_id: 'biz', name: 'Moortown Golf Club', slug: 'moortown', logo_url: null, job_title: 'Head Professional', status: 'accepted', created_at: '2026-12-01T10:00:00Z', asked_by: 'business', is_club: true, ask_again_from: null, ...over });
const notif = (type: string, data: Record<string, unknown> = {}): ActivityFeedRowV2 => ({ notif_id: `n-${type}`, notif_type: type, created_at: NOW.toISOString(), is_read: true, message: '', title: null, entity_id: 'p1', entity_type: 'business_profile_person',
  data: { person_id: 'p1', business_id: 'biz', business_name: 'Moortown Golf Club', business_slug: 'moortown', business_logo_url: '/logo.png', job_title: 'Head Professional', ...data },
  actor_user_id: 'mark', actor_username: 'mark', actor_display_name: 'Mark Pritchard', actor_avatar_url: '/mark.png', actor_kind: 'personal', actor_route_id: 'mark', liker_avatar_urls: [], target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null }) as ActivityFeedRowV2;

const clients: QueryClient[] = [];
function Location() { const l = useLocation(); return <output data-location>{l.pathname}{l.search}</output>; }
function mount(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); clients.push(client);
  return render(<QueryClientProvider client={client}><MemoryRouter><Location />{node}</MemoryRouter></QueryClientProvider>);
}
const q = (selector: string) => document.querySelector(selector);
const node = (selector: string) => { const el = q(selector); if (!(el instanceof HTMLElement)) throw new Error(`Missing ${selector}`); return el; };
const text = (selector: string) => node(selector).textContent ?? '';
const called = (name: string) => f.rpc.mock.calls.filter(call => call[0] === name);
/** Every element whose own text is PRO must be the app's ProLabel. */
function proTextOutsideLabel() {
  return [...document.querySelectorAll('*')].filter(el => [...el.childNodes].some(child => child.nodeType === 3 && child.textContent?.trim() === 'PRO') && !el.closest('.pro-label'));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(NOW);
  vi.clearAllMocks(); f.user = { id: 'viewer' }; f.course = payload(); f.courseError = false; f.courseHeld = false; f.admin = []; f.mine = []; f.proClub = null; f.proClubError = false; f.writeError = null; f.askResult = { id: 'new', status: 'pending' }; f.pros = new Map(); f.coach = {};
  f.rpc.mockImplementation(async (name: string) => {
    if (name === 'get_course_club_pros') return f.courseHeld ? new Promise(() => {}) : f.courseError ? { data: null, error: { message: 'boom' } } : { data: f.course, error: null };
    if (name === 'get_business_profile_people_admin') return { data: f.admin, error: null };
    if (name === 'get_my_profile_listings') return { data: f.mine, error: null };
    if (name === 'get_business_people') return { data: [{ kind: 'profile', user_id: 'mark', display_name: 'Mark Pritchard', username: 'mark', profile_photo_url: null, job_title: 'Head Professional', role: null }], error: null };
    if (name === 'get_pro_club') return f.proClubError ? { data: null, error: { message: 'boom' } } : { data: f.proClub, error: null };
    if (name === 'search_clubs_for_pro') return { data: [], error: null };
    if (f.writeError) return { data: null, error: f.writeError };
    if (name === 'request_club_pro') return { data: f.askResult, error: null };
    return { data: 'accepted', error: null };
  });
});
afterEach(() => { cleanup(); clients.splice(0).forEach(c => c.clear()); vi.useRealTimers(); });

const section = (hasClubPage = true) => mount(<CourseProsSection courseId="c1" courseName="Moortown Golf Club (Championship)" hasClubPage={hasClubPage} />);

describe('Brief 215 course page section', () => {
  it('renders nothing without a claimed club page and never calls the RPC', async () => { section(false); await Promise.resolve(); expect(q('[data-course-pros]')).toBeNull(); expect(called('get_course_club_pros')).toHaveLength(0); });
  it('1a: head, count, lead, rows and the club footer', async () => {
    f.coach = { mark: { coached: 22, avg_change: -1.6, n: 22 } };
    section(); await waitFor(() => expect(node('[data-course-pros]').getAttribute('data-course-pros')).toBe('list'));
    expect(called('get_course_club_pros')[0][1]).toEqual({ p_course_id: 'c1' });
    expect(text('.cp86-title')).toBe('Pros at Moortown'); expect(text('[data-cp86-meta]')).toBe('3');
    expect(text('[data-course-pros-lead]')).toBe("Listed by Moortown Golf Club. Coaches show their golfers' average handicap change since they named them.");
    expect(document.querySelectorAll('[data-team-person-row]')).toHaveLength(3);
    expect(node('[data-team-person-row="mark"] [data-club115-team-result]').textContent).toContain('22 GOLFERS');
    expect(q('[data-pro-card]')).toBeNull();
    fireEvent.click(node('[data-course-pros-club]')); expect(text('[data-location]')).toBe('/business/moortown');
  });
  it('a row opens the pro profile', async () => { section(); fireEvent.click(await waitFor(() => node('[data-team-person-row="jess"]'))); expect(text('[data-location]')).toBe('/profile/jess'); });
  it('a tour pro row reads "Touring Professional · DP World Tour" with no figure', async () => {
    section(); const row = await waitFor(() => node('[data-team-person-row="alfie"]'));
    expect(row.querySelector('.biz110-row-sub')?.textContent).toBe('Touring Professional · DP World Tour');
    expect(row.querySelector('[data-club115-team-result]')).toBeNull(); expect(row.querySelector('.club115-team-chevron')).not.toBeNull();
    expect(proRowSub({ job_title: 'Touring Professional', pro_kind: 'tour_pro', pro_tour: null })).toBe('Touring Professional');
  });
  it('1b: a verified pro who may ask gets the ask card under the list', async () => {
    f.course = payload({ viewer: viewer({ can_ask: true }) }); section(); const card = await waitFor(() => node('[data-pro-card="ask"]'));
    expect(card.querySelector('b')?.textContent).toBe('Are you a pro at Moortown?');
    expect(card.querySelector('p')?.textContent).toBe("Ask Moortown Golf Club to list you here and on their club page. Anyone on the club's team can approve it. You get no access to the club's account.");
    expect(screen.getByRole('button', { name: 'Ask to be listed' })).toBeTruthy(); expect(document.querySelectorAll('[data-team-person-row]')).toHaveLength(3);
  });
  it('1c: a sent request waits, and Cancel removes it', async () => {
    f.course = payload({ viewer: viewer({ listing: listingOf({}) }) }); section(); const card = await waitFor(() => node('[data-pro-card="waiting"]'));
    expect(card.textContent).toContain('Request sent'); expect(card.textContent).toContain("Waiting for Moortown Golf Club's team · sent 16 Dec");
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('remove_profile_person', { p_id: 'l1' }));
    await waitFor(() => expect(called('get_course_club_pros').length).toBeGreaterThan(1));
  });
  it('1d: a recent decline names the day and has no button', async () => {
    f.course = payload({ viewer: viewer({ listing: listingOf({ status: 'declined', ask_again_from: '2027-01-16' }) }) }); section(); const card = await waitFor(() => node('[data-pro-card="declined"]'));
    expect(card.textContent).toBe("Not approved this timeMoortown Golf Club didn't approve your request. You can ask again from 16 Jan."); expect(card.querySelector('button')).toBeNull();
  });
  it('an invite from the club draws no card here', async () => { f.course = payload({ viewer: viewer({ listing: listingOf({ asked_by: 'business' }) }) }); section(); await waitFor(() => node('[data-course-pros="list"]')); expect(q('[data-pro-card]')).toBeNull(); });
  it('1e: no pros and a card is the head plus the card only', async () => {
    f.course = payload({ pros: [], viewer: viewer({ can_ask: true }) }); section(); await waitFor(() => expect(node('[data-course-pros]').getAttribute('data-course-pros')).toBe('card'));
    expect(text('.cp86-title')).toBe('Pros at Moortown'); expect(q('[data-course-pros-lead]')).toBeNull(); expect(q('[data-cp86-meta]')).toBeNull(); expect(q('[data-team-person-row]')).toBeNull(); expect(node('[data-pro-card="ask"]')).toBeTruthy();
  });
  it('1f: loading is the head and two shimmer rows with no lead', () => { f.courseHeld = true; section(); expect(node('[data-course-pros]').getAttribute('data-course-pros')).toBe('loading'); expect(document.querySelectorAll('.pc215-shell-row')).toHaveLength(2); expect(q('[data-course-pros-lead]')).toBeNull(); expect(text('.cp86-title')).toBe('Pros at Moortown'); });
  it('1g: renders nothing on error', async () => { f.courseError = true; const view = section(); await waitFor(() => expect(called('get_course_club_pros')).toHaveLength(1)); await waitFor(() => expect(q('[data-course-pros]')).toBeNull()); expect(view.container.querySelector('section')).toBeNull(); });
  it.each<[string, Partial<CourseClubPros>]>([['no pros and no card', { pros: [], viewer: viewer() }], ['no pros and a guest', { pros: [] }], ['no business', { business: null }]])('1g: renders nothing with %s', async (_n, over) => { f.course = payload(over); const view = section(); await waitFor(() => expect(q('[data-course-pros]')).toBeNull()); expect(view.container.querySelector('section')).toBeNull(); });
  it('the shared row is the one both the club page and the course section draw', async () => {
    const club = readFileSync('src/components/business/club/ClubTeamSection.tsx', 'utf8'); const course = readFileSync('src/components/courses/course-detail/CourseProsSection.tsx', 'utf8');
    expect(club).toContain("import { TeamPersonRow } from './TeamPersonRow'"); expect(course).toContain("import { TeamPersonRow } from '@/components/business/club/TeamPersonRow'"); expect(club).not.toContain('function TeamRow');
    mount(<ClubTeamSection businessId="biz" isTeam={false} />); await waitFor(() => expect(node('[data-team-person-row="mark"]').className).toBe('biz110-row club115-team-row'));
    cleanup(); section(); await waitFor(() => expect(node('[data-team-person-row="mark"]').className).toBe('biz110-row club115-team-row'));
  });
});

describe('Brief 215 club page card', () => {
  it('says "here and on {short}\'s course page", or names the club with no course', () => {
    mount(<ClubProViewerCard viewer={viewer({ can_ask: true })} businessId="biz" businessName="Moortown Golf Club" courseShort="Moortown" place="club" />);
    expect(text('[data-pro-card="ask"] p')).toBe("Ask Moortown Golf Club to list you here and on Moortown's course page. Anyone on the club's team can approve it. You get no access to the club's account.");
    cleanup(); mount(<ClubProViewerCard viewer={viewer({ can_ask: true })} businessId="biz" businessName="Moortown Golf Club" place="club" />);
    expect(text('[data-pro-card="ask"] b')).toBe('Are you a pro at Moortown Golf Club?');
  });
  it('the Team head stands alone over the card when there is no team to draw', async () => {
    f.rpc.mockImplementation(async () => ({ data: [], error: null }));
    mount(<ClubTeamSection businessId="biz" isTeam={false} after={<div data-after />} />); await waitFor(() => node('[data-club115-team-card-only]'));
    expect(text('.cp86-title')).toBe('Meet the team'); expect(q('[data-after]')).not.toBeNull();
  });
});

const sheet = (proKind = 'teaching_pro', courseShort: string | null = 'Moortown') => { const onClose = vi.fn(); mount(<AskToBeListedSheet open onClose={onClose} businessId="biz" businessName="Moortown Golf Club" courseShort={courseShort} proKind={proKind} />); return onClose; };
const send = () => screen.getByRole('button', { name: 'Send request' });
const roleInput = () => screen.getByRole('textbox', { name: 'Your role at the club' }) as HTMLInputElement;
describe('Brief 215 ask sheet', () => {
  it('Send is off until a role is entered, and blank space does not count', () => { sheet(); expect(send()).toBeDisabled(); fireEvent.change(roleInput(), { target: { value: '   ' } }); expect(send()).toBeDisabled(); fireEvent.change(roleInput(), { target: { value: 'Head Pro' } }); expect(send()).not.toBeDisabled(); expect(roleInput().maxLength).toBe(60); });
  it('a teaching pro gets four chips; a chip fills the field, which stays editable', () => {
    sheet(); expect([...document.querySelectorAll('.pc215-chip')].map(c => c.textContent)).toEqual(['Head Professional', 'PGA Professional', 'Teaching Professional', 'Assistant Professional']);
    fireEvent.click(screen.getByRole('button', { name: 'PGA Professional' })); expect(roleInput().value).toBe('PGA Professional'); expect(screen.getByRole('button', { name: 'PGA Professional' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.change(roleInput(), { target: { value: 'PGA Professional and Director' } }); expect(roleInput().value).toBe('PGA Professional and Director'); expect(send()).not.toBeDisabled();
  });
  it('a tour pro gets one chip, already chosen', () => { sheet('tour_pro'); const chips = [...document.querySelectorAll('.pc215-chip')]; expect(chips.map(c => c.textContent)).toEqual(['Touring Professional']); expect(chips[0].getAttribute('aria-pressed')).toBe('true'); expect(roleInput().value).toBe('Touring Professional'); expect(send()).not.toBeDisabled(); });
  it('the note names the course page, and drops it when no course is known', () => {
    sheet(); expect(text('.pc215-note')).toBe("Anyone on Moortown Golf Club's team can approve it. Once they do, you show on the club page and on Moortown's course page, and your profile says where you're the pro. You get no access to the club's account, and you can remove yourself any time in Settings.");
    cleanup(); sheet('teaching_pro', null); expect(text('.pc215-note')).toBe("Anyone on Moortown Golf Club's team can approve it. Once they do, you show on the club page, and your profile says where you're the pro. You get no access to the club's account, and you can remove yourself any time in Settings.");
  });
  const ask = async () => { const onClose = sheet(); fireEvent.click(screen.getByRole('button', { name: 'Head Professional' })); fireEvent.click(send()); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('request_club_pro', { p_business_id: 'biz', p_job_title: 'Head Professional' })); return onClose; };
  it('pending closes with "Request sent to {club}"', async () => { const onClose = await ask(); await waitFor(() => expect(onClose).toHaveBeenCalled()); expect(f.success).toHaveBeenCalledWith('Request sent to Moortown Golf Club'); });
  it('accepted closes with "You\'re on {club}\'s page"', async () => { f.askResult = { id: 'new', status: 'accepted' }; const onClose = await ask(); await waitFor(() => expect(onClose).toHaveBeenCalled()); expect(f.success).toHaveBeenCalledWith("You're on Moortown Golf Club's page"); });
  it('ask_again_later shows the day from the error detail and stays open', async () => { f.writeError = { message: 'ask_again_later', details: '2027-01-16' }; const onClose = await ask(); await waitFor(() => expect(text('[data-pro-ask-line="later"]')).toBe('You can ask again from 16 Jan')); expect(onClose).not.toHaveBeenCalled(); expect(roleInput().getAttribute('aria-invalid')).toBeNull(); });
  it.each(['already_asked', 'already_listed'])('%s closes without a line', async code => { f.writeError = { message: code }; const onClose = await ask(); await waitFor(() => expect(onClose).toHaveBeenCalled()); expect(f.success).not.toHaveBeenCalled(); });
  it.each(['not_a_pro', 'not_a_club', 'title_too_long', 'network down'])('%s keeps the sheet open with the role, a red edge and one line', async code => { f.writeError = { message: code }; const onClose = await ask(); await waitFor(() => expect(text('[data-pro-ask-line="failed"]')).toBe("Couldn't send that. Try again.")); expect(onClose).not.toHaveBeenCalled(); expect(roleInput().value).toBe('Head Professional'); expect(roleInput().getAttribute('aria-invalid')).toBe('true'); });
});

describe('Brief 215 team page', () => {
  const needs = (role: 'editor' | 'analyst' | 'owner', requests: ProfilePerson[]) => mount(<TeamNeedsYouCard businessId="biz" businessName="Moortown Golf Club" team={[]} invites={[]} requests={[{ id: 'r1' } as never]} viewerRole={role} viewerId="viewer" inviteLocked={false} onOpenMenu={vi.fn()}
    lead={requests.length ? { count: requests.length, rows: <ProRequestRows requests={requests} /> } : null} />);
  it.each(['editor', 'analyst'] as const)('pro requests show for an %s while access requests do not', role => {
    needs(role, [person()]); expect(document.querySelectorAll('[data-need-row]')).toHaveLength(1); const row = node('[data-need-row="pro-request"]');
    expect(row.querySelector('[data-need-sub]')?.textContent).toContain('Asks to be listed as Head Professional ·'); expect(row.querySelector('.pro-label')).not.toBeNull(); expect(text('[data-need-count]')).toBe('1'); expect(q('[data-need-row="request"]')).toBeNull();
    expect(row.querySelector('[data-need-action="approve-pro"]')?.compareDocumentPosition(row.querySelector('[data-need-action="decline-pro"]') as Node)).toBe(4); expect(row.querySelector('.team-need-text .pc215-need-acts')).not.toBeNull();
  });
  it('the card stays absent for an editor with no pro request', () => { needs('editor', []); expect(q('[data-team-needs]')).toBeNull(); });
  it.each([true, false])('accept=%s answers through respond_club_pro_request', async accept => { needs('analyst', [person()]); fireEvent.click(screen.getByRole('button', { name: accept ? 'Approve' : 'Decline' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_club_pro_request', { p_id: 'p1', p_accept: accept })); });
  it('"On your profile only" shows for a non-manager on the team, with the menu only where can_edit', async () => {
    f.admin = [person({ id: 'a', status: 'accepted', asked_by: 'person', can_edit: true, display_name: 'Jess Hall', user_id: 'jess', job_title: 'Teaching Professional' }), person({ id: 'b', status: 'accepted', asked_by: 'business', can_edit: false, display_name: 'Alfie Hayes', user_id: 'alfie', job_title: 'Touring Professional' }), person({ id: 'c' })];
    mount(<ProfileOnlySection businessId="biz" businessName="Moortown Golf Club" canManage={false} isTeam />); await waitFor(() => expect(document.querySelectorAll('[data-profile-only-row]')).toHaveLength(2));
    expect(q('[data-profile-only-row="c"]')).toBeNull(); expect(screen.queryByRole('button', { name: 'Actions for Jess Hall' })).not.toBeNull(); expect(screen.queryByRole('button', { name: 'Actions for Alfie Hayes' })).toBeNull();
    expect(node('[data-profile-only-row="a"] p').textContent).toBe('Teaching Professional'); expect(node('[data-profile-only-row="a"] .pro-label')).toBeTruthy(); expect(q('[data-profile-only-row="a"] .pp116-badge')).toBeNull();
  });
  it('someone who is neither a manager nor on the team reads nothing', async () => { f.admin = [person({ status: 'accepted' })]; mount(<ProfileOnlySection businessId="biz" businessName="Moortown Golf Club" canManage={false} />); await Promise.resolve(); expect(called('get_business_profile_people_admin')).toHaveLength(0); });
});

const activity = (row: ActivityFeedRowV2) => mount(<LedgerRow row={row} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
const sentence = () => text('[data-activity-sentence]');
describe('Brief 215 Activity', () => {
  beforeEach(() => { f.pros.set('mark', { user_id: 'mark', pro_kind: 'teaching_pro', pro_tour: null, pro_club: null }); });
  it('club_pro_request, pending: sentence with the PRO badge, the line, Approve and Decline', async () => {
    f.admin = [person()]; activity(notif('club_pro_request')); await waitFor(() => expect(node('[data-club-pro-request-state]').getAttribute('data-club-pro-request-state')).toBe('pending'));
    expect(sentence()).toBe('Mark PritchardPRO asked to be listed at Moortown Golf Club as Head Professional.'); expect(node('[data-activity-sentence] .pro-label')).toBeTruthy();
    expect(text('.pc215-act-sub')).toMatch(/^Anyone on your team can answer · /); expect(called('get_business_profile_people_admin')[0][1]).toEqual({ p_business_id: 'biz' });
    const approve = screen.getByRole('button', { name: 'Approve' }); fireEvent.pointerDown(approve); fireEvent.click(approve); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_club_pro_request', { p_id: 'p1', p_accept: true })); expect(text('[data-location]')).toBe('/');
  });
  it('club_pro_request, approved by the viewer', async () => { f.admin = [person({ status: 'accepted', responded_by: 'viewer', responded_by_name: 'You' })]; activity(notif('club_pro_request')); await waitFor(() => expect(text('.pc215-act-done')).toBe('Approved · now on your page')); expect(node('.pc215-act-done').hasAttribute('data-ok')).toBe(true); expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull(); });
  it('club_pro_request, approved by a teammate', async () => { f.admin = [person({ status: 'accepted', responded_by: 'sarah', responded_by_name: 'Sarah Lowe' })]; activity(notif('club_pro_request')); await waitFor(() => expect(text('.pc215-act-done')).toBe('Approved by Sarah Lowe')); expect(node('.pc215-act-done').hasAttribute('data-ok')).toBe(false); });
  it('club_pro_request, declined', async () => { f.admin = [person({ status: 'declined', responded_by: 'sarah' })]; activity(notif('club_pro_request')); await waitFor(() => expect(text('.pc215-act-done')).toBe('Declined')); });
  it('club_pro_request with no row left has no buttons and no line', async () => { activity(notif('club_pro_request')); await waitFor(() => expect(called('get_business_profile_people_admin')).toHaveLength(1)); expect(node('[data-club-pro-request-state]').getAttribute('data-club-pro-request-state')).toBe('removed'); expect(q('.pc215-act-done')).toBeNull(); expect(q('[data-club-pro-request-state] button')).toBeNull(); });
  it('not_pending refetches and shows what it now is', async () => { f.admin = [person()]; activity(notif('club_pro_request')); const approve = await screen.findByRole('button', { name: 'Approve' }); f.writeError = { message: 'not_pending' }; f.admin = [person({ status: 'accepted', responded_by: 'sarah', responded_by_name: 'Sarah Lowe' })]; fireEvent.click(approve); await waitFor(() => expect(text('.pc215-act-done')).toBe('Approved by Sarah Lowe')); expect(f.error).not.toHaveBeenCalled(); });
  it('club_pro_approved: logo tile, sentence and who approved', () => { activity(notif('club_pro_approved', { responded_by_name: 'Sarah Lowe' })); expect(sentence()).toBe("Moortown Golf Club approved you. You're on their page as Head Professional."); expect(text('[data-activity-time]')).toMatch(/^Approved by Sarah Lowe · /); expect(node('[data-profile-invite-logo] img').getAttribute('src')).toBe('/logo.png'); expect(q('img[src="/mark.png"]')).toBeNull(); });
  it('club_pro_declined: sentence and the ask-again day', () => { activity(notif('club_pro_declined', { ask_again_from: '2027-01-16' })); expect(sentence()).toBe("Moortown Golf Club didn't approve your request to be listed."); expect(text('[data-activity-time]')).toMatch(/^You can ask again from 16 Jan · /); expect(node('[data-profile-invite-logo]')).toBeTruthy(); });
  it('team_profile_accepted: actor with the PRO badge, and time only underneath', () => { activity(notif('team_profile_accepted')); expect(sentence()).toBe("Mark PritchardPRO accepted. Now on Moortown Golf Club's page as Head Professional."); expect(text('[data-activity-time]')).not.toContain('Sent to'); expect(q('[data-profile-invite-logo]')).toBeNull(); });
  it('team_profile_accepted without a pro or a title drops the badge and "as ..."', () => { f.pros.clear(); activity(notif('team_profile_accepted', { job_title: undefined })); expect(sentence()).toBe("Mark Pritchard accepted. Now on Moortown Golf Club's page."); expect(q('[data-activity-sentence] .pro-label')).toBeNull(); });
  it('team_profile_invite with data.pro reads as a listing, and without it as before', async () => {
    f.mine = [mine({ status: 'pending' })]; activity(notif('team_profile_invite', { pro: true })); expect(sentence()).toBe('Moortown Golf Club wants to list you as Head Professional.'); await waitFor(() => expect(text('.pp116-activity-sub')).toMatch(/^You get no access to the club · /));
    cleanup(); activity(notif('team_profile_invite')); expect(sentence()).toBe('Moortown Golf Club wants to show you on their profile as Head Professional.'); await waitFor(() => expect(text('.pp116-activity-sub')).toMatch(/^You get no access to the business · /));
  });
  it('routes, kinds and the notification category', () => {
    expect(getActivityLink(notif('club_pro_request'))).toBe('/business/biz/team'); expect(getActivityLink(notif('team_profile_accepted'))).toBe('/business/biz/team');
    expect(getActivityLink(notif('club_pro_approved'))).toBe('/business/moortown'); expect(getActivityLink(notif('club_pro_declined', { business_slug: undefined }))).toBe('/business/biz');
    const coaching = NOTIFICATION_CATEGORIES.find(c => c.key === 'coaching');
    for (const type of ['club_pro_request', 'club_pro_approved', 'club_pro_declined', 'team_profile_accepted']) { expect(resolveKind({ notif_type: type })).toEqual({ left: 'actor', right: 'none' }); expect(coaching?.types).toContain(type); }
    const push = readFileSync('supabase/functions/_shared/notifRoute.ts', 'utf8'); for (const type of ['club_pro_request', 'club_pro_approved', 'club_pro_declined', 'team_profile_accepted']) expect(push).toContain(`'${type}'`);
  });
});

describe('Brief 215 Settings', () => {
  const card = (proKind: string | null = null) => mount(<SettingsProfileListingsCard proKind={proKind} />);
  const line = (id: string) => text(`[data-profile-listing="${id}"] .pp116-person p`);
  it('draws the four row states with their lines and buttons', async () => {
    f.mine = [mine({ id: 'a' }), mine({ id: 'b', status: 'pending', asked_by: 'business', name: 'Alwoodley Golf Club', job_title: 'Teaching Professional' }), mine({ id: 'c', status: 'pending', asked_by: 'person', name: 'Sand Moor Golf Club' }), mine({ id: 'd', status: 'declined', asked_by: 'person', ask_again_from: '2027-01-16', name: 'Moor Allerton Golf Club' }), mine({ id: 'e', status: 'declined', asked_by: 'business' })];
    card(); await waitFor(() => expect(document.querySelectorAll('[data-profile-listing]')).toHaveLength(4));
    expect(text('[data-profile-listings] > small')).toBe('ON CLUB AND BUSINESS PROFILES'); expect(text('[data-profile-listings] > h3')).toBe("Where you're shown"); expect(text('[data-profile-listings] > p')).toBe('Clubs and businesses that show you on their profile. You have no access to them, and you can remove yourself any time.');
    expect(line('a')).toBe('Head Professional · on their page'); expect(node('[data-profile-listing="a"] .pc215-pill').textContent).toBe('Remove');
    expect(line('b')).toBe('Wants to list you as Teaching Professional'); expect(node('[data-profile-listing="b"] .pc215-pill').textContent).toBe('Accept'); expect(node('[data-profile-listing="b"] .pc215-pill').hasAttribute('data-solid')).toBe(true);
    expect(line('c')).toBe('You asked · waiting for their team'); expect(node('[data-profile-listing="c"] .pc215-pill').textContent).toBe('Cancel');
    expect(line('d')).toBe('Not approved · ask again from 16 Jan'); expect(q('[data-profile-listing="d"] .pc215-pill')).toBeNull(); expect(q('[data-profile-listing="e"]')).toBeNull(); expect(q('[data-add-pro-club]')).toBeNull();
  });
  it('Cancel withdraws the member\'s own request', async () => { f.mine = [mine({ status: 'pending', asked_by: 'person' })]; card(); fireEvent.click(await screen.findByRole('button', { name: 'Cancel' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('remove_profile_person', { p_id: 'p1' })); expect(text('[data-location]')).toBe('/'); });
  it('a verified pro with no rows still gets the card and "Add the club you\'re pro at"', async () => { card('teaching_pro'); await waitFor(() => expect(called('get_my_profile_listings')).toHaveLength(1)); expect(q('[data-profile-listing]')).toBeNull(); const add = screen.getByRole('button', { name: "Add the club you're pro at" }); fireEvent.click(add); expect(await screen.findByText('Find your club')).toBeTruthy(); expect(screen.getByText('Not here? Your club needs a club page on clbhouz before it can list you.')).toBeTruthy(); });
  it('someone who is not a verified pro, with no rows, sees no card', async () => { const view = card(); await waitFor(() => expect(called('get_my_profile_listings')).toHaveLength(1)); expect(view.container.querySelector('[data-profile-listings]')).toBeNull(); });
  it('find-your-club rows carry the state the database gives', () => {
    expect(clubStateSuffix(viewer({ can_ask: true }))).toBe(''); expect(clubStateSuffix(viewer({ listing: listingOf({ status: 'accepted' }) }))).toBe(' · listed'); expect(clubStateSuffix(viewer({ listing: listingOf({}) }))).toBe(' · you asked');
    expect(clubStateSuffix(viewer({ listing: listingOf({ asked_by: 'business' }) }))).toBe(' · wants to list you'); expect(clubStateSuffix(viewer({ listing: listingOf({ status: 'declined', ask_again_from: '2027-01-16' }) }))).toBe(' · ask again from 16 Jan');
  });
});

describe('Brief 215 profile hero', () => {
  const pro = (kind: 'teaching_pro' | 'tour_pro', tour: string | null = null) => ({ user_id: 'mark', pro_kind: kind, pro_tour: tour, pro_tour_code: null, pro_club: 'Moortown GC', pro_player_id: null }) as unknown as ProMember;
  const hero = (member: ProMember | null) => mount(<ProfileHero userId="mark" displayName="Mark Pritchard" isSelf={false} indexValue={null} onStatTap={vi.fn()} proMember={member} />);
  const kicker = () => text('.pf98-cover-content .ov48-kicker');
  it('teaching pro: "{role} at {club}", with the club as the link', async () => {
    f.proClub = { business_id: 'biz', name: 'Moortown Golf Club', slug: 'moortown', job_title: 'Head Professional' }; hero(pro('teaching_pro')); await waitFor(() => expect(kicker()).toBe('Head Professional at Moortown Golf Club›'));
    expect(called('get_pro_club')[0][1]).toEqual({ p_user_id: 'mark' }); const link = node('[data-pro-club-link]'); expect(link.tagName).toBe('A'); expect(link.textContent).toBe('Moortown Golf Club'); expect(link.getAttribute('href')).toBe('/business/moortown');
    fireEvent.click(link); expect(text('[data-location]')).toBe('/business/moortown');
  });
  it('teaching pro with no title falls back to "Teaching pro at {club}", by id without a slug', async () => { f.proClub = { business_id: 'biz', name: 'Moortown Golf Club', slug: null, job_title: null }; hero(pro('teaching_pro')); await waitFor(() => expect(kicker()).toBe('Teaching pro at Moortown Golf Club›')); expect(node('[data-pro-club-link]').getAttribute('href')).toBe('/business/biz'); });
  it('tour pro: "{tour} · Pro at {club}"', async () => { f.proClub = { business_id: 'biz', name: 'Moortown Golf Club', slug: 'moortown', job_title: 'Touring Professional' }; hero(pro('tour_pro', 'DP World Tour')); await waitFor(() => expect(kicker()).toBe('DP World Tour · Pro at Moortown Golf Club›')); });
  it('tour pro with no tour: "Pro at {club}"', async () => { f.proClub = { business_id: 'biz', name: 'Moortown Golf Club', slug: 'moortown', job_title: 'Touring Professional' }; hero(pro('tour_pro')); await waitFor(() => expect(kicker()).toBe('Pro at Moortown Golf Club›')); });
  it.each([['null', false], ['a failed read', true]])('%s leaves the kicker exactly as it was, not a link', async (_n, fails) => { f.proClubError = fails; hero(pro('teaching_pro')); await waitFor(() => expect(called('get_pro_club')).toHaveLength(1)); await waitFor(() => expect(q('[data-pro-club-kicker-reserve]')).toBeNull()); expect(kicker()).toBe('Teaching pro · Moortown GC'); expect(q('[data-pro-club-link]')).toBeNull(); });
  it('while loading the existing line is reserved, hidden', () => { f.rpc.mockImplementation(() => new Promise(() => {})); hero(pro('teaching_pro')); const reserve = node('[data-pro-club-kicker-reserve]'); expect(reserve.textContent).toBe('Teaching pro · Moortown GC'); expect(reserve.style.visibility).toBe('hidden'); });
  it('a member who is not a pro never reads get_pro_club', async () => { hero(null); await Promise.resolve(); expect(called('get_pro_club')).toHaveLength(0); });
  it('the kicker wraps and never truncates', () => {
    const css = readFileSync('src/features/business/proClub/proClub.css', 'utf8'); const rule = /\.pf215-kicker \{([^}]*)\}/.exec(css)?.[1] ?? ''; expect(rule).toContain('white-space:normal'); expect(rule).toContain('overflow-wrap:anywhere');
    for (const cls of ['pf215-kicker', 'pf215-club', 'pf215-gt']) expect(new RegExp(`\\.${cls} \\{[^}]*(text-overflow|line-clamp|nowrap)`).test(css)).toBe(false);
  });
});

describe('Brief 215 dates, under America/Los_Angeles on 17 Dec 2026', () => {
  it('runs in Los Angeles', () => { expect(new Date('2026-12-17T12:00:00Z').getHours()).toBe(4); });
  it("ask_again_from '2027-01-16' shows \"16 Jan\"", () => { expect(askAgainDay('2027-01-16', NOW)).toBe('16 Jan'); expect(askAgainDay('2027-01-16')).toBe('16 Jan'); });
  it("ask_again_from '2028-01-16' shows \"16 Jan 2028\"", () => { expect(askAgainDay('2028-01-16', NOW)).toBe('16 Jan 2028'); });
  it("created_at '2026-12-16T23:30:00Z' shows \"16 Dec\"", () => { expect(sentDay('2026-12-16T23:30:00Z', NOW)).toBe('16 Dec'); });
  it("created_at '2026-06-30T23:30:00Z' shows \"1 Jul\"", () => { expect(sentDay('2026-06-30T23:30:00Z', NOW)).toBe('1 Jul'); });
  it('a sent day more than twelve months back carries its year', () => { expect(sentDay('2025-11-03T12:00:00Z', NOW)).toBe('3 Nov 2025'); });
  it('exactly twelve months either way has no year; a day beyond does', () => { expect(askAgainDay('2027-12-17', NOW)).toBe('17 Dec'); expect(askAgainDay('2027-12-18', NOW)).toBe('18 Dec 2027'); expect(askAgainDay('2025-12-17', NOW)).toBe('17 Dec'); expect(askAgainDay('2025-12-16', NOW)).toBe('16 Dec 2025'); });
  it('anything that is not a calendar day reads as nothing', () => { expect(askAgainDay(null)).toBe(''); expect(askAgainDay('soon')).toBe(''); expect(askAgainDay('2027-13-01')).toBe(''); expect(sentDay('nope')).toBe(''); });
  it('the day is read from its parts, never handed to Date', () => { const src = readFileSync('src/features/business/proClub/dates.ts', 'utf8'); const body = src.slice(src.indexOf('export function askAgainDay')); expect(body).not.toMatch(/new Date\(\s*(day|match)|Date\.parse|Date\.UTC/); expect(body).toContain('Number(match[1])'); });
});

describe('Brief 215 PRO badge', () => {
  it('every PRO on the course section, team rows and Activity is the app\'s ProLabel', async () => {
    f.pros.set('mark', { user_id: 'mark', pro_kind: 'teaching_pro', pro_tour: null, pro_club: null }); f.admin = [person(), person({ id: 'a', status: 'accepted', user_id: 'jess', display_name: 'Jess Hall' })];
    mount(<><CourseProsSection courseId="c1" courseName="Moortown Golf Club" hasClubPage /><ProRequestRows requests={[person()]} /><ProfileOnlySection businessId="biz" businessName="Moortown Golf Club" canManage /><LedgerRow row={notif('club_pro_request')} onMarkRead={vi.fn()} onLongPress={vi.fn()} /><LedgerRow row={notif('team_profile_accepted')} onMarkRead={vi.fn()} onLongPress={vi.fn()} /></>);
    await waitFor(() => expect(document.querySelectorAll('[data-team-person-row]')).toHaveLength(3)); await waitFor(() => expect(q('[data-profile-only-row]')).not.toBeNull());
    expect(document.querySelectorAll('.pro-label').length).toBeGreaterThanOrEqual(7); expect(proTextOutsideLabel()).toEqual([]);
    for (const file of ['src/components/courses/course-detail/CourseProsSection.tsx', 'src/features/business/proClub/ProRequestRows.tsx', 'src/features/business/proClub/ClubProActivity.tsx', 'src/features/business/proClub/ClubProViewerCard.tsx', 'src/components/profile/hero/ProClubKicker.tsx']) expect(readFileSync(file, 'utf8')).not.toMatch(/>\s*PRO\s*</);
  });
});

describe('Brief 215b: two people acting at the same moment', () => {
  const waitingCard = () => { f.course = payload({ viewer: viewer({ listing: listingOf({}) }) }); section(); return waitFor(() => node('[data-pro-card="waiting"]')); };
  const settings = () => mount(<SettingsProfileListingsCard />);
  it('the waiting card cancels through cancel_club_pro_request, never remove_profile_person', async () => {
    await waitingCard(); fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('cancel_club_pro_request', { p_id: 'l1' })); expect(called('remove_profile_person')).toHaveLength(0);
    await waitFor(() => expect(called('get_course_club_pros').length).toBeGreaterThan(1));
  });
  it('Settings cancels through cancel_club_pro_request, never remove_profile_person', async () => {
    f.mine = [mine({ status: 'pending', asked_by: 'person' })]; settings(); fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('cancel_club_pro_request', { p_id: 'p1' })); expect(called('remove_profile_person')).toHaveLength(0); expect(text('[data-location]')).toBe('/');
  });
  it('Remove on an accepted listing in Settings is still remove_profile_person', async () => {
    f.mine = [mine()]; settings(); fireEvent.click(await screen.findByRole('button', { name: 'Remove' })); fireEvent.click(screen.getAllByRole('button', { name: 'Remove' }).at(-1) as HTMLElement);
    await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('remove_profile_person', { p_id: 'p1' })); expect(called('cancel_club_pro_request')).toHaveLength(0);
  });
  it('waiting card, not_pending: no error, the read refreshes to the answer, and "{club} already answered" shows', async () => {
    await waitingCard(); f.writeError = { message: 'not_pending' }; f.course = payload({ viewer: viewer({ listing: listingOf({ status: 'declined', ask_again_from: '2027-01-16' }) }) });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(node('[data-pro-card="declined"]').textContent).toContain('Not approved this time'));
    await waitFor(() => expect(f.success).toHaveBeenCalledWith('Moortown Golf Club already answered')); expect(f.error).not.toHaveBeenCalled(); expect(called('get_course_club_pros').length).toBeGreaterThan(1);
  });
  it('Settings, not_pending: no error, the row becomes listed, and "{club} already answered" shows', async () => {
    f.mine = [mine({ status: 'pending', asked_by: 'person' })]; settings(); const cancel = await screen.findByRole('button', { name: 'Cancel' });
    f.writeError = { message: 'not_pending' }; f.mine = [mine({ status: 'accepted', asked_by: 'person' })]; fireEvent.click(cancel);
    await waitFor(() => expect(node('[data-profile-listing="p1"]').getAttribute('data-listing-state')).toBe('accepted'));
    await waitFor(() => expect(f.success).toHaveBeenCalledWith('Moortown Golf Club already answered')); expect(f.error).not.toHaveBeenCalled(); expect(called('get_my_profile_listings').length).toBeGreaterThan(1);
  });
  it('any other cancel failure still shows the error', async () => {
    await waitingCard(); f.writeError = { message: 'network down' }; fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(f.error).toHaveBeenCalledWith('Something went wrong. Please try again.')); expect(f.success).not.toHaveBeenCalled();
  });
  it('a refused ask (already_asked) refreshes the reads', async () => {
    f.course = payload({ viewer: viewer({ can_ask: true }) }); f.mine = [mine()]; mount(<><CourseProsSection courseId="c1" courseName="Moortown Golf Club (Championship)" hasClubPage /><SettingsProfileListingsCard /></>);
    fireEvent.click(await screen.findByRole('button', { name: 'Ask to be listed' })); await waitFor(() => expect(called('get_my_profile_listings')).toHaveLength(1));
    f.writeError = { message: 'already_asked' }; f.course = payload({ viewer: viewer({ listing: listingOf({}) }) });
    fireEvent.click(screen.getByRole('button', { name: 'Head Professional' })); fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
    await waitFor(() => expect(node('[data-pro-card="waiting"]')).toBeTruthy()); await waitFor(() => expect(called('get_my_profile_listings').length).toBeGreaterThan(1));
    expect(called('get_course_club_pros').length).toBeGreaterThan(1); expect(f.error).not.toHaveBeenCalled();
  });
  it('a refused answer (not_pending) refreshes every read, not only the team list', async () => {
    f.mine = [mine()]; mount(<><ProRequestRows requests={[person()]} /><CourseProsSection courseId="c1" courseName="Moortown Golf Club" hasClubPage /><SettingsProfileListingsCard /></>);
    await waitFor(() => expect(called('get_course_club_pros')).toHaveLength(1)); await waitFor(() => expect(called('get_my_profile_listings')).toHaveLength(1));
    f.writeError = { message: 'not_pending' }; fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    await waitFor(() => expect(called('get_course_club_pros').length).toBeGreaterThan(1)); await waitFor(() => expect(called('get_my_profile_listings').length).toBeGreaterThan(1)); expect(f.error).not.toHaveBeenCalled();
  });
});

describe('Brief 215c: finishing touches', () => {
  const ink = () => { const probe = document.createElement('span'); probe.style.color = AVATAR_FALLBACK_INK; return probe.style.color; };
  /* jsdom drops the gradient itself, so the fill is proven by the call keyed on the business id and by its ink on the tile. */
  const onFallback = (el: HTMLElement, key = 'biz') => { expect(vi.mocked(avatarFallbackFill)).toHaveBeenCalledWith(key); expect(ink()).not.toBe(''); expect(el.style.color).toBe(ink()); expect(el.querySelector('img')).toBeNull(); };
  const noPaleTile = () => expect([...document.querySelectorAll<HTMLElement>('[style]')].filter(el => /f4f4f2|244,\s*244,\s*242/i.test(el.getAttribute('style') ?? ''))).toHaveLength(0);
  const clubRow = (over: Record<string, unknown> = {}) => ({ business_id: 'biz', name: 'Moortown Golf Club', slug: 'moortown', logo_url: null, city: 'Leeds', region: null, viewer: viewer({ can_ask: true }), ...over });
  const searching = (answer: () => unknown) => f.rpc.mockImplementation(async (name: string) => name === 'search_clubs_for_pro' ? answer() : { data: [], error: null });
  const find = () => { mount(<FindYourClubSheet open onClose={vi.fn()} proKind="teaching_pro" />); return screen.getByRole('textbox', { name: 'Search golf clubs' }) as HTMLInputElement; };
  const type = (input: HTMLInputElement, value: string) => fireEvent.change(input, { target: { value } });
  const findState = () => q('[data-pro-find-state]')?.getAttribute('data-pro-find-state') ?? null;
  const NOTE = 'Not here? Your club needs a club page on clbhouz before it can list you.';

  it('the course section renders nothing while loading: no head, no shimmer rows', async () => {
    f.courseHeld = true; const view = section(); await waitFor(() => expect(called('get_course_club_pros')).toHaveLength(1));
    expect(q('[data-course-pros]')).toBeNull(); expect(view.container.querySelector('section')).toBeNull(); expect(q('.cp86-title')).toBeNull(); expect(q('.pc215-shell-row')).toBeNull(); expect(q('.pc215-bone')).toBeNull();
    const css = readFileSync('src/features/business/proClub/proClub.css', 'utf8'); expect(css).not.toContain('pc215-shell-row');
  });
  it('no logo, course page footer: initials on avatarFallbackFill(business id)', async () => {
    section(); const mini = await waitFor(() => node('[data-course-pros-club] .pc215-foot-mini')); expect(mini.textContent).toBe('MC'); onFallback(mini); noPaleTile();
  });
  it('no logo, Find your club row: initials on avatarFallbackFill(business id)', async () => {
    searching(() => ({ data: [clubRow()], error: null })); type(find(), 'Moor'); const logo = await waitFor(() => node('[data-pro-club-result="biz"] .pc215-logo')); expect(logo.textContent).toBe('MC'); onFallback(logo); noPaleTile();
  });
  it('no logo, Activity row from a club: initials on avatarFallbackFill(business id)', () => {
    activity(notif('club_pro_approved', { business_logo_url: undefined })); const logo = node('[data-profile-invite-logo]'); expect(logo.textContent).toBe('MC'); onFallback(logo); noPaleTile();
  });
  it('no logo, Settings "Where you\'re shown" row: initials on avatarFallbackFill(business id)', async () => {
    f.mine = [mine()]; mount(<SettingsProfileListingsCard />); const logo = await waitFor(() => node('[data-profile-listing="p1"] .pp116-logo')); expect(logo.textContent).toBe('MC'); onFallback(logo); noPaleTile();
  });
  it('a real logo image is unchanged in all four places, with no fallback fill', async () => {
    f.course = payload({ business: { ...BUSINESS, logo_url: '/logo.png' } }); f.mine = [mine({ logo_url: '/logo.png' })]; searching(() => ({ data: [clubRow({ logo_url: '/logo.png' })], error: null }));
    f.rpc.mockImplementation(async (name: string) => name === 'search_clubs_for_pro' ? { data: [clubRow({ logo_url: '/logo.png' })], error: null } : name === 'get_course_club_pros' ? { data: f.course, error: null } : name === 'get_my_profile_listings' ? { data: f.mine, error: null } : { data: [], error: null });
    mount(<><CourseProsSection courseId="c1" courseName="Moortown Golf Club" hasClubPage /><SettingsProfileListingsCard /><LedgerRow row={notif('club_pro_approved')} onMarkRead={vi.fn()} onLongPress={vi.fn()} /><FindYourClubSheet open onClose={vi.fn()} proKind="teaching_pro" /></>);
    type(screen.getByRole('textbox', { name: 'Search golf clubs' }) as HTMLInputElement, 'Moor');
    for (const selector of ['[data-course-pros-club] .pc215-foot-mini', '[data-pro-club-result="biz"] .pc215-logo', '[data-profile-invite-logo]', '[data-profile-listing="p1"] .pp116-logo']) { const tile = await waitFor(() => node(selector)); expect(tile.querySelector('img')?.getAttribute('src')).toBe('/logo.png'); expect(tile.style.color).toBe(''); expect(tile.textContent).toBe(''); }
    expect(vi.mocked(avatarFallbackFill)).not.toHaveBeenCalledWith('biz');
  });
  it('Find your club, under 2 characters: the field and the footer note only', async () => {
    searching(() => ({ data: [clubRow()], error: null })); const input = find(); expect(findState()).toBeNull(); type(input, 'M'); await new Promise(resolve => setTimeout(resolve, 320));
    expect(findState()).toBeNull(); expect(called('search_clubs_for_pro')).toHaveLength(0); expect(q('[data-pro-club-result]')).toBeNull(); expect(q('.pc215-bone')).toBeNull(); expect(screen.getByText(NOTE)).toBeTruthy(); expect(input.value).toBe('M');
  });
  it('Find your club, searching: two shimmer rows in the list\'s place', async () => {
    searching(() => new Promise(() => {})); type(find(), 'Moor'); expect(findState()).toBe('searching');
    await waitFor(() => expect(called('search_clubs_for_pro')).toHaveLength(1)); expect(findState()).toBe('searching');
    const rows = [...document.querySelectorAll('.pc215-find-bones')]; expect(rows).toHaveLength(2);
    for (const row of rows) { const bones = [...row.querySelectorAll<HTMLElement>('.pc215-bone')]; expect(bones).toHaveLength(3); expect(bones[0].style.width).toBe('40px'); expect(bones[0].style.height).toBe('40px'); expect(bones[0].style.borderRadius).toBe('13px'); }
    expect(q('[data-pro-club-result]')).toBeNull(); expect(screen.getByText(NOTE)).toBeTruthy();
  });
  it('Find your club, no match: one line with the typed text', async () => {
    searching(() => ({ data: [], error: null })); type(find(), 'Wentwortth'); await waitFor(() => expect(findState()).toBe('none'));
    expect(text('[data-pro-find-state="none"]')).toBe('No golf clubs on clbhouz match "Wentwortth".'); expect(document.querySelectorAll('[data-pro-find-state]')).toHaveLength(1); expect(q('.pc215-bone')).toBeNull();
    const rule = /\.pc215-find-none \{([^}]*)\}/.exec(readFileSync('src/features/business/proClub/proClub.css', 'utf8'))?.[1] ?? ''; expect(rule).toContain('font-size:13px'); expect(rule).toContain('color:rgba(248,250,252,.62)');
  });
  it('Find your club, failed: "Couldn\'t search. Try again." in the error red, with the text kept', async () => {
    searching(() => ({ data: null, error: { message: 'boom' } })); const input = find(); type(input, 'Moor'); await waitFor(() => expect(findState()).toBe('failed'));
    const line = node('[data-pro-find-state="failed"]'); expect(line.textContent).toBe("Couldn't search. Try again."); expect(line.classList.contains('pc215-errl')).toBe(true); expect(input.value).toBe('Moor'); expect(q('[data-pro-club-result]')).toBeNull(); expect(screen.getByText(NOTE)).toBeTruthy();
  });
  it('the hero reserves its line while loading with an empty fallback', () => {
    f.rpc.mockImplementation(() => new Promise(() => {}));
    mount(<ProfileHero userId="alfie" displayName="Alfie Hayes" isSelf={false} indexValue={null} onStatTap={vi.fn()} proMember={{ user_id: 'alfie', pro_kind: 'tour_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null } as unknown as ProMember} />);
    const reserve = node('[data-pro-club-kicker-reserve]'); expect(reserve.textContent).toBe('Pro at'); expect(reserve.style.visibility).toBe('hidden'); expect(q('[data-pro-club-link]')).toBeNull();
  });
});
