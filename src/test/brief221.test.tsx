/**
 * BRIEF 221 — the like on a Reviews tab card, on a course with one review.
 *
 * useSingleReviewContext and useCourseReviewSample are deliberately NOT mocked
 * here: the fault only exists when their real entries sit in the cache beside
 * the review list, under the same ['course-reviews-full', courseId] prefix.
 * Only the supabase client is replaced.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const h = vi.hoisted(() => ({
  rows: [] as any[],
  insert: vi.fn(),
  insertResult: { error: null } as { error: unknown },
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => {
  /* Every chained call returns the same thenable builder; awaiting it gives the
     table's rows. course_ratings holds the reviews; everything else is empty. */
  const builder = (table: string) => {
    const result = () => ({ data: table === 'course_ratings' ? h.rows : [], error: null, count: 0 });
    const b: any = new Proxy(function () {}, {
      get(_t, prop) {
        if (prop === 'then') return (ok: any, bad: any) => Promise.resolve(result()).then(ok, bad);
        if (prop === 'maybeSingle' || prop === 'single') return () => Promise.resolve({ data: null, error: null });
        if (prop === 'insert' && table === 'content_reactions') return (...args: unknown[]) => { h.insert(...args); return Promise.resolve(h.insertResult); };
        return () => b;
      },
    });
    return b;
  };
  return {
    supabase: {
      from: (table: string) => builder(table),
      rpc: async () => ({ data: [], error: null }),
      channel: () => ({ on() { return this; }, subscribe() { return this; }, unsubscribe() {} }),
      removeChannel: () => {},
      auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' } }) }));
vi.mock('@/context/ActiveActorContext', () => ({
  useActiveActor: () => ({
    activeActor: { id: 'viewer', type: 'personal', name: 'Viewer', avatarUrl: null },
    availableActors: [{ id: 'viewer', type: 'personal', name: 'Viewer', avatarUrl: null }],
  }),
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/ui/pull-to-refresh', () => ({ PullToRefreshContainer: ({ children }: any) => <>{children}</> }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));

import CourseReviewsTab from '@/components/courses/course-detail/CourseReviewsTab';
import { REVIEW_SIDE_KEYS, reviewListFilter } from '@/lib/reviews/reviewListCache';

const PREFIX = ['course-reviews-full', 'course'] as const;
const CONTEXT_KEY = (userId: string) => [...PREFIX, 'single-rater-context', userId];
const SAMPLE_KEY = [...PREFIX, 'community-sample', 'viewer'];
const CONTEXT = { handicap: 12.4, roundsHere: 2, coursesRated: 6, perfectTens: 0, gender: null };

const row = (id: string, rating = 8, likes = 3) => ({
  id, user_id: id, course_id: 'course', rating, design_score: rating, condition_score: rating, clubhouse_score: rating, facilities_score: rating,
  review: 'Firm and fast.', review_date: '2026-02-15', helpful_count: likes, unhelpful_count: 0, is_mock: false, tee_label: null,
  user_profiles: { id, display_name: id, username: id, profile_photo_url: null }, course: null, course_review_media: [],
});
const sampleRow = (id: string, rating = 8) => ({ id, user_id: id, rating, design_score: rating, condition_score: rating, clubhouse_score: rating, facilities_score: rating });

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity }, mutations: { retry: false } } });
const isList = (key: readonly unknown[]) => key[0] === PREFIX[0] && key[1] === PREFIX[1] && !(REVIEW_SIDE_KEYS as readonly unknown[]).includes(key[2]);
const listData = (qc: QueryClient) => qc.getQueryCache().getAll().find((q) => isList(q.queryKey))?.state.data as any[] | undefined;
const likesOf = (qc: QueryClient, id: string) => listData(qc)?.find((r) => r.id === id)?.helpful_count;
const reactionsRead = (qc: QueryClient) => qc.getQueryCache().getAll().some((q) => q.queryKey[0] === 'content-reactions' && q.state.status === 'success');

let errors: string[] = [];
let consoleError: ReturnType<typeof vi.spyOn>;
const onWindowError = (e: ErrorEvent) => { errors.push(String(e.message)); };

async function mount(qc: QueryClient) {
  const view = render(<MemoryRouter><QueryClientProvider client={qc}><CourseReviewsTab courseId="course" courseName="Tralee" /></QueryClientProvider></MemoryRouter>);
  // Live = the review list has rendered a like and the content_reactions read has resolved.
  await waitFor(() => {
    expect(view.container.querySelector('.rv91-like:not(.rv91-comment)')).not.toBeNull();
    expect(reactionsRead(qc)).toBe(true);
  });
  return view;
}
const like = (c: HTMLElement) => c.querySelector('.rv91-like:not(.rv91-comment)') as HTMLButtonElement;
const tap = async (c: HTMLElement) => { await act(async () => { fireEvent.click(like(c)); }); };
const noMapError = () => expect(errors.join('\n')).not.toContain('map is not a function');

beforeEach(() => {
  h.rows = []; h.insert.mockClear(); h.insertResult = { error: null };
  errors = [];
  consoleError = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => { errors.push(args.map(String).join(' ')); });
  window.addEventListener('error', onWindowError);
});
afterEach(() => {
  cleanup();
  window.removeEventListener('error', onWindowError);
  consoleError.mockRestore();
});

describe('Brief 221 the like on a Reviews tab card', () => {
  it('2.1 one review by another member: the like is sent once, nothing throws and the rater context is untouched', async () => {
    h.rows = [row('mark')];
    const qc = client();
    qc.setQueryData(CONTEXT_KEY('mark'), CONTEXT);
    const { container } = await mount(qc);
    const before = qc.getQueryData(CONTEXT_KEY('mark'));
    expect(before).not.toBeNull();
    expect(Array.isArray(before)).toBe(false);
    expect(typeof before).toBe('object');

    // The optimistic write is synchronous with the tap: read the context straight after it.
    fireEvent.click(like(container));
    expect(qc.getQueryData(CONTEXT_KEY('mark'))).toEqual(before);

    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    expect(h.insert.mock.calls[0][0]).toMatchObject({ target_type: 'review', target_id: 'mark' });
    noMapError();
    // The settle refresh (1.4, broad prefix) may refetch it; it stays a plain object, never a mapped list.
    const after = qc.getQueryData(CONTEXT_KEY('mark'));
    expect(after && typeof after === 'object' && !Array.isArray(after)).toBe(true);
    expect('helpful_count' in (after as object)).toBe(false);
  });

  it('2.1 the same holds when the rater context is the hook\'s own fetched object, not a seeded one', async () => {
    h.rows = [row('mark')];
    const qc = client();
    const { container } = await mount(qc);
    await waitFor(() => expect(qc.getQueryData(CONTEXT_KEY('mark'))).toBeTruthy());
    const before = qc.getQueryData(CONTEXT_KEY('mark'));
    expect(Array.isArray(before)).toBe(false);

    await tap(container);

    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    noMapError();
    expect(qc.getQueryData(CONTEXT_KEY('mark'))).toEqual(before);
  });

  it('2.2 the community sample rows gain nothing while the list row moves by one', async () => {
    h.rows = [row('mark', 8, 3)];
    const qc = client();
    qc.setQueryData(CONTEXT_KEY('mark'), CONTEXT);
    qc.setQueryData(SAMPLE_KEY, [sampleRow('mark')]);
    const { container } = await mount(qc);
    const sampleBefore = JSON.parse(JSON.stringify(qc.getQueryData(SAMPLE_KEY)));
    expect(likesOf(qc, 'mark')).toBe(3);

    // The optimistic write is synchronous with the tap.
    fireEvent.click(like(container));
    expect(likesOf(qc, 'mark')).toBe(4);
    const sampleAfter = qc.getQueryData(SAMPLE_KEY) as any[];
    expect(sampleAfter).toEqual(sampleBefore);
    for (const r of sampleAfter) expect('helpful_count' in r).toBe(false);
    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    noMapError();
  });

  it('2.3 three reviews by others: one insert and the tapped row moves by one', async () => {
    h.rows = [row('mark', 8, 3), row('thomas', 8.2, 0), row('sam', 9, 1)];
    const qc = client();
    const { container } = await mount(qc);
    const card = container.querySelector('[data-review-id]') as HTMLElement;
    const id = card.getAttribute('data-review-id') as string;
    const start = likesOf(qc, id) as number;

    fireEvent.click(like(card));
    expect(likesOf(qc, id)).toBe(start + 1);
    for (const other of h.rows.filter((r) => r.id !== id)) expect(likesOf(qc, other.id)).toBe(other.helpful_count);
    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    expect(h.insert.mock.calls[0][0]).toMatchObject({ target_type: 'review', target_id: id });
    noMapError();
  });

  it('2.4 a failed write puts the list row back and leaves the context and sample alone', async () => {
    h.rows = [row('mark', 8, 3)];
    h.insertResult = { error: { code: 'XX000' } };
    const qc = client();
    qc.setQueryData(CONTEXT_KEY('mark'), CONTEXT);
    qc.setQueryData(SAMPLE_KEY, [sampleRow('mark')]);
    const { container } = await mount(qc);
    const contextBefore = qc.getQueryData(CONTEXT_KEY('mark'));
    const sampleBefore = JSON.parse(JSON.stringify(qc.getQueryData(SAMPLE_KEY)));

    // Hold the refresh so the row is read as the undo left it, not as refetched.
    const invalidate = vi.spyOn(qc, 'invalidateQueries').mockImplementation(async () => {});
    fireEvent.click(like(container));
    expect(likesOf(qc, 'mark')).toBe(4);
    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(likesOf(qc, 'mark')).toBe(3));
    expect(qc.getQueryData(CONTEXT_KEY('mark'))).toEqual(contextBefore);
    expect(qc.getQueryData(SAMPLE_KEY)).toEqual(sampleBefore);
    for (const r of qc.getQueryData(SAMPLE_KEY) as any[]) expect('helpful_count' in r).toBe(false);
    noMapError();
    invalidate.mockRestore();
  });
});

describe('Brief 221 reviewListFilter', () => {
  const q = (queryKey: unknown[], data: unknown) => ({ queryKey, state: { data } }) as any;
  const { queryKey, predicate } = reviewListFilter('course');

  it('2.5 keeps the broad prefix and names the two side keys', () => {
    expect(queryKey).toEqual(['course-reviews-full', 'course']);
    expect([...REVIEW_SIDE_KEYS]).toEqual(['single-rater-context', 'community-sample']);
  });
  it('2.5 is false for the single-rater context, whatever it holds', () => {
    expect(predicate(q([...PREFIX, 'single-rater-context', 'mark'], CONTEXT))).toBe(false);
    expect(predicate(q([...PREFIX, 'single-rater-context', 'mark'], null))).toBe(false);
    expect(predicate(q([...PREFIX, 'single-rater-context', 'mark'], []))).toBe(false);
  });
  it('2.5 is false for the community sample, though it is an array', () => {
    expect(predicate(q(SAMPLE_KEY, [sampleRow('mark')]))).toBe(false);
  });
  it('2.5 is false for data that is not an array under any key', () => {
    const list = [...PREFIX, 'recent', 'all', '', 0, 'personal', 'viewer'];
    for (const data of [undefined, null, {}, 'x', 3]) expect(predicate(q(list, data))).toBe(false);
    expect(predicate(q([...PREFIX], { a: 1 }))).toBe(false);
  });
  it('2.5 is true for a list key holding an array', () => {
    expect(predicate(q([...PREFIX, 'recent', 'all', '', 0, 'personal', 'viewer'], [row('mark')]))).toBe(true);
    expect(predicate(q([...PREFIX], []))).toBe(true);
  });
});

describe('Brief 221 source guard', () => {
  const src = (p: string) => readFileSync(`${process.cwd()}/${p}`, 'utf8');
  /* The 1.5 list: every file in src/ (checks excluded) that calls
     setQueriesData or getQueriesData on the course-reviews-full prefix. */
  const SITES = ['src/components/courses/course-detail/CourseReviewsTab.tsx', 'src/hooks/useOptimisticReviewUpdate.ts'];

  it('2.6 the tab snapshots and writes through reviewListFilter(courseId)', () => {
    const tab = src(SITES[0]);
    expect(tab.split('reviewListFilter(courseId)').length - 1).toBeGreaterThanOrEqual(2);
    expect(tab).toContain('getQueriesData<CourseReview[]>(reviewListFilter(courseId))');
    expect(tab).toContain('setQueriesData<CourseReview[]>(reviewListFilter(courseId)');
    // 1.4: the refresh keeps the broad prefix.
    expect(tab).toContain("queryClient.invalidateQueries({ queryKey: ['course-reviews-full', courseId] });");
  });

  it('2.6 no setQueriesData on the prefix calls an array method on old without an Array.isArray guard', () => {
    let seen = 0;
    for (const file of SITES) {
      const text = src(file);
      const calls = text.split('setQueriesData').slice(1);
      for (const call of calls) {
        const head = call.slice(0, 160);
        if (!head.includes("'course-reviews-full'") && !head.includes('reviewListFilter(')) continue;
        seen += 1;
        // The updater: from the call to the statement's closing ");" on its own indent.
        const body = call.slice(0, call.search(/\n\s{4,6}\);/) + 1 || 600);
        const usesArrayMethod = /\bold\??\.(map|filter|find|some|every|forEach|reduce|slice|concat|findIndex)\(/.test(body) || /\(old\)/.test(body);
        if (usesArrayMethod) expect(body, `${file}: ${head.split('\n')[0]}`).toContain('Array.isArray(old)');
      }
    }
    // One in the tab, three in useOptimisticReviewUpdate.
    expect(seen).toBe(4);
  });
});
