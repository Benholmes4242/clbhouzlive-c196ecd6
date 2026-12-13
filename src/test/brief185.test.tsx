/**
 * Brief 185 — Your businesses: the "Posts" figure counts posts published in
 * the period (posts_in_period), not the length of the reach list.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const state = vi.hoisted(() => ({ reach: null as unknown, engagement: null as unknown, week: null as unknown }));
vi.mock('@/hooks/useBusinessPostReach', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/useBusinessPostReach')>('@/hooks/useBusinessPostReach');
  return { ...actual, useBusinessPostReach: () => state.reach };
});
vi.mock('@/hooks/useBusinessEngagement', () => ({ useBusinessEngagement: () => state.engagement }));
vi.mock('@/hooks/useBusinessWeek', () => ({ useBusinessWeek: () => state.week, businessWeekKey: (id: string | undefined) => ['business-week', id] }));
vi.mock('@/integrations/supabase/client', () => {
  const chain = () => {
    const c: Record<string, unknown> = {};
    for (const k of ['select', 'eq', 'order', 'limit']) c[k] = () => c;
    c.maybeSingle = async () => ({ data: null, error: null });
    return c;
  };
  return { supabase: { from: () => chain(), rpc: async () => ({ data: null, error: null }) } };
});

import { parsePostReach } from '@/hooks/useBusinessPostReach';
import { BusinessPostsPanel } from '@/components/business/home/BusinessPostsPanel';

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const row = (o: Record<string, unknown> = {}) => ({ post_id: 'p1', preview: 'Both courses open', created_at: daysAgo(3), reached: 128, not_following: 0, likes: 20, comments: 3, ...o });
const settled = <T,>(data: T) => ({ data, isPending: false, isLoading: false, isError: false, refetch: vi.fn() });
const membership = {
  id: 'm', role: 'owner', clubCourses: [],
  business: { id: 'b1', name: 'Hartwell', category: 'Other', club_id: null },
} as unknown as BusinessMembership;
/** One recent post, one recent post nobody saw, and one from 60 days ago seen in the period. */
const threeRows = () => [row(), row({ post_id: 'p2', reached: 0, created_at: daysAgo(10) }), row({ post_id: 'p3', reached: 4, created_at: daysAgo(60) })];

const mount = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter><BusinessPostsPanel membership={membership} /></MemoryRouter>
  </QueryClientProvider>,
);
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const figs = () => Array.from(document.querySelectorAll('[data-posts-fig]')).map((e) => [e.getAttribute('data-posts-fig'), e.lastElementChild!.textContent]);

beforeEach(() => {
  state.engagement = settled({ period_days: 30, reached: 214, engaged: 0, engaged_prev: 0, likes: 30, comments: 11, has_posts: true });
  state.week = settled({ last_post_at: daysAgo(3), followers_total: 2 });
});
afterEach(cleanup);

describe('Brief 185 parsePostReach', () => {
  it('reads posts_in_period when present, as a number or a numeric string, zero included', () => {
    expect(parsePostReach({ period_days: 30, posts: [row()], posts_in_period: 7 }, 30).posts_in_period).toBe(7);
    expect(parsePostReach({ posts: [], posts_in_period: '12' }, 30).posts_in_period).toBe(12);
    expect(parsePostReach({ posts: [row()], posts_in_period: 0 }, 30).posts_in_period).toBe(0);
    expect(parsePostReach(JSON.stringify({ posts: [], posts_in_period: 4 }), 30).posts_in_period).toBe(4);
  });
  it('is null when the field is absent (an older function)', () => {
    expect(parsePostReach({ period_days: 30, posts: [row()] }, 30).posts_in_period).toBeNull();
    expect(parsePostReach(null, 30).posts_in_period).toBeNull();
    expect(parsePostReach({ posts: [], posts_in_period: null }, 30).posts_in_period).toBeNull();
  });
  it('is null when the field is not a finite number', () => {
    for (const bad of ['many', '', {}, [1, 2], true, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(parsePostReach({ posts: [], posts_in_period: bad }, 30).posts_in_period).toBeNull();
    }
  });
  it('leaves the rest of the parse as it was', () => {
    const parsed = parsePostReach({ period_days: 30, posts: [row()], posts_in_period: 9, last_post: { post_id: 'p1', created_at: 'x', reached: 2 } }, 30);
    expect(parsed.period_days).toBe(30);
    expect(parsed.posts).toHaveLength(1);
    expect(parsed.posts[0].reached).toBe(128);
    expect(parsed.last_post).toEqual({ post_id: 'p1', created_at: 'x', reached: 2 });
  });
});

describe('Brief 185 Your posts panel', () => {
  it('shows posts_in_period, not the list length, when they differ', () => {
    state.reach = settled(parsePostReach({ period_days: 30, posts: threeRows(), posts_in_period: 2 }, 30));
    mount();
    expect(figs()).toEqual([['posts', '2'], ['reached', '214'], ['engagements', '41']]);
  });
  it('a count above the capped list length is shown as it is', () => {
    state.reach = settled(parsePostReach({ period_days: 30, posts: threeRows(), posts_in_period: 64 }, 30));
    mount();
    expect(figs()[0]).toEqual(['posts', '64']);
  });
  it('without the field, counts only the rows created within the period', () => {
    state.reach = settled(parsePostReach({ period_days: 30, posts: threeRows() }, 30));
    mount();
    expect(figs()).toEqual([['posts', '2'], ['reached', '214'], ['engagements', '41']]);
    cleanup();
    state.reach = settled(parsePostReach({ period_days: 30, posts: [row({ created_at: daysAgo(60) }), row({ post_id: 'p2', created_at: daysAgo(45) })] }, 30));
    mount();
    expect(figs()[0]).toEqual(['posts', '0']);
  });
  it('posts_in_period 0 with a non-empty list renders the figures and the best post, not the empty state', () => {
    state.reach = settled(parsePostReach({ period_days: 30, posts: [row({ created_at: daysAgo(60) })], posts_in_period: 0 }, 30));
    mount();
    expect($('[data-business-posts]')!.getAttribute('data-business-posts')).toBe('ready');
    expect($('[data-posts-empty]')).toBeNull();
    expect(figs()).toEqual([['posts', '0'], ['reached', '214'], ['engagements', '41']]);
    expect($('[data-posts-best]')!.getAttribute('data-posts-best')).toBe('p1');
  });
  it('an empty list is still the empty state, whatever posts_in_period says', () => {
    state.reach = settled(parsePostReach({ period_days: 30, posts: [], posts_in_period: 3 }, 30));
    mount();
    expect($('[data-business-posts]')!.getAttribute('data-business-posts')).toBe('empty');
    expect(figs()).toHaveLength(0);
  });
});
