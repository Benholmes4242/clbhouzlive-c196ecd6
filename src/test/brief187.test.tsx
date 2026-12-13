import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { createInstance, type i18n as I18n } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import en from '../../src/locales/en/common.json';

/** Brief 187: Team page fixes, phase one (part 2): honest activity lines. Setup copied
 * whole from brief186.test.tsx: real i18next for copy; the backend, membership, profile,
 * session and page shell are stand-ins. */

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(), from: vi.fn(), hideNav: vi.fn(),
  membership: { data: { role: 'owner', canManage: true } as any, isPending: false },
  businessName: 'Hartwell Heath',
  feed: [] as unknown, feedError: null as unknown, feedHold: false,
  activity: [] as unknown[],
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc, from: mocks.from, functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }));
vi.mock('@/lib/logger', () => ({ AppLog: { debug: vi.fn(), error: vi.fn() } }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { name: mocks.businessName, club_name: mocks.businessName } }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ session: { user: { id: 'olivia' } }, loading: false, user: { id: 'olivia' } }) }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => mocks.membership }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: mocks.hideNav }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ title, subtitle, children }: { title: string; subtitle?: React.ReactNode; children: React.ReactNode }) => <div><h1 data-shell-title>{title}</h1><div data-shell-subtitle>{subtitle}</div>{children}</div> }));
vi.mock('@/hooks/useBusinessTeam', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/useBusinessTeam')>();
  return { ...actual, useBusinessTeam: () => ({ data: [], isLoading: false, isError: false }), useBusinessInvites: () => ({ data: [] }), useCreateInvite: () => ({ mutateAsync: vi.fn(), isPending: false }), useCreateInviteByUser: () => ({ mutateAsync: vi.fn(), isPending: false }) };
});

import BusinessActivityPage from '@/pages/BusinessActivityPage';
import BusinessInvitePage from '@/pages/BusinessInvitePage';
import { TeamActivityCard } from '@/components/business/TeamRolesActivity';
import { TeamListSection } from '@/components/business/TeamListSection';
import { MAX_FEED_LINES, type FeedEvent } from '@/components/business/teamFeed';
import { activityLine, type TeamActivity } from '@/components/business/teamList';
import type { BusinessMember, BusinessRole } from '@/hooks/useBusinessTeam';

const makeI18n = async (resources: unknown = en) => {
  const i = createInstance();
  await i.init({ lng: 'en', resources: { en: { common: resources as Record<string, unknown> } }, defaultNS: 'common', interpolation: { escapeValue: false } });
  return i;
};
const i18n = await makeI18n();

const NOW = new Date(2026, 9, 24, 12);
const at = (days: number, h = 10) => new Date(2026, 9, 24 + days, h).toISOString();
const ev = (kind: string, extra: Partial<FeedEvent> = {}): FeedEvent => ({ kind, at: at(-1), actor_id: 'adam', actor_name: 'Adam Jones', actor_avatar_url: null, target_name: 'Jay Kelly', role: 'editor', ...extra });
const many = (n: number) => Array.from({ length: n }, (_, i) => ev('team_member_removed', { at: at(-1 - i) }));

function Where() { const l = useLocation(); const n = useNavigationType(); return <output data-testid="where">{l.pathname}:{n}</output>; }
const wrap = (node: React.ReactNode, entry: string, instance: I18n = i18n) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<I18nextProvider i18n={instance}><QueryClientProvider client={client}><MemoryRouter initialEntries={[entry]}>
    <Where />{node}
  </MemoryRouter></QueryClientProvider></I18nextProvider>);
};
const mountPage = () => wrap(<Routes>
  <Route path="/business/:businessId/activity" element={<BusinessActivityPage />} />
  <Route path="/business/:businessId/team" element={<div data-testid="team-page" />} />
</Routes>, '/business/biz/activity');
const card = () => document.querySelector('[data-team-activity-page]') as HTMLElement;
const state = () => card()?.getAttribute('data-team-activity-page');
const feedCalls = () => mocks.rpc.mock.calls.filter(c => c[0] === 'get_business_team_feed');

const daysAgo = (n: number) => new Date(2026, 9, 24 - n, 10).toISOString();
const m = (id: string, role: BusinessRole, extra: Partial<BusinessMember> = {}): BusinessMember => ({ id, user_profile_id: id, role, created_at: daysAgo(100), is_public: true, job_title: null, user_profile: { id, display_name: `${id[0].toUpperCase()}${id.slice(1)} Smith`, username: id, profile_photo_url: null }, ...extra } as BusinessMember);
const act = (user_id: string, posts: number, replies: number, last: string | null): TeamActivity => ({ user_id, posts_30d: posts, replies_30d: replies, last_active_at: last });
const mountList = (team: BusinessMember[], opts: { viewerId?: string; viewerRole?: BusinessRole; businessName?: string; instance?: I18n } = {}) => wrap(
  <TeamListSection businessId="biz" businessName={opts.businessName ?? 'Hartwell Heath'} team={team} viewerRole={opts.viewerRole ?? 'owner'} viewerId={opts.viewerId ?? 'olivia'} loading={false} failed={false} onRetry={() => {}} />,
  '/business/biz/team', opts.instance);
const row = (id: string) => document.querySelector(`[data-member-row="${id}"]`) as HTMLElement;
const line = (id: string) => row(id)?.querySelector('[data-team-activity]')?.textContent;

beforeEach(() => {
  vi.clearAllMocks(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(NOW);
  mocks.membership = { data: { role: 'owner', canManage: true }, isPending: false };
  mocks.businessName = 'Hartwell Heath';
  mocks.feed = []; mocks.feedError = null; mocks.feedHold = false; mocks.activity = [];
  mocks.rpc.mockImplementation((fn: string) => {
    if (fn === 'get_business_team_feed') {
      if (mocks.feedHold) return new Promise(() => {});
      return Promise.resolve(mocks.feedError ? { data: null, error: mocks.feedError } : { data: mocks.feed, error: null });
    }
    if (fn === 'get_business_team_activity') return Promise.resolve({ data: mocks.activity, error: null });
    if (fn === 'get_business_invite_suggestions') return Promise.resolve({ data: [{ user_id: 'u-kate', display_name: 'Kate Sims', username: 'katesims', profile_photo_url: null, reason: 'follower', followed_at: '2025-08-10T12:00:00Z' }], error: null });
    return Promise.resolve({ data: null, error: null });
  });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

const text = (id: string) => { const p = row(id).querySelector('[data-team-activity]') as HTMLElement; const probe = p.querySelector('.team-list-probe')?.textContent ?? ''; return p.textContent!.slice(probe.length); };
const link = (id: string) => row(id).querySelector('[data-team-review-access]') as HTMLElement | null;

describe('Brief 187 §1 the never-posted line carries a stale flag', () => {
  const none = (id: string) => act(id, 0, 0, null);
  it('an editor who joined 100 days ago with no activity is stale', () => {
    expect(activityLine(m('eve', 'editor', { created_at: daysAgo(100) }), none('eve'), NOW)).toEqual({ kind: 'neverPosted', stale: true });
  });
  it('the boundary is 56 calendar days: 56 is stale, 55 is not', () => {
    expect(activityLine(m('eve', 'editor', { created_at: daysAgo(56) }), none('eve'), NOW)).toEqual({ kind: 'neverPosted', stale: true });
    expect(activityLine(m('eve', 'editor', { created_at: daysAgo(55) }), none('eve'), NOW)).toEqual({ kind: 'neverPosted', stale: false });
  });
  it('an admin who joined 14 days ago is not stale', () => {
    expect(activityLine(m('adam', 'admin', { created_at: daysAgo(14) }), none('adam'), NOW)).toEqual({ kind: 'neverPosted', stale: false });
  });
  it('an owner who joined 100 days ago is never stale', () => {
    expect(activityLine(m('olivia', 'owner', { created_at: daysAgo(100) }), none('olivia'), NOW)).toEqual({ kind: 'neverPosted', stale: false });
  });
  it('a missing join date is not stale', () => {
    expect(activityLine(m('eve', 'editor', { created_at: undefined as unknown as string }), none('eve'), NOW)).toEqual({ kind: 'neverPosted', stale: false });
    expect(activityLine(m('eve', 'editor', { created_at: '' }), none('eve'), NOW)).toEqual({ kind: 'neverPosted', stale: false });
  });
  it('a member with real activity is unchanged: counts, last active and inactive exactly as before', () => {
    const old = m('eve', 'editor', { created_at: daysAgo(100) });
    expect(activityLine(old, act('eve', 2, 1, daysAgo(1)), NOW)).toEqual({ kind: 'counts', posts: 2, replies: 1, when: { key: 'yesterday' } });
    expect(activityLine(old, act('eve', 0, 0, daysAgo(14)), NOW)).toEqual({ kind: 'lastActive', when: { key: 'weeksAgo', count: 2 } });
    expect(activityLine(old, act('eve', 0, 0, daysAgo(56)), NOW)).toEqual({ kind: 'inactive', weeks: 8 });
    expect(activityLine(m('olivia', 'owner'), act('olivia', 0, 0, daysAgo(56)), NOW)).toEqual({ kind: 'lastActive', when: { key: 'weeksAgo', count: 8 } });
    expect(activityLine(m('ana', 'analyst'), none('ana'), NOW)).toBeNull();
  });
});

describe('Brief 187 §2 Review access on a stale never-posted line', () => {
  it('an owner sees "Hasn\'t posted as Hartwell Heath yet · Review access" and the link opens that member\'s menu', async () => {
    mocks.activity = [act('olivia', 3, 0, daysAgo(0)), act('eve', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor', { created_at: daysAgo(100) })]);
    await waitFor(() => expect(line('eve')).toBeTruthy());
    expect(text('eve')).toBe("Hasn't posted as Hartwell Heath yet · Review access");
    expect(link('eve')?.tagName).toBe('BUTTON');
    expect(link('eve')?.className).toBe('team-list-link');
    expect(link('eve')?.textContent).toBe('Review access');
    expect(document.querySelector('[data-team-menu]')).toBeNull();
    fireEvent.click(link('eve')!);
    await waitFor(() => expect(document.querySelector('[data-team-menu]')).not.toBeNull());
    expect(document.querySelector('#team-list-sheet-title')?.textContent).toBe('Eve Smith');
  });
  it('the probe still holds the sentence alone, so the fit is measured as before plus the link', async () => {
    mocks.activity = [act('eve', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor', { created_at: daysAgo(100) })]);
    await waitFor(() => expect(line('eve')).toBeTruthy());
    expect(row('eve').querySelector('.team-list-probe')?.textContent).toBe("Hasn't posted as Hartwell Heath yet");
    expect(row('eve').querySelector('.team-list-probe [data-team-review-access]')).toBeNull();
  });
  it('the same member seen by a viewer with an empty menu has no link', async () => {
    mocks.activity = [act('eve', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor', { created_at: daysAgo(100) }), m('ed', 'editor')], { viewerId: 'ed', viewerRole: 'editor' });
    await waitFor(() => expect(line('eve')).toBeTruthy());
    expect(text('eve')).toBe("Hasn't posted as Hartwell Heath yet");
    expect(link('eve')).toBeNull();
  });
  it('an admin who joined 14 days ago has no link', async () => {
    mocks.activity = [act('adam', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('adam', 'admin', { created_at: daysAgo(14) })]);
    await waitFor(() => expect(line('adam')).toBeTruthy());
    expect(text('adam')).toBe("Hasn't posted as Hartwell Heath yet");
    expect(link('adam')).toBeNull();
  });
  it('an owner who joined 100 days ago keeps Brief 186\'s self wording and has no link', async () => {
    mocks.activity = [act('olivia', 0, 0, null)];
    mountList([m('olivia', 'owner', { created_at: daysAgo(100) })]);
    await waitFor(() => expect(line('olivia')).toBeTruthy());
    expect(text('olivia')).toBe("You · haven't posted as Hartwell Heath yet");
    expect(link('olivia')).toBeNull();
  });
  it('your own stale line keeps the self wording and gains the link when your menu is not empty', async () => {
    mocks.activity = [act('eve', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor', { created_at: daysAgo(100) })], { viewerId: 'eve', viewerRole: 'editor' });
    await waitFor(() => expect(line('eve')).toBeTruthy());
    expect(text('eve')).toBe("You · haven't posted as Hartwell Heath yet · Review access");
  });
  it('the compact short-name fit still applies, with the link after it', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 400, height: 0, top: 0, left: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
    mocks.activity = [act('eve', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor', { created_at: daysAgo(100) })], { businessName: 'Royal Example Golf Club' });
    await waitFor(() => expect(line('eve')).toBeTruthy());
    expect(text('eve')).toBe("Hasn't posted as Royal Example yet · Review access");
  });
  it('the link\'s width counts towards the fit: a sentence that fits alone goes compact when the link pushes it over', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(150);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 100, height: 0, top: 0, left: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
    mocks.activity = [act('eve', 0, 0, null), act('adam', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor', { created_at: daysAgo(100) }), m('adam', 'admin', { created_at: daysAgo(14) })], { businessName: 'Royal Example Golf Club' });
    await waitFor(() => expect(line('eve')).toBeTruthy());
    expect(text('eve')).toBe("Hasn't posted as Royal Example yet · Review access");
    expect(text('adam')).toBe("Hasn't posted as Royal Example Golf Club yet");
  });
  it('the last-active and inactive lines render exactly as before', async () => {
    mocks.activity = [act('eve', 0, 0, daysAgo(56)), act('adam', 0, 0, daysAgo(14))];
    mountList([m('olivia', 'owner'), m('eve', 'editor'), m('adam', 'admin')]);
    await waitFor(() => expect(line('eve')).toBeTruthy());
    expect(line('eve')).toBe('Not active in 8 weeks · Review access');
    expect(line('adam')).toBe('Last active 2 weeks ago');
    expect(link('adam')).toBeNull();
  });
});

describe('Brief 187 §3 Team activity page kicker', () => {
  it('ready: "Team activity" on the left, "Last 90 days" on the right in the window style, above the lines', async () => {
    mocks.feed = many(3);
    mountPage();
    await waitFor(() => expect(state()).toBe('ready'));
    const kicker = card().querySelector('.team-request-kicker') as HTMLElement;
    expect(card().firstElementChild).toBe(kicker);
    expect(kicker.children).toHaveLength(2);
    expect(kicker.children[0].textContent).toBe('Team activity');
    expect(kicker.children[1].textContent).toBe('Last 90 days');
    expect(kicker.children[1].className).toBe('team-list-window');
    expect(kicker.children[0].className).toBe('');
    expect(card().querySelectorAll('[data-feed-line]')).toHaveLength(3);
  });
  it('the words come from the keys under business.team.sectionFour', async () => {
    const other = await makeI18n({ ...en, business: { ...en.business, team: { ...en.business.team, sectionFour: { ...en.business.team.sectionFour, pageKicker: 'KICKER', pageWindow: 'WINDOW' } } } });
    mocks.feed = many(1);
    wrap(<Routes><Route path="/business/:businessId/activity" element={<BusinessActivityPage />} /></Routes>, '/business/biz/activity', other);
    await waitFor(() => expect(state()).toBe('ready'));
    expect(card().querySelector('.team-request-kicker')?.textContent).toBe('KICKERWINDOW');
  });
  it('loading, empty and error carry no kicker', async () => {
    mocks.feedHold = true;
    mountPage();
    await waitFor(() => expect(state()).toBe('loading'));
    expect(card().querySelector('.team-request-kicker')).toBeNull();
    cleanup();
    mocks.feedHold = false; mocks.feed = [];
    mountPage();
    await waitFor(() => expect(state()).toBe('empty'));
    expect(card().querySelector('.team-request-kicker')).toBeNull();
    cleanup();
    mocks.feedError = { message: 'no' };
    mountPage();
    await waitFor(() => expect(state()).toBe('error'));
    expect(card().querySelector('.team-request-kicker')).toBeNull();
  });
  it('the Recent team activity card keeps its own kicker with no window', async () => {
    mocks.feed = many(2);
    wrap(<TeamActivityCard businessId="biz" businessName="Hartwell Heath" canManage viewerId="olivia" />, '/business/biz/team');
    await waitFor(() => expect(document.querySelector('[data-team-activity-card]')).not.toBeNull());
    const k = document.querySelector('[data-team-activity-card] .team-request-kicker') as HTMLElement;
    expect(k.textContent).toBe('Recent team activity');
    expect(k.querySelector('.team-list-window')).toBeNull();
  });
  it('en-XA carries both keys', () => {
    const xa = JSON.parse(readFileSync('src/locales/en-XA/common.json', 'utf8')).business.team.sectionFour;
    expect(xa.pageKicker).toMatch(/^\[~~.+~~\]$/);
    expect(xa.pageWindow).toMatch(/^\[~~.+90.+~~\]$/);
  });
});
