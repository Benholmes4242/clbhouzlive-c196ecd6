/* Brief 73 — Top 100: one chart; the higher/lower lists are removed, the
   caption always carries the tap hint and the Detail panel carries the
   month's move. Structural only; no translated words are mocked. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { TheArgumentSection } from '@/components/courses/top100/TheArgumentSection';
import { Top100CompareChart } from '@/components/courses/top100/Top100CompareChart';
import type { ArgumentRow } from '@/components/courses/top100/theArgument';

vi.mock('@/components/explore-tab-new/courseled/CourseImageFallback', () => ({ CourseImageFallback: () => null }));
vi.mock('@/components/ui/BottomSheet', () => ({ BottomSheet: ({ children }: { children: React.ReactNode }) => <div role="dialog">{children}</div> }));

afterEach(cleanup);

/** n rows; listRank i, memberRank shifted so every row diverges except where noted. */
const rows = (n: number): ArgumentRow[] => Array.from({ length: n }, (_, i) => {
  const listRank = i + 1;
  const memberRank = i % 2 === 0 ? Math.min(n, listRank + 1) : Math.max(1, listRank - 1);
  return { id: `c${listRank}`, name: `Course ${listRank}`, imageUrl: null, publishedRank: listRank, rating: 8, ratingCount: 5, memberRank, listRank, divergence: listRank - memberRank };
});

const open = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('Brief 73 — one chart', () => {
  it('(a) no "Golfers rate higher" / "Golfers rate lower" text renders', () => {
    const r = rows(6);
    const { container } = render(<TheArgumentSection rows={r} higher={r.filter(x => x.divergence > 0)} lower={r.filter(x => x.divergence < 0)} onOpenCourse={vi.fn()} />);
    expect(container.textContent).not.toMatch(/Golfers rate higher/i);
    expect(container.textContent).not.toMatch(/Golfers rate lower/i);
    expect(container.querySelector('.t100b-argument-button')).toBeNull();
    expect(container.querySelector('.t100b-chart')).not.toBeNull();
  });

  it('(a) the chart renders from higher and lower when rows is absent', () => {
    const r = rows(6);
    const { container } = render(<TheArgumentSection higher={r.filter(x => x.divergence > 0)} lower={r.filter(x => x.divergence < 0)} onOpenCourse={vi.fn()} />);
    expect(container.querySelectorAll('[data-compare-row]').length).toBe(r.filter(x => x.divergence !== 0).length);
  });

  it('(b) both caption variants end "Tap a course to see why."', () => {
    const capped = render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />);
    expect(capped.container.querySelector('.t100b-caption')?.textContent).toBe('The 10 biggest gaps of the 19, in official order. Tap a course to see why.');
    capped.unmount();
    const { container } = render(<Top100CompareChart rows={rows(8)} onOpenCourse={vi.fn()} />);
    expect(container.querySelector('.t100b-caption')?.textContent).toBe('In official order. Tap a course to see why.');
  });

  it('(c) baseline 2 places lower than memberRank shows ↑2 this month, tone up', () => {
    const r = rows(8); const target = r[2];
    render(<Top100CompareChart rows={r} baseline={new Map([[target.id, target.memberRank + 2]])} onOpenCourse={vi.fn()} />);
    open(target.name);
    const move = document.querySelector('[data-compare-detail] .t100b-move') as HTMLElement;
    expect(move.textContent).toBe('↑2 this month');
    expect(move.getAttribute('data-tone')).toBe('up');
    expect(move.nextElementSibling?.className).toBe('t100b-view');
  });

  it('(c) baseline 3 places higher than memberRank shows ↓3 this month, tone down', () => {
    const r = rows(8); const target = r[5];
    render(<Top100CompareChart rows={r} baseline={new Map([[target.id, target.memberRank - 3]])} onOpenCourse={vi.fn()} />);
    open(target.name);
    const move = document.querySelector('[data-compare-detail] .t100b-move') as HTMLElement;
    expect(move.textContent).toBe('↓3 this month');
    expect(move.getAttribute('data-tone')).toBe('down');
  });

  it('(c) no move line when the baseline equals memberRank, misses the course or is absent', () => {
    const r = rows(8); const target = r[2];
    for (const baseline of [new Map([[target.id, target.memberRank]]), new Map([['other', 4]]), undefined]) {
      const { unmount } = render(<Top100CompareChart rows={r} baseline={baseline} onOpenCourse={vi.fn()} />);
      open(target.name);
      expect(document.querySelector('[data-compare-detail]')).not.toBeNull();
      expect(document.querySelector('.t100b-move')).toBeNull();
      unmount();
    }
  });

  it('(d) the SEE ALL sheet Detail shows the move too', () => {
    const r = rows(19); const target = r[18];
    render(<Top100CompareChart rows={r} baseline={new Map([[target.id, target.memberRank + 4]])} onOpenCourse={vi.fn()} />);
    fireEvent.click(document.querySelector('.t100b-see-all') as HTMLElement);
    const sheet = screen.getByRole('dialog');
    fireEvent.click(within(sheet).getByRole('button', { name: target.name }));
    const move = sheet.querySelector('[data-compare-detail] .t100b-move') as HTMLElement;
    expect(move.textContent).toBe('↑4 this month');
    expect(move.getAttribute('data-tone')).toBe('up');
  });
});
