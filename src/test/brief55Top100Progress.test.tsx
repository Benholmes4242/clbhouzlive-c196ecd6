import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100DebugProvider } from '@/context/Top100DebugContext';

type Deferred = { promise: Promise<unknown>; resolve: (value: unknown) => void };
const f = vi.hoisted(() => ({
  fixtures: {} as Record<string, unknown>,
  pending: {} as Record<string, Deferred>,
  deferred: false,
  starts: [] as string[],
  activityCalls: 0,
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const query: Record<string, unknown> = {};
      query.select = () => {
        f.starts.push(table);
        if (table === 'user_course_activity') f.activityCalls += 1;
        return query;
      };
      for (const method of ['eq', 'order', 'in', 'gte', 'lt', 'limit']) query[method] = () => query;
      query.then = (onFulfilled: (value: unknown) => unknown, onRejected: (reason: unknown) => unknown) => {
        const result = f.deferred ? f.pending[table].promise : Promise.resolve(f.fixtures[table]);
        return result.then(onFulfilled, onRejected);
      };
      return query;
    },
  },
}));

import { useTop100ProgressForUser } from '@/hooks/useTop100ProgressForUser';

const TABLES = ['top100_lists', 'user_top100_progress_view', 'user_course_activity', 'course_top100_memberships', 'golf_courses'];
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Top100DebugProvider><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider></Top100DebugProvider>
);

function installFixtures() {
  const year = new Date().getFullYear();
  const playedAt = `${year}-06-01T12:00:00.000Z`;
  const lists = [
    { id: 'L1', slug: 'global', name: 'Global Top 100' },
    { id: 'L2', slug: 'gb-i', name: 'GB&I Top 100' },
  ];
  const membership = (courseId: string, rank: number, list = lists[0]) => ({
    course_id: courseId,
    list_id: list.id,
    rank,
    top100_lists: list,
    golf_courses: { id: courseId, name: `Course ${courseId}`, country: 'England', sub_country: 'England' },
  });
  f.fixtures = {
    top100_lists: { data: lists, error: null },
    user_top100_progress_view: { data: [
      { list_id: 'L1', list_slug: 'global', list_name: 'Global Top 100', total_courses_in_list: 100, courses_rated_in_list: 1, courses_played_in_list: 2 },
      { list_id: 'L2', list_slug: 'gb-i', list_name: 'GB&I Top 100', total_courses_in_list: 80, courses_rated_in_list: 0, courses_played_in_list: 1 },
    ], error: null },
    user_course_activity: { data: [
      { course_id: 'x-null', played_at: null, first_activity_at: null, rating_value: null },
      { course_id: 'c2', played_at: playedAt, first_activity_at: `${year}-06-01T09:00:00.000Z`, rating_value: 8 },
      ...Array.from({ length: 98 }, (_, i) => ({ course_id: `x${String(i).padStart(2, '0')}`, played_at: `${year}-07-01T12:00:00.000Z`, first_activity_at: `${year}-07-01T10:00:00.000Z`, rating_value: null })),
      { course_id: 'c1', played_at: playedAt, first_activity_at: `${year}-06-01T09:00:00.000Z`, rating_value: 9 },
      { course_id: 'c3', played_at: playedAt, first_activity_at: `${year}-06-01T11:00:00.000Z`, rating_value: 7 },
    ], error: null },
    course_top100_memberships: { data: [membership('c1', 1), membership('c2', 2), membership('c3', 3), membership('c1', 4, lists[1])], error: null },
    golf_courses: { data: [1, 2, 3].map(i => ({ id: `c${i}`, name: `Course c${i}`, country: 'England', sub_country: 'England', thumbnail_image: null })), error: null },
  };
}

beforeEach(() => {
  f.deferred = false;
  f.starts = [];
  f.activityCalls = 0;
  f.pending = {};
  installFixtures();
});
afterEach(cleanup);

describe('Brief 55 Top 100 progress batching', () => {
  it('reads activity once and preserves counts, recent limit, year, streak, null dates and tie ordering', async () => {
    const { result } = renderHook(() => useTop100ProgressForUser('member'), { wrapper });
    await waitFor(() => expect(result.current.data?.totalTop100Played).toBe(2));

    expect(f.activityCalls).toBe(1);
    expect(result.current.data?.lists).toEqual([
      { listId: 'L1', listSlug: 'global', listName: 'Global Top 100', played: 2, rated: 1, total: 100, course_ids: ['c1', 'c2', 'c3'] },
      { listId: 'L2', listSlug: 'gb-i', listName: 'GB&I Top 100', played: 1, rated: 0, total: 80, course_ids: ['c1'] },
    ]);
    // 98 newer non-Top-100 rows consume the old pre-filter 100-row window.
    expect(result.current.data?.recent_rounds.map(row => row.course_id)).toEqual(['c3', 'c1']);
    expect(result.current.data?.year_rounds.map(row => row.course_id)).toEqual(['c3', 'c1', 'c2']);
    expect(result.current.data?.all_rounds_for_streak.map(row => row.course_id)).toEqual(['c3', 'c1', 'c2']);
    expect(result.current.data?.year_rounds.map(row => row.rating)).toEqual([7, 9, 8]);
    expect(result.current.data?.recent_rounds.every(row => row.played_at != null)).toBe(true);
    expect(result.current.data?.regions_count).toBe(2);
  });

  it('starts every round-one read before any resolves, then runs memberships and course details in order', async () => {
    f.deferred = true;
    for (const table of TABLES) {
      let resolve!: (value: unknown) => void;
      const promise = new Promise<unknown>(r => { resolve = r; });
      f.pending[table] = { promise, resolve };
    }
    const { result } = renderHook(() => useTop100ProgressForUser('member'), { wrapper });
    expect(f.starts).toEqual(['top100_lists', 'user_top100_progress_view', 'user_course_activity']);
    expect(f.starts).not.toContain('course_top100_memberships');

    await act(async () => {
      for (const table of TABLES.slice(0, 3)) f.pending[table].resolve(f.fixtures[table]);
      await Promise.resolve();
    });
    await waitFor(() => expect(f.starts).toContain('course_top100_memberships'));
    expect(f.starts).not.toContain('golf_courses');

    await act(async () => {
      f.pending.course_top100_memberships.resolve(f.fixtures.course_top100_memberships);
      await Promise.resolve();
    });
    await waitFor(() => expect(f.starts).toContain('golf_courses'));
    await act(async () => {
      f.pending.golf_courses.resolve(f.fixtures.golf_courses);
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.data?.totalTop100Played).toBe(2));
    expect(f.activityCalls).toBe(1);
  });
});
