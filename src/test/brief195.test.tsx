/** Brief 195 — split-bar shares total 100 (largest remainder) and the course
 * link row sits flush. Harness copied from brief194.test.tsx: the page drawn
 * whole with only its reads mocked; assertions on data attributes. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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
import { sharePct, splitShares } from '@/components/business/insights/insightsUi';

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
const css = readFileSync('src/index.css', 'utf8');
const rule = (selector: string) => {
  const at = css.indexOf(`\n${selector} {`);
  return at < 0 ? '' : css.slice(at, css.indexOf('}', at));
};

beforeEach(() => { vi.clearAllMocks(); seed(); });
afterEach(cleanup);
const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);
const shares = (c: Element, sel: string) => all(c, `${sel} [data-share]`).map(s => s.getAttribute('data-share'));
const printed = (c: Element, sel: string) => all(c, `${sel} [data-share]`).map(s => s.textContent);

describe('Brief 195 §1 splitShares (largest remainder)', () => {
  it('9 and 15 of 24 read 38 and 62', () => { expect(splitShares([9, 15])).toEqual([38, 62]); });
  it('1, 1, 1 of 3 read 34, 33, 33: a tie goes to the earlier row', () => { expect(splitShares([1, 1, 1])).toEqual([34, 33, 33]); });
  it('2 and 1 of 3 read 67 and 33', () => { expect(splitShares([2, 1])).toEqual([67, 33]); });
  it('a single row reads 100', () => { expect(splitShares([7])).toEqual([100]); });
  it('total 0: every row is 0', () => {
    expect(splitShares([0, 0, 0])).toEqual([0, 0, 0]);
    expect(splitShares([0])).toEqual([0]);
    expect(splitShares([])).toEqual([]);
  });
  it('any split of 1 to 6 rows of random counts totals exactly 100', () => {
    let seedN = 195;
    const rnd = () => { seedN = (seedN * 1103515245 + 12345) & 0x7fffffff; return seedN; };
    for (let run = 0; run < 3000; run += 1) {
      const counts = Array.from({ length: 1 + (rnd() % 6) }, () => rnd() % (run % 3 === 0 ? 4 : 500));
      const out = splitShares(counts);
      const total = sum(counts);
      expect(out).toHaveLength(counts.length);
      expect(sum(out), JSON.stringify(counts)).toBe(total > 0 ? 100 : 0);
      out.forEach((v, i) => {
        expect(Number.isInteger(v)).toBe(true);
        // Never further than one point from the exact share.
        if (total > 0) expect(Math.abs(v - (counts[i] * 100) / total)).toBeLessThan(1);
      });
    }
  });
  it('sharePct stays as the single-value rounding', () => { expect([sharePct(9, 24), sharePct(15, 24), sharePct(1, 0)]).toEqual([38, 63, 0]); });
});

describe('Brief 195 §1 the two split bars render the largest-remainder values', () => {
  it('How they found you: Search 9 and Somewhere else 15 read 38% and 62%', () => {
    h.insights = ok({ ...h.insights.data, sources: [{ source: 'search', count: 9 }, { source: 'direct', count: 15 }] });
    const c = draw();
    expect(all(c, '[data-block="sources"] [data-source]').map(el => [el.getAttribute('data-source'), el.getAttribute('data-count')])).toEqual([['search', '9'], ['other', '15']]);
    expect(shares(c, '[data-block="sources"]')).toEqual(['38', '62']);
    expect(printed(c, '[data-block="sources"]')).toEqual(['38%', '62%']);
  });
  it('How they found you: three even sources read 34, 33, 33', () => {
    h.insights = ok({ ...h.insights.data, sources: [{ source: 'search', count: 1 }, { source: 'feed', count: 1 }, { source: 'direct', count: 1 }] });
    expect(shares(draw(), '[data-block="sources"]')).toEqual(['34', '33', '33']);
  });
  it('On the course: members, visitors and no home club total 100', () => {
    const c = draw();
    expect(all(c, '[data-card="course"] [data-legend]').map(r => r.getAttribute('data-count'))).toEqual(['147', '1', '4']);
    expect(shares(c, '[data-card="course"]')).toEqual(['97', '1', '2']);
    expect(printed(c, '[data-card="course"]')).toEqual(['97%', '1%', '2%']);
  });
  it('On the course: 2 member and 1 visitor rounds read 67 and 33', () => {
    h.course = ok({ ...h.course.data, rounds: 3, member_rounds: 2, visitor_rounds: 1, unknown_rounds: 0 });
    expect(shares(draw(), '[data-card="course"]')).toEqual(['67', '33']);
  });
});

describe('Brief 195 §2 the course link row sits flush', () => {
  it('.ins-linkr has padding 12px 0 0 and no other padding', () => {
    const r = rule('.ins-linkr');
    expect(r).toMatch(/[{;] ?padding: 12px 0 0;/);
    expect(r.match(/padding/g)).toHaveLength(1);
  });
  it('the link row is still drawn in the course card', () => {
    expect(q(draw(), '[data-card="course"] button.ins-linkr[data-course-link]')).not.toBeNull();
  });
});
