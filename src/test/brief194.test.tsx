/** Brief 194 — Insights page redesign (phase two). The page is drawn whole in a
 * MemoryRouter with only its reads mocked; assertions are on structure, data
 * attributes and locale keys, never on translated words in the DOM. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '@/locales/en/common.json';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({
  business: {} as any, membership: {} as any, funnel: {} as any, insights: {} as any, postDays: {} as any,
  reach: {} as any, engagement: {} as any, followers: {} as any, audience: {} as any, reviews: {} as any, course: {} as any,
  studio: vi.fn(), navigate: vi.fn(),
}));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => h.business }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => h.membership }));
vi.mock('@/hooks/useBusinessInsightsFunnel', () => ({ useBusinessInsightsFunnel: () => h.funnel }));
vi.mock('@/hooks/useBusinessInsights', () => ({ useBusinessInsights: (_id: string, range: string) => ({ ...h.insights, days: Number.parseInt(range, 10) }) }));
vi.mock('@/hooks/useBusinessPostDays', () => ({ useBusinessPostDays: () => h.postDays }));
vi.mock('@/hooks/useBusinessPostReach', () => ({ useBusinessPostReach: () => h.reach }));
vi.mock('@/hooks/useBusinessEngagement', () => ({ useBusinessEngagement: () => h.engagement }));
vi.mock('@/hooks/useBusinessFollowers', () => ({ useBusinessFollowers: () => h.followers }));
vi.mock('@/hooks/useBusinessAudience', async orig => ({ ...(await orig<typeof import('@/hooks/useBusinessAudience')>()), useBusinessAudience: () => h.audience }));
vi.mock('@/hooks/useBusinessReviewSummary', () => ({ useBusinessReviewSummary: () => h.reviews }));
vi.mock('@/hooks/useBusinessCourseActivity', () => ({ useBusinessCourseActivity: () => h.course }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/stores/usePostStudioStore', () => ({ usePostStudioStore: { getState: () => ({ openPostStudio: h.studio }) } }));
vi.mock('@/components/manage/ManagePageShell', () => ({
  ManagePageShell: ({ title, subtitle, belowTitle, children }: any) => (
    <div data-shell data-title={title}><div data-shell-subtitle>{subtitle}</div><div data-shell-below>{belowTitle}</div>{children}</div>
  ),
}));
vi.mock('react-router-dom', async orig => ({ ...(await orig<typeof import('react-router-dom')>()), useNavigate: () => h.navigate }));

import BusinessInsightsPageV2 from '@/pages/BusinessInsightsPageV2';
import { shareOf } from '@/components/business/insights/InsightsFunnel';
import { scoreFillPct } from '@/components/business/insights/InsightsReviewsSection';
import { isOlderPost } from '@/components/business/insights/InsightsPostsSection';
import { sharePct, splitTone } from '@/components/business/insights/insightsUi';
import { ratioOf } from '@/components/business/insights/InsightsEngagementSection';

const DAY = 86400000;
const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * DAY).toISOString();
const day = (daysAgo: number) => iso(daysAgo).slice(0, 10);
const ok = (data: any) => ({ data, isError: false, isFetched: true, isPlaceholderData: false, error: null });
const failed = () => ({ data: undefined, isError: true, isFetched: true, isPlaceholderData: false, error: new Error('x') });
const loading = () => ({ data: undefined, isError: false, isFetched: false, isPlaceholderData: false, error: null });
const post = (id: string, reached: number, ago = 3, extra: any = {}) => ({ post_id: id, preview: `Post ${id}`, created_at: iso(ago), reached, not_following: 0, likes: 0, comments: 0, ...extra });
const series = (totals: number[]) => totals.map((total, i) => ({ day: day(totals.length - 1 - i), total, unique: total }));

function seed() {
  h.business = { data: { id: 'biz', name: 'Hartwell Heath Golf Club', club_id: 'club' }, isLoading: false };
  h.membership = { data: { role: 'owner', canViewInsights: true, canManage: true }, isLoading: false, isFetched: true };
  h.funnel = ok({ period_days: 30, saw: { value: 118, prev: 45 }, opened: { value: 10, prev: 3, visits: 22 }, followed: { value: 71, prev: 23, total: 202 }, tapped: { value: 0, prev: 1 }, top_post: null });
  h.insights = ok({ visits_series: series([0, 0, 2, 0, 10, 6, 1, 0, 0, 3]), sources: [{ source: 'search', count: 12 }, { source: 'feed', count: 6 }, { source: 'direct', count: 4 }] });
  h.postDays = ok([iso(5)]);
  h.reach = ok({ period_days: 30, posts: [post('a', 56, 3, { likes: 1 }), post('b', 24, 50), post('c', 14, 2, { likes: 2 }), post('d', 12, 56, { likes: 1 }), post('e', 9), post('f', 7, 4, { preview: '' })], posts_in_period: 4, last_post: { post_id: 'c', created_at: iso(2), reached: 14 } });
  h.engagement = ok({ period_days: 30, reached: 65, engaged: 4, engaged_prev: 1, likes: 4, comments: 0, has_posts: true });
  h.followers = ok({ period_days: 30, total: 205, followers: 202, new: 71, prev: 23, last_new_at: iso(2), reached: 65, has_posts: true, merge_in_period: false });
  h.audience = ok({ followers_total: 205, with_handicap: 80, state: 'ready', median: 8.1, bands: [{ from: -10, to: 5, count: 29 }, { from: 6, to: 12, count: 26 }, { from: 13, to: 20, count: 18 }, { from: 21, to: 54, count: 7 }], regions: [{ region: 'Kent', count: 60 }, { region: 'Hertfordshire', count: 6 }], elsewhere: 47 });
  h.reviews = ok({ linked: true, period_days: 30, total: 9, avg: 8.4, new_count: 5, new_avg: 8.5, unreplied: 9,
    courses: [{ course_id: 'east', name: 'Hartwell Heath Golf Club (East Course)', reviews: 5, avg: 8.5, rank: null, rank_of: null, county: null }, { course_id: 'west', name: 'Hartwell Heath Golf Club (West Course)', reviews: 4, avg: 8.2, rank: 3, rank_of: 41, county: 'Kent' }],
    scores: [{ key: 'design', avg: 8.1, count: 9 }, { key: 'condition', avg: 8.4, count: 9 }, { key: 'facilities', avg: 8.6, count: 9 }, { key: 'clubhouse', avg: 8.9, count: 9 }] });
  h.course = ok({ available: true, period_days: 30, rounds: 152, prev_rounds: 290, golfers: 29, member_rounds: 147, visitor_rounds: 1, unknown_rounds: 4, visitors: 1, repeat_visitors: 0,
    courses: [{ course_id: 'east', name: 'Hartwell Heath Golf Club (East Course)', rounds: 105 }, { course_id: 'west', name: 'Hartwell Heath Golf Club (West Course)', rounds: 47 }], regions: null, elsewhere: null, last_round: iso(1) });
}
const draw = () => render(<MemoryRouter initialEntries={['/business/biz/insights']}><Routes><Route path="/business/:id/insights" element={<BusinessInsightsPageV2 />} /></Routes></MemoryRouter>).container;
const q = (c: Element, sel: string) => c.querySelector(sel);
const all = (c: Element, sel: string) => Array.from(c.querySelectorAll(sel));
const attr = (c: Element, sel: string, name: string) => q(c, sel)?.getAttribute(name) ?? null;
const width = (el: Element | null) => (el as HTMLElement | null)?.style.width ?? null;
const I = (en as any).business.insights;
const css = readFileSync('src/index.css', 'utf8');
const rule = (selector: string) => {
  const at = css.indexOf(`\n${selector} {`);
  return at < 0 ? '' : css.slice(at, css.indexOf('}', at));
};

beforeEach(() => { vi.clearAllMocks(); seed(); });
afterEach(cleanup);

describe('Brief 194 §0 page order', () => {
  it('draws headline, funnel, visits, posts, followers, reviews, course in that order', () => {
    const c = draw();
    const order = all(c, '[data-headline], [data-card]').map(el => el.hasAttribute('data-headline') ? 'headline' : el.getAttribute('data-card'));
    expect(order).toEqual(['headline', 'funnel', 'visits', 'posts', 'followers', 'reviews', 'course']);
  });
  it('no longer draws Engagement, Your golfers or How they found you as cards of their own', () => {
    const c = draw();
    for (const card of ['engagement', 'audience', 'sources']) expect(q(c, `[data-card="${card}"]`)).toBeNull();
    expect(q(c, '[data-card="visits"] [data-block="sources"]')).not.toBeNull();
    expect(q(c, '[data-card="followers"] [data-block="who"]')).not.toBeNull();
    expect(q(c, '[data-card="posts"] [data-tile="engaged"]')).not.toBeNull();
  });
  it('the page imports none of the three retired cards', () => {
    const src = readFileSync('src/pages/BusinessInsightsPageV2.tsx', 'utf8');
    expect(src).not.toMatch(/InsightsEngagementSection/);
    expect(src).not.toMatch(/InsightsAudienceSection/);
    expect(all(draw(), '[data-card="followers"]')).toHaveLength(1);
  });
  it('Reviews is club-linked only', () => {
    h.business = { data: { id: 'biz', name: 'Fairway Coffee Co', club_id: null }, isLoading: false };
    expect(q(draw(), '[data-card="reviews"]')).toBeNull();
  });
  it('the card, title and tile styles hold the mock values with no negative tracking', () => {
    expect(rule('.ins-card')).toMatch(/margin: 12px 16px 0;.*border-radius: 18px; padding: 16px/);
    expect(rule('.ins-title')).toMatch(/margin: 10px 0 0; font-size: 20px; font-weight: 700; line-height: 1\.25; letter-spacing: 0/);
    expect(rule('.ins-t b')).toMatch(/font-size: 19px; font-weight: 700; line-height: 1\.1/);
    const block = css.slice(css.indexOf('/* Brief 194 — Insights page redesign'), css.indexOf('.ins-sk {'));
    expect(block).not.toMatch(/letter-spacing:\s*-/);
    expect(block).not.toMatch(/font-weight:\s*(800|900)/);
    expect(block).not.toMatch(/#(EF4444|DC2626|E24B3F|F87171)|\bred\b/i);
  });
});

describe('Brief 194 §0.1 period chips', () => {
  it('three chips drawn on the page, 30 days selected, switching the period', () => {
    const c = draw();
    const chips = all(c, '[data-period-chips] [role="tab"]');
    expect(chips.map(b => [b.getAttribute('data-period'), b.getAttribute('aria-selected')])).toEqual([['7', 'false'], ['30', 'true'], ['90', 'false']]);
    fireEvent.click(chips[2]);
    expect(all(c, '[data-period-chips] [role="tab"]').map(b => b.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true']);
    expect(attr(c, '[data-card="funnel"] [data-days]', 'data-days')).toBe('90');
  });
  it('the chips hold the mock values and the shared chips are not used or changed', () => {
    expect(rule('.ins-periods')).toMatch(/justify-content: center; gap: 6px; padding: 4px 16px 12px/);
    expect(rule('.ins-pchip')).toMatch(/height: 32px; padding: 0 14px; border-radius: 16px;.*font-size: 13px; font-weight: 600/);
    expect(rule('.ins-pchip[aria-selected="true"]')).toMatch(/background: var\(--team-ink\); border-color: var\(--team-ink\); color: #0A0A0C/);
    expect(readFileSync('src/pages/BusinessInsightsPageV2.tsx', 'utf8')).not.toMatch(/import \{[^}]*RailChips/);
  });
  it('the chips stay in the header while the page is loading', () => {
    h.business = { data: undefined, isLoading: true };
    expect(all(draw(), '[data-period-chips] [role="tab"]')).toHaveLength(3);
  });
});

describe('Brief 194 §1 headline', () => {
  it('saw: the count, then the openers dimmed, with no top-post clause', () => {
    const c = draw();
    expect(attr(c, '[data-headline] [data-variant="saw"]', 'data-count')).toBe('118');
    expect(attr(c, '[data-headline] [data-opened]', 'data-opened')).toBe('10');
    expect(attr(c, '[data-subline] span', 'data-variant')).toBe('period');
    expect(q(c, '[data-top-post]')).toBeNull();
  });
  it('none: only when saw, opened, followed and tapped are all 0', () => {
    h.funnel = ok({ period_days: 30, saw: { value: 0, prev: 0 }, opened: { value: 0, prev: 0, visits: 0 }, followed: { value: 0, prev: 0, total: 0 }, tapped: { value: 0, prev: 0 }, top_post: null });
    const c = draw();
    expect(q(c, '[data-headline] [data-variant="none"]')).not.toBeNull();
    expect(attr(c, '[data-subline] span', 'data-variant')).toBe('none');
  });
  it('keeps the opened fallback when saw is 0 but a profile was opened', () => {
    h.funnel = ok({ period_days: 30, saw: { value: 0, prev: 0 }, opened: { value: 2, prev: 0, visits: 3 }, followed: { value: 0, prev: 0, total: 4 }, tapped: { value: 0, prev: 0 }, top_post: null });
    expect(attr(draw(), '[data-headline] [data-variant="opened"]', 'data-count')).toBe('2');
  });
  it('the copy is the mock copy', () => {
    expect(I.funnel.headSaw_other).toBe('{{n}} golfers saw {{business}}.');
    expect(I.funnel.headSaw_one).toBe('{{n}} golfer saw {{business}}.');
    expect(I.funnel.headNone).toBe('No golfers have seen {{business}} yet.');
    expect(I.funnel.subPeriod).toBe('Last {{days}} days, against the {{days}} days before.');
    expect(I.funnel.subNone).toBe('Golfers find a business through its posts, search and the business directory.');
  });
});

describe('Brief 194 §2 From seen to acted', () => {
  it('each row under Saw you prints its share of everyone who saw you', () => {
    const c = draw();
    expect(q(c, '[data-row="saw"] [data-share]')).toBeNull();
    expect(attr(c, '[data-row="opened"] [data-share]', 'data-share')).toBe('8');
    expect(attr(c, '[data-row="followed"] [data-share]', 'data-share')).toBe('60');
    expect(attr(c, '[data-row="tapped"] [data-share]', 'data-share')).toBe('0');
  });
  it('fills are value ÷ saw, and Saw you is full', () => {
    const c = draw();
    expect(width(q(c, '[data-row="saw"] [data-fill]'))).toBe('100%');
    expect(Number.parseFloat(width(q(c, '[data-row="opened"] [data-fill]'))!)).toBeCloseTo(8.47, 1);
    expect(width(q(c, '[data-row="tapped"] [data-fill]'))).toBe('0%');
  });
  it('saw 0: no shares, every fill empty, and the Post as button under the rows', () => {
    h.funnel = ok({ period_days: 30, saw: { value: 0, prev: 0 }, opened: { value: 0, prev: 0, visits: 0 }, followed: { value: 0, prev: 0, total: 0 }, tapped: { value: 0, prev: 0 }, top_post: null });
    const c = draw();
    expect(all(c, '[data-card="funnel"] [data-share]')).toHaveLength(0);
    expect(all(c, '[data-card="funnel"] [data-fill]').map(width)).toEqual(['0%', '0%', '0%', '0%']);
    expect(q(c, '[data-card="funnel"] [data-post-button="post-as"]')).not.toBeNull();
    expect(q(c, '[data-leak]')).toBeNull();
  });
  it('the leak inset stays, and shareOf rounds as the mock does', () => {
    expect(attr(draw(), '[data-leak]', 'data-leak')).toBe('stop');
    expect([shareOf(10, 118), shareOf(7, 16), shareOf(11, 16), shareOf(1, 16), shareOf(5, 0)]).toEqual([8, 44, 69, 6, null]);
  });
  it('every row carries a sub-line, and the zero sub-lines have their own copy', () => {
    expect(all(draw(), '[data-card="funnel"] [data-sub]')).toHaveLength(4);
    expect(I.funnel.subVisitsNone).toBe('no visits');
    expect(I.funnel.subFollowed_other).toBe('{{n}} follow you');
    expect(I.funnel.subFollowedNone).toBe('nobody follows you yet');
  });
});

describe('Brief 194 §3 Profile visits', () => {
  const pick = (c: Element, label: string) => { fireEvent.click(all(c, '[data-shell-below] button').find(b => b.textContent === label)!); };
  it('one card holds the chart and How they found you', () => {
    const c = draw();
    expect(all(c, '[data-section="insights-visits"] [data-card]')).toHaveLength(1);
    expect(all(c, '[data-block="sources"] [data-source]').map(el => el.getAttribute('data-source'))).toEqual(['search', 'feed', 'other']);
  });
  it('the kicker is weekly at 90 days and daily otherwise', () => {
    expect(I.visits.kicker).toBe('Profile visits');
    expect(I.visits.weeklyKicker).toBe('Weekly profile visits');
    const c = draw();
    expect(attr(c, '[data-card="visits"] [data-days]', 'data-days')).toBe('30');
    expect(attr(c, '[data-card="visits"] [data-weekly]', 'data-weekly')).toBe('false');
    pick(c, '90 days');
    expect(attr(c, '[data-card="visits"] [data-days]', 'data-days')).toBe('90');
    expect(attr(c, '[data-card="visits"] [data-weekly]', 'data-weekly')).toBe('true');
  });
  it('seven days prints the figure above each non-zero bar at 78% of the height', () => {
    const c = draw();
    pick(c, '7 days');
    expect(all(c, '[data-card="visits"] [data-day]')).toHaveLength(7);
    expect(all(c, '[data-bar-number]')).toHaveLength(all(c, '[data-card="visits"] [data-day]:not([data-total="0"])').length);
    expect((q(c, '[data-day][data-total="10"] [data-visits-bar]') as HTMLElement).style.height).toBe('78%');
    expect(all(c, '[data-axis-day]')).toHaveLength(7);
  });
  it('the ring legend shows only when a ring is drawn', () => {
    expect(q(draw(), '[data-legend="posts"]')).not.toBeNull();
    cleanup(); h.postDays = ok([]);
    const c = draw();
    expect(q(c, '[data-legend="posts"]')).toBeNull();
    expect(q(c, '[data-legend="visits"]')).not.toBeNull();
    expect(q(c, '[data-posts]')).toBeNull();
  });
  it('no visits: "0 visits" alone, the empty line and no sources block', () => {
    h.funnel = ok({ ...h.funnel.data, opened: { value: 0, prev: 0, visits: 0 } });
    h.insights = ok({ visits_series: series([0, 0, 0]), sources: [] });
    const c = draw();
    expect(attr(c, '[data-visit-total]', 'data-visit-total')).toBe('0');
    expect(q(c, '[data-visit-total]')!.textContent).not.toContain('·');
    expect(attr(c, '[data-card="visits"] [data-empty]', 'data-empty')).toBe('true');
    expect(q(c, '[data-block="sources"]')).toBeNull();
  });
  it('split segments follow the counts, tones go by position and Somewhere else is last and faintest', () => {
    const c = draw();
    const segs = all(c, '[data-block="sources"] [data-split] i');
    expect(segs.map(s => (s as HTMLElement).style.flexGrow)).toEqual(['12', '6', '4']);
    expect(segs.map(s => s.getAttribute('data-tone'))).toEqual(['0', '1', 'x']);
    expect(all(c, '[data-block="sources"] [data-share]').map(s => s.getAttribute('data-share'))).toEqual(['55', '27', '18']);
    expect(q(c, '[data-source-fine]')).not.toBeNull();
    expect([splitTone(0), splitTone(1), splitTone(2), splitTone(3), splitTone(0, true)]).toEqual(['0', '1', '2', 'x', 'x']);
    expect([sharePct(19, 43), sharePct(24, 43), sharePct(1, 0)]).toEqual([44, 56, 0]);
  });
});

describe('Brief 194 §4 Your posts', () => {
  it('three tiles: reached, engaged and the followers who saw a post', () => {
    const c = draw();
    expect(all(c, '[data-card="posts"] [data-tile]').map(t => t.getAttribute('data-tile'))).toEqual(['reached', 'engaged', 'followers-saw']);
    expect(attr(c, '[data-tiles]', 'data-count')).toBe('3');
    expect(attr(c, '[data-tile="reached"]', 'data-value')).toBe('65');
    expect(attr(c, '[data-tile="engaged"]', 'data-value')).toBe('4');
    expect(attr(c, '[data-tile="followers-saw"]', 'data-value')).toBe('65');
    expect(attr(c, '[data-tile="followers-saw"] [data-followers]', 'data-followers')).toBe('202');
  });
  it('two tiles when nobody follows the business', () => {
    h.followers = ok({ ...h.followers.data, followers: 0 });
    const c = draw();
    expect(all(c, '[data-card="posts"] [data-tile]').map(t => t.getAttribute('data-tile'))).toEqual(['reached', 'engaged']);
    expect(attr(c, '[data-tiles]', 'data-count')).toBe('2');
  });
  it('no tiles when nothing reached, or when the list reached nobody', () => {
    h.engagement = ok({ ...h.engagement.data, reached: 0, engaged: 0 });
    expect(q(draw(), '[data-tiles]')).toBeNull();
    cleanup(); seed();
    h.reach = ok({ period_days: 30, posts: [post('a', 0), post('b', 0), post('c', 0)], posts_in_period: 3, last_post: null });
    const c = draw();
    expect(attr(c, '[data-card="posts"]', 'data-title')).toBe('none');
    expect(q(c, '[data-tiles]')).toBeNull();
    expect(all(c, '[data-post-row] [data-bar]')).toHaveLength(0);
    expect(attr(c, '[data-card="posts"] [data-fine]', 'data-fine')).toBe('none');
  });
  it('a failed read drops only its own tiles, and nothing shows until engagement settles', () => {
    h.engagement = failed();
    expect(all(draw(), '[data-card="posts"] [data-tile]').map(t => t.getAttribute('data-tile'))).toEqual(['followers-saw']);
    cleanup(); seed(); h.followers = failed();
    expect(all(draw(), '[data-card="posts"] [data-tile]').map(t => t.getAttribute('data-tile'))).toEqual(['reached', 'engaged']);
    cleanup(); seed(); h.engagement = loading();
    expect(q(draw(), '[data-tiles]')).toBeNull();
  });
  it('the ratio rides on the engaged tile, and the change mark is gone', () => {
    const c = draw();
    expect(attr(c, '[data-tile="engaged"] [data-ratio]', 'data-ratio')).toBe('about');
    expect(attr(c, '[data-tile="engaged"] [data-ratio]', 'data-ratio-n')).toBe('16');
    expect(q(c, '[data-card="posts"] [data-change]')).toBeNull();
    expect([I.posts.ratioAbout, I.posts.ratioExact, I.posts.ratioHalf]).toEqual([', about 1 in {{n}}', ', 1 in {{n}}', ', more than half']);
    cleanup(); h.engagement = ok({ ...h.engagement.data, reached: 12, engaged: 1 });
    expect(attr(draw(), '[data-tile="engaged"] [data-ratio]', 'data-ratio')).toBe('none');
  });
  it('ratioOf keeps its rules: nothing under 20 reached or at 0, half, exact, about', () => {
    expect([ratioOf(5, 19), ratioOf(0, 40)]).toEqual([null, null]);
    expect(ratioOf(11, 20)).toEqual({ kind: 'half' });
    expect(ratioOf(10, 20)).toEqual({ kind: 'exact', n: 2 });
    expect(ratioOf(5, 20)).toEqual({ kind: 'exact', n: 4 });
    expect(ratioOf(6, 21)).toEqual({ kind: 'about', n: 4 });
    expect(ratioOf(4, 65)).toEqual({ kind: 'about', n: 16 });
  });
  it('a row written before the period says so, and the fine-print sentence is gone', () => {
    const c = draw();
    expect(all(c, '[data-post-row][data-older]').map(r => r.getAttribute('data-post-row'))).toEqual(['b', 'd']);
    expect(q(c, '[data-fine-older]')).toBeNull();
    expect(I.posts.olderPost).toBe('posted before this period');
    const now = Date.UTC(2026, 11, 14);
    expect([isOlderPost(new Date(now - 31 * DAY).toISOString(), 30, now), isOlderPost(new Date(now - 29 * DAY).toISOString(), 30, now)]).toEqual([true, false]);
  });
  it('never posted: its own title and line, no kicker right part, no list', () => {
    h.reach = ok({ period_days: 30, posts: [], posts_in_period: 0, last_post: null });
    const c = draw();
    expect(attr(c, '[data-card="posts"]', 'data-never')).toBe('true');
    expect(q(c, '[data-card="posts"] [data-line="never"]')).not.toBeNull();
    expect(q(c, '[data-kicker-right]')).toBeNull();
    expect(q(c, '[data-post-row]')).toBeNull();
    expect(I.posts.titleNever).toBe("You haven't posted yet");
  });
  it('no posts in the period but an earlier post: today\'s title with the last-post line', () => {
    h.reach = ok({ period_days: 30, posts: [], posts_in_period: 0, last_post: { post_id: 'z', created_at: iso(60), reached: 12 } });
    const c = draw();
    expect(q(c, '[data-card="posts"]')!.hasAttribute('data-never')).toBe(false);
    expect(attr(c, '[data-card="posts"] [data-last-reached]', 'data-last-reached')).toBe('12');
    expect(q(c, '[data-line="never"]')).toBeNull();
  });
  it('rows keep rank, count and a bar relative to the first row, folded at four', () => {
    const c = draw();
    expect(all(c, '[data-post-row]')).toHaveLength(4);
    expect(all(c, '[data-post-row] [data-bar]').map(width)).toEqual(['100%', `${(24 / 56) * 100}%`, '25%', `${(12 / 56) * 100}%`]);
    fireEvent.click(q(c, '[data-fold-toggle]')!);
    expect(all(c, '[data-post-row]')).toHaveLength(6);
    expect(attr(c, '[data-fold]', 'data-fold')).toBe('open');
    expect(q(c, '[data-post-row="f"] [data-empty-preview]')).not.toBeNull();
    fireEvent.click(q(c, '[data-post-row="a"]')!);
    expect(h.navigate).toHaveBeenCalledWith('/post/a');
  });
  it('the reached fine print carries the likes-and-comments sentence', () => {
    expect(attr(draw(), '[data-card="posts"] [data-fine]', 'data-fine')).toBe('reached');
    expect(I.posts.fineReached).toBe("A golfer counts once per post, on the day it first reached their screen. Likes and comments are every one the post has had. Your own team isn't counted.");
  });
});

describe('Brief 194 §5 Your followers', () => {
  it('the one total is the followers read\'s followers, the team left out', () => {
    const c = draw();
    expect(attr(c, '[data-card="followers"] [data-total]', 'data-total')).toBe('202');
    expect(c.textContent).not.toContain('205');
    expect(attr(c, '[data-card="followers"] [data-change]', 'data-change-text')).toBe('+209%');
    expect(q(c, '[data-card="followers"] [data-inset]')).toBeNull();
    expect(I.followersCard.kicker).toBe('Your followers');
  });
  it('no followers: title and one line, nothing else', () => {
    h.followers = ok({ ...h.followers.data, followers: 0, new: 0, prev: 0, last_new_at: null });
    const c = draw();
    expect(attr(c, '[data-card="followers"]', 'data-state')).toBe('none');
    expect(q(c, '[data-card="followers"] [data-total]')).toBeNull();
    expect(q(c, '[data-card="followers"] [data-line="none"]')).not.toBeNull();
    expect(q(c, '[data-block="who"]')).toBeNull();
  });
  it('Who they are, ready: two tiles, bands and regions with Elsewhere last', () => {
    const c = draw();
    expect(attr(c, '[data-block="who"]', 'data-state')).toBe('ready');
    expect(all(c, '[data-block="who"] [data-tile]').map(t => [t.getAttribute('data-tile'), t.getAttribute('data-value')])).toEqual([['handicap', '80'], ['median', '8.1']]);
    expect(all(c, '[data-rows="bands"] [data-band]')).toHaveLength(4);
    expect(all(c, '[data-rows="regions"] [data-region]').map(r => r.getAttribute('data-region'))).toEqual(['Kent', 'Hertfordshire', 'elsewhere']);
    expect(width(q(c, '[data-region="elsewhere"] [data-bar]'))).toBe(`${(47 / 60) * 100}%`);
    expect(q(c, '[data-block="who"] [data-title]')).toBeNull();
    expect(attr(c, '[data-block="who"] [data-fine]', 'data-fine')).toBe('who');
  });
  it('the bands block needs two or more bands, and Elsewhere is omitted at 0', () => {
    h.audience = ok({ ...h.audience.data, bands: [{ from: 6, to: 12, count: 10 }], elsewhere: 0 });
    const c = draw();
    expect(q(c, '[data-rows="bands"]')).toBeNull();
    expect(all(c, '[data-rows="regions"] [data-region]').map(r => r.getAttribute('data-region'))).toEqual(['Kent', 'Hertfordshire']);
    expect(all(c, '[data-block="who"] [data-tile]')).toHaveLength(2);
  });
  it('not_enough: the wait panel with real progress to 10', () => {
    h.audience = ok({ followers_total: 23, with_handicap: 6, state: 'not_enough', median: null, bands: [], regions: [], elsewhere: null });
    const c = draw();
    expect(attr(c, '[data-block="who"]', 'data-state')).toBe('not_enough');
    expect(width(q(c, '[data-progress]'))).toBe('60%');
    expect(q(c, '[data-block="who"] [data-tile]')).toBeNull();
    expect(attr(c, '[data-block="who"] [data-fine]', 'data-fine')).toBe('not-affected');
  });
  it('absent when the audience read fails or says none; the card still draws', () => {
    h.audience = failed();
    expect(q(draw(), '[data-block="who"]')).toBeNull();
    cleanup(); h.audience = ok({ followers_total: 0, with_handicap: 0, state: 'none', median: null, bands: [], regions: [], elsewhere: null });
    const c = draw();
    expect(q(c, '[data-block="who"]')).toBeNull();
    expect(attr(c, '[data-card="followers"]', 'data-state')).toBe('ready');
  });
});

describe('Brief 194 §6 Reviews', () => {
  it('the score row: the average beside "out of 10" and the new reviews in the period', () => {
    const c = draw();
    expect(q(c, '[data-score-row] [data-avg]')!.textContent).toBe('8.4');
    expect(attr(c, '[data-score-row] [data-new]', 'data-new')).toBe('many');
    expect([I.reviewsCard.outOf, I.reviewsCard.scoreNewMany, I.reviewsCard.scoreNewOne, I.reviewsCard.scoreNewNone]).toEqual([
      'out of 10', '{{n}} new in the last {{days}} days, averaging {{avg}}.', '1 new in the last {{days}} days, scoring {{avg}}.', 'No new reviews in the last {{days}} days.',
    ]);
    cleanup(); h.reviews = ok({ ...h.reviews.data, new_count: 1 });
    expect(attr(draw(), '[data-score-row] [data-new]', 'data-new')).toBe('one');
    cleanup(); h.reviews = ok({ ...h.reviews.data, new_count: 0, new_avg: null });
    expect(attr(draw(), '[data-score-row] [data-new]', 'data-new')).toBe('none');
  });
  it('the rank line shows for one ranked course only', () => {
    expect(q(draw(), '[data-rank-line]')).toBeNull();
    cleanup(); h.reviews = ok({ ...h.reviews.data, courses: [{ course_id: 'one', name: 'Westerham Golf Club', reviews: 14, avg: 8.6, rank: 3, rank_of: 41, county: 'Kent' }] });
    const c = draw();
    expect(q(c, '[data-rank-line]')).not.toBeNull();
    expect(q(c, '[data-card="reviews"] [data-courses]')).toBeNull();
  });
  it('two or more courses list each with its average and rank', () => {
    const c = draw();
    expect(all(c, '[data-card="reviews"] [data-course]').map(r => r.getAttribute('data-course'))).toEqual(['east', 'west']);
    expect(all(c, '[data-card="reviews"] [data-course-rank]').map(r => r.getAttribute('data-course-rank'))).toEqual(['no', 'yes']);
    expect(all(c, '[data-course-avg]').map(r => r.textContent)).toEqual(['8.5', '8.2']);
  });
  it('score bars run on a 5–10 scale and the lowest is marked', () => {
    const c = draw();
    expect(all(c, '[data-scores] [data-score]').map(r => r.getAttribute('data-score'))).toEqual(['design', 'condition', 'facilities', 'clubhouse']);
    expect(all(c, '[data-scores] [data-bar]').map(b => Math.round(Number.parseFloat(width(b)!)))).toEqual([62, 68, 72, 78]);
    expect(all(c, '[data-scores] [data-low]').map(r => r.getAttribute('data-score'))).toEqual(['design']);
    expect(all(c, '[data-scores] [data-lowest="yes"]')).toHaveLength(1);
    expect(attr(c, '[data-lowest-sentence]', 'data-lowest-sentence')).toBe('design');
    expect([scoreFillPct(4), scoreFillPct(5), scoreFillPct(7.5), scoreFillPct(10)]).toEqual([0, 0, 50, 100]);
    expect(I.reviewsCard.lowest).toBe('<b>{{score}} is your lowest,</b> {{gap}} below {{highest}}.');
  });
  it('Reply for a manager with unreplied reviews; See reviews otherwise', () => {
    const c = draw();
    expect(attr(c, '[data-reply-action]', 'data-reply-action')).toBe('reply');
    expect(q(c, '[data-reply-action]')!.hasAttribute('data-solid')).toBe(true);
    fireEvent.click(q(c, '[data-reply-action]')!);
    expect(h.navigate).toHaveBeenCalledWith('/business/biz/reviews?filter=unreplied');
    cleanup(); h.reviews = ok({ ...h.reviews.data, unreplied: 0 });
    const d = draw();
    expect(attr(d, '[data-reply-action]', 'data-reply-action')).toBe('see');
    expect(q(d, '[data-reply-action]')!.hasAttribute('data-solid')).toBe(false);
  });
  it('empty: title and line only', () => {
    h.reviews = ok({ ...h.reviews.data, total: 0 });
    const c = draw();
    expect(attr(c, '[data-card="reviews"]', 'data-state')).toBe('empty');
    expect(q(c, '[data-score-row]')).toBeNull();
    expect(q(c, '[data-reply-action]')).toBeNull();
  });
});

describe('Brief 194 §7 On the course', () => {
  it('the split: members and visitors always, no-home-club only above 0, with shares', () => {
    const c = draw();
    expect(all(c, '[data-card="course"] [data-legend]').map(r => [r.getAttribute('data-legend'), r.getAttribute('data-count')])).toEqual([['member', '147'], ['visitor', '1'], ['unknown', '4']]);
    expect(all(c, '[data-card="course"] [data-share]').map(s => s.getAttribute('data-share'))).toEqual(['97', '1', '2']);
    expect(all(c, '[data-card="course"] [data-split] i').map(s => s.getAttribute('data-tone'))).toEqual(['0', '1', '2']);
    cleanup(); h.course = ok({ ...h.course.data, rounds: 147, member_rounds: 147, visitor_rounds: 0, unknown_rounds: 0 });
    const d = draw();
    expect(all(d, '[data-card="course"] [data-legend]').map(r => r.getAttribute('data-legend'))).toEqual(['member', 'visitor']);
    expect(all(d, '[data-card="course"] [data-split] i').map(s => s.getAttribute('data-segment'))).toEqual(['member']);
  });
  it('By course needs two or more courses, drawn as bars', () => {
    const c = draw();
    expect(all(c, '[data-card="course"] [data-courses] [data-course]')).toHaveLength(2);
    expect(all(c, '[data-card="course"] [data-courses] [data-bar]').map(width)).toEqual(['100%', `${(47 / 105) * 100}%`]);
    expect(I.courseCard.coursesKicker).toBe('By course');
    cleanup(); h.course = ok({ ...h.course.data, courses: [h.course.data.courses[0]] });
    expect(q(draw(), '[data-card="course"] [data-courses]')).toBeNull();
  });
  it('the kicker stands alone, the title carries its change, regions only when returned', () => {
    const c = draw();
    expect(all(c, '[data-card="course"] .insights-visits-kicker span')).toHaveLength(1);
    expect(attr(c, '[data-card="course"] [data-change]', 'data-change-text')).toBe('48% fewer');
    expect(q(c, '[data-regions]')).toBeNull();
    cleanup(); h.course = ok({ ...h.course.data, visitors: 15, repeat_visitors: 3, regions: [{ region: 'Kent', count: 7 }, { region: 'Surrey', count: 5 }], elsewhere: 3 });
    const d = draw();
    expect(all(d, '[data-regions] [data-region]')).toHaveLength(3);
    expect(q(d, '[data-regions] [data-region]:last-child')!.hasAttribute('data-elsewhere')).toBe(true);
    expect(attr(d, '[data-visitors]', 'data-visitors')).toBe('15');
  });
  it('empty: title, the last round, the link and the fine print', () => {
    h.course = ok({ ...h.course.data, rounds: 0, prev_rounds: 0 });
    const c = draw();
    expect(attr(c, '[data-card="course"]', 'data-state')).toBe('empty');
    expect(q(c, '[data-last-round]')).not.toBeNull();
    expect(q(c, '[data-card="course"] [data-split]')).toBeNull();
    fireEvent.click(q(c, '[data-course-link]')!);
    expect(h.navigate).toHaveBeenCalledWith('/business/biz/course');
  });
});

describe('Brief 194 §8 the one post button', () => {
  const none = { period_days: 30, saw: { value: 0, prev: 0 }, opened: { value: 0, prev: 0, visits: 0 }, followed: { value: 0, prev: 0, total: 0 }, tapped: { value: 0, prev: 0 }, top_post: null };
  const noPosts = { period_days: 30, posts: [], posts_in_period: 0, last_post: null };
  const buttons = (c: Element) => all(c, '[data-post-button]').map(b => b.getAttribute('data-post-button'));
  it('nobody saw you: Post as under the funnel, and none in Your posts', () => {
    h.funnel = ok(none); h.reach = ok(noPosts);
    const c = draw();
    expect(buttons(c)).toEqual(['post-as']);
    fireEvent.click(q(c, '[data-post-button]')!);
    expect(h.studio).toHaveBeenCalledWith({ actorType: 'business', actorId: 'biz' });
  });
  it('seen, but no posts in the period: Write a post in Your posts', () => {
    h.reach = ok(noPosts);
    const c = draw();
    expect(buttons(c)).toEqual(['write']);
    expect(q(c, '[data-card="posts"] [data-post-button="write"]')).not.toBeNull();
    fireEvent.click(q(c, '[data-post-button]')!);
    expect(h.studio).toHaveBeenCalledWith({ actorType: 'business', actorId: 'biz' });
  });
  it('seen, with posts: no post button at all', () => {
    expect(buttons(draw())).toEqual([]);
  });
  it.each(['owner', 'admin', 'editor'])('%s may post', role => {
    h.membership = { data: { role, canViewInsights: true, canManage: role !== 'editor' }, isLoading: false, isFetched: true };
    h.funnel = ok(none);
    expect(buttons(draw())).toEqual(['post-as']);
  });
  it('an analyst sees neither button, and See reviews in place of Reply', () => {
    h.membership = { data: { role: 'analyst', canViewInsights: true, canManage: false }, isLoading: false, isFetched: true };
    h.funnel = ok(none); h.reach = ok(noPosts);
    const c = draw();
    expect(buttons(c)).toEqual([]);
    expect(attr(c, '[data-reply-action]', 'data-reply-action')).toBe('see');
    cleanup(); h.funnel = ok({ ...none, saw: { value: 4, prev: 0 } });
    expect(buttons(draw())).toEqual([]);
  });
  it('Write a post waits for the funnel, so two buttons can never show', () => {
    h.funnel = loading(); h.reach = ok(noPosts);
    expect(buttons(draw())).toEqual([]);
  });
});

describe('Brief 194 §9 loading and failed reads', () => {
  const shapes = (c: Element, sel: string) => all(c, `${sel} [data-sk]`).map(el => { const s = (el as HTMLElement).style; return [s.width, s.height, s.marginTop]; });
  it('first load draws the mock shapes', () => {
    h.business = { data: undefined, isLoading: true };
    const c = draw();
    expect(shapes(c, '[data-sk-hero]')).toEqual([['80%', '24px', '0px'], ['55%', '24px', '8px'], ['45%', '12px', '12px']]);
    expect(shapes(c, '[data-sk-card="funnel"]')).toEqual([['40%', '10px', '0px'], ['100%', '34px', '16px'], ['100%', '34px', '16px'], ['100%', '34px', '16px'], ['100%', '34px', '16px']]);
    expect(shapes(c, '[data-sk-card="visits"]')).toEqual([['40%', '10px', '0px'], ['100%', '110px', '16px']]);
    expect(q(c, '[data-card]')).toBeNull();
    expect(rule('.ins-sk')).toMatch(/background: var\(--team-hairline\); border-radius: 8px/);
  });
  it('still loading while the membership read has not settled', () => {
    h.membership = { data: undefined, isLoading: false, isFetched: false };
    expect(q(draw(), '[data-insights-loading]')).not.toBeNull();
  });
  it.each([
    ['funnel', '[data-card="funnel"]'], ['reach', '[data-card="posts"]'], ['followers', '[data-card="followers"]'],
    ['reviews', '[data-card="reviews"]'], ['course', '[data-card="course"]'], ['insights', '[data-card="visits"]'],
  ] as const)('a failed %s read draws no card for it and leaves the rest', (read, sel) => {
    (h as any)[read] = failed();
    const c = draw();
    expect(q(c, sel)).toBeNull();
    expect(all(c, '[data-card]').length).toBeGreaterThanOrEqual(4);
  });
});
