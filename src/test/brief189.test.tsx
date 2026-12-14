/**
 * Brief 189 — Business Reviews page fixes, phase one (part 1).
 * The page's own strings are plain English in the component (no locale keys),
 * so they are asserted as rendered; MentionText is the real renderer, so the
 * line-break cases exercise what a golfer's text actually goes through.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { BusinessReview, BusinessReviewsResult } from '@/hooks/useBusinessReviews';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const state = vi.hoisted(() => ({
  result: null as unknown,
  canManage: true,
  businessName: 'Hartwell Heath Golf Club' as string | undefined,
  calls: [] as Array<[string | undefined, Record<string, unknown>]>,
}));

vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'u1' }, session: { user: { id: 'u1' } }, loading: false }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessReviews', () => ({
  useBusinessReviews: (id: string | undefined, opts: Record<string, unknown> = {}) => {
    state.calls.push([id, opts]);
    return { data: state.result, isPending: false, isLoading: false, isError: false, refetch: vi.fn() };
  },
  useBusinessReviewsInvalidate: () => () => {},
  usePostReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useUpdateReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useDeleteReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: { canManage: state.canManage } }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { club_id: 'club', name: state.businessName }, isLoading: false }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain = () => {
    const c: Record<string, unknown> = {};
    for (const k of ['select', 'eq', 'order', 'limit', 'in']) c[k] = () => c;
    c.maybeSingle = async () => ({ data: null, error: null });
    return c;
  };
  return { supabase: { from: () => chain(), rpc: async () => ({ data: null, error: null }) } };
});
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ DARK_HAIRLINE: 'rgba(255,255,255,0.1)', SquircleAvatar: () => <div data-avatar="" /> }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));

import BusinessReviewsPage, { ReviewCard, collapseReviewText } from '@/pages/BusinessReviewsPage';

/* ───────── fixtures ───────── */

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const review = (o: Partial<BusinessReview> = {}): BusinessReview => ({
  id: 'r1', rating: 8.6, review: 'Greens were quick and true.', title: null, review_date: daysAgo(2),
  design_score: null, condition_score: null, clubhouse_score: null, facilities_score: null,
  course_id: 'e', course_name: 'Hartwell Golf Club (East Course)',
  reviewer: { id: 'g', display_name: 'Thomas Holmes', username: 'th', profile_photo_url: null, handicap: null },
  response: null, has_media: false, ...o,
});
const result = (o: Partial<BusinessReviewsResult> = {}, count = 9): BusinessReviewsResult => ({
  reviews: [review()],
  summary: { count, avg: 8.42, awaiting_reply: 3, reply_rate: 75, this_period: 3, distribution: [] },
  courses: [
    { course_id: 'e', course_name: 'Hartwell Golf Club (East Course)', count: 7 },
    { course_id: 'w', course_name: 'Hartwell Golf Club (West Course)', count: 2 },
  ],
  ...o,
});
const reply = (by: string, o: Record<string, unknown> = {}) => ({ id: 'x', response_text: 'Thank you.', responded_by: by, created_at: daysAgo(1), updated_at: null, edited_at: null, ...o });

const open = (entry = '/business/b1/reviews') => render(
  <MemoryRouter initialEntries={[entry]}><Routes><Route path="/business/:id/reviews" element={<BusinessReviewsPage />} /></Routes></MemoryRouter>,
);
const card = (r: BusinessReview, o: { currentUserId?: string; canReply?: boolean; businessName?: string | null } = {}) => render(
  <MemoryRouter>
    <ReviewCard r={r} currentUserId={'currentUserId' in o ? o.currentUserId : 'u1'} canReply={o.canReply ?? true} businessName={'businessName' in o ? o.businessName : 'Hartwell Heath Golf Club'} onReply={() => {}} onEdit={() => {}} onDelete={() => {}} />
  </MemoryRouter>,
);

const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const group = (kind: 'filter' | 'sort') => $(`[data-review-chips="${kind}"]`)!;
const chips = (kind: 'filter' | 'sort') => Array.from(group(kind).querySelectorAll('button')) as HTMLButtonElement[];
const pressed = (kind: 'filter' | 'sort') => chips(kind).filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent);
const tap = (kind: 'filter' | 'sort', key: string) => fireEvent.click(group(kind).querySelector(`[data-review-chip="${key}"]`)!);
const lastOpts = () => state.calls.at(-1)![1];
const courseChip = (name: string) => within($('[aria-label="Course"]')!).getAllByRole('tab').find((b) => (b.textContent ?? '').includes(name))!;

beforeEach(() => {
  state.result = result();
  state.canManage = true;
  state.businessName = 'Hartwell Heath Golf Club';
  state.calls = [];
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

/* ───────── §1 filter and sort ───────── */

describe('Brief 189 §1 two chip groups', () => {
  it('one row holds the filter group, a hairline, then the sort group', () => {
    open();
    const row = group('filter').parentElement!;
    expect(Array.from(row.children)).toEqual([group('filter'), $('[data-review-chip-divider]'), group('sort')]);
    expect(group('filter').getAttribute('role')).toBe('group');
    expect(group('sort').getAttribute('role')).toBe('group');
    expect(chips('filter').map((b) => b.textContent)).toEqual(['All', 'Awaiting reply']);
    expect(chips('sort').map((b) => b.textContent)).toEqual(['Most recent', 'Lowest rated']);
  });
  it('the hairline is 1px by 18px with 4px either side', () => {
    open();
    const d = $('[data-review-chip-divider]')!;
    expect(d.style.width).toBe('1px');
    expect(d.style.height).toBe('18px');
    expect(d.style.margin).toBe('0px 4px');
    expect(d.getAttribute('aria-hidden')).toBe('true');
  });
  it('opens with exactly one chip selected in each group: All and Most recent', () => {
    open();
    expect(pressed('filter')).toEqual(['All']);
    expect(pressed('sort')).toEqual(['Most recent']);
    expect(lastOpts()).toEqual({ filter: 'all', sort: 'recent', courseId: null });
  });
  it('every chip keeps one style; the selected one differs only in its paint', () => {
    open();
    const [on, off] = chips('filter');
    const [sortOn, sortOff] = chips('sort');
    expect(on.className).toBe(off.className);
    expect(sortOn.className).toBe(on.className);
    expect(on.style.background).toBe(sortOn.style.background);
    expect(off.style.background).toBe(sortOff.style.background);
    expect(on.style.background).not.toBe(off.style.background);
    expect(on.style.color).not.toBe(off.style.color);
  });
  it.each([
    ['all', 'recent', 'All', 'Most recent'],
    ['all', 'lowest', 'All', 'Lowest rated'],
    ['unreplied', 'recent', 'Awaiting reply', 'Most recent'],
    ['unreplied', 'lowest', 'Awaiting reply', 'Lowest rated'],
  ] as const)('filter %s with sort %s is what the read is given', (filter, sort, filterLabel, sortLabel) => {
    open();
    tap('filter', filter);
    tap('sort', sort);
    expect(lastOpts()).toEqual({ filter, sort, courseId: null });
    expect(pressed('filter')).toEqual([filterLabel]);
    expect(pressed('sort')).toEqual([sortLabel]);
  });
  it('tapping the selected chip again leaves it selected', () => {
    open();
    tap('filter', 'all');
    tap('sort', 'recent');
    expect(pressed('filter')).toEqual(['All']);
    expect(pressed('sort')).toEqual(['Most recent']);
  });
  it('changing the sort keeps the filter and the course', () => {
    open();
    fireEvent.click(courseChip('West'));
    tap('filter', 'unreplied');
    expect(lastOpts()).toEqual({ filter: 'unreplied', sort: 'recent', courseId: 'w' });
    tap('sort', 'lowest');
    expect(lastOpts()).toEqual({ filter: 'unreplied', sort: 'lowest', courseId: 'w' });
    expect(pressed('filter')).toEqual(['Awaiting reply']);
    tap('sort', 'recent');
    expect(lastOpts()).toEqual({ filter: 'unreplied', sort: 'recent', courseId: 'w' });
  });
  it('changing the filter keeps the sort and the course; changing the course keeps both', () => {
    open();
    fireEvent.click(courseChip('West'));
    tap('sort', 'lowest');
    tap('filter', 'unreplied');
    expect(lastOpts()).toEqual({ filter: 'unreplied', sort: 'lowest', courseId: 'w' });
    tap('filter', 'all');
    expect(lastOpts()).toEqual({ filter: 'all', sort: 'lowest', courseId: 'w' });
    tap('filter', 'unreplied');
    fireEvent.click(courseChip('East'));
    expect(lastOpts()).toEqual({ filter: 'unreplied', sort: 'lowest', courseId: 'e' });
    expect(pressed('filter')).toEqual(['Awaiting reply']);
    expect(pressed('sort')).toEqual(['Lowest rated']);
  });
  it('?filter=unreplied opens on Awaiting reply with Most recent', () => {
    open('/business/b1/reviews?filter=unreplied');
    expect(pressed('filter')).toEqual(['Awaiting reply']);
    expect(pressed('sort')).toEqual(['Most recent']);
    expect(state.calls[0][1]).toEqual({ filter: 'unreplied', sort: 'recent', courseId: null });
  });
  it('any other ?filter value opens on All', () => {
    open('/business/b1/reviews?filter=lowest');
    expect(pressed('filter')).toEqual(['All']);
    expect(pressed('sort')).toEqual(['Most recent']);
  });
  it('?reply still opens the reply sheet beside the two groups', () => {
    open('/business/b1/reviews?reply=r1');
    expect(screen.getByRole('dialog').textContent).toContain('Reply to review');
    expect(lastOpts()).toEqual({ filter: 'all', sort: 'recent', courseId: null });
  });
});

/* ───────── §2 collapsed text ───────── */

const PARAS = 'A lovely morning out.\n\nThe greens were quick.\n \nWould play again.';

describe('Brief 189 §2 collapsed review text', () => {
  it.each([
    ['a\n\nb', 'a b'],
    ['a \n \n b', 'a b'],
    ['a\r\n\r\nb', 'a b'],
    ['a\rb', 'a b'],
    ['a\nb\n\n\nc', 'a b c'],
    ['\n\na\n\n', 'a'],
    ['one  two', 'one  two'],
    ['no breaks at all', 'no breaks at all'],
  ])('%j collapses to %j', (input, expected) => {
    expect(collapseReviewText(input)).toBe(expected);
  });
  const body = () => $('p.line-clamp-4, p.mt-2') as HTMLElement;
  const overflow = () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(80);
  };
  it('collapsed: paragraphs read as one run with no line break, still clamped to four lines', () => {
    overflow();
    card(review({ review: PARAS }));
    expect(body().className).toContain('line-clamp-4');
    expect(body().textContent).toBe('A lovely morning out. The greens were quick. Would play again.');
    expect(body().textContent).not.toMatch(/[\r\n]/);
  });
  it('More shows the text as written with its line breaks; Less collapses it again', () => {
    overflow();
    card(review({ review: PARAS }));
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(body().className).not.toContain('line-clamp-4');
    expect(body().textContent).toBe(PARAS);
    expect(body().textContent).toContain('\n\n');
    fireEvent.click(screen.getByRole('button', { name: 'Less' }));
    expect(body().className).toContain('line-clamp-4');
    expect(body().textContent).not.toMatch(/[\r\n]/);
  });
  it('More is offered from the collapsed text overflowing, and not when it fits', () => {
    card(review({ review: PARAS }));
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
    cleanup();
    overflow();
    card(review({ review: PARAS }));
    expect(screen.getByRole('button', { name: 'More' })).toBeTruthy();
  });
  it('a review with no line breaks reads exactly as before', () => {
    card(review());
    expect(body().textContent).toBe('Greens were quick and true.');
  });
});

/* ───────── §3 summary line ───────── */

describe('Brief 189 §3 summary line', () => {
  it('reads "out of 10 · 9 reviews"', () => {
    open();
    expect(screen.getByText('out of 10 · 9 reviews')).toBeTruthy();
    expect(document.body.textContent).not.toContain('out of 10 - ');
  });
  it('reads "out of 10 · 1 review"', () => {
    state.result = result({}, 1);
    open();
    expect(screen.getByText('out of 10 · 1 review')).toBeTruthy();
  });
  it('reads "out of 10 · 0 reviews" with none', () => {
    state.result = result({ reviews: [] }, 0);
    open();
    expect(screen.getByText('out of 10 · 0 reviews')).toBeTruthy();
  });
});

/* ───────── §4 who replied ───────── */

describe('Brief 189 §4 who replied', () => {
  const header = () => $('[data-reply-header]')!;
  it('your own reply reads "You replied · {when}"', () => {
    card(review({ response: reply('u1') }));
    expect(header().textContent).toMatch(/^You replied · \S/);
    expect(header().textContent).not.toContain('Hartwell');
  });
  it('a teammate\'s reply reads "{business} replied · {when}" with the full name', () => {
    card(review({ response: reply('someone-else') }));
    expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · \S/);
    expect(header().textContent).not.toContain('You replied');
  });
  it('the when part is the same for both, including "edited"', () => {
    card(review({ response: reply('u1') }));
    const mine = header().textContent!.replace('You replied', '');
    cleanup();
    card(review({ response: reply('someone-else') }));
    expect(header().textContent!.replace('Hartwell Heath Golf Club replied', '')).toBe(mine);
    cleanup();
    card(review({ response: reply('someone-else', { edited_at: daysAgo(0) }) }));
    expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · .+ · edited /);
  });
  it('the header is one line that ends in an ellipsis when it does not fit', () => {
    card(review({ response: reply('someone-else') }), { businessName: 'The Royal and Ancient Example Golf and Country Club of Somewhere' });
    expect(header().className).toContain('truncate');
    expect(header().textContent).toContain('The Royal and Ancient Example Golf and Country Club of Somewhere replied');
  });
  it('"You" follows who wrote the reply, not the viewer\'s role', () => {
    card(review({ response: reply('u1') }), { canReply: false });
    expect(header().textContent).toMatch(/^You replied · /);
    cleanup();
    card(review({ response: reply('someone-else') }), { currentUserId: undefined });
    expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · /);
  });
  it('Edit and Delete stay with your own reply only', () => {
    card(review({ response: reply('someone-else') }));
    expect(screen.queryByRole('button', { name: /Edit/ })).toBeNull();
    cleanup();
    card(review({ response: reply('u1') }));
    expect(screen.getByRole('button', { name: /Edit/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Delete/ })).toBeTruthy();
  });
  it('the page gives the card the business name from the business profile', () => {
    state.result = result({ reviews: [review({ response: reply('someone-else') })] });
    open();
    expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · /);
  });
  it('before the name is known a teammate\'s reply reads "Replied", never "You replied"', () => {
    card(review({ response: reply('someone-else') }), { businessName: undefined });
    expect(header().textContent).toMatch(/^Replied · /);
  });
});
