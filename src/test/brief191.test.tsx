/**
 * Brief 191 — Business Reviews page redesign (phase two).
 * Real i18next for this brief's copy (as brief188.test.tsx); the reads, the
 * membership, the profile, the session and the page shell are stand-ins. The
 * figures are checked against mock state 1's Sundridge Park numbers.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import en from '../../src/locales/en/common.json';
import xa from '../../src/locales/en-XA/common.json';
import type { BusinessReview, BusinessReviewsResult } from '@/hooks/useBusinessReviews';

const state = vi.hoisted(() => ({
  analysis: null as unknown,
  list: null as unknown,
  loading: false,
  error: false,
  membership: { canManage: true } as { canManage: boolean } | null,
  business: { club_id: 'club', name: 'Sundridge Park Golf Club', is_verified: true } as Record<string, unknown>,
  calls: [] as Array<[string | undefined, Record<string, unknown>]>,
  rpc: vi.fn(),
  del: vi.fn(),
}));

vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'u1' }, session: { user: { id: 'u1' } }, loading: false }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessReviews', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/useBusinessReviews')>();
  return {
    ...actual,
    useBusinessReviews: (id: string | undefined, opts: Record<string, unknown> = {}) => {
      state.calls.push([id, opts]);
      const isAnalysis = 'limit' in opts;
      return { data: state.loading || state.error ? undefined : (isAnalysis ? state.analysis : state.list ?? state.analysis), isPending: state.loading, isLoading: state.loading, isError: state.error, refetch: vi.fn() };
    },
    usePostReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
    useUpdateReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
    useDeleteReviewReply: () => ({ isPending: false, mutateAsync: state.del }),
    __actualUseBusinessReviews: actual.useBusinessReviews,
  };
});
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: state.membership }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: state.business, isLoading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({}), rpc: (...a: unknown[]) => state.rpc(...a) } }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ DARK_HAIRLINE: 'rgba(255,255,255,0.1)', SquircleAvatar: () => <div data-avatar="" /> }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));

import BusinessReviewsPage, { ReviewCard } from '@/pages/BusinessReviewsPage';
import * as reviewsHook from '@/hooks/useBusinessReviews';
import { ReviewsCoursesCard, ReviewsRatedCard, ReviewsSummaryCard, ReviewsWaitingCard } from '@/components/business/reviews/ReviewsCards';
import {
  agoParts, biggestGap, categorySummary, courseColumns, countedReviews, ratingDots, scoreDiff, shortCourse, waitingReviews, writtenDate,
} from '@/components/business/reviews/reviewsMath';

const i18n = createInstance();
await i18n.init({ lng: 'en', resources: { en: { common: en as Record<string, unknown> } }, defaultNS: 'common', interpolation: { escapeValue: false } });
const tt = (k: string, o?: Record<string, unknown>) => i18n.t(`business.reviews.${k}`, o) as string;

/* ───────── fixtures: mock state 1 ───────── */

const NOW = new Date(2026, 11, 14, 12);
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const EAST = 'Sundridge Park Golf Club (East Course)';
const WEST = 'Sundridge Park Golf Club (West Course)';
type Scores = [number | null, number | null, number | null, number | null];
const review = (id: string, rating: number, course: 'e' | 'w', scores: Scores = [null, null, null, null], o: Partial<BusinessReview> = {}): BusinessReview => ({
  id, rating, review: 'Greens were quick and true.', title: null, review_date: daysAgo(14),
  design_score: scores[0], condition_score: scores[1], clubhouse_score: scores[2], facilities_score: scores[3],
  course_id: course, course_name: course === 'e' ? EAST : WEST,
  reviewer: { id: `g-${id}`, display_name: `${id[0].toUpperCase()}${id.slice(1)} Holmes`, username: id, profile_photo_url: null, handicap: null },
  response: null, has_media: false, is_team: false, photo_count: 0, ...o,
});
const reply = (by = 'u1', o: Record<string, unknown> = {}) => ({ id: 'x', response_text: 'Thank you.', responded_by: by, created_at: daysAgo(2), updated_at: null, edited_at: null, ...o });
/** Seven counted reviews (East 4, West 3) and two by the team. */
const SEVEN: BusinessReview[] = [
  review('billy', 8.5, 'e', [8.0, 8.5, 8.6, 8.8], { photo_count: 3 }),
  review('danny', 9.4, 'e', [9.2, 9.6, 9.0, 9.2]),
  review('thomas', 8.3, 'e', [8.0, 8.5, 9.0, 8.4], { review_date: daysAgo(330) }),
  review('erin', 8.1, 'e', [8.0, 8.2, 9.0, 8.4]),
  review('sam', 8.0, 'w', [8.0, 7.0, 9.5, 9.0]),
  review('andrew', 8.0, 'w', [7.8, 8.6, 8.2, 7.9]),
  review('wes', 8.1, 'w', [7.9, 8.7, 9.3, 8.3]),
];
const TEAM: BusinessReview[] = [
  review('benjamin', 8.5, 'w', [8.4, 8.6, 8.8, 8.2], { is_team: true }),
  review('olivia', 9.9, 'e', [9.9, 9.9, 9.9, 9.9], { is_team: true }),
];
const result = (reviews: BusinessReview[] = [...SEVEN, ...TEAM], s: Partial<BusinessReviewsResult['summary']> = {}): BusinessReviewsResult => ({
  reviews,
  summary: { count: 7, avg: 8.34, awaiting_reply: 7, reply_rate: 0, this_period: 4, distribution: [], team_count: 2, ...s },
  courses: [{ course_id: 'e', course_name: EAST, count: 4 }, { course_id: 'w', course_name: WEST, count: 3 }],
});

function Where() { const l = useLocation(); return <output data-testid="where">{l.pathname}</output>; }
const wrap = (node: React.ReactNode, entry = '/business/b1/reviews') => render(
  <I18nextProvider i18n={i18n}><MemoryRouter initialEntries={[entry]}><Where />{node}</MemoryRouter></I18nextProvider>,
);
const open = (entry = '/business/b1/reviews') => wrap(<Routes><Route path="/business/:id/reviews" element={<BusinessReviewsPage />} /><Route path="*" element={null} /></Routes>, entry);
const card = (r: BusinessReview, o: Partial<React.ComponentProps<typeof ReviewCard>> = {}) => wrap(
  <ReviewCard r={r} currentUserId="u1" canReply businessName="Sundridge Park Golf Club" onReply={() => {}} onEdit={() => {}} onDelete={() => {}} {...o} />,
);
const $ = (sel: string, root: ParentNode = document) => root.querySelector(sel) as HTMLElement | null;
const $$ = (sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll(sel)) as HTMLElement[];
const text = (sel: string) => $(sel)?.textContent ?? null;
const tapChip = (kind: 'filter' | 'sort', key: string) => fireEvent.click($(`[data-review-chips="${kind}"] [data-review-chip="${key}"]`)!);
const courseChip = (name: string) => $$('[aria-label="Course"] [role="tab"]').find((b) => (b.textContent ?? '').includes(name))!;

beforeEach(() => {
  state.analysis = result();
  state.list = null;
  state.loading = false;
  state.error = false;
  state.membership = { canManage: true };
  state.business = { club_id: 'club', name: 'Sundridge Park Golf Club', is_verified: true };
  state.calls = [];
  state.rpc.mockReset();
  state.del.mockReset().mockResolvedValue(undefined);
});
afterEach(() => { cleanup(); });

/* ───────── §0 data ───────── */

describe('Brief 191 §0 data', () => {
  it('the read parses is_team, photo_count and team_count, and missing ones as false, 0 and 0', async () => {
    const raw = { reviews: [{ ...SEVEN[0], is_team: true, photo_count: 3 }, (() => { const r: Record<string, unknown> = { ...SEVEN[1] }; delete r.is_team; delete r.photo_count; return r; })()], summary: { count: 2, avg: 9, team_count: 1 }, courses: [] };
    state.rpc.mockResolvedValue({ data: raw, error: null });
    const actual = (reviewsHook as unknown as { __actualUseBusinessReviews: typeof reviewsHook.useBusinessReviews }).__actualUseBusinessReviews;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result: hook } = renderHook(() => actual('b1'), { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
    await waitFor(() => expect(hook.current.data).toBeTruthy());
    expect(hook.current.data!.reviews.map((r) => [r.is_team, r.photo_count])).toEqual([[true, 3], [false, 0]]);
    expect(hook.current.data!.summary.team_count).toBe(1);
    state.rpc.mockResolvedValue({ data: { reviews: [], summary: { count: 0 }, courses: [] }, error: null });
    const { result: none } = renderHook(() => actual('b2'), { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
    await waitFor(() => expect(none.current.data).toBeTruthy());
    expect(none.current.data!.summary.team_count).toBe(0);
  });
  it('two reads: the analysis read is all / recent / 100 at the course scope, then the list read', () => {
    open();
    expect(state.calls.slice(0, 2)).toEqual([
      ['b1', { filter: 'all', sort: 'recent', courseId: null, limit: 100 }],
      ['b1', { filter: 'all', sort: 'recent', courseId: null }],
    ]);
  });
  it('the chips move only the list read; the course moves both', () => {
    open();
    tapChip('filter', 'unreplied');
    tapChip('sort', 'lowest');
    expect(state.calls.slice(-2)).toEqual([
      ['b1', { filter: 'all', sort: 'recent', courseId: null, limit: 100 }],
      ['b1', { filter: 'unreplied', sort: 'lowest', courseId: null }],
    ]);
    fireEvent.click(courseChip('West Course'));
    expect(state.calls.slice(-2)).toEqual([
      ['b1', { filter: 'all', sort: 'recent', courseId: 'w', limit: 100 }],
      ['b1', { filter: 'unreplied', sort: 'lowest', courseId: 'w' }],
    ]);
  });
  it('filtering the list changes no figure above it', () => {
    open();
    const before = [text('[data-reviews-summary]'), text('[data-reviews-rated]'), text('[data-reviews-vs]'), text('[data-reviews-waiting]')];
    state.list = result([SEVEN[4]], { count: 1, avg: 8, awaiting_reply: 1 });
    tapChip('filter', 'unreplied');
    expect($$('[data-review-card]').map((c) => c.getAttribute('data-review-card'))).toEqual(['sam']);
    expect([text('[data-reviews-summary]'), text('[data-reviews-rated]'), text('[data-reviews-vs]'), text('[data-reviews-waiting]')]).toEqual(before);
  });
  it('canReply needs a manager AND a verified business', () => {
    open();
    expect($$('[data-write-reply]')).toHaveLength(7);
    cleanup();
    state.business = { ...state.business, is_verified: false };
    open();
    expect($$('[data-write-reply]')).toHaveLength(0);
    expect($('[data-waiting-reply]')).toBeNull();
    cleanup();
    state.business = { ...state.business, is_verified: true };
    state.membership = { canManage: false };
    open();
    expect($$('[data-write-reply]')).toHaveLength(0);
  });
});

/* ───────── §1 summary ───────── */

describe('Brief 191 §1 summary', () => {
  const summary = (s: Partial<BusinessReviewsResult['summary']> = {}, reviews = SEVEN, scopeName: string | null = 'Sundridge Park Golf Club') =>
    wrap(<ReviewsSummaryCard summary={{ ...result().summary, ...s }} counted={reviews} scopeName={scopeName} />);

  it('the average, "out of 10" and "{n} reviews · {business}"', () => {
    summary();
    const avg = $('[data-reviews-avg]')!;
    expect(avg.textContent).toBe('8.3');
    expect(avg.style.fontSize).toBe('44px');
    expect(avg.style.fontWeight).toBe('700');
    expect(avg.style.letterSpacing).toBe('-0.04em');
    expect(avg.parentElement!.style.alignItems).toBe('flex-end');
    expect(avg.nextElementSibling!.firstElementChild!.textContent).toBe('out of 10');
    expect(text('[data-reviews-count-line]')).toBe('7 reviews · Sundridge Park Golf Club');
  });
  it('one review is singular', () => {
    summary({ count: 1 });
    expect(text('[data-reviews-count-line]')).toBe('1 review · Sundridge Park Golf Club');
  });
  it('a selected course is named with courseNameWithinClub', () => {
    open();
    fireEvent.click(courseChip('East Course'));
    expect(text('[data-reviews-count-line]')).toBe('7 reviews · East Course');
  });
  it('the team line shows only when team_count > 0, singular and plural', () => {
    summary({ team_count: 2 });
    expect(text('[data-reviews-team-line]')).toBe("2 reviews by your team aren't counted.");
    cleanup();
    summary({ team_count: 1 });
    expect(text('[data-reviews-team-line]')).toBe("1 review by your team isn't counted.");
    cleanup();
    summary({ team_count: 0 });
    expect($('[data-reviews-team-line]')).toBeNull();
  });
  it('every counted review is one dot at (rating − 6) / 4, equal scores stacking 11px apart', () => {
    summary();
    expect($$('[data-reviews-dot]').map((d) => [d.style.left, d.style.bottom])).toEqual([
      ['50.0%', '6px'], ['50.0%', '17px'], ['52.5%', '6px'], ['52.5%', '17px'], ['57.5%', '6px'], ['62.5%', '6px'], ['85.0%', '6px'],
    ]);
    const d = $('[data-reviews-dot]')!;
    expect([d.style.width, d.style.height, d.style.marginBottom, d.style.transform]).toEqual(['10px', '10px', '18px', 'translateX(-50%)']);
    expect($('[data-reviews-strip]')!.style.height).toBe('66px');
    expect($('[data-reviews-axis]')!.style.bottom).toBe('18px');
  });
  it('below 6 sits at the left edge and 10 at the right; one decimal decides a stack', () => {
    expect(ratingDots([review('a', 4.2, 'e'), review('b', 5.9, 'e'), review('c', 10, 'e'), review('d', 8.04, 'e'), review('e', 7.96, 'e')])
      .map((d) => [d.id, d.left, d.bottom])).toEqual([
      ['a', '0.0%', 6], ['b', '0.0%', 6], ['e', '50.0%', 6], ['d', '50.0%', 17], ['c', '100.0%', 6],
    ]);
  });
  it('team reviews are never dots', () => {
    open();
    expect($$('[data-reviews-dot]')).toHaveLength(7);
  });
  it('the average marker is a dashed line at the average with "avg"; absent without an average', () => {
    summary();
    const m = $('[data-reviews-avg-marker]')!;
    expect(m.style.left).toBe('58.5%');
    expect(m.style.borderLeft).toContain('1.5px dashed');
    expect([m.style.bottom, m.style.top]).toEqual(['18px', '2px']);
    expect(m.textContent).toBe('avg');
    cleanup();
    summary({ avg: null, count: 0 }, []);
    expect($('[data-reviews-avg-marker]')).toBeNull();
    expect(text('[data-reviews-avg]')).toBe('-');
  });
  it('ticks 6 to 10: first left-aligned, last right-aligned, the rest centred', () => {
    summary();
    expect($$('[data-reviews-tick]').map((s) => [s.textContent, s.style.left, s.style.transform])).toEqual([
      ['6', '0%', 'none'], ['7', '25%', 'translateX(-50%)'], ['8', '50%', 'translateX(-50%)'], ['9', '75%', 'translateX(-50%)'], ['10', '100%', 'translateX(-100%)'],
    ]);
  });
  it('the stats strip reads Waiting, Reply rate (rounded) and Last 30 days', () => {
    summary({ awaiting_reply: 3, reply_rate: 57.6, this_period: 4 });
    const strip = $('[data-reviews-stats]')!;
    expect(Array.from(strip.children).map((c) => [c.children[0].textContent, c.children[1].textContent])).toEqual([
      ['3', 'Waiting'], ['58%', 'Reply rate'], ['4', 'Last 30 days'],
    ]);
    expect(strip.style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
    expect((strip.children[0] as HTMLElement).style.borderLeft).toMatch(/^0/);
    expect((strip.children[1] as HTMLElement).style.borderLeft).toContain('1px solid');
  });
  it('loading draws the two shape cards and nothing else', () => {
    state.loading = true;
    open();
    const blocks = $$('[data-reviews-loading="summary"] i').map((i) => [i.style.width, i.style.height]);
    expect(blocks).toEqual([['90px', '40px'], ['100%', '40px'], ['100%', '46px']]);
    expect($$('[data-reviews-loading="rated"] i')).toHaveLength(4);
    expect($('[data-reviews-summary]')).toBeNull();
    expect($('[data-review-chips]')).toBeNull();
  });
  it('an error replaces the whole page body', () => {
    state.error = true;
    open();
    expect($('[data-reviews-error]')).not.toBeNull();
    for (const sel of ['[data-reviews-summary]', '[data-review-chips]', '[data-review-card]', '[aria-label="Course"]']) expect($(sel)).toBeNull();
  });
  it('no reviews at all: the empty state alone', () => {
    state.analysis = result([], { count: 0, avg: null, awaiting_reply: 0, team_count: 0 });
    (state.analysis as BusinessReviewsResult).courses = [];
    open();
    expect($('[data-reviews-empty="all"]')).not.toBeNull();
    for (const sel of ['[data-reviews-summary]', '[data-review-chips]', '[data-reviews-waiting]']) expect($(sel)).toBeNull();
  });
  it('a course with no reviews: the course-empty card under the chips', () => {
    open();
    state.analysis = { ...result([], { count: 0, avg: null, awaiting_reply: 0, team_count: 0 }), courses: [{ course_id: 'e', course_name: EAST, count: 7 }, { course_id: 'w', course_name: WEST, count: 0 }] };
    fireEvent.click(courseChip('West Course'));
    expect($('[data-reviews-empty="course"]')!.textContent).toContain('No reviews for the West Course yet');
    expect($('[aria-label="Course"]')).not.toBeNull();
    expect($('[data-reviews-summary]')).toBeNull();
  });
});

/* ───────── §2 what golfers rate you on ───────── */

describe('Brief 191 §2 what golfers rate you on', () => {
  const rated = (reviews: BusinessReview[], courseShort: string | null = null) => wrap(<ReviewsRatedCard counted={reviews} courseShort={courseShort} />);
  const rows = () => $$('[data-rated-row]').map((r) => [r.getAttribute('data-rated-row'), r.lastElementChild!.textContent]);

  it('rows sort by average, strongest first, with the count of reviews that have scores', () => {
    rated(SEVEN);
    expect(rows()).toEqual([['clubhouse', '8.9'], ['facilities', '8.6'], ['condition', '8.4'], ['design', '8.1']]);
    expect(text('[data-rated-count]')).toBe('7 reviews');
    expect(text('[data-rated-line]')).toBe('Golfers rate your clubhouse highest (8.9) and the design lowest (8.1).');
  });
  it('bars sit on the 6–10 scale, clamped', () => {
    rated([review('a', 9, 'e', [5.0, 8.0, 10, null])]);
    expect($$('[data-rated-fill]').map((f) => f.style.width)).toEqual(['100%', '50%', '0%']);
  });
  it('ties keep the order Design, Condition, Clubhouse, Facilities', () => {
    rated([review('a', 9, 'e', [8.0, 9.0, 9.0, 8.0])]);
    expect(rows().map((r) => r[0])).toEqual(['condition', 'clubhouse', 'design', 'facilities']);
    expect(text('[data-rated-line]')).toBe('From one review so far: condition highest (9.0), design lowest (8.0).');
  });
  it('null scores are ignored: each average is over the reviews that have that score', () => {
    const s = categorySummary([review('a', 9, 'e', [8.0, null, null, null]), review('b', 9, 'e', [9.0, 7.0, null, null]), review('c', 9, 'e')]);
    expect(s.byKey).toEqual({ design: 8.5, condition: 7 });
    expect(s.reviewCount).toBe(2);
    rated([review('a', 9, 'e', [8.0, null, null, null]), review('b', 9, 'e', [9.0, 7.0, null, null]), review('c', 9, 'e')]);
    expect(rows()).toEqual([['design', '8.5'], ['condition', '7.0']]);
    expect(text('[data-rated-count]')).toBe('2 reviews');
  });
  it('a selected course opens the sentence with "On the {course},"', () => {
    rated(SEVEN.filter((r) => r.course_id === 'e'), 'East');
    expect(text('[data-rated-line]')).toMatch(/^On the East, golfers rate your clubhouse highest \(8\.9\) and the design lowest \(8\.\d\)\.$/);
  });
  it('one counted review says so', () => {
    rated([review('a', 8.5, 'e', [8.0, 8.5, 8.6, 8.8])]);
    expect(text('[data-rated-count]')).toBe('1 review');
    expect(text('[data-rated-line]')).toBe('From one review so far: facilities highest (8.8), design lowest (8.0).');
  });
  it('every category level reads "Golfers score every category {x}."', () => {
    rated([review('a', 8, 'e', [8, 8, 8, 8]), review('b', 8, 'e', [8, 8, 8, 8])]);
    expect(text('[data-rated-line]')).toBe('Golfers score every category 8.0.');
  });
  it('is not drawn when no counted review has a category score', () => {
    rated([review('a', 8, 'e'), review('b', 9, 'e')]);
    expect($('[data-reviews-rated]')).toBeNull();
    cleanup();
    state.analysis = result([review('a', 8, 'e'), ...TEAM], { count: 1, team_count: 2 });
    open();
    expect($('[data-reviews-summary]')).not.toBeNull();
    expect($('[data-reviews-rated]')).toBeNull();
  });
});

/* ───────── §3 course against course ───────── */

describe('Brief 191 §3 course against course', () => {
  const vsRows = () => $$('[data-vs-row]').map((r) => Array.from(r.children).map((c) => c.textContent));

  it('the two courses with the most counted reviews, most first, with every row', () => {
    open();
    expect(Array.from($('[data-vs-head]')!.children).map((c) => c.textContent)).toEqual(['', 'East', 'West']);
    expect($('[data-vs-head]')!.style.gridTemplateColumns).toBe('minmax(0, 1fr) 64px 64px');
    expect(vsRows()).toEqual([
      ['Overall', '8.6', '8.0'], ['Design', '8.3', '7.9'], ['Condition', '8.7', '8.1'],
      ['Clubhouse', '8.9', '9.0'], ['Facilities', '8.7', '8.4'], ['Reviews', '4', '3'],
    ]);
  });
  it('the biggest gap is highlighted and named', () => {
    open();
    expect($$('[data-vs-hi]').map((r) => r.getAttribute('data-vs-row'))).toEqual(['condition']);
    const hi = $('[data-vs-hi]')!;
    expect([hi.style.borderRadius, hi.style.padding, hi.style.margin]).toEqual(['8px', '8px', '0px -8px']);
    expect(text('[data-vs-line]')).toBe('The biggest gap is condition: the East scores 0.6 higher.');
  });
  it('the second course can be the higher one', () => {
    const [a, b] = courseColumns([review('a', 8, 'e', [8, 8, 8, 8]), review('b', 8, 'e', [8, 8, 8, 8]), review('c', 9, 'w', [8, 8, 9.5, 8])]);
    expect([a.short, b.short]).toEqual(['East', 'West']);
    wrap(<ReviewsCoursesCard columns={[a, b]} />);
    expect(text('[data-vs-line]')).toBe('The biggest gap is clubhouse: the West scores 1.5 higher.');
  });
  it('level courses read "The two courses score the same in every category." with no highlight', () => {
    const cols = courseColumns([review('a', 8, 'e', [8, 8, 8, 8]), review('b', 9, 'w', [8, 8, 8, 8])]);
    expect(biggestGap(cols[0], cols[1])).toBe('same');
    wrap(<ReviewsCoursesCard columns={[cols[0], cols[1]]} />);
    expect($('[data-vs-hi]')).toBeNull();
    expect(text('[data-vs-line]')).toBe('The two courses score the same in every category.');
  });
  it('a course with no score for a category shows an en dash', () => {
    const cols = courseColumns([review('a', 8, 'e', [8, null, 8, 8]), review('b', 9, 'w', [7, 8, 8, 8])]);
    wrap(<ReviewsCoursesCard columns={[cols[0], cols[1]]} />);
    expect(vsRows()[2]).toEqual(['Condition', '–', '8.0']);
    expect($('[data-vs-hi]')!.getAttribute('data-vs-row')).toBe('design');
  });
  it('is drawn only on All courses', () => {
    open();
    expect($('[data-reviews-vs]')).not.toBeNull();
    fireEvent.click(courseChip('East Course'));
    expect($('[data-reviews-vs]')).toBeNull();
  });
  it('needs 2+ courses each with a counted review; team reviews do not count', () => {
    state.analysis = result([...SEVEN.filter((r) => r.course_id === 'e'), TEAM[0]]);
    open();
    expect($('[data-reviews-vs]')).toBeNull();
  });
  it('the short course name drops a trailing "Course"', () => {
    expect([shortCourse(EAST), shortCourse('Old Links'), shortCourse('Club (Championship Course)')]).toEqual(['East', 'Old Links', 'Championship']);
  });
});

/* ───────── §4 waiting for a reply ───────── */

describe('Brief 191 §4 waiting for a reply', () => {
  const waitingCard = (reviews: BusinessReview[], o: Partial<React.ComponentProps<typeof ReviewsWaitingCard>> = {}) => wrap(
    <ReviewsWaitingCard waiting={waitingReviews(reviews)} canReply businessId="b1" businessName="Westerham Golf Club" multiCourse onReply={() => {}} now={NOW} {...o} />,
  );
  const at = (y: number, m: number, d: number) => new Date(y, m, d, 9).toISOString();

  it('some waiting: the count, the line and the oldest review with a Reply pill', () => {
    waitingCard([review('billy', 8.5, 'e', undefined, { review_date: at(2026, 10, 29) }), review('thomas', 8.3, 'e', undefined, { review_date: at(2026, 0, 18) })]);
    expect(text('[data-waiting-count]')).toBe('2');
    expect(text('[data-waiting-line]')).toBe('2 reviews are waiting. The oldest was written 11 months ago.');
    const row = $('[data-waiting-row]')!;
    expect(row.getAttribute('data-waiting-row')).toBe('thomas');
    expect(row.querySelector('b')!.textContent).toBe('Thomas Holmes · 8.3');
    expect(text('[data-waiting-meta]')).toBe('East Course · written 18 Jan');
    const pill = $('[data-waiting-reply]')!;
    expect(pill.textContent).toBe('Reply');
    expect([pill.style.height, pill.style.borderRadius, pill.style.fontSize, pill.style.fontWeight]).toEqual(['30px', '15px', '12.5px', '700']);
    expect(pill.style.background).toBe('rgb(248, 250, 252)');
  });
  it('one waiting is singular, and a single-course club names no course', () => {
    waitingCard([review('billy', 8.5, 'e', undefined, { review_date: at(2026, 10, 29) })], { multiCourse: false });
    expect(text('[data-waiting-line]')).toBe('1 review is waiting. It was written 2 weeks ago.');
    expect(text('[data-waiting-meta]')).toBe('Written 29 Nov');
  });
  it('the year is added when the review is not from this year', () => {
    expect(writtenDate(at(2025, 10, 29), NOW)).toBe('29 Nov 2025');
    expect(writtenDate(at(2026, 0, 18), NOW)).toBe('18 Jan');
  });
  it('long relative time: today, yesterday, days, weeks, months, years', () => {
    const say = (y: number, m: number, d: number) => { const a = agoParts(at(y, m, d), NOW); return tt(`when.${a.unit}`, { count: a.count }); };
    expect([say(2026, 11, 14), say(2026, 11, 13), say(2026, 11, 11), say(2026, 11, 7), say(2026, 10, 29), say(2026, 10, 14), say(2026, 0, 18), say(2025, 11, 1), say(2023, 5, 1)])
      .toEqual(['today', 'yesterday', '3 days ago', '1 week ago', '2 weeks ago', '1 month ago', '11 months ago', '1 year ago', '3 years ago']);
  });
  it('none waiting: "Every review has a reply." and no row', () => {
    waitingCard([review('billy', 8.5, 'e', undefined, { response: reply() })]);
    expect(text('[data-waiting-count]')).toBe('0');
    expect(text('[data-waiting-line]')).toBe('Every review has a reply.');
    expect($('[data-waiting-row]')).toBeNull();
  });
  it('team reviews never wait', () => {
    expect(waitingReviews([...SEVEN, ...TEAM])).toHaveLength(7);
    expect(countedReviews([...SEVEN, ...TEAM])).toHaveLength(7);
  });
  it('a manager of an unverified business sees the unlock line and Get verified, no row and no Reply', () => {
    state.business = { club_id: 'club', name: 'Westerham Golf Club', is_verified: false };
    open();
    expect(text('[data-waiting-count]')).toBe('7');
    expect(text('[data-waiting-line]')).toBe('Replies unlock when Westerham Golf Club is verified.');
    expect($('[data-waiting-row]')).toBeNull();
    expect($('[data-waiting-reply]')).toBeNull();
    const link = $('[data-waiting-verify]')!;
    expect(link.textContent).toBe('Get verified›');
    fireEvent.click(link);
    expect(text('[data-testid="where"]')).toBe('/business/b1/verification');
  });
  it('is not drawn for editors and analysts', () => {
    state.membership = { canManage: false };
    open();
    expect($('[data-reviews-waiting]')).toBeNull();
  });
  it('Reply opens the reply sheet for the oldest waiting review', () => {
    open();
    expect($('[data-waiting-row]')!.getAttribute('data-waiting-row')).toBe('thomas');
    fireEvent.click($('[data-waiting-reply]')!);
    const sheet = $('[data-review-reply-sheet="create"]')!;
    expect(sheet.querySelector('h3')!.textContent).toBe('Reply to review');
    expect($('[data-review-quote]', sheet)!.textContent).toContain('Thomas Holmes');
  });
});

/* ───────── §5 review cards ───────── */

describe('Brief 191 §5 review cards', () => {
  it('the card takes the mock\'s surface: 12px 16px 0, radius 16, padding 14', () => {
    card(SEVEN[0]);
    const c = $('[data-review-card]')!;
    expect([c.style.margin, c.style.borderRadius, c.style.padding, c.style.background]).toEqual(['12px 16px 0px', '16px', '14px', 'rgb(23, 23, 27)']);
  });
  it('Awaiting reply shows under All, never under Awaiting reply, never once replied', () => {
    card(SEVEN[0]);
    expect(text('[data-review-awaiting]')).toBe('Awaiting reply');
    cleanup();
    card(SEVEN[0], { filter: 'unreplied' });
    expect($('[data-review-awaiting]')).toBeNull();
    cleanup();
    card({ ...SEVEN[0], response: reply() });
    expect($('[data-review-awaiting]')).toBeNull();
  });
  it('the page hands the filter to every card', () => {
    open();
    expect($$('[data-review-awaiting]')).toHaveLength(7);
    tapChip('filter', 'unreplied');
    expect($$('[data-review-awaiting]')).toHaveLength(0);
  });
  it('a team review: Team badge after the name, the line, no label and no reply button', () => {
    card(TEAM[0], { averages: { design: 8.1 } });
    const badge = $('[data-review-team-badge]')!;
    expect(badge.textContent).toBe('Team');
    expect([badge.style.fontSize, badge.style.fontWeight, badge.style.padding, badge.style.borderRadius]).toEqual(['10.5px', '700', '1px 6px', '6px']);
    expect(badge.previousElementSibling!.textContent).toBe('Benjamin Holmes');
    expect(text('[data-review-team-line]')).toBe('By your team: not counted in your score, and no reply needed.');
    expect($('[data-review-awaiting]')).toBeNull();
    expect($('[data-write-reply]')).toBeNull();
    const subs = $('[data-review-subs]')!;
    expect(subs.compareDocumentPosition($('[data-review-team-line]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('a counted review has no Team badge or line', () => {
    card(SEVEN[0]);
    expect($('[data-review-team-badge]')).toBeNull();
    expect($('[data-review-team-line]')).toBeNull();
  });
  it('the text clamps to three lines', () => {
    card(SEVEN[0]);
    const p = $('[data-review-card] p')!;
    expect(p.className).toContain('line-clamp-3');
    expect(p.className).not.toContain('line-clamp-4');
  });
  it('photo_count shows "{n} photos" / "1 photo" with an icon, and nothing at 0', () => {
    card({ ...SEVEN[0], photo_count: 3 });
    const ph = $('[data-review-photos]')!;
    expect(ph.textContent).toBe('3 photos');
    expect(ph.querySelector('svg')!.getAttribute('width')).toBe('12');
    expect([ph.style.fontSize, ph.style.fontWeight]).toEqual(['11.5px', '600']);
    cleanup();
    card({ ...SEVEN[0], photo_count: 1 });
    expect(text('[data-review-photos]')).toBe('1 photo');
    cleanup();
    card({ ...SEVEN[0], photo_count: 0 });
    expect($('[data-review-photos]')).toBeNull();
  });
  it('category scores sit in two columns with their difference from the scope average', () => {
    card(SEVEN[0], { averages: { design: 8.1, condition: 8.4, clubhouse: 8.9, facilities: 8.8 } });
    const subs = $('[data-review-subs]')!;
    expect([subs.style.gridTemplateColumns, subs.style.gap, subs.style.marginTop, subs.style.paddingTop]).toEqual(['minmax(0, 1fr) minmax(0, 1fr)', '6px 14px', '12px', '10px']);
    expect($$('[data-review-sub]').map((s) => Array.from(s.children).map((c) => c.textContent))).toEqual([
      ['Design', '8.0', '−0.1'], ['Condition', '8.5', '+0.1'], ['Clubhouse', '8.6', '−0.3'], ['Facilities', '8.8', '='],
    ]);
    const tones = $$('[data-review-diff]').map((e) => [e.getAttribute('data-review-diff'), e.style.color, e.style.width]);
    expect(tones).toEqual([
      ['dn', 'rgba(248, 250, 252, 0.42)', '30px'], ['up', 'rgb(52, 211, 153)', '30px'],
      ['dn', 'rgba(248, 250, 252, 0.42)', '30px'], ['eq', 'rgba(248, 250, 252, 0.42)', '30px'],
    ]);
  });
  it('the difference uses a true minus sign and is worked on displayed values', () => {
    expect(scoreDiff(8.0, 8.3)).toEqual({ text: '\u22120.3', tone: 'dn' });
    expect(scoreDiff(9.24, 8.1)).toEqual({ text: '+1.1', tone: 'up' });
    expect(scoreDiff(8.04, 8)).toEqual({ text: '=', tone: 'eq' });
  });
  it('no difference where the category has no average', () => {
    card(SEVEN[0], { averages: { design: 8.1 } });
    expect($$('[data-review-diff]')).toHaveLength(1);
    cleanup();
    card(SEVEN[0]);
    expect($$('[data-review-diff]')).toHaveLength(0);
  });
  it('the page compares each card with the §2 averages of the current scope', () => {
    open();
    const billy = $('[data-review-card="billy"]')!;
    expect($$('[data-review-diff]', billy).map((e) => e.textContent)).toEqual(['−0.1', '+0.1', '−0.3', '+0.2']);
  });
  it('Write a reply: only with canReply, no response and not a team review; styled as the mock', () => {
    card(SEVEN[0]);
    const b = $('[data-write-reply]')!;
    expect(b.textContent).toContain('Write a reply');
    expect([b.style.height, b.style.borderRadius, b.style.background, b.style.fontSize, b.style.fontWeight]).toEqual(['32px', '11px', 'rgba(255, 255, 255, 0.07)', '12px', '700']);
    expect(b.querySelector('svg')!.getAttribute('width')).toBe('13');
    for (const [r, o] of [[SEVEN[0], { canReply: false }], [{ ...SEVEN[0], response: reply() }, {}], [TEAM[0], {}]] as const) {
      cleanup();
      card(r as BusinessReview, o);
      expect($('[data-write-reply]')).toBeNull();
    }
  });
  it('your own reply keeps Edit and Delete, Delete in #FF6B6B; a teammate\'s has neither', () => {
    card({ ...SEVEN[0], response: reply('u1', { edited_at: daysAgo(1) }) });
    expect(text('[data-reply-header]')).toMatch(/^You replied · \S+ · edited \S+$/);
    expect($('[data-reply-delete]')!.style.color).toBe('rgb(255, 107, 107)');
    cleanup();
    card({ ...SEVEN[0], response: reply('someone-else') });
    expect(text('[data-reply-header]')).toMatch(/^Sundridge Park Golf Club replied · \S+$/);
    expect($('[data-reply-delete]')).toBeNull();
  });
});

/* ───────── §6 sheets ───────── */

describe('Brief 191 §6 sheets', () => {
  const replied = () => { state.analysis = result([{ ...SEVEN[0], response: reply() }], { count: 1, awaiting_reply: 0, team_count: 0 }); };

  it('write: "Reply to review", "Posted publicly as {business}", the quote, the field, the counter, Post reply', () => {
    open();
    fireEvent.click($('[data-review-card="billy"] [data-write-reply]')!);
    const sheet = $('[data-review-reply-sheet="create"]')!;
    expect(sheet.closest('[data-sheet-canon]')).not.toBeNull();
    expect(sheet.querySelector('h3')!.textContent).toBe('Reply to review');
    expect(text('[data-review-posted-as]')).toBe('Posted publicly as Sundridge Park Golf Club');
    expect($('[data-review-quote]')!.textContent).toContain('Billy Holmes');
    const field = sheet.querySelector('textarea')!;
    expect(field.value).toBe('');
    expect(field.style.borderRadius).toBe('16px');
    expect(field.className).toContain('review-reply-field');
    expect(readFileSync('src/index.css', 'utf8')).toContain('.review-reply-field { border: 1px solid var(--team-control-border); }');
    expect(field.style.background).toBe('rgb(27, 27, 32)');
    fireEvent.change(field, { target: { value: 'Thanks Billy' } });
    expect(sheet.textContent).toContain('12/1000');
    const post = Array.from(sheet.querySelectorAll('button')).at(-1)!;
    expect(post.textContent).toBe('Post reply');
    expect(post.style.background).toBe('rgb(248, 250, 252)');
  });
  it('edit: the same sheet titled "Edit your reply", filled, with Save changes', () => {
    replied();
    open();
    fireEvent.click(Array.from($('[data-review-card="billy"]')!.querySelectorAll('button')).find((b) => b.textContent!.includes('Edit'))!);
    const sheet = $('[data-review-reply-sheet="edit"]')!;
    expect(sheet.querySelector('h3')!.textContent).toBe('Edit your reply');
    expect(text('[data-review-posted-as]')).toBe('Posted publicly as Sundridge Park Golf Club');
    expect(sheet.querySelector('textarea')!.value).toBe('Thank you.');
    expect(Array.from(sheet.querySelectorAll('button')).at(-1)!.textContent).toBe('Save changes');
  });
  it('delete: the title, the first-name line, a red Delete reply and Cancel; the same delete call', async () => {
    replied();
    open();
    fireEvent.click($('[data-reply-delete]')!);
    const sheet = $('[data-review-delete-sheet]')!;
    expect(sheet.closest('[data-sheet-canon]')).not.toBeNull();
    expect(sheet.querySelector('h3')!.textContent).toBe('Delete your reply?');
    expect(text('[data-review-delete-line]')).toBe("Billy's review will show as waiting for a reply again. You can write a new one at any time.");
    const confirm = $('[data-review-delete-confirm]')!;
    expect(confirm.textContent).toBe('Delete reply');
    expect([confirm.style.background, confirm.style.color]).toEqual(['rgb(255, 107, 107)', 'rgb(11, 11, 13)']);
    expect(text('[data-review-delete-cancel]')).toBe('Cancel');
    fireEvent.click(confirm);
    await waitFor(() => expect(state.del).toHaveBeenCalledWith({ responseId: 'x' }));
  });
  it('delete with no name reads "This review will show…"; Cancel deletes nothing', () => {
    state.analysis = result([{ ...SEVEN[0], reviewer: { ...SEVEN[0].reviewer, display_name: null }, response: reply() }], { count: 1 });
    open();
    fireEvent.click($('[data-reply-delete]')!);
    expect(text('[data-review-delete-line]')).toBe('This review will show as waiting for a reply again. You can write a new one at any time.');
    fireEvent.click($('[data-review-delete-cancel]')!);
    expect(state.del).not.toHaveBeenCalled();
    expect($('[data-review-delete-sheet]')).toBeNull();
  });
});

/* ───────── §7 roles and order, §8 copy ───────── */

describe('Brief 191 section order per role', () => {
  const ORDER = ['[aria-label="Course"]', '[data-reviews-summary]', '[data-reviews-rated]', '[data-reviews-vs]', '[data-reviews-waiting]', '[data-review-chips="filter"]', '[data-review-card]', '[data-reviews-who]'];
  const present = () => ORDER.filter((s) => $(s));
  const inOrder = (sels: string[]) => sels.every((s, i) => i === 0 || ($(sels[i - 1])!.compareDocumentPosition($(s)!) & Node.DOCUMENT_POSITION_FOLLOWING) > 0);

  it('owners and admins: chips, summary, rated, courses, waiting, filter chips, list', () => {
    open();
    expect(present()).toEqual(ORDER.slice(0, 7));
    expect(inOrder(present())).toBe(true);
  });
  it('editors and analysts: no waiting card, no reply actions, and the who-can-reply line last', () => {
    state.membership = { canManage: false };
    state.analysis = result([{ ...SEVEN[0], response: reply() }, ...SEVEN.slice(1), ...TEAM]);
    open();
    expect(present()).toEqual(ORDER.filter((s) => s !== '[data-reviews-waiting]'));
    expect(inOrder(present())).toBe(true);
    expect($$('[data-write-reply]')).toHaveLength(0);
    expect($('[data-reply-delete]')).toBeNull();
    expect(text('[data-reviews-who]')).toBe('Only owners and admins can reply to reviews.');
  });
  it('a single-course club has no course chips and no comparison', () => {
    const one = result(SEVEN.filter((r) => r.course_id === 'e'), { count: 4, team_count: 0 });
    one.courses = [{ course_id: 'e', course_name: EAST, count: 4 }];
    state.analysis = one;
    open();
    expect(present()).toEqual(['[data-reviews-summary]', '[data-reviews-rated]', '[data-reviews-waiting]', '[data-review-chips="filter"]', '[data-review-card]']);
    expect(text('[data-waiting-meta]')).toMatch(/^Written /);
  });
  it('the old distribution bands are gone', () => {
    open();
    for (const band of ['9–10', '7–8.9', '5–6.9', '3–4.9', '0–2.9']) expect(document.body.textContent).not.toContain(band);
  });
});

describe('Brief 191 §8 copy', () => {
  it('every count has _one and _other forms, and en-XA carries the same keys', () => {
    const keys = (o: unknown, p = ''): string[] => (o && typeof o === 'object' ? Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => keys(v, p ? `${p}.${k}` : k)) : [p]);
    const enKeys = keys((en as { business: { reviews: unknown } }).business.reviews);
    for (const base of ['count', 'teamNotCounted', 'waiting.line', 'card.photos', 'when.days', 'when.weeks', 'when.months', 'when.years']) {
      expect(enKeys).toContain(`${base}_one`);
      expect(enKeys).toContain(`${base}_other`);
    }
    expect(keys((xa as { business: { reviews: unknown } }).business.reviews)).toEqual(enKeys);
  });
});
