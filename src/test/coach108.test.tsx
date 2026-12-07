/** Brief 108: confirmed-link rules and concrete server-facing regressions. No SQL or network writes. */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import common from '@/locales/en/common.json';
import { readFileSync } from 'node:fs';
const s = vi.hoisted(() => ({ data: {} as Record<string, unknown>, errors: {} as Record<string, unknown>, calls: [] as Array<[string, unknown]>, search: [] as unknown[] }));
const success = vi.hoisted(() => vi.fn()); const errorToast = vi.hoisted(() => vi.fn());
vi.mock('@/lib/toast', () => ({ toast: { success, error: errorToast } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async (name: string, args?: unknown) => {
    s.calls.push([name, args]);
    if (name === 'respond_coach_link' && !s.errors[name]) {
      const a = args as { p_link_id: string; p_accept: boolean };
      const golfers = s.data.get_coach_golfers as { requests: Array<{ link_id: string }> } | undefined;
      if (golfers) golfers.requests = golfers.requests.filter(g => g.link_id !== a.p_link_id);
      return { data: { status: a.p_accept ? 'confirmed' : 'declined', link_id: a.p_link_id }, error: null };
    }
    return { data: s.data[name] ?? null, error: s.errors[name] ?? null };
  },
  from: () => { const q: Record<string, unknown> = {}; for (const method of ['select', 'or', 'eq', 'limit']) q[method] = () => q; q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: s.search, error: null }).then(resolve); return q; },
} }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurRanking', () => ({ useAmateurSummary: () => ({ data: null, isSuccess: true }), useAmateurHistory: () => ({ data: [], isSuccess: true }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: 8 }, isLoading: false, isError: false }), useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/hooks/useHandicapTrend12mo', () => ({ useHandicapTrend12mo: () => ({ delta: null, direction: 'flat' }) }));
vi.mock('@/lib/whs/useHandicapChipState', () => ({ useHandicapChipState: () => ({ settled: true, connected: false, linked: false }) }));
vi.mock('@/lib/whs/usePercentile', () => ({ useHandicapPercentile: () => ({ data: null }) }));
vi.mock('@/components/profile/rounds/useProfileRounds', () => ({ useProfileRounds: () => ({ isSuccess: true, data: [] }) }));
vi.mock('@/components/profile/hooks/useProfileClubs', () => ({ useProfileClubs: () => ({ homeClub: null }) }));
vi.mock('@/components/profile/hooks/useClubCoverPhoto', () => ({ useClubCoverPhoto: () => ({ coverPhoto: null, isLoading: false }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [] }) }));
import { heroKicker, heroTiles } from '@/lib/profile/profile98Rules';
import { ProfileHero } from '@/components/profile/hero/ProfileHero';
import { CoachingSection, CoachResultsCard, CoachResultsChart } from '@/features/coach/CoachingSection';
import { CoachNameSheet, YourCoachRow } from '@/features/coach/CoachSheets';
import { CoachActivityResponse } from '@/features/coach/CoachActivityResponse';
import { AddGolferSheet } from '@/features/coach/AddGolferSheet';
import { coachKeys, type CoachResults, type CoachGolfers, type MyCoach, type CoachRequest } from '@/features/coach/contracts';
import { coachVoice, coachingTitle, coachingLead, coachChartPoints, coachRelationship, addGolferToast, coachActivitySentence } from '@/features/coach/coaching108Rules';
import { useCoachResults, useCoachGolfers } from '@/features/coach/hooks';
import { BusinessCoachResults, coachStrip } from '@/features/coach/BusinessCoachCards';
import { resolveKind } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { latestMonth } from '@/features/coach/coachPeriodRules';
const i18n = createInstance(); let client: QueryClient;
beforeAll(async () => { await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, defaultNS: 'common', interpolation: { escapeValue: false } }); });
beforeEach(() => { s.data = { get_my_coach: null, get_my_coach_requests: { pending: null, invites: [] }, get_coach_results: results, get_coach_golfers: golfers, cancel_coach_request: { status: 'cancelled' } }; s.calls = []; s.errors = {}; s.search = []; success.mockClear(); errorToast.mockClear(); client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); });
afterEach(() => { cleanup(); client.clear(); });
const mount = (ui: React.ReactNode) => render(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider></I18nextProvider>);
const el = (selector: string) => { const node = document.querySelector(selector); if (!node) throw new Error(`Missing ${selector}`); return node as HTMLElement; };
const ready = () => waitFor(() => expect(client.isFetching()).toBe(0));
const results: CoachResults = { coached: 14, n: 14, avg_change: -1.8, down: 9, level: 3, up: 2, months: [{ m: 0, n: 14, avg: 14.6 }, { m: 9, n: 14, avg: 12.8 }] };
const golfers: CoachGolfers = { active: 0, named: [], requests: [], invites: [] };
const request: CoachRequest = { kind: 'pro', coach_user_id: 'thomas', business_id: null, name: 'Thomas Muchmore', logo_url: null, slug: 'thomas', link_id: 'l1', requested_at: '2026-12-03T12:00:00Z' };
const mine: MyCoach = { ...request, started_at: '2026-03-03', start_index: 8.4, current_index: 7.5, measured: true, change: -.9, show_on_profile: true, share_name: false };
const section = (own = false, name = 'Thomas Muchmore', gender = 'male') => mount(<CoachingSection target={{ coachUserId: 'thomas' }} name={name} gender={gender} viewerId="viewer" isSelf={own} />);
describe('Brief 108 pure voice and count rules', () => {
  it.each([{ proClub: 'Ashford', homeClubName: 'Other', expected: 'Teaching pro · Ashford' }, { homeClubName: 'Ashford', expected: 'Teaching pro · Ashford' }, { expected: 'Teaching pro' }])('teaching kicker $expected', ({ expected, ...fields }) => expect(heroKicker({ proKind: 'teaching_pro', ...fields })).toBe(expected));
  it('own bare pro retains the home-club invitation', () => expect(heroKicker({ proKind: 'teaching_pro', isSelf: true })).toBe('+ Add your home club'));
  it.each([{ gender: 'male', he: 'he', him: 'him', his: 'his' }, { gender: 'female', he: 'she', him: 'her', his: 'her' }, { gender: 'other', he: 'they', him: 'them', his: 'their' }])('pronouns $gender', ({ gender, ...pronouns }) => expect(coachVoice('Thomas Muchmore', gender)).toMatchObject({ first: 'Thomas', ...pronouns }));
  it('missing name and business voice never invent a member name', () => { expect(coachVoice('  ').first).toBe('this coach'); expect(coachVoice('JK Golf Coaching', 'male', true)).toMatchObject({ first: 'JK Golf Coaching', he: 'they', his: 'their' }); });
  it.each([{ n: 1, avg: -.6, expected: "1 of Thomas's 14 golfers is down 0.6" }, { n: 2, avg: .6, expected: "2 of Thomas's 14 golfers are up 0.6 on average" }, { n: 1, avg: .04, expected: "1 of Thomas's 14 golfers is level" }, { n: 2, avg: -.04, expected: "2 of Thomas's 14 golfers are level on average" }])('measured headline $expected', ({ n, avg, expected }) => expect(coachingTitle({ ...results, n, avg_change: avg }, 'Thomas')).toBe(expected));
  it.each([{ count: 1, expected: '1 golfer has Thomas as their coach' }, { count: 3, expected: '3 golfers have Thomas as their coach' }])('unmeasured headline $count', ({ count, expected }) => expect(coachingTitle({ ...results, coached: count, n: 0, avg_change: null }, 'Thomas')).toBe(expected));
  it('own titles and waiting lead use you and real counts', () => { expect(coachingTitle({ ...results, n: 1 }, 'Thomas', true)).toBe('1 of your 14 golfers is down 1.8'); expect(coachingLead({ ...results, coached: 1 }, coachVoice('Thomas'), true, 2)).toBe('1 golfer, and 2 more waiting for you to confirm them.'); expect(coachingTitle({ ...results, coached: 0, n: 0 }, 'Thomas', true)).toBe('No golfers yet'); });
  it('one-golfer lead has singular handicap and correct pronoun', () => expect(coachingLead({ ...results, coached: 1 }, coachVoice('Tess', 'female'), false)).toBe('1 golfer has Tess as their coach. Measured from their official handicap, from the day they named her.'));
  it('invitation takes precedence over pending and confirmed relationships', () => expect(coachRelationship('thomas', { pending: request, invites: [request] }, mine).kind).toBe('invite'));
  it.each([{ avg: -.6, value: '−0.6', tone: 'down' }, { avg: .3, value: '+0.3', tone: 'up' }, { avg: 0, value: '0.0', tone: 'level' }, { avg: null, value: '—', tone: 'level' }])('coach hero average $value', ({ avg, value, tone }) => {
    const tiles = heroTiles({ currentYear: 2026, showIndex: false, isSelf: true, coachingResults: { coached: 1, avg_change: avg }, postsCount: 7, postsSettled: true });
    expect(tiles.map(t => t.value)).toEqual(['1', value, '7']); expect(tiles[1].coachTone).toBe(tone); expect(tiles.slice(0, 2).every(t => t.tappable)).toBe(true);
  });
  it('zero golfers keep the original count tiles', () => expect(heroTiles({ currentYear: 2026, showIndex: false, isSelf: false, coachingResults: { coached: 0 } }).map(t => t.id)).toEqual(['posts', 'played', 'rated']));
  it('lower averages plot lower on the canonical month axis', () => { const points = coachChartPoints(results.months ?? []); expect(points[0].y).toBeLessThan(points[1].y); expect(points[0].x).toBe(12); expect(points[1].x).toBe(243); });
  it.each([{ status: 'pending' as const, already: false, requested: false, expected: 'Billy will be asked to confirm.' }, { status: 'confirmed' as const, already: true, requested: false, expected: 'Billy is already one of your golfers.' }, { status: 'confirmed' as const, already: false, requested: true, expected: "Billy asked to be one of your golfers, so they're confirmed." }])('add toast $expected', ({ status, already, requested, expected }) => expect(addGolferToast('Billy Jones', status, already, requested)).toBe(expected));
});
describe('Brief 108 profile surfaces', () => {
  it.each(['teaching_pro', 'tour_pro'] as const)('descriptor rule for %s', kind => {
    mount(<ProfileHero userId="thomas" viewerUserId="viewer" displayName="Thomas" proMember={{ user_id: 'thomas', pro_kind: kind, pro_club: 'Ashford', pro_tour: null, pro_tour_code: null, pro_player_id: null }} indexValue={null} isSelf={false} onStatTap={() => {}} />);
    expect(document.querySelector('.pro-hero-descriptor')).toBeNull();
  });
  it('settled coach tiles tap the coaching handoff only', () => {
    const tap = vi.fn(); const standard = vi.fn();
    mount(<ProfileHero userId="thomas" viewerUserId="viewer" displayName="Thomas" proMember={{ user_id: 'thomas', pro_kind: 'teaching_pro', pro_club: null, pro_tour: null, pro_tour_code: null, pro_player_id: null }} indexValue={null} isSelf={false} coachingResults={results} onOpenCoaching={tap} onStatTap={standard} />);
    const buttons = document.querySelectorAll('.pf98-coach-tile'); expect(buttons).toHaveLength(2); buttons.forEach(button => fireEvent.click(button)); expect(tap).toHaveBeenCalledTimes(2); expect(standard).not.toHaveBeenCalled();
  });
  it('visitor invitation is above results and confirms', async () => { s.data.get_my_coach_requests = { pending: null, invites: [request] }; section(); await ready(); expect(el('[data-coach-relationship=invite]').textContent).toContain('Thomas invited you'); fireEvent.click(el('[data-coach-confirm]')); await waitFor(() => expect(s.calls).toContainEqual(['respond_coach_link', { p_link_id: 'l1', p_accept: true }])); });
  it('visitor pending request cancels without naming again', async () => { s.data.get_my_coach_requests = { pending: request, invites: [] }; section(); await ready(); expect(el('[data-coach-relationship=pending]').textContent).toContain('You named Thomas as your coach on 3 Dec. Once he confirms'); fireEvent.click(el('[data-coach-cancel]')); await waitFor(() => expect(s.calls).toContainEqual(['cancel_coach_request', { p_link_id: 'l1' }])); expect(s.calls.some(c => c[0] === 'name_coach')).toBe(false); });
  it('confirmed visitor shows their real progress without invite', async () => { s.data.get_my_coach = mine; section(); await ready(); expect(el('[data-coach-relationship=confirmed]').textContent).toContain("You're down 0.9 since."); expect(document.querySelector('[data-coach-invite]')).toBeNull(); expect(document.querySelectorAll('.coach108-index-row b')).toHaveLength(3); });
  it('measured visitor shows results and naming action', async () => { section(); await ready(); expect(el('[data-coaching] h2').textContent).toBe("Thomas's golfers are down 1.8 on average"); expect(el('[data-coach-average]').textContent).toBe('−1.8'); expect(document.querySelector('[data-coach-invite-action]')).not.toBeNull(); });
  it('unmeasured visitor shows count but no result card', async () => { s.data.get_coach_results = { ...results, n: 0, avg_change: null }; section(); await ready(); expect(el('[data-coaching] h2').textContent).toBe('14 golfers have Thomas as their coach'); expect(document.querySelector('[data-coach-results]')).toBeNull(); });
  it.each(['zero', 'error'])('visitor %s results offer naming without invented figures', async mode => { s.data.get_coach_results = { ...results, coached: 0, n: 0 }; if (mode === 'error') s.errors.get_coach_results = { message: 'denied' }; section(); await ready(); expect(el('[data-coaching] h2').textContent).toBe('Coached by Thomas?'); expect(document.querySelector('[data-coach-average]')).toBeNull(); });
  it('signed-out sees results but no personal reads', async () => { mount(<CoachingSection target={{ coachUserId: 'thomas' }} name="Thomas" isSelf={false} />); await waitFor(() => el('[data-coach-results]')); expect(s.calls).toContainEqual(['get_coach_results', { p_coach_user_id: 'thomas' }]); for (const name of ['get_my_coach', 'get_my_coach_requests', 'get_coach_golfers']) expect(s.calls.some(c => c[0] === name)).toBe(false); for (const sel of ['[data-coach-invite]', '[data-coach-sent-invite]', '[data-coach-waiting]', '[data-coach-request]']) expect(document.querySelector(sel)).toBeNull(); });
  it('only owner reads the golfer names', async () => { section(); await ready(); expect(s.calls.some(c => c[0] === 'get_coach_golfers')).toBe(false); });
  it('owner request leaves after success and stays after a refusal', async () => { s.data.get_coach_golfers = { ...golfers, requests: [{ link_id: 'l1', user_id: 'billy', display_name: 'Billy Jones', profile_photo_url: null, requested_at: '2026-12-03' }] }; section(true); await ready(); s.errors.respond_coach_link = { message: 'not_yours' }; fireEvent.click(el('[data-coach-confirm]')); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(document.querySelector('[data-coach-waiting]')).not.toBeNull(); delete s.errors.respond_coach_link; fireEvent.click(el('[data-coach-confirm]')); await waitFor(() => expect(document.querySelector('[data-coach-waiting]')).toBeNull()); });
  it('owner list limits to four and exposes all plus sent invitations', async () => { s.data.get_coach_golfers = { active: 5, requests: [], invites: [{ link_id: 'i1', user_id: 'billy', display_name: 'Billy Jones', profile_photo_url: null, requested_at: '2026-12-03' }], named: Array.from({ length: 5 }, (_, i) => ({ user_id: `g${i}`, display_name: `Golfer ${i}`, profile_photo_url: null, started_at: `2026-11-0${i + 1}`, change: i === 4 ? null : i === 3 ? 0 : i === 2 ? .3 : -.6 })) }; section(true); await ready(); expect(document.querySelectorAll('[data-coach-golfer]')).toHaveLength(4); expect(el('[data-coach-see-all]').textContent).toBe('See all 5 ›'); expect(document.querySelector('.coach108-only')).not.toBeNull(); expect(document.querySelector('[data-coach-visitor-foot]')).toBeNull(); fireEvent.click(el('[data-coach-sent-invite=i1]')); fireEvent.click(el('[data-coach-withdraw]')); await waitFor(() => expect(s.calls).toContainEqual(['cancel_coach_request', { p_link_id: 'i1' }])); });
  it('empty own profile still offers add', async () => { s.data.get_coach_results = { ...results, coached: 0, n: 0 }; section(true); await ready(); expect(el('[data-coaching] h2').textContent).toBe('No golfers yet'); expect(document.querySelector('[data-coach-add]')).not.toBeNull(); });
  it('business public results appear from the first measurement', async () => { s.data.get_coach_results = { ...results, coached: 1, n: 1 }; mount(<BusinessCoachResults business={{ id: 'academy', name: 'JK Golf', category: 'Golf Academy' }} viewerId="viewer" isClub={false} isTeam={false} />); await ready(); expect(document.querySelector('[data-coach-results]')).not.toBeNull(); expect(s.calls).toContainEqual(['get_coach_results', { p_business_id: 'academy' }]); });
  it('business team has owner controls with its target', async () => { mount(<BusinessCoachResults business={{ id: 'academy', name: 'JK Golf', category: 'Golf Academy' }} viewerId="viewer" isClub={false} isTeam />); await ready(); expect(document.querySelector('[data-coach-add]')).not.toBeNull(); expect(s.calls).toContainEqual(['get_coach_golfers', { p_business_id: 'academy' }]); });
  it('business strip uses coached rather than measured and retains null average', () => expect(coachStrip({ ...results, coached: 3, n: 0, avg_change: null }, 0, 7).map(c => c.value)).toEqual(['3', '—', '7']));
});
describe('Brief 108 card and sheet contracts', () => {
  it('split uses concrete proportions and omits zero segments', () => { mount(<CoachResultsCard results={{ ...results, n: 4, down: 3, level: 1, up: 0 }} name="Thomas" />); expect(el('[data-coach-split=down]').style.width).toBe('75%'); expect(el('[data-coach-split=level]').style.width).toBe('25%'); expect(document.querySelector('[data-coach-split=up]')).toBeNull(); });
  it.each([0, 1, 2])('chart has minimum two points: %s', count => { mount(<CoachResultsChart months={(results.months ?? []).slice(0, count)} />); expect(!!document.querySelector('[data-coach-chart]')).toBe(count >= 2); if (count === 2) { expect(document.querySelectorAll('[data-coach-line]')).toHaveLength(1); expect(document.querySelectorAll('circle')).toHaveLength(2); expect(el('[data-coach-chart-label=last]').getAttribute('x')).toBe('252'); } });
  it('name sheet has no share and pending result does not claim confirmation', async () => { mount(<CoachNameSheet business={{ kind: 'pro', id: 'thomas', name: 'Thomas' }} current={null} viewerId="viewer" open onClose={() => {}} onNoHandicap={() => {}} />); expect(el('[data-coach-option=share]')).toHaveAttribute('aria-checked','false'); fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Thomas will be asked to confirm.')); expect(s.calls).toContainEqual(['name_coach', { p_coach_user_id: 'thomas', p_show_on_profile: true, p_share_name: false, p_start: latestMonth() }]); });
  it('edit row exposes pending cancellation and invitation confirmation', async () => { s.data.get_my_coach_requests = { pending: request, invites: [{ ...request, link_id: 'i1' }] }; mount(<YourCoachRow viewerId="viewer" />); await ready(); expect(document.querySelector('[data-coach-pending]')).not.toBeNull(); expect(document.querySelector('[data-coach-invitation]')).not.toBeNull(); });
  it('add uses coach_golfer_picker and closes the sent flow', async () => { s.data.coach_golfer_picker = { following: [], results: [{ user_id: 'billy', display_name: 'Billy Jones', username: 'billy', profile_photo_url: null, home_club: 'Ashford', official_index: 8, status: 'none' }] }; s.data.coach_add_golfer = { status: 'pending', link_id: 'l2' }; const close = vi.fn(); mount(<AddGolferSheet target={{ coachUserId: 'thomas' }} viewerId="viewer" golfers={golfers} onClose={close} />); fireEvent.change(el('input'), { target: { value: 'Billy' } }); await waitFor(() => el('[data-coach-picker-row=billy]')); fireEvent.click(el('[data-coach-picker-row=billy]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Sent. Billy will be asked to confirm.')); expect(s.calls).toContainEqual(['coach_add_golfer', { p_golfer_id: 'billy', p_start: latestMonth() }]); expect(close).toHaveBeenCalledTimes(1); expect(s.calls).toContainEqual(['coach_golfer_picker', { p_business_id: null, p_coach_user_id: 'thomas', p_query: 'Billy' }]); });
  it.each([true, false])('Activity answers %s and settles after success', async accept => { mount(<CoachActivityResponse status="pending" linkId="l1" viewerId="viewer" />); fireEvent.click(el(accept ? '[data-coach-confirm]' : '[data-coach-decline]')); await waitFor(() => expect(el('[data-coach-answer]').textContent).toBe(accept ? 'You confirmed.' : 'You declined.')); expect(s.calls).toContainEqual(['respond_coach_link', { p_link_id: 'l1', p_accept: accept }]); });
  it.each(['confirmed', 'declined'])('Activity already %s has no buttons', status => { mount(<CoachActivityResponse status={status} linkId="l1" viewerId="viewer" />); expect(document.querySelector('[data-coach-confirm]')).toBeNull(); expect(el('[data-coach-answer]').textContent).toBe(status === 'confirmed' ? 'You confirmed.' : 'You declined.'); });
  it.each([{ target: { coachUserId: 'thomas' }, kind: 'pro', args: { p_coach_user_id: 'thomas' }, id: 'thomas' }, { target: { businessId: 'academy' }, kind: 'business', args: { p_business_id: 'academy' }, id: 'academy' }])('targeted hooks $kind', async ({ target, kind, args, id }) => { function Reader() { useCoachResults(target, 'viewer'); useCoachGolfers(target, 'viewer'); return null; } mount(<Reader />); await ready(); expect(s.calls).toContainEqual(['get_coach_results', args]); expect(s.calls).toContainEqual(['get_coach_golfers', args]); expect(coachKeys.results(target, 'viewer')).toEqual(['get_coach_results', kind, id, 'viewer']); expect(coachKeys.golfers(target, 'viewer')).toEqual(['get_coach_golfers', kind, id, 'viewer']); });
  it('coaching has no amber token or press scaling', () => { const css = readFileSync('src/features/coach/coach.css', 'utf8'); expect(css).not.toMatch(/amber|#F7931E|scale\(/i); });
});
describe('Brief 108 Activity destinations', () => {
  it.each([{ gender: 'male', possessive: 'his' }, { gender: 'female', possessive: 'her' }, { gender: 'other', possessive: 'their' }])('Activity coach pronoun $gender', ({ gender, possessive }) => {
    expect(coachActivitySentence('coach_invite', 'Thomas Muchmore', 'coach', gender)).toBe(`Thomas Muchmore wants to add you as one of ${possessive} golfers.`);
    expect(coachActivitySentence('coach_confirmed', 'Thomas Muchmore', 'golfer', gender)).toBe(`Thomas Muchmore confirmed you as one of ${possessive} golfers.`);
  });
  it('business invitations always use their and coach-side lines never need gender', () => {
    expect(coachActivitySentence('coach_invite', 'JK Golf', 'coach', 'male', true)).toBe('JK Golf wants to add you as one of their golfers.');
    expect(coachActivitySentence('coach_request', 'Billy Jones')).toBe('Billy Jones named you as their coach.');
    expect(coachActivitySentence('coach_confirmed', 'Billy Jones', 'coach')).toBe('Billy Jones is now one of your golfers.');
  });
  it.each([{ type: 'coach_request', requested: 'golfer', business: null, route: '/profile?tab=overview&coaching=1' }, { type: 'coach_invite', requested: 'coach', business: null, route: '/profile/thomas?tab=overview&coaching=1' }, { type: 'coach_confirmed', requested: 'golfer', business: null, route: '/profile/thomas?tab=overview&coaching=1' }, { type: 'coach_confirmed', requested: 'coach', business: null, route: '/profile?tab=overview&coaching=1' }, { type: 'coach_invite', requested: 'coach', business: 'academy', route: '/business/academy' }])('$type $requested opens the correct side', ({ type, requested, business, route }) => { const row = { notif_type: type, data: { requested_by: requested, coach_user_id: 'thomas', business_id: business }, actor_user_id: 'thomas' } as unknown as ActivityFeedRowV2; expect(getActivityLink(row)).toBe(route); expect(routeForNotif(row)).toBe(route); expect(resolveKind(row)).toEqual({ left: 'actor', right: 'none' }); });
});