import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import en from '../../src/locales/en/common.json';
import xa from '../../src/locales/en-XA/common.json';

/** Brief 188: Team page redesign (phase two). Setup follows brief187.test.tsx: real
 * i18next for copy; the backend, membership, profile, session and page shell are stand-ins. */

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(), from: vi.fn(), invoke: vi.fn(), hideNav: vi.fn(), refetchTeam: vi.fn(),
  membership: { data: { role: 'owner', canManage: true } as any, isPending: false, isError: false },
  business: { name: 'Hartwell Heath', club_name: 'Hartwell Heath', club_id: 'club-1' as string | null, listing_status: 'live' as string | null },
  team: [] as unknown[], teamLoading: false, teamError: false,
  invites: [] as unknown[], requests: [] as unknown[],
  feed: [] as unknown[], activity: [] as unknown[], activityError: false, profilePeople: [] as unknown[],
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc, from: mocks.from, functions: { invoke: mocks.invoke } } }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }));
vi.mock('@/lib/logger', () => ({ AppLog: { debug: vi.fn(), error: vi.fn() } }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: mocks.business }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ session: { user: { id: 'olivia' } }, loading: false, user: { id: 'olivia' } }) }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => mocks.membership }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: mocks.hideNav }));
vi.mock('@/hooks/useBusinessAccessRequests', () => ({ useBusinessAccessRequests: () => ({ data: mocks.requests, isPending: false, isError: false }) }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ title, subtitle, children }: { title: string; subtitle?: React.ReactNode; children: React.ReactNode }) => <div><h1 data-shell-title>{title}</h1><div data-shell-subtitle>{subtitle}</div>{children}</div> }));
vi.mock('@/hooks/useBusinessTeam', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/useBusinessTeam')>();
  return {
    ...actual,
    useBusinessTeam: () => ({ data: mocks.team, isLoading: mocks.teamLoading, isError: mocks.teamError, refetch: mocks.refetchTeam }),
    useBusinessInvites: () => ({ data: mocks.invites, isPending: false, isError: false }),
    useRevokeInvite: () => ({ mutateAsync: vi.fn().mockResolvedValue(undefined), isPending: false }),
  };
});

import BusinessTeamPage from '@/pages/BusinessTeamPage';
import BusinessActivityPage from '@/pages/BusinessActivityPage';
import { TeamOverviewCard } from '@/components/business/TeamOverviewCard';
import { TeamListSection } from '@/components/business/TeamListSection';
import { TeamInvitesSection } from '@/components/business/TeamInvitesSection';
import { TeamRoleTable, TeamActivityCard } from '@/components/business/TeamRolesActivity';
import { clockTime, feedDay, feedDayGroups, feedLines, lineTime, type FeedEvent } from '@/components/business/teamFeed';
import { needRows, overviewFigures, profileLine, sinceMonth, workRows } from '@/components/business/teamOverview';
import type { TeamActivity } from '@/components/business/teamList';
import type { BusinessInvite, BusinessMember, BusinessRole } from '@/hooks/useBusinessTeam';
import type { AccessRequest } from '@/hooks/useBusinessAccessRequests';
import { SHEET_CARD } from '@/lib/tokens/surfaces';

const i18n = createInstance();
await i18n.init({ lng: 'en', resources: { en: { common: en as Record<string, unknown> } }, defaultNS: 'common', interpolation: { escapeValue: false } });

/** Saturday 24 October 2026, noon, local time. */
const NOW = new Date(2026, 9, 24, 12);
const daysAgo = (n: number, h = 10, min = 0) => new Date(2026, 9, 24 - n, h, min).toISOString();
const m = (id: string, role: BusinessRole, extra: Partial<BusinessMember> = {}): BusinessMember => ({ id, user_profile_id: id, role, created_at: daysAgo(100), is_public: true, job_title: null, user_profile: { id, display_name: `${id[0].toUpperCase()}${id.slice(1)} Smith`, username: id, profile_photo_url: null }, ...extra } as BusinessMember);
const act = (user_id: string, posts: number, replies: number, last: string | null = daysAgo(0)): TeamActivity => ({ user_id, posts_30d: posts, replies_30d: replies, last_active_at: last });
const invite = (id: string, extra: Partial<BusinessInvite> = {}): BusinessInvite => ({ id, business_id: 'biz', invited_by: 'olivia', invitee_email: null, invitee_user_id: `u-${id}`, role: 'editor', status: 'pending', created_at: daysAgo(5), expires_at: daysAgo(-9), token: 'tok', invitee_profile: { id: `u-${id}`, display_name: 'Dan Cole', username: 'dancole', profile_photo_url: null }, ...extra } as BusinessInvite);
const request = (id: string, extra: Partial<AccessRequest> = {}): AccessRequest => ({ id, business_id: 'biz', requester_user_profile_id: `r-${id}`, requested_role: 'team_member', message: null, status: 'pending', created_at: daysAgo(1), requester: { id: `r-${id}`, display_name: 'Ali Khan', username: 'alikhan', profile_photo_url: null, primary_club_id: 'club-1', home_club_visibility: 'public' }, ...extra });
const ev = (kind: string, extra: Partial<FeedEvent> = {}): FeedEvent => ({ kind, at: daysAgo(1), actor_id: 'adam', actor_name: 'Adam Jones', actor_avatar_url: null, target_name: 'Jay Kelly', role: 'editor', ...extra });

function Where() { const l = useLocation(); return <output data-testid="where">{l.pathname}:{String((l.state as { fromTeam?: boolean } | null)?.fromTeam ?? false)}</output>; }
const wrap = (node: React.ReactNode, entry = '/business/biz/team') => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter initialEntries={[entry]}><Where />{node}</MemoryRouter></QueryClientProvider></I18nextProvider>);
};
const mountPage = async () => {
  const view = wrap(<Routes>
    <Route path="/business/:businessId/team" element={<BusinessTeamPage />} />
    <Route path="/business/:businessId/team/invite" element={<div data-testid="invite-page" />} />
    <Route path="/business/:businessId/activity" element={<div data-testid="activity-page" />} />
  </Routes>);
  await waitFor(() => expect(q('[data-team-overview]')?.getAttribute('data-team-overview')).not.toBe('loading'));
  return view;
};
const mountOverview = async (team: BusinessMember[], opts: { viewerId?: string; viewerRole?: BusinessRole; hasClub?: boolean; loading?: boolean; failed?: boolean } = {}) => {
  wrap(<TeamOverviewCard businessId="biz" businessName="Hartwell Heath" team={team} viewerRole={opts.viewerRole ?? 'owner'} viewerId={opts.viewerId ?? 'olivia'}
    hasClub={opts.hasClub ?? true} loading={!!opts.loading} failed={!!opts.failed} onRetry={mocks.refetchTeam} membershipSettled />);
  if (!opts.loading && !opts.failed) await waitFor(() => expect(q('[data-team-overview]')?.getAttribute('data-team-overview')).toBe('ready'));
};
const mountList = async (team: BusinessMember[], opts: { viewerId?: string; viewerRole?: BusinessRole } = {}) => {
  wrap(<TeamListSection businessId="biz" businessName="Hartwell Heath" team={team} viewerRole={opts.viewerRole ?? 'owner'} viewerId={opts.viewerId ?? 'olivia'} loading={false} failed={false} onRetry={() => {}} />);
  await waitFor(() => expect(mocks.rpc.mock.calls.some(c => c[0] === 'get_business_team_activity')).toBe(true));
  await Promise.resolve();
};

const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const qa = (sel: string) => Array.from(document.querySelectorAll(sel)) as HTMLElement[];
const figure = (key: string) => q(`[data-team-figure="${key}"] [data-team-figure-value]`)?.textContent;
const needKinds = () => qa('[data-need-row]').map(r => r.getAttribute('data-need-row'));
const need = (kind: string) => q(`[data-need-row="${kind}"]`) as HTMLElement;
const needAction = (kind: string, action: string) => need(kind).querySelector(`[data-need-action="${action}"]`) as HTMLElement;
const row = (id: string) => q(`[data-member-row="${id}"]`) as HTMLElement;
const menuTitle = () => q('[data-team-menu] #team-list-sheet-title')?.textContent;
const SECTIONS = ['data-team-overview', 'data-team-needs', 'data-team-list', 'data-profile-only-list', 'data-team-invites', 'data-team-role-row', 'data-team-activity-card'];
const order = () => qa(SECTIONS.map(s => `[${s}]`).join(',')).map(el => SECTIONS.find(s => el.hasAttribute(s)));
const css = readFileSync('src/index.css', 'utf8');
const rule = (selector: string) => { const i = css.indexOf(`${selector} {`); return i < 0 ? '' : css.slice(i, css.indexOf('}', i)); };

const FIVE = [m('olivia', 'owner'), m('nick', 'admin'), m('jo', 'editor'), m('lee', 'editor'), m('sam', 'analyst')];
const FIVE_ACT = [act('olivia', 4, 3), act('nick', 6, 7), act('jo', 3, 0, daysAgo(3)), act('lee', 0, 0, daysAgo(63)), act('sam', 0, 0, null)];

beforeEach(() => {
  vi.clearAllMocks(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(NOW);
  mocks.membership = { data: { role: 'owner', canManage: true }, isPending: false, isError: false };
  mocks.business = { name: 'Hartwell Heath', club_name: 'Hartwell Heath', club_id: 'club-1', listing_status: 'live' };
  mocks.team = []; mocks.teamLoading = false; mocks.teamError = false; mocks.invites = []; mocks.requests = [];
  mocks.feed = []; mocks.activity = []; mocks.activityError = false; mocks.profilePeople = [];
  mocks.invoke.mockResolvedValue({ error: null });
  mocks.rpc.mockImplementation((fn: string) => {
    if (fn === 'get_business_team_feed') return Promise.resolve({ data: mocks.feed, error: null });
    if (fn === 'get_business_team_activity') return Promise.resolve(mocks.activityError ? { data: null, error: { message: 'no' } } : { data: mocks.activity, error: null });
    if (fn === 'get_business_profile_people_admin') return Promise.resolve({ data: mocks.profilePeople, error: null });
    if (fn === 'resend_business_invite') return Promise.resolve({ data: { success: true, send_email: false }, error: null });
    return Promise.resolve({ data: { success: true }, error: null });
  });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('Brief 188 §1 Your team: figures', () => {
  it('People is the team size; Posts and Review replies are sums over the activity rows', async () => {
    mocks.activity = FIVE_ACT;
    await mountOverview(FIVE);
    expect(figure('people')).toBe('5');
    expect(figure('posts')).toBe('13');
    expect(figure('replies')).toBe('10');
    expect(q('[data-team-overview] .team-request-kicker')?.textContent).toBe('Your teamLast 30 days');
  });
  it('Review replies is drawn only for a business with a club_id; without one the grid has two figures', async () => {
    mocks.activity = FIVE_ACT;
    await mountOverview(FIVE, { hasClub: false });
    expect(qa('[data-team-figure]').map(f => f.getAttribute('data-team-figure'))).toEqual(['people', 'posts']);
    expect(overviewFigures(FIVE, FIVE_ACT, false).replies).toBeNull();
    expect(rule('.team-ov-figs')).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');
  });
  it('a failed activity read shows a dash for the two activity figures and no bars, never a made-up zero', async () => {
    mocks.activityError = true;
    wrap(<TeamOverviewCard businessId="biz" businessName="Hartwell Heath" team={FIVE} viewerRole="owner" viewerId="olivia" hasClub loading={false} failed={false} onRetry={() => {}} membershipSettled />);
    await waitFor(() => expect(q('[data-team-overview]')?.getAttribute('data-team-overview')).toBe('ready'));
    expect(figure('people')).toBe('5');
    expect(figure('posts')).toBe('–');
    expect(figure('replies')).toBe('–');
    expect(q('[data-team-work]')).toBeNull();
  });
});

describe('Brief 188 §1 Your team: the profile line', () => {
  const lineText = () => q('[data-team-profile-line]')?.textContent;
  it('"{{n}} of {{total}} shown on your profile" counts members whose is_public is not false', async () => {
    await mountOverview([m('olivia', 'owner'), m('nick', 'admin', { is_public: null }), m('jo', 'editor', { is_public: false })]);
    expect(lineText()).toBe('2 of 3 shown on your profile');
  });
  it('"Nobody shown on your profile" when no member of a team of two or more is shown', async () => {
    await mountOverview([m('olivia', 'owner', { is_public: false }), m('nick', 'admin', { is_public: false })]);
    expect(lineText()).toBe('Nobody shown on your profile');
  });
  it('a team of one reads "You are shown on your profile" or "You aren\'t shown on your profile"', async () => {
    expect(profileLine([m('olivia', 'owner')])).toEqual({ key: 'youShown' });
    expect(profileLine([m('olivia', 'owner', { is_public: false })])).toEqual({ key: 'youHidden' });
    await mountOverview([m('olivia', 'owner', { is_public: false })]);
    expect(lineText()).toBe("You aren't shown on your profile");
    expect(en.business.team.overview.youShown).toBe('You are shown on your profile');
  });
});

describe("Brief 188 §1 Your team: who's doing the work", () => {
  const names = () => qa('[data-team-work-name]').map(n => n.textContent);
  const counts = () => qa('[data-team-work-count]').map(n => n.textContent);
  const widths = () => qa('[data-team-work-bar]').map(n => n.style.width);
  it('one row per owner, admin and editor, never an analyst; highest first; "You" for the viewer', async () => {
    mocks.activity = [...FIVE_ACT.slice(0, 4), act('sam', 9, 9)];
    await mountOverview(FIVE);
    expect(names()).toEqual(['Nick', 'You', 'Jo', 'Lee']);
    expect(counts()).toEqual(['13', '7', '3', '0']);
  });
  it('bars are scaled to the busiest person, and a zero is an empty bar', async () => {
    mocks.activity = FIVE_ACT;
    await mountOverview(FIVE);
    expect(widths()).toEqual(['100%', '54%', '23%', '0%']);
  });
  it('ties keep the team order (owner, admin, editor, then join date)', () => {
    const team = [m('zed', 'editor', { created_at: daysAgo(10) }), m('amy', 'editor', { created_at: daysAgo(50) }), m('nick', 'admin'), m('olivia', 'owner')];
    const rows = workRows(team, [act('zed', 2, 0), act('amy', 2, 0), act('nick', 2, 0), act('olivia', 2, 0)]);
    expect(rows.map(r => r.member.id)).toEqual(['olivia', 'nick', 'amy', 'zed']);
  });
  it('is not drawn for a team of one', async () => {
    mocks.activity = [act('olivia', 2, 0)];
    await mountOverview([m('olivia', 'owner')]);
    expect(q('[data-team-work]')).toBeNull();
  });
  it('nobody active: one sentence instead of the bars', async () => {
    mocks.activity = [act('olivia', 0, 0, daysAgo(14)), act('nick', 0, 0, null)];
    await mountOverview([m('olivia', 'owner'), m('nick', 'admin')]);
    expect(q('[data-team-work-quiet]')?.textContent).toBe('Nobody has posted or replied as Hartwell Heath in the last 30 days.');
    expect(qa('[data-team-work-row]')).toHaveLength(0);
  });
  it('exactly one active person: the note names you, or them by first name', async () => {
    mocks.activity = [act('olivia', 3, 0), act('nick', 0, 0, null)];
    await mountOverview([m('olivia', 'owner'), m('nick', 'admin')]);
    expect(q('[data-team-work-note]')?.textContent).toBe('All 3 posts in the last 30 days came from you.');
    cleanup();
    mocks.activity = [act('olivia', 0, 0, null), act('nick', 3, 0)];
    await mountOverview([m('olivia', 'owner'), m('nick', 'admin')]);
    expect(q('[data-team-work-note]')?.textContent).toBe('All 3 posts in the last 30 days came from Nick.');
  });
  it('the note says "posts and replies" when that person replied, and is absent when two people were active', async () => {
    mocks.activity = [act('olivia', 3, 2), act('nick', 0, 0, null)];
    await mountOverview([m('olivia', 'owner'), m('nick', 'admin')]);
    expect(q('[data-team-work-note]')?.textContent).toBe('All 5 posts and replies in the last 30 days came from you.');
    cleanup();
    mocks.activity = [act('olivia', 3, 2), act('nick', 1, 0)];
    await mountOverview([m('olivia', 'owner'), m('nick', 'admin')]);
    expect(q('[data-team-work-note]')).toBeNull();
  });
});

describe('Brief 188 §1 Your team: loading and error', () => {
  it('loading: the kicker, the three labels with a block each, and one line block', async () => {
    await mountOverview(FIVE, { loading: true });
    expect(q('[data-team-overview]')?.getAttribute('data-team-overview')).toBe('loading');
    expect(qa('.team-ov-lab').map(l => l.textContent)).toEqual(['People', 'Posts', 'Review replies']);
    expect(qa('[data-team-overview-skeleton]')).toHaveLength(4);
    expect(rule('.team-ov-sk--val')).toContain('width: 50%; height: 26px');
    expect(rule('.team-ov-sk--line')).toContain('width: 60%; height: 13px; margin-top: 14px');
  });
  it('error: the kicker and the Team list error block with Retry; the page draws nothing from §2 to §6', async () => {
    mocks.teamError = true; mocks.team = [];
    await mountPage();
    expect(q('[data-team-overview]')?.getAttribute('data-team-overview')).toBe('error');
    expect(q('[data-team-overview] .team-list-error-title')?.textContent).toBe("Couldn't load your team");
    fireEvent.click(q('[data-team-overview] .team-list-retry')!);
    expect(mocks.refetchTeam).toHaveBeenCalledTimes(1);
    expect(order()).toEqual(['data-team-overview']);
  });
});

describe('Brief 188 §2 Needs you', () => {
  const setFull = () => {
    mocks.team = FIVE; mocks.activity = FIVE_ACT;
    mocks.requests = [request('q1')];
    mocks.invites = [invite('live'), invite('old', { status: 'expired', expires_at: daysAgo(3) })];
  };
  it('rows in order: requests, expired invites, idle members; the kicker carries the count', async () => {
    setFull();
    await mountPage();
    expect(needKinds()).toEqual(['request', 'expired', 'idle']);
    expect(q('[data-team-needs] .team-request-kicker')?.textContent).toBe('Needs you3');
  });
  it('a request row: "{{name}} asked to join", today\'s meta, Decline then Approve', async () => {
    setFull();
    await mountPage();
    expect(need('request').querySelector('[data-need-title]')?.textContent).toBe('Ali Khan asked to join');
    expect(need('request').querySelector('[data-need-sub]')?.textContent).toBe('Plays here · Asked yesterday');
    expect(Array.from(need('request').querySelectorAll('[data-need-action]')).map(b => b.getAttribute('data-need-action'))).toEqual(['decline', 'approve']);
    expect(needAction('request', 'approve').className).toContain('team-request-pill--approve');
    expect(needAction('request', 'decline').className).not.toContain('team-request-pill--approve');
  });
  it('a request with a message shows the quote and aligns to the top', async () => {
    mocks.team = FIVE; mocks.activity = FIVE_ACT; mocks.requests = [request('q1', { message: 'I run the bar.' })];
    await mountPage();
    expect(need('request').querySelector('.team-request-quote')?.textContent).toBe('I run the bar.');
    expect(need('request').hasAttribute('data-has-message')).toBe(true);
    expect(rule('.team-need-row[data-has-message]')).toContain('align-items: flex-start');
  });
  it('Approve opens the approve sheet and confirming calls decide_business_access_request', async () => {
    setFull();
    await mountPage();
    fireEvent.click(needAction('request', 'approve'));
    expect(q('#team-decision-title')?.textContent).toBe('Add Ali to Hartwell Heath');
    fireEvent.click(q('[data-team-confirm="approve"]')!);
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith('decide_business_access_request', { p_request_id: 'q1', p_decision: 'approve', p_role: 'editor' }));
  });
  it('Decline opens the decline sheet and its confirm stays white', async () => {
    setFull();
    await mountPage();
    fireEvent.click(needAction('request', 'decline'));
    expect(q('#team-decision-title')?.textContent).toBe("Decline Ali's request?");
    expect(q('[data-team-confirm="decline"]')!.className).not.toContain('danger');
    fireEvent.click(q('[data-team-confirm="decline"]')!);
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith('decide_business_access_request', { p_request_id: 'q1', p_decision: 'decline', p_role: null }));
  });
  it('an expired invite row names the invite, says when it expired, and Resend calls resend_business_invite', async () => {
    setFull();
    await mountPage();
    expect(need('expired').querySelector('[data-need-title]')?.textContent).toBe("Dan Cole's invite has expired");
    expect(need('expired').querySelector('[data-need-sub]')?.textContent).toBe('Invited as Editor · expired 3 days ago');
    fireEvent.click(needAction('expired', 'resend'));
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith('resend_business_invite', { p_invite_id: 'old' }));
  });
  it('an inactive member row: weeks, role and month; Review opens that member\'s menu', async () => {
    setFull();
    await mountPage();
    expect(need('idle').querySelector('[data-need-title]')?.textContent).toBe("Lee hasn't posted in 9 weeks");
    expect(need('idle').querySelector('[data-need-sub]')?.textContent).toBe('Editor since July · still has access');
    fireEvent.click(needAction('idle', 'review'));
    await waitFor(() => expect(menuTitle()).toBe('Lee Smith'));
  });
  it('a stale never-posted member row reads "hasn\'t posted as {{business}} yet"; the month carries the year when it is not this year', async () => {
    mocks.team = [m('olivia', 'owner'), m('thomas', 'admin', { created_at: new Date(2025, 6, 2).toISOString() })];
    mocks.activity = [act('olivia', 3, 0), act('thomas', 0, 0, null)];
    await mountPage();
    expect(need('idle').querySelector('[data-need-title]')?.textContent).toBe("Thomas hasn't posted as Hartwell Heath yet");
    expect(need('idle').querySelector('[data-need-sub]')?.textContent).toBe('Admin since July 2025 · still has access');
    expect(sinceMonth(new Date(2026, 6, 2).toISOString(), NOW)).toBe('July');
  });
  it('a never-posted member who joined under eight weeks ago, and an idle owner, are not rows', () => {
    const team = [m('olivia', 'owner'), m('nick', 'admin', { created_at: daysAgo(20) })];
    const rows = needRows({ requests: [], invites: [], team, activity: [act('olivia', 0, 0, daysAgo(90)), act('nick', 0, 0, null)], viewerRole: 'admin', viewerId: 'nick', inviteLocked: false, now: NOW });
    expect(rows).toEqual([]);
  });
  it('an admin gets no idle row for the owner, whom they cannot act on', () => {
    const team = [m('olivia', 'owner'), m('nick', 'admin'), m('lee', 'editor')];
    const rows = needRows({ requests: [], invites: [], team, activity: [act('olivia', 1, 0), act('nick', 1, 0), act('lee', 0, 0, daysAgo(70))], viewerRole: 'admin', viewerId: 'nick', inviteLocked: false, now: NOW });
    expect(rows.map(r => r.key)).toEqual(['idle-lee']);
  });
  it('nobody on the profile (team of two or more): the row, last, and Choose opens the first member whose menu has the switch', async () => {
    mocks.team = [m('olivia', 'owner', { is_public: false }), m('nick', 'admin', { is_public: false })];
    mocks.activity = [act('olivia', 3, 0), act('nick', 1, 0)];
    mocks.requests = [request('q1')];
    await mountPage();
    expect(needKinds()).toEqual(['request', 'profile']);
    expect(need('profile').querySelector('[data-need-title]')?.textContent).toBe('Nobody from your team is on your profile');
    expect(need('profile').querySelector('[data-need-sub]')?.textContent).toBe("Golfers can't see who runs Hartwell Heath.");
    fireEvent.click(needAction('profile', 'choose'));
    await waitFor(() => expect(menuTitle()).toBe('You'));
    expect(q('[data-team-menu] [data-menu-item="visibility"]')).toBeTruthy();
  });
  it('a team of one with nothing else: "Run {{business}} with someone", and Invite navigates as the Invite someone row does', async () => {
    mocks.team = [m('olivia', 'owner')]; mocks.activity = [act('olivia', 2, 0)];
    await mountPage();
    expect(needKinds()).toEqual(['invite']);
    expect(need('invite').querySelector('[data-need-title]')?.textContent).toBe('Run Hartwell Heath with someone');
    expect(need('invite').querySelector('[data-need-sub]')?.textContent).toBe('An editor can post for you; an analyst only sees insights');
    fireEvent.click(needAction('invite', 'invite'));
    expect(q('[data-testid="where"]')?.textContent).toBe('/business/biz/team/invite:true');
  });
  it('the team-of-one row is skipped while invites are locked, and when another row is above it', async () => {
    mocks.team = [m('olivia', 'owner')]; mocks.activity = [act('olivia', 2, 0)];
    mocks.business = { ...mocks.business, listing_status: 'pending' };
    await mountPage();
    expect(q('[data-team-needs]')).toBeNull();
    const rows = needRows({ requests: [request('q1')], invites: [], team: [m('olivia', 'owner')], activity: [], viewerRole: 'owner', viewerId: 'olivia', inviteLocked: false, now: NOW });
    expect(rows.map(r => r.kind)).toEqual(['request']);
  });
  it('the card is not drawn when it has no rows', async () => {
    mocks.team = [m('olivia', 'owner'), m('nick', 'admin')]; mocks.activity = [act('olivia', 2, 0), act('nick', 1, 0)];
    await mountPage();
    expect(q('[data-team-needs]')).toBeNull();
  });
  it('editors and analysts never see it, whatever is waiting', async () => {
    for (const role of ['editor', 'analyst'] as BusinessRole[]) {
      mocks.membership = { data: { role, canManage: false }, isPending: false, isError: false };
      setFull();
      await mountPage();
      expect(q('[data-team-needs]')).toBeNull();
      expect(needRows({ requests: [request('q1')], invites: [], team: FIVE, activity: FIVE_ACT, viewerRole: role, viewerId: 'jo', inviteLocked: false, now: NOW })).toEqual([]);
      cleanup();
    }
  });
});

describe('Brief 188 §3 People', () => {
  it('the kicker reads "People" with no right-hand value', async () => {
    mocks.activity = FIVE_ACT;
    await mountList(FIVE);
    const kicker = q('[data-team-list] .team-request-kicker')!;
    expect(kicker.textContent).toBe('People');
    expect(kicker.querySelector('.team-list-window')).toBeNull();
  });
  it('no Hidden badge, and every role badge has the one style', async () => {
    await mountList([m('olivia', 'owner', { is_public: false }), m('nick', 'admin', { is_public: false })]);
    expect(q('[data-team-hidden]')).toBeNull();
    expect(qa('[data-role-badge]').map(b => b.className)).toEqual(['team-list-role', 'team-list-role']);
    expect(rule('[data-team-list] .team-list-name')).toContain('font-size: 15.5px; font-weight: 600');
  });
  it('the meta line is "@handle · job title", else whichever exists, else absent; no Add job title link', async () => {
    const bare = m('zed', 'editor');
    bare.user_profile = { ...bare.user_profile!, username: null as unknown as string };
    await mountList([m('olivia', 'owner', { job_title: 'Captain' }), m('nick', 'admin'), { ...bare, job_title: 'Starter' } as BusinessMember, { ...bare, id: 'yan', user_profile_id: 'yan' } as BusinessMember]);
    const meta = (id: string) => row(id).querySelector('[data-team-meta]')?.textContent;
    expect(meta('olivia')).toBe('@olivia · Captain');
    expect(meta('nick')).toBe('@nick');
    expect(meta('zed')).toBe('Starter');
    expect(row('yan').querySelector('[data-team-meta]')).toBeNull();
    expect(q('[data-team-add-title]')).toBeNull();
  });
  it('the activity line wraps: no hidden probe, the full business name, and the wrapping class', async () => {
    mocks.activity = [act('olivia', 4, 3, daysAgo(1)), act('nick', 0, 0, null), act('lee', 0, 0, daysAgo(63))];
    await mountList([m('olivia', 'owner'), m('nick', 'admin'), m('lee', 'editor')]);
    await waitFor(() => expect(row('olivia').querySelector('[data-team-activity]')).toBeTruthy());
    expect(q('.team-list-probe')).toBeNull();
    expect(row('olivia').querySelector('[data-team-activity]')?.textContent).toBe('You · 4 posts · 3 replies · active yesterday');
    expect(row('nick').querySelector('[data-team-activity]')?.textContent).toBe("Hasn't posted as Hartwell Heath yet · Review access");
    expect(row('lee').querySelector('[data-team-activity]')?.textContent).toBe('Not active in 9 weeks · Review access');
    for (const p of qa('[data-team-activity]')) expect(p.className).toContain('team-list-activity--wrap');
    expect(rule('.team-list-activity--wrap')).toContain('white-space: normal');
  });
  it('editors get no menus on other people and no invite row; owners keep both', async () => {
    await mountList(FIVE, { viewerRole: 'editor', viewerId: 'jo' });
    expect(row('nick').querySelector('[data-team-more]')).toBeNull();
    expect(q('[data-team-invite-row]')).toBeNull();
    cleanup();
    await mountList(FIVE);
    expect(row('nick').querySelector('[data-team-more]')).toBeTruthy();
    expect(q('[data-team-list]')!.lastElementChild?.hasAttribute('data-team-invite-row')).toBe(true);
  });
});

describe('Brief 188 §4 Invites waiting', () => {
  const mountInvites = (invites: BusinessInvite[]) => wrap(<TeamInvitesSection businessId="biz" businessName="Hartwell Heath" team={FIVE} invites={invites} canManage viewerId="olivia" />);
  it('live invites only, under "Invites waiting" with their count', () => {
    mountInvites([invite('live'), invite('old', { status: 'expired', expires_at: daysAgo(3) })]);
    expect(qa('[data-invite-row]').map(r => r.getAttribute('data-invite-row'))).toEqual(['live']);
    expect(q('[data-team-invites] .team-request-kicker')?.textContent).toBe('Invites waiting1');
  });
  it('not drawn when every invite has expired', () => {
    mountInvites([invite('old', { status: 'expired', expires_at: daysAgo(3) })]);
    expect(q('[data-team-invites]')).toBeNull();
  });
});

describe('Brief 188 §5 What each role can do', () => {
  const WORDS: Record<BusinessRole, string> = {
    owner: "You're the owner: you can do everything", admin: "You're an admin: everything except deleting the business",
    editor: "You're an editor: you post and edit the profile", analyst: "You're an analyst: you see insights",
  };
  it.each(Object.keys(WORDS) as BusinessRole[])('the row says the %s role in words and the table is not inline', (role) => {
    wrap(<TeamRoleTable businessName="Hartwell Heath" viewerRole={role} />);
    expect(q('[data-team-role-row] .team-need-title')?.textContent).toBe('What each role can do');
    expect(q('[data-team-role-words]')?.textContent).toBe(WORDS[role]);
    expect(q('[data-team-role-table]')).toBeNull();
    expect(q('[data-team-role-note]')).toBeNull();
  });
  it('tapping opens the sheet: title, line, the table with the viewer\'s column bright, and Done closes it', async () => {
    wrap(<TeamRoleTable businessName="Hartwell Heath" viewerRole="admin" />);
    fireEvent.click(q('[data-team-role-row]')!);
    const sheet = q('[data-team-roles-sheet]')!;
    expect(sheet.querySelector('.team-sheet-title')?.textContent).toBe('What each role can do');
    expect(sheet.querySelector('.team-sheet-line')?.textContent).toBe("Owners and admins can change anyone's role from their menu.");
    expect(sheet.querySelectorAll('[data-ability]')).toHaveLength(7);
    expect(Array.from(sheet.querySelectorAll('.team-s4-you')).map(th => th.getAttribute('data-role-col'))).toEqual(['admin']);
    const done = sheet.querySelector('[data-team-roles-done]') as HTMLElement;
    expect(done.textContent).toBe('Done');
    expect(done.className).toContain('team-sheet-confirm');
    fireEvent.click(done);
    await waitFor(() => expect(q('[data-team-roles-sheet]')).toBeNull());
  });
});

describe('Brief 188 §6 Recent team activity', () => {
  it('day headings: Today, Yesterday, the weekday for 2 to 6 days ago, then the date, with the year when it is not this year', () => {
    const text = (iso: string) => { const d = feedDay(iso, NOW); return d.key === 'text' ? d.text : d.key; };
    expect(text(daysAgo(0, 9))).toBe('today');
    expect(text(daysAgo(1, 23))).toBe('yesterday');
    expect(text(daysAgo(3))).toBe('Wednesday');
    expect(text(daysAgo(6))).toBe('Sunday');
    expect(text(daysAgo(7))).toBe('17 Oct');
    expect(text(new Date(2025, 10, 25, 10).toISOString())).toBe('25 Nov 2025');
  });
  it('the time column: relative today, the clock time yesterday, nothing on older lines', () => {
    expect(lineTime(new Date(2026, 9, 24, 11, 30).toISOString(), NOW)).toEqual({ key: 'now' });
    expect(lineTime(daysAgo(0, 10), NOW)).toEqual({ key: 'hours', count: 2 });
    expect(lineTime(daysAgo(0, 3), NOW)).toEqual({ key: 'hours', count: 9 });
    expect(lineTime(daysAgo(1, 18), NOW)).toEqual({ key: 'clock', text: '6pm' });
    expect(lineTime(daysAgo(2, 18), NOW)).toBeNull();
    expect(clockTime(daysAgo(1, 11, 30))).toBe('11:30am');
    expect(clockTime(daysAgo(1, 0, 5))).toBe('12:05am');
    expect(clockTime(daysAgo(1, 12))).toBe('12pm');
  });
  it('lines are grouped under one heading per local day, newest first', () => {
    const lines = feedLines([ev('team_member_removed', { at: daysAgo(0, 10) }), ev('team_member_left', { at: daysAgo(0, 8) }), ev('team_member_removed', { at: daysAgo(1, 18) }), ev('team_member_removed', { at: daysAgo(3) })], 'olivia');
    expect(feedDayGroups(lines, NOW).map(g => [g.day.key === 'text' ? g.day.text : g.day.key, g.lines.length])).toEqual([['today', 2], ['yesterday', 1], ['Wednesday', 1]]);
  });
  it('the card: kicker with "Last 90 days", headings, times, the 8-line cap and the See all footer', async () => {
    mocks.feed = [ev('team_member_removed', { at: daysAgo(0, 10) }), ev('team_member_removed', { at: daysAgo(1, 18) }), ...Array.from({ length: 8 }, (_, i) => ev('team_member_removed', { at: daysAgo(3 + i) }))];
    wrap(<TeamActivityCard businessId="biz" businessName="Hartwell Heath" canManage viewerId="olivia" />);
    await waitFor(() => expect(q('[data-team-activity-card]')).toBeTruthy());
    expect(q('[data-team-activity-card] .team-request-kicker')?.textContent).toBe('Recent team activityLast 90 days');
    expect(qa('[data-feed-line]')).toHaveLength(8);
    expect(qa('[data-feed-day]').slice(0, 4).map(d => d.textContent)).toEqual(['Today', 'Yesterday', 'Wednesday', 'Tuesday']);
    expect(qa('[data-feed-day]')[0].className).toContain('team-s4-day--first');
    expect(qa('[data-feed-day]')[1].className).not.toContain('team-s4-day--first');
    expect(qa('[data-feed-time]').slice(0, 3).map(d => d.textContent)).toEqual(['2h', '6pm', '']);
    fireEvent.click(q('[data-feed-see-all]')!);
    expect(q('[data-testid="where"]')?.textContent).toBe('/business/biz/activity:false');
    expect(rule('.team-s4-tile')).toContain('width: 24px; height: 24px; border-radius: 8px');
  });
  it('the Team activity page uses the same grouping with no cap', async () => {
    mocks.feed = Array.from({ length: 12 }, (_, i) => ev('team_member_removed', { at: daysAgo(i) }));
    wrap(<Routes><Route path="/business/:businessId/activity" element={<BusinessActivityPage />} /></Routes>, '/business/biz/activity');
    await waitFor(() => expect(q('[data-team-activity-page]')?.getAttribute('data-team-activity-page')).toBe('ready'));
    expect(qa('[data-feed-line]')).toHaveLength(12);
    expect(qa('[data-feed-day]')).toHaveLength(12);
    expect(qa('[data-feed-day]')[0].textContent).toBe('Today');
    expect(q('[data-feed-see-all]')).toBeNull();
  });
});

describe('Brief 188 §7 sheets', () => {
  const openMenu = async (id: string) => { fireEvent.click(row(id).querySelector('[data-team-more]')!); await waitFor(() => expect(q('[data-team-menu]')).toBeTruthy()); };
  it('the member menu rows sit in one tile on the sheet card token, and the Role row shows its value', async () => {
    await mountList(FIVE);
    await openMenu('nick');
    const tile = q('[data-team-menu] [data-team-menu-tile]')!;
    expect(Array.from(tile.children).map(c => c.querySelector('[data-menu-item]')?.getAttribute('data-menu-item') ?? c.getAttribute('data-menu-item'))).toEqual(['role', 'jobTitle', 'visibility', 'makeOwner', 'remove']);
    const probe = document.createElement('i'); probe.style.background = SHEET_CARD;
    expect(tile.style.background).toBe(probe.style.background);
    expect(tile.querySelector('[data-menu-item="role"] .team-list-item-value')?.textContent).toBe('Admin');
    expect(rule('.team-menu-tile .team-list-item')).toContain('min-height: 54px');
  });
  it('Remove from team is a red row and its confirm is the red button', async () => {
    await mountList(FIVE);
    await openMenu('nick');
    const remove = q('[data-menu-item="remove"]')!;
    expect(remove.className).toContain('team-list-item--quiet');
    fireEvent.click(remove);
    expect(q('[data-team-remove-sheet] .team-sheet-title')?.textContent).toBe('Remove Nick from the team?');
    expect(q('[data-team-list-confirm="remove"]')!.className).toContain('team-sheet-confirm--danger');
    expect(rule('.team-list-item--quiet')).toContain('color: #FF6B6B');
    expect(rule('.team-sheet-confirm.team-sheet-confirm--danger')).toContain('background: #FF6B6B; color: var(--team-inverted-ink)');
  });
  it('Leave is a red row with a red confirm', async () => {
    await mountList(FIVE, { viewerRole: 'admin', viewerId: 'nick' });
    await openMenu('nick');
    const leave = q('[data-menu-item="leave"]')!;
    expect(leave.className).toContain('team-list-item--quiet');
    fireEvent.click(leave);
    expect(q('[data-team-list-confirm="leave"]')!.className).toContain('team-sheet-confirm--danger');
  });
  it('role, job title and make owner confirms stay white', async () => {
    await mountList(FIVE);
    for (const item of ['role', 'jobTitle', 'makeOwner']) {
      await openMenu('nick');
      fireEvent.click(q(`[data-menu-item="${item}"]`)!);
      const confirm = q(`[data-team-list-confirm="${item}"]`)!;
      expect(confirm.className).toContain('team-sheet-confirm');
      expect(confirm.className).not.toContain('danger');
      fireEvent.click(q('.team-list-sheet .team-sheet-cancel:last-child')!);
      await waitFor(() => expect(q('.team-list-sheet [data-team-list-confirm]')).toBeNull());
    }
  });
  it('the job title field takes the canon geometry and the sheet card ground', async () => {
    await mountList(FIVE);
    await openMenu('nick');
    fireEvent.click(q('[data-menu-item="jobTitle"]')!);
    const field = q('[data-team-job-sheet] input')!;
    const probe = document.createElement('i'); probe.style.background = SHEET_CARD;
    expect(field.className).toBe('team-list-field team-list-field--canon');
    expect(field.style.background).toBe(probe.style.background);
    expect(rule('.team-list-field--canon')).toContain('height: 52px; border-radius: 16px; border-color: var(--team-control-border); padding: 0 16px');
  });
  it('the invite menu: rows in one tile, Cancel invite red, its confirm red, the role confirm white', async () => {
    wrap(<TeamInvitesSection businessId="biz" businessName="Hartwell Heath" team={FIVE} invites={[invite('live')]} canManage viewerId="olivia" />);
    fireEvent.click(q('[data-invite-more]')!);
    const tile = q('[data-invite-menu] [data-team-menu-tile]')!;
    expect(Array.from(tile.children).map(c => c.getAttribute('data-invite-item'))).toEqual(['copy', 'role', 'cancel']);
    expect(q('[data-invite-item="cancel"]')!.className).toContain('team-list-item--quiet');
    fireEvent.click(q('[data-invite-item="cancel"]')!);
    expect(q('[data-invite-confirm="cancel"]')!.className).toContain('team-sheet-confirm--danger');
    fireEvent.click(q('[data-invite-cancel-sheet] .team-sheet-cancel')!);
    await waitFor(() => expect(q('[data-invite-cancel-sheet]')).toBeNull());
    fireEvent.click(q('[data-invite-more]')!);
    fireEvent.click(q('[data-invite-item="role"]')!);
    expect(q('[data-invite-confirm="role"]')!.className).not.toContain('danger');
  });
  it('role option cards carry the sheet card edge inside a sheet and keep the selected border', () => {
    expect(css).toContain('[data-sheet-canon] .team-role-card:not([aria-checked="true"]){border-color:rgba(255,255,255,.06)}');
    expect(rule('.team-role-card[aria-checked="true"]')).toContain('border-color: var(--team-selected-border)');
    expect(css).toMatch(/\[data-sheet-canon\]\{[^}]*--team-role-surface:#1B1B20/);
  });
});

describe('Brief 188 the section order per role', () => {
  const setEverything = () => {
    mocks.team = FIVE; mocks.activity = FIVE_ACT;
    mocks.requests = [request('q1')];
    mocks.invites = [invite('live')];
    mocks.feed = [ev('team_member_removed')];
    mocks.profilePeople = [{ id: 'p1', user_id: 'u-p1', display_name: 'Dan Reeve', username: 'dan', profile_photo_url: null, job_title: 'Course Manager', status: 'accepted', created_at: '2026-10-01', responded_at: null }];
  };
  it.each(['owner', 'admin'] as BusinessRole[])('%s: Your team, Needs you, People, On your profile only, Invites waiting, the roles row, Recent team activity', async (role) => {
    mocks.membership = { data: { role, canManage: true }, isPending: false, isError: false };
    setEverything();
    await mountPage();
    await waitFor(() => expect(order()).toHaveLength(7));
    expect(order()).toEqual(SECTIONS);
    expect(q('[data-team-summary]')).toBeNull();
    expect(q('[data-team-requests]')).toBeNull();
  });
  it.each(['editor', 'analyst'] as BusinessRole[])('%s: Your team, People and the roles row only', async (role) => {
    mocks.membership = { data: { role, canManage: false }, isPending: false, isError: false };
    setEverything();
    await mountPage();
    await waitFor(() => expect(q('[data-team-role-row]')).toBeTruthy());
    expect(order()).toEqual(['data-team-overview', 'data-team-list', 'data-team-role-row']);
  });
  it('while the team loads: Your team and the People shells only', async () => {
    mocks.teamLoading = true; setEverything(); mocks.team = [];
    wrap(<Routes><Route path="/business/:businessId/team" element={<BusinessTeamPage />} /></Routes>);
    expect(q('[data-team-overview]')?.getAttribute('data-team-overview')).toBe('loading');
    expect(order().filter(s => s !== 'data-profile-only-list')).toEqual(['data-team-overview', 'data-team-list']);
    expect(qa('[data-team-row-skeleton]')).toHaveLength(3);
    expect(qa('[data-team-row-skeleton] .team-list-skeleton')).toHaveLength(6);
  });
});

describe('Brief 188 §9 copy', () => {
  it('every new key has an en-XA value, and the two renamed kickers read as the brief says', () => {
    const team = en.business.team as Record<string, any>; const pseudo = xa.business.team as Record<string, any>;
    for (const group of ['overview', 'needs', 'rolesRow']) expect(Object.keys(pseudo[group]).sort()).toEqual(Object.keys(team[group]).sort());
    expect(Object.keys(pseudo.sectionFour.days).sort()).toEqual(['today', 'yesterday']);
    expect(team.sectionThree.kicker).toBe('Invites waiting');
    expect(team.sectionTwo.kicker).toBe('People');
    expect(team.needs.idleInactive_one).toBe("{{first}} hasn't posted in {{count}} week");
  });
});
