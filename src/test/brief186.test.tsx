import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { createInstance, type i18n as I18n } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import en from '../../src/locales/en/common.json';

/** Brief 186: Team page fixes, phase one (part 1). Real i18next for copy; the
 * backend, membership, profile, session and page shell are stand-ins. */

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
import type { TeamActivity } from '@/components/business/teamList';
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

describe('Brief 186 §1 Team activity page', () => {
  it('ready: one card, the kicker row, every line with no cap and no footer', async () => {
    mocks.feed = many(MAX_FEED_LINES + 12);
    mountPage();
    await waitFor(() => expect(state()).toBe('ready'));
    expect(document.querySelectorAll('[data-team-activity-page]')).toHaveLength(1);
    expect(card().className).toBe('team-list team-s4');
    expect(card().querySelectorAll('[data-feed-line]')).toHaveLength(MAX_FEED_LINES + 12);
    expect(document.querySelector('[data-feed-see-all]')).toBeNull();
    expect(card().querySelectorAll('.team-request-kicker')).toHaveLength(1);
    expect(card().querySelectorAll('.team-s4-act--first')).toHaveLength(1);
    expect(card().firstElementChild?.className).toBe('team-request-kicker');
    expect(card().children[1]?.className).toContain('team-s4-act--first');
  });
  it('reads the team feed once for this business and never the old log table', async () => {
    mocks.feed = many(2);
    mountPage();
    await waitFor(() => expect(state()).toBe('ready'));
    expect(feedCalls()).toEqual([['get_business_team_feed', { p_business_id: 'biz' }]]);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it('the lines read as the card reads them: "You" for the viewer, the sentence, the time', async () => {
    mocks.feed = [ev('team_member_left', { actor_id: 'olivia', actor_name: 'Olivia Smith', at: at(-1) }), ev('team_invite_sent', { role: 'admin', at: at(-2) })];
    mountPage();
    await waitFor(() => expect(state()).toBe('ready'));
    const rows = [...card().querySelectorAll('[data-feed-line]')];
    expect(rows.map(r => r.querySelector('.team-s4-tx')?.textContent)).toEqual(['You left the team', 'Adam invited Jay as an Admin']);
    expect(rows[0].querySelector('[data-feed-time]')?.textContent).toBe('Yesterday');
  });
  it('shell: title "Team activity", the business name beneath, the Team page wrapper', async () => {
    mocks.feed = many(1);
    mountPage();
    await waitFor(() => expect(state()).toBe('ready'));
    expect(document.querySelector('[data-shell-title]')?.textContent).toBe('Team activity');
    expect(document.querySelector('[data-shell-subtitle] .team-subtitle-name')?.textContent).toBe('Hartwell Heath');
    expect(card().parentElement?.tagName).toBe('MAIN');
    expect(card().parentElement?.className).toBe('px-4 pb-0 max-w-lg mx-auto');
  });
  it('hides the bottom nav', async () => {
    mountPage();
    await waitFor(() => expect(state()).toBe('empty'));
    expect(mocks.hideNav).toHaveBeenCalled();
  });
  it('loading: the same card with five rows, each a 34px tile block and one bar', () => {
    mocks.feedHold = true;
    mountPage();
    expect(state()).toBe('loading');
    expect(card().className).toBe('team-list team-s4');
    const rows = [...card().querySelectorAll('[data-team-activity-skeleton]')] as HTMLElement[];
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      const tile = r.firstElementChild as HTMLElement;
      expect([tile.style.width, tile.style.height]).toEqual(['34px', '34px']);
      expect(r.querySelectorAll('.team-summary-skeleton-bar')).toHaveLength(1);
    }
    expect(card().querySelector('[data-feed-line]')).toBeNull();
  });
  it('loading while membership is still settling, with no feed read and no redirect', () => {
    mocks.membership = { data: undefined, isPending: true };
    mountPage();
    expect(state()).toBe('loading');
    expect(feedCalls()).toHaveLength(0);
    expect(screen.getByTestId('where').textContent).toBe('/business/biz/activity:POP');
  });
  it('error: the Team list error block, a white Retry that reads again, no orange', async () => {
    mocks.feedError = { message: 'boom' };
    mountPage();
    await waitFor(() => expect(state()).toBe('error'));
    const block = card().querySelector('.team-list-error') as HTMLElement;
    expect(block.querySelector('.team-list-error-title')?.textContent).toBe("Couldn't load team activity");
    expect(block.querySelector('.team-list-error-line')?.textContent).toBe('Check your connection and try again.');
    const retry = block.querySelector('button') as HTMLButtonElement;
    expect(retry.textContent).toBe('Retry');
    expect(retry.className).toContain('team-request-pill');
    expect(card().outerHTML).not.toMatch(/F7931E|247,\s*147,\s*30|orange|amber/i);
    mocks.feedError = null; mocks.feed = many(3);
    fireEvent.click(retry);
    await waitFor(() => expect(state()).toBe('ready'));
    expect(feedCalls()).toHaveLength(2);
  });
  it('empty: one muted 13px line when nothing is showable', async () => {
    mocks.feed = [ev('verification_requested'), ev('team_invite_sent', { target_name: null })];
    mountPage();
    await waitFor(() => expect(state()).toBe('empty'));
    const p = card().querySelector('[data-team-activity-empty]') as HTMLElement;
    expect(card().children).toHaveLength(1);
    expect(p.textContent).toBe('No team activity yet.');
    expect(p.className).toBe('team-s4-empty');
    const rule = readFileSync('src/index.css', 'utf8').match(/\.team-s4-empty\s*\{[^}]*\}/g) ?? [];
    expect(rule).toHaveLength(1);
    expect(rule[0]).toContain('color: var(--team-muted);');
    expect(rule[0]).toContain('font-size: 13px;');
  });
  it.each(['editor', 'analyst'])('a settled %s is sent to the team page by replace, with no feed read', async role => {
    mocks.membership = { data: { role, canManage: false }, isPending: false };
    mountPage();
    await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('/business/biz/team:REPLACE'));
    expect(screen.getByTestId('team-page')).toBeTruthy();
    expect(feedCalls()).toHaveLength(0);
  });
  it('the old activity-log hook is gone', () => {
    expect(Object.keys(import.meta.glob('/src/hooks/useBusinessActivityLog.*'))).toEqual([]);
    expect(readFileSync('src/pages/BusinessActivityPage.tsx', 'utf8')).not.toMatch(/business_activity_log|useBusinessActivityLog/);
  });
});

describe('Brief 186 §1.4 TeamActivityCard is unchanged', () => {
  const mountCard = () => wrap(<Routes><Route path="/business/biz/team" element={<TeamActivityCard businessId="biz" businessName="Royal Example" canManage viewerId="olivia" />} /><Route path="*" element={null} /></Routes>, '/business/biz/team');
  it('renders exactly the markup it rendered before the line was extracted', async () => {
    mocks.feed = [
      ev('post', { at: at(-1, 11), actor_avatar_url: 'https://img.test/a.jpg' }), ev('post', { at: at(-1, 10), actor_avatar_url: 'https://img.test/a.jpg' }),
      ev('team_member_left', { actor_id: 'olivia', actor_name: 'Olivia Smith', at: at(-2) }),
      ev('team_invite_sent', { role: 'admin', at: at(-20) }),
    ];
    mountCard();
    await waitFor(() => expect(document.querySelector('[data-team-activity-card]')).toBeTruthy());
    expect(document.querySelector('[data-team-activity-card]')?.outerHTML).toBe(
      '<section class="team-list team-s4" data-team-activity-card="true">'
      + '<div class="team-request-kicker">Recent team activity</div>'
      + '<div class="team-s4-act team-s4-act--first" data-feed-line="post"><div class="team-s4-tile"><img src="https://img.test/a.jpg" alt=""></div><div class="team-s4-tx"><b data-feed-actor="true">Adam</b> posted 2 times as Royal Example</div><div class="team-s4-time" data-feed-time="true">Yesterday</div></div>'
      + '<div class="team-s4-act" data-feed-line="team_member_left"><div class="team-s4-tile">O</div><div class="team-s4-tx"><b data-feed-actor="true">You</b> left the team</div><div class="team-s4-time" data-feed-time="true">Thu</div></div>'
      + '<div class="team-s4-act" data-feed-line="team_invite_sent"><div class="team-s4-tile">A</div><div class="team-s4-tx"><b data-feed-actor="true">Adam</b> invited Jay as an Admin</div><div class="team-s4-time" data-feed-time="true">4 Oct</div></div>'
      + '</section>');
  });
  it('still caps at eight lines and its footer still opens the activity route', async () => {
    mocks.feed = many(MAX_FEED_LINES + 1);
    mountCard();
    await waitFor(() => expect(document.querySelectorAll('[data-feed-line]')).toHaveLength(MAX_FEED_LINES));
    fireEvent.click(document.querySelector('[data-feed-see-all]') as HTMLElement);
    expect(screen.getByTestId('where').textContent).toBe('/business/biz/activity:PUSH');
  });
});

describe('Brief 186 §2 invite page follower heading', () => {
  const mountInvite = () => wrap(<Routes><Route path="/business/:businessId/team/invite" element={<BusinessInvitePage />} /><Route path="*" element={null} /></Routes>, '/business/biz/team/invite');
  it.each(['Hartwell Heath', 'clbhouz'])('reads "Your followers" for %s, with no business name in it', async name => {
    mocks.businessName = name;
    mountInvite();
    const heading = await screen.findByText('Your followers');
    expect(heading.tagName).toBe('H2');
    expect([...document.querySelectorAll('h2')].map(h => h.textContent)).toEqual(['Your followers']);
  });
  it('the key carries no business interpolation', () => {
    expect((en as any).business.team.sectionFive.followGroup).toBe('Your followers');
    expect((en as any).business.team.sectionFive.homeClubGroup).toBe('Home club: {{club}}');
  });
});

describe('Brief 186 §3 invite row line', () => {
  it('reads "Admin, editor, analyst or profile only" from business.team.inviteRow.sub', () => {
    expect((en as any).business.team.inviteRow.sub).toBe('Admin, editor, analyst or profile only');
    mountList([m('olivia', 'owner')]);
    expect(document.querySelector('.team-list-invite-sub')?.textContent).toBe('Admin, editor, analyst or profile only');
  });
  it('follows the key when its value changes; the locked line is untouched', async () => {
    const changed = JSON.parse(JSON.stringify(en));
    changed.business.team.inviteRow.sub = 'From the key';
    const other = await makeI18n(changed);
    mountList([m('olivia', 'owner')], { instance: other });
    expect(document.querySelector('.team-list-invite-sub')?.textContent).toBe('From the key');
    cleanup();
    wrap(<TeamListSection businessId="biz" businessName="Hartwell Heath" team={[m('olivia', 'owner')]} viewerRole="owner" viewerId="olivia" loading={false} failed={false} onRetry={() => {}} inviteLocked />, '/business/biz/team', other);
    expect(document.querySelector('.team-list-invite-sub')?.textContent).toBe('Unlocks when your claim is approved');
  });
});

describe('Brief 186 §4 your own activity line', () => {
  it('your own last-active line reads "You · last active 2 weeks ago"; others keep "Last active…"', async () => {
    mocks.activity = [act('olivia', 0, 0, daysAgo(14)), act('adam', 0, 0, daysAgo(14))];
    mountList([m('olivia', 'owner'), m('adam', 'admin')]);
    await waitFor(() => expect(line('olivia')).toBeTruthy());
    expect(line('olivia')).toBe('You · last active 2 weeks ago');
    expect(line('adam')).toBe('Last active 2 weeks ago');
  });
  it('your own never-posted line reads "You · haven\'t posted as Hartwell Heath yet"; others keep "Hasn\'t posted…"', async () => {
    mocks.activity = [act('olivia', 0, 0, null), act('eve', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor')]);
    await waitFor(() => expect(line('olivia')).toBeTruthy());
    expect(line('olivia')).toBe("You · haven't posted as Hartwell Heath yet" + "You · haven't posted as Hartwell Heath yet");
    expect(row('olivia').querySelector('[data-team-activity] .team-list-probe')?.textContent).toBe("You · haven't posted as Hartwell Heath yet");
    expect(row('eve').querySelector('[data-team-activity] .team-list-probe')?.textContent).toBe("Hasn't posted as Hartwell Heath yet");
  });
  it('the compact short-name variant of your own never-posted line uses the self wording too', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 400, height: 0, top: 0, left: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
    mocks.activity = [act('olivia', 0, 0, null), act('eve', 0, 0, null)];
    mountList([m('olivia', 'owner'), m('eve', 'editor')], { businessName: 'Royal Example Golf Club' });
    await waitFor(() => expect(line('olivia')).toBeTruthy());
    const shown = (id: string) => { const p = row(id).querySelector('[data-team-activity]') as HTMLElement; return p.textContent!.slice(p.querySelector('.team-list-probe')!.textContent!.length); };
    expect(shown('olivia')).toBe("You · haven't posted as Royal Example yet");
    expect(shown('eve')).toBe("Hasn't posted as Royal Example yet · Review access");
  });
  it('the counts line is unchanged for you and for others', async () => {
    mocks.activity = [act('olivia', 6, 0, daysAgo(0)), act('adam', 1, 1, daysAgo(1))];
    mountList([m('olivia', 'owner'), m('adam', 'admin')]);
    await waitFor(() => expect(line('olivia')).toBeTruthy());
    expect(row('olivia').querySelector('.team-list-probe')?.textContent).toBe('You · 6 posts · active today');
    expect(row('adam').querySelector('.team-list-probe')?.textContent).toBe('1 post · 1 reply · active yesterday');
  });
});

describe('Brief 186 §5 Remove and Leave read as actions', () => {
  const css = readFileSync('src/index.css', 'utf8');
  it('.team-list-item--quiet is the danger red, declared once', () => {
    const rules = css.match(/\.team-list-item--quiet\s*\{[^}]*\}/g) ?? [];
    expect(rules).toHaveLength(1);
    expect(rules[0].replace(/\s+/g, ' ')).toBe('.team-list-item--quiet { color: #FF6B6B; }');
  });
  it('Remove from team and Leave keep the class', async () => {
    mountList([m('olivia', 'owner'), m('ed', 'editor')]);
    fireEvent.click(await waitFor(() => { const b = row('ed').querySelector('[data-team-more]'); expect(b).toBeTruthy(); return b as HTMLElement; }));
    expect(screen.getByRole('dialog').querySelector('[data-menu-item="remove"]')?.className).toBe('team-list-item team-list-item--quiet');
    cleanup();
    mountList([m('olivia', 'owner'), m('ed', 'editor')], { viewerId: 'ed', viewerRole: 'editor' });
    fireEvent.click(await waitFor(() => { const b = row('ed').querySelector('[data-team-more]'); expect(b).toBeTruthy(); return b as HTMLElement; }));
    const leave = screen.getByRole('dialog').querySelector('[data-menu-item="leave"]') as HTMLElement;
    expect(leave.className).toBe('team-list-item team-list-item--quiet');
    expect(leave.textContent).toBe('Leave Hartwell Heath');
  });
});
