/**
 * Brief 192 — Insights page fixes, part one. The i18n mock returns
 * defaultValue or '' so these assert structure (data attributes, the keys and
 * counts passed), never translated words.
 */
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const calls: { key: string; o?: Record<string, unknown> }[] = [];
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => { calls.push({ key: _k, o: o as Record<string, unknown> }); return o?.defaultValue ?? ''; } }) }));
const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import { InsightsFunnel } from '@/components/business/insights/InsightsFunnel';
import { InsightsVisitsCards } from '@/components/business/insights/InsightsVisitsSection';
import { InsightsAudienceSection } from '@/components/business/insights/InsightsAudienceSection';
import { InsightsPostsSection } from '@/components/business/insights/InsightsPostsSection';
import { InsightsCourseSection } from '@/components/business/insights/InsightsCourseSection';
import type { BusinessInsightsFunnel } from '@/hooks/useBusinessInsightsFunnel';
import type { BusinessInsights } from '@/hooks/useBusinessInsights';
import type { BusinessAudience, AudienceBand } from '@/hooks/useBusinessAudience';
import type { PostReachRow } from '@/hooks/useBusinessPostReach';
import en from '@/locales/en/common.json';

const last = (key: string) => [...calls].reverse().find(c => c.key === `business.insights.${key}`);
const used = (key: string) => calls.some(c => c.key === `business.insights.${key}`);
const withClient = (ui: React.ReactElement) =>
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);

beforeEach(() => { rpc.mockReset(); calls.length = 0; });

describe('Brief 192 §1 headline', () => {
  const mk = (saw: number, opened: number, followed: number, tapped: number): BusinessInsightsFunnel => ({
    period_days: 30,
    saw: { value: saw, prev: 0 },
    opened: { value: opened, prev: 0, visits: opened },
    followed: { value: followed, prev: 0, total: followed },
    tapped: { value: tapped, prev: 0 },
    top_post: { post_id: 'p1', preview: 'A post', reached: 9 },
  });
  const funnel = (f: BusinessInsightsFunnel, canPost = true) =>
    render(<InsightsFunnel funnel={f} businessName="Sundridge Park Golf Club" days={30} canPost={canPost} onPost={() => {}} />).container;

  it('all four at 0 is the none variant on both lines', () => {
    const c = funnel(mk(0, 0, 0, 0));
    expect(c.querySelectorAll('[data-variant="none"]')).toHaveLength(2);
    expect(c.querySelector('[data-variant="opened"], [data-variant="acted"], [data-variant="saw"]')).toBeNull();
    expect(used('funnel.headNone')).toBe(true);
    expect(used('funnel.subNone')).toBe(true);
  });
  it('saw 0 / opened 7 / followed 11 / tapped 1 leads with the 7 who opened', () => {
    const c = funnel(mk(0, 7, 11, 1));
    const head = c.querySelector('[data-headline] [data-variant="opened"]')!;
    expect(head.getAttribute('data-count')).toBe('7');
    expect(last('funnel.headOpenedOnly')?.o).toMatchObject({ count: 7, n: '7' });
    expect(c.querySelector('[data-variant="none"]')).toBeNull();
    expect(c.querySelector('[data-variant="saw"]')).toBeNull();
    expect(c.querySelector('[data-top-post]')).toBeNull();
    expect(used('funnel.headNone')).toBe(false);
    expect(used('funnel.subNone')).toBe(false);
    expect(used('funnel.subTopPost')).toBe(false);
    expect(last('funnel.subPeriod')?.o).toMatchObject({ days: 30 });
  });
  it('one opener passes the singular count', () => {
    funnel(mk(0, 1, 0, 0));
    expect(last('funnel.headOpenedOnly')?.o).toMatchObject({ count: 1, n: '1' });
  });
  it('saw 0 / opened 0 / followed 2 / tapped 1 leads with the 3 who acted', () => {
    const c = funnel(mk(0, 0, 2, 1));
    const head = c.querySelector('[data-headline] [data-variant="acted"]')!;
    expect(head.getAttribute('data-count')).toBe('3');
    expect(last('funnel.headActedOnly')?.o).toMatchObject({ count: 3, n: '3' });
    expect(c.querySelector('[data-variant="none"], [data-variant="opened"]')).toBeNull();
    expect(c.querySelector('[data-top-post]')).toBeNull();
    expect(used('funnel.subNone')).toBe(false);
    expect(used('funnel.subPeriod')).toBe(true);
  });
  it('tapped alone counts as acted', () => {
    const c = funnel(mk(0, 0, 0, 1));
    expect(c.querySelector('[data-variant="acted"]')!.getAttribute('data-count')).toBe('1');
  });
  it('saw above 0 keeps the saw variant, the opened clause and the top post', () => {
    const c = funnel(mk(40, 7, 11, 1));
    expect(c.querySelector('[data-variant="saw"]')!.getAttribute('data-count')).toBe('40');
    expect(c.querySelector('[data-opened]')!.getAttribute('data-opened')).toBe('7');
    expect(c.querySelector('[data-top-post]')).not.toBeNull();
    expect(c.querySelector('[data-variant="none"], [data-variant="opened"], [data-variant="acted"]')).toBeNull();
  });
  it('the Post as button still shows for saw 0 with opened above 0, and never for an analyst', () => {
    expect(funnel(mk(0, 7, 11, 1)).querySelector('[data-cta="post-as-business"]')).not.toBeNull();
    expect(funnel(mk(0, 7, 11, 1), false).querySelector('[data-cta="post-as-business"]')).toBeNull();
    expect(funnel(mk(40, 7, 11, 1)).querySelector('[data-cta="post-as-business"]')).toBeNull();
  });
  it('the new headline copy exists in both plural forms', () => {
    const f = (en as any).business.insights.funnel;
    expect(f.headOpenedOnly_one).toBe('{{n}} golfer opened your profile.');
    expect(f.headOpenedOnly_other).toBe('{{n}} golfers opened your profile.');
    expect(f.headActedOnly_one).toBe('{{n}} golfer followed or tapped through.');
    expect(f.headActedOnly_other).toBe('{{n}} golfers followed or tapped through.');
  });
});

describe('Brief 192 §2 visits legend', () => {
  const series = Array.from({ length: 31 }, (_, i) => ({ day: new Date(Date.UTC(2026, 9, 25 - 30 + i)).toISOString().slice(0, 10), total: i, unique: 1 }));
  const insights: BusinessInsights = { headline: { profile_views: { value: 9, prev: 0 }, unique_visitors: { value: 3, prev: 0 }, directory_impressions: { value: 0, prev: 0 }, click_outs: { value: 0, prev: 0 }, message_clicks: { value: 0, prev: 0 }, new_followers: { value: 0, prev: 0 }, total_followers: 0 }, visits_series: series, followers_series: [], sources: [], content: [] };
  const funnel: BusinessInsightsFunnel = { period_days: 30, saw: { value: 20, prev: 0 }, opened: { value: 3, visits: 9, prev: 0 }, followed: { value: 0, total: 0, prev: 0 }, tapped: { value: 0, prev: 0 }, top_post: null };
  const cards = (dates: string[]) => render(<InsightsVisitsCards insights={insights} funnel={funnel} dates={dates} days={30} />).container;

  it('no posted days: the legend row and the visits item stay, the posts item is absent', () => {
    const c = cards([]);
    expect(c.querySelector('.insights-visits-legend')).not.toBeNull();
    expect(c.querySelector('.insights-visits-legend [data-legend="visits"] .insights-visits-square')).not.toBeNull();
    expect(c.querySelector('[data-legend="posts"]')).toBeNull();
    expect(c.querySelector('.insights-visits-ring')).toBeNull();
    expect(used('visits.legendPosts')).toBe(false);
  });
  it('one posted day inside the chart: the posts item is present with its ring', () => {
    const c = cards(['2026-10-13T10:00:00Z']);
    expect(c.querySelector('[data-day="2026-10-13"] [data-posts="1"]')).not.toBeNull();
    expect(c.querySelector('.insights-visits-legend [data-legend="posts"] .insights-visits-ring')).not.toBeNull();
    expect(c.querySelector('[data-legend="visits"]')).not.toBeNull();
  });
  it('a post dated outside the chart draws no ring and no posts item', () => {
    expect(cards(['2025-01-01T10:00:00Z']).querySelector('[data-legend="posts"]')).toBeNull();
  });
});

describe('Brief 192 §3 and §4 Your golfers', () => {
  const audience = (bands: AudienceBand[], with_handicap: number): BusinessAudience => ({
    followers_total: 120, with_handicap, state: 'ready', median: 13.8, bands,
    regions: [{ region: 'Kent', count: 9 }], elsewhere: 6,
  });
  const card = async (a: BusinessAudience) => {
    rpc.mockResolvedValue({ data: a, error: null });
    const { container } = withClient(<InsightsAudienceSection businessId="b1" />);
    await waitFor(() => expect(container.querySelector('[data-title]')).not.toBeNull());
    return container;
  };
  const b = (from: number, to: number, count: number): AudienceBand => ({ from, to, count });

  it('29/26/18/7 of 80 is the biggest group, not most', async () => {
    const c = await card(audience([b(0, 0, 29), b(1, 1, 26), b(2, 2, 18), b(3, 3, 7)], 80));
    const title = c.querySelector('[data-title]')!;
    expect(title.getAttribute('data-title')).toBe('biggest');
    expect(title.getAttribute('data-band')).toBe('Plus to 5');
    expect(last('golfers.titleBiggest')?.o).toMatchObject({ band: 'plus to 5' });
    expect(used('golfers.titleMost')).toBe(false);
  });
  it('30/10/5 of 45 is most', async () => {
    const c = await card(audience([b(0, 0, 30), b(1, 1, 10), b(2, 3, 5)], 45));
    expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('most');
    expect(last('golfers.titleMost')?.o).toMatchObject({ band: 'plus to 5' });
    expect(used('golfers.titleBiggest')).toBe(false);
  });
  it('exactly half (13 of 26) is the biggest group', async () => {
    const c = await card(audience([b(0, 1, 13), b(2, 2, 8), b(3, 3, 5)], 26));
    expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('biggest');
    expect(c.querySelector('[data-title]')!.getAttribute('data-band')).toBe('Plus to 12');
  });
  it('one more than half (14 of 27) is most', async () => {
    const c = await card(audience([b(0, 1, 14), b(2, 2, 8), b(3, 3, 5)], 27));
    expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('most');
  });
  it('the new title copy exists', () => {
    expect((en as any).business.insights.golfers.titleBiggest).toBe('The biggest group plays off {{band}}');
  });
  it('one band: no Their handicaps kicker or rows; title, tiles, regions and fine print stay', async () => {
    const c = await card(audience([b(0, 3, 10)], 10));
    expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('one-band');
    expect(c.querySelector('[data-rows="bands"]')).toBeNull();
    expect(used('golfers.handicapsKicker')).toBe(false);
    expect(c.querySelectorAll('.insights-audience-sub')).toHaveLength(1);
    expect(c.querySelectorAll('[data-tile]')).toHaveLength(2);
    expect(c.querySelectorAll('[data-rows="regions"] .insights-audience-row')).toHaveLength(2);
    expect(c.querySelector('.insights-audience-fine')).not.toBeNull();
  });
  it('three bands: the kicker and every band row render', async () => {
    const c = await card(audience([b(0, 0, 30), b(1, 1, 10), b(2, 3, 5)], 45));
    expect(c.querySelectorAll('[data-rows="bands"] .insights-audience-row')).toHaveLength(3);
    expect(used('golfers.handicapsKicker')).toBe(true);
    expect(c.querySelectorAll('.insights-audience-sub')).toHaveLength(2);
  });
  it('two bands still render their rows', async () => {
    const c = await card(audience([b(0, 1, 6), b(2, 3, 5)], 11));
    expect(c.querySelectorAll('[data-rows="bands"] .insights-audience-row')).toHaveLength(2);
  });
});

describe('Brief 192 §5 Your posts fine print', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const row = (id: string, reached: number, daysAgo: number): PostReachRow => ({
    post_id: id, preview: `Post ${id}`, created_at: new Date(Date.now() - daysAgo * DAY).toISOString(), reached, not_following: 0, likes: 0, comments: 0,
  });
  const card = async (posts: PostReachRow[], days = 30, last_post: unknown = null) => {
    rpc.mockResolvedValue({ data: { period_days: days, posts, last_post }, error: null });
    const { container } = withClient(<InsightsPostsSection businessId="b1" days={days} canPost onPost={() => {}} onOpen={() => {}} />);
    await waitFor(() => expect(container.querySelector('[data-card="posts"]')).not.toBeNull());
    return container;
  };

  it('a row older than the period adds the second sentence inside the same paragraph', async () => {
    const c = await card([row('a', 9, 3), row('b', 4, 50)]);
    const fine = c.querySelector('.insights-posts-fine')!;
    expect(fine.getAttribute('data-fine')).toBe('reached');
    expect(fine.querySelector('[data-fine-older]')).not.toBeNull();
    expect(c.querySelectorAll('[data-fine-older]')).toHaveLength(1);
    expect(last('posts.fineOlder')?.o).toMatchObject({ days: 30 });
  });
  it('every row inside the period: absent', async () => {
    const c = await card([row('a', 9, 3), row('b', 4, 29)]);
    expect(c.querySelector('[data-fine="reached"]')).not.toBeNull();
    expect(c.querySelector('[data-fine-older]')).toBeNull();
    expect(used('posts.fineOlder')).toBe(false);
  });
  it('the period is the picker: 10 days old is older in a 7-day view', async () => {
    const c = await card([row('a', 9, 10)], 7);
    expect(c.querySelector('[data-fine-older]')).not.toBeNull();
    expect(last('posts.fineOlder')?.o).toMatchObject({ days: 7 });
  });
  it('the "none" state never shows it, even with an older row', async () => {
    const c = await card([row('a', 0, 50)]);
    expect(c.querySelector('[data-fine="none"]')).not.toBeNull();
    expect(c.querySelector('[data-fine-older]')).toBeNull();
  });
  it('the "nothing" state has no fine print at all', async () => {
    const c = await card([], 30, { post_id: 'z', created_at: new Date(Date.now() - 50 * DAY).toISOString(), reached: 3 });
    expect(c.querySelector('[data-title="nothing"]')).not.toBeNull();
    expect(c.querySelector('[data-fine-older]')).toBeNull();
  });
  it('the new fine print copy exists', () => {
    expect((en as any).business.insights.posts.fineOlder).toBe('Older posts are included when they reached golfers in the last {{days}} days.');
  });
});

describe('Brief 192 §6 On the course', () => {
  const base = { available: true, period_days: 90, rounds: 152, prev_rounds: 152, golfers: 40, member_rounds: 151, visitor_rounds: 1, unknown_rounds: 0, visitors: 1, repeat_visitors: 0, courses: [], regions: null, elsewhere: null, last_round: null };
  const card = async (o: Record<string, unknown> = {}) => {
    rpc.mockResolvedValue({ data: { ...base, ...o }, error: null });
    const { container } = withClient(<InsightsCourseSection businessId="b1" businessName="Sundridge Park Golf Club" days={90} onNavigate={() => {}} />);
    await waitFor(() => expect(container.querySelector('[data-card="course"]')).not.toBeNull());
    return container;
  };

  it('the kicker is one label with no rounds count', async () => {
    const c = await card();
    expect(c.querySelector('[data-total]')).toBeNull();
    expect(c.querySelector('.insights-course-kicker')!.children).toHaveLength(1);
    expect(used('courseCard.rounds')).toBe(false);
    expect(c.querySelector('[data-title="rounds"]')).not.toBeNull();
    expect(last('courseCard.title')?.o).toMatchObject({ count: 152, n: '152' });
  });
  it('visitors 1 / visitor_rounds 1 / repeat 0: no visitor note', async () => {
    const c = await card();
    expect(c.querySelector('[data-visitors]')).toBeNull();
    expect(used('courseCard.visitorNote')).toBe(false);
    expect(c.querySelector('[data-rounds="visitor"]')!.textContent).toBe('1');
  });
  it('visitors 1 / visitor_rounds 1 / repeat 1: the note and its repeat clause show', async () => {
    const c = await card({ repeat_visitors: 1 });
    expect(c.querySelector('[data-visitors="1"]')).not.toBeNull();
    expect(c.querySelector('[data-repeat="1"]')).not.toBeNull();
  });
  it('visitors 4 / visitor_rounds 6: the note shows', async () => {
    const c = await card({ visitors: 4, visitor_rounds: 6 });
    expect(c.querySelector('[data-visitors="4"]')).not.toBeNull();
    expect(c.querySelector('[data-repeat]')).toBeNull();
  });
  it('no visitors: still no note', async () => {
    expect((await card({ visitors: 0, visitor_rounds: 0 })).querySelector('[data-visitors]')).toBeNull();
  });
});
