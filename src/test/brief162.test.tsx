/** Brief 162 — Your top 10 manage sheet (mock162_top_ten_sheet.html). Structure only. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import type { TopTenCourse } from '@/hooks/useUserTopTenCourses';

const h = vi.hoisted(() => ({
  topTen: [] as unknown[],
  isLoading: false,
  activity: [] as unknown[],
  rows: [] as unknown[],
  addCourse: vi.fn(),
  removeCourse: vi.fn(),
  reorderTopTen: vi.fn(),
  removeCourseAsync: vi.fn(),
  reorderTopTenAsync: vi.fn(),
  toastError: vi.fn(),
  request: vi.fn(),
  del: vi.fn(),
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useUserCourseActivity', () => ({ useUserCourseActivity: () => ({ data: h.activity }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: h.topTen, isLoading: h.isLoading, addCourse: h.addCourse, removeCourse: h.removeCourse, reorderTopTen: h.reorderTopTen, removeCourseAsync: h.removeCourseAsync, reorderTopTenAsync: h.reorderTopTenAsync, isRemoving: false }) }));
vi.mock('@/lib/courses/listRank', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/courses/listRank')>(), useCourseListRanks: () => ({ data: new Map() }) }));
vi.mock('@/components/courses/requestCourseSheetStore', () => ({ openRequestCourseSheet: h.request }));
vi.mock('@/lib/toast', () => ({ toast: { error: h.toastError, success: vi.fn() } }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const m of ['select', 'in', 'ilike', 'limit', 'eq', 'order']) chain[m] = vi.fn(() => chain);
  chain.delete = vi.fn(() => { h.del(); return chain; });
  chain.then = (res: (v: unknown) => unknown) => res({ data: h.rows, error: null });
  return { SUPABASE_URL: 'https://example.supabase.co', supabase: { from: vi.fn(() => chain), rpc: vi.fn(async () => ({ data: null, error: null })) } };
});

import { AddCourseModal } from '@/components/profile/courses/AddCourseModal';

const course = (n: number, extra: Partial<TopTenCourse> = {}): TopTenCourse => ({
  id: `c${n}`, course_id: `c${n}`, position: n, name: `Course ${n}`, country: 'Scotland', is_pinned: true, rating: 9, golfers_score: 8.1 + n / 10, ...extra,
});
let client: QueryClient;
let onClose: ReturnType<typeof vi.fn>;
const mount = (initialTab: 'manage' | 'add' = 'manage') => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  vi.spyOn(client, 'refetchQueries');
  onClose = vi.fn();
  return render(<QueryClientProvider client={client}><MemoryRouter><AddCourseModal userId="me" existingCourseIds={[]} initialTab={initialTab} onClose={onClose} /></MemoryRouter></QueryClientProvider>);
};
const rows = () => screen.queryAllByTestId('top-ten-row');
const colour = (v: string) => { const el = document.createElement('span'); el.style.color = v; document.body.appendChild(el); const c = getComputedStyle(el).color; el.remove(); return c; };

beforeEach(() => {
  h.topTen = [course(1), course(2, { rating: null }), course(3)];
  h.isLoading = false; h.activity = []; h.rows = [];
  for (const f of [h.addCourse, h.removeCourse, h.reorderTopTen, h.request, h.del, h.toastError]) f.mockReset();
  h.removeCourseAsync.mockReset().mockResolvedValue(undefined);
  h.reorderTopTenAsync.mockReset().mockResolvedValue(undefined);
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Brief 162 top ten sheet', () => {
  it('1 header: title id, own close wrapper in ink, no Done/Cancel; add view puts Back before the title block', () => {
    mount();
    const title = document.getElementById('add-course-title')!;
    const close = title.parentElement!.nextElementSibling!.querySelector('button')!;
    expect(close).toHaveAttribute('aria-label', 'Close');
    expect(getComputedStyle(close).color).toBe(colour(A.INK));
    expect(screen.queryByRole('button', { name: 'Done' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    fireEvent.click(screen.getAllByTestId('top-ten-empty')[0]);
    const back = screen.getByRole('button', { name: 'Back' });
    expect(back.nextElementSibling).toBe(document.getElementById('add-course-title')!.parentElement);
  });

  it('2 rows put You before Golfers, Golfers from golfers_score, no remove cross and no amber in the file', () => {
    mount();
    const row = rows()[0];
    const you = within(row).getByTestId('top-ten-you');
    const golfers = within(row).getByTestId('top-ten-golfers');
    expect(you.compareDocumentPosition(golfers) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(golfers.firstElementChild!.textContent).toBe('8.2');
    expect(within(rows()[1]).getByTestId('top-ten-you').firstElementChild!.textContent).toBe('–');
    expect(row.textContent).not.toContain('×');
    const src = readFileSync(resolve(process.cwd(), 'src/components/profile/courses/AddCourseModal.tsx'), 'utf8');
    expect(src).not.toMatch(/#F7931E|A\.AMBER|course_rating_stats/i);
  });

  it('3 only the handle carries drag listeners and touch-action none', () => {
    mount();
    const row = rows()[0];
    const handle = within(row).getByTestId('top-ten-handle');
    // jsdom drops touch-action, so its single owner is checked in source: the handle button.
    const src = readFileSync(resolve(process.cwd(), 'src/components/profile/courses/AddCourseModal.tsx'), 'utf8');
    expect(src.match(/touchAction/g)).toHaveLength(1);
    expect(src).toMatch(/data-testid="top-ten-handle"[\s\S]{0,300}touchAction: 'none'/);
    expect(row.getAttribute('style')).not.toContain('touch-action');
    expect(row).not.toHaveAttribute('aria-roledescription');
    expect(within(row).getByTestId('top-ten-row-open')).not.toHaveAttribute('aria-roledescription');
  });

  it('4 tapping a row opens one band with three actions; another closes it; unscored says Score it', () => {
    mount();
    fireEvent.click(within(rows()[0]).getByTestId('top-ten-row-open'));
    expect(screen.getAllByTestId('top-ten-band')).toHaveLength(1);
    expect(within(screen.getByTestId('top-ten-band')).getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Edit score' })).toBeInTheDocument();
    fireEvent.click(within(rows()[1]).getByTestId('top-ten-row-open'));
    expect(screen.getAllByTestId('top-ten-band')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Score it' })).toBeInTheDocument();
    expect(rows()[1].nextElementSibling).toBe(screen.getByTestId('top-ten-band'));
  });

  it('5 remove defers behind Undo, then commits remove and a compacted pinned reorder; close commits at once', async () => {
    vi.useFakeTimers();
    mount();
    fireEvent.click(within(rows()[0]).getByTestId('top-ten-row-open'));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(rows()).toHaveLength(2);
    expect(rows().map(r => within(r).getByTestId('top-ten-rank').textContent)).toEqual(['1', '2']);
    expect(screen.getAllByTestId('top-ten-empty')).toHaveLength(8);
    expect(screen.getByTestId('top-ten-toast')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(rows()).toHaveLength(3);
    act(() => { vi.advanceTimersByTime(6000); });
    expect(h.removeCourseAsync).not.toHaveBeenCalled();

    fireEvent.click(within(rows()[0]).getByTestId('top-ten-row-open'));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await act(async () => { vi.advanceTimersByTime(5000); });
    expect(h.removeCourseAsync).toHaveBeenCalledTimes(1);
    expect(h.removeCourseAsync.mock.calls[0][0]).toBe('c1');
    expect(h.removeCourseAsync.mock.invocationCallOrder[0]).toBeLessThan(h.reorderTopTenAsync.mock.invocationCallOrder[0]);
    expect(h.reorderTopTenAsync.mock.calls[0][0]).toEqual([
      { course_id: 'c2', position: 1, is_pinned: true },
      { course_id: 'c3', position: 2, is_pinned: true },
    ]);

    cleanup(); h.removeCourseAsync.mockClear();
    mount();
    fireEvent.click(within(rows()[2]).getByTestId('top-ten-row-open'));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(h.removeCourseAsync).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
  });

  it('6 a rejected write shows the app error toast and refetches, never server text', () => {
    h.reorderTopTen.mockImplementation((_u: unknown, o: { onError?: (e: Error) => void }) => o?.onError?.(new Error('pg: secret server text')));
    h.topTen = [course(1, { is_pinned: false }), course(2, { is_pinned: false })];
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'My order' }));
    expect(screen.getByTestId('top-ten-toast').textContent).toContain("Couldn't save that. Try again.");
    expect(document.body.textContent).not.toContain('secret server text');
    expect(client.refetchQueries).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['user-top-ten-courses', 'me'] }));
  });

  it('7 By your scores with pins opens the card naming unscored courses; Keep closes, Sort deletes', async () => {
    h.topTen = [course(1), course(2, { rating: null }), course(3, { rating: null })];
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'By your scores' }));
    expect(screen.getByTestId('top-ten-confirm-names').textContent).toBe('Course 2 and Course 3.');
    expect(rows()).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Keep my order' }));
    expect(screen.queryByTestId('top-ten-confirm')).toBeNull();
    expect(h.del).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'By your scores' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sort by score' }));
    await waitFor(() => expect(h.del).toHaveBeenCalledTimes(1));
  });

  it('8 zero courses: no switch, the lede and ten empty places; loading: eight placeholder rows', () => {
    h.topTen = [];
    mount();
    expect(screen.queryByRole('button', { name: 'My order' })).toBeNull();
    expect(screen.getByText(/Ten courses\./)).toBeInTheDocument();
    const empty = screen.getAllByTestId('top-ten-empty');
    expect(empty).toHaveLength(10);
    expect(empty[0].textContent).toContain('Add your number {{word}}');
    expect(empty[1].textContent).toContain('Add a course');
    cleanup();
    h.isLoading = true;
    mount();
    expect(screen.getAllByTestId('top-ten-skeleton-row')).toHaveLength(8);
    expect(screen.getByRole('button', { name: 'My order' })).toBeInTheDocument();
  });

  it('9 add view: field, both kickers, pick meta; a settled empty search offers Request a course with the query', async () => {
    h.activity = [{ course_id: 'p1', has_rating: true, rating_value: 8.4 }];
    h.rows = [{ id: 'p1', name: 'Played One', country: 'Wales' }];
    mount();
    fireEvent.click(screen.getAllByTestId('top-ten-empty')[0]);
    expect(screen.getByPlaceholderText('Search any course')).toBeInTheDocument();
    expect(await screen.findByText("Courses you've played")).toBeInTheDocument();
    expect(screen.getByTestId('top-ten-pick-meta').textContent).toBe('Wales · You {{score}}');
    h.rows = [{ id: 'x1', name: 'Other One', country: 'Fife' }];
    fireEvent.change(screen.getByPlaceholderText('Search any course'), { target: { value: 'Other' } });
    expect(await screen.findByText('More courses')).toBeInTheDocument();
    h.rows = [];
    fireEvent.change(screen.getByPlaceholderText('Search any course'), { target: { value: 'zzqq' } });
    const block = await screen.findByTestId('top-ten-no-match');
    fireEvent.click(within(block).getByRole('button', { name: 'Request a course' }));
    expect(h.request).toHaveBeenCalledWith('zzqq');
  });

  it('10 full ten: picking opens the swap step; Replace quiet until chosen; chosen radio is white', async () => {
    h.topTen = Array.from({ length: 10 }, (_, i) => course(i + 1));
    h.activity = [{ course_id: 'p1', has_rating: false, rating_value: null }];
    h.rows = [{ id: 'p1', name: 'Played One', country: 'Wales' }];
    mount('add');
    fireEvent.click(await screen.findByTestId('top-ten-pick'));
    expect(document.getElementById('add-course-title')!.textContent).toBe('Your ten is full');
    const replace = screen.getByTestId('top-ten-replace');
    expect(replace).toBeDisabled();
    const swap = screen.getAllByTestId('top-ten-swap-row');
    expect(swap).toHaveLength(3);
    fireEvent.click(swap[0]);
    expect(replace).not.toBeDisabled();
    expect(getComputedStyle(within(swap[0]).getByTestId('top-ten-radio')).backgroundColor).toBe(colour(A.INK));
    fireEvent.click(screen.getByRole('button', { name: 'Show all ten' }));
    expect(screen.getAllByTestId('top-ten-swap-row')).toHaveLength(10);
  });
});

describe('Brief 162b removal and swap survive closing', () => {
  const compacted = [{ course_id: 'c2', position: 1, is_pinned: true }, { course_id: 'c3', position: 2, is_pinned: true }];
  const removeFirst = () => {
    fireEvent.click(within(rows()[0]).getByTestId('top-ten-row-open'));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  };
  it('a Close at once then unmount: remove then compacted reorder', async () => {
    const view = mount();
    removeFirst();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    view.unmount();
    await waitFor(() => expect(h.reorderTopTenAsync).toHaveBeenCalledWith(compacted));
    expect(h.removeCourseAsync).toHaveBeenCalledWith('c1');
    expect(h.removeCourseAsync.mock.invocationCallOrder[0]).toBeLessThan(h.reorderTopTenAsync.mock.invocationCallOrder[0]);
  });
  it('b unmount without Close: the same sequence', async () => {
    const view = mount();
    removeFirst();
    view.unmount();
    await waitFor(() => expect(h.reorderTopTenAsync).toHaveBeenCalledWith(compacted));
    expect(h.removeCourseAsync).toHaveBeenCalledWith('c1');
  });
  it('c remove rejects after unmount: no reorder, standard toast', async () => {
    let reject!: (e: Error) => void;
    h.removeCourseAsync.mockImplementation(() => new Promise((_r, j) => { reject = j; }));
    const view = mount();
    removeFirst();
    view.unmount();
    reject(new Error('server text'));
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith("Couldn't save your top 10. Try again."));
    expect(h.reorderTopTenAsync).not.toHaveBeenCalled();
  });
  it('d full-ten swap closed before the remove resolves still lands the incoming course', async () => {
    let resolve!: () => void;
    h.removeCourseAsync.mockImplementation(() => new Promise<void>((r) => { resolve = r; }));
    h.topTen = Array.from({ length: 10 }, (_, i) => course(i + 1));
    h.activity = [{ course_id: 'p1', has_rating: false, rating_value: null }];
    h.rows = [{ id: 'p1', name: 'Played One', country: 'Wales' }];
    const view = mount('add');
    fireEvent.click(await screen.findByTestId('top-ten-pick'));
    fireEvent.click(screen.getAllByTestId('top-ten-swap-row')[0]);
    fireEvent.click(screen.getByTestId('top-ten-replace'));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    view.unmount();
    resolve();
    await waitFor(() => expect(h.reorderTopTenAsync).toHaveBeenCalled());
    expect(h.removeCourseAsync).toHaveBeenCalledWith('c8');
    expect(h.reorderTopTenAsync.mock.calls[0][0]).toContainEqual({ course_id: 'p1', position: 8, is_pinned: true });
    expect(h.reorderTopTenAsync.mock.calls[0][0]).toHaveLength(10);
  });
});
