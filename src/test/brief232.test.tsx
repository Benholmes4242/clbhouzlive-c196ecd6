/* Brief 232: Top 100 compare chart prints the island's filled triangles
   (▴ U+25B4 up, ▾ U+25BE down) in place of arrows. Structure only. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Top100CompareChart } from '@/components/courses/top100/Top100CompareChart';
import type { ArgumentRow } from '@/components/courses/top100/theArgument';

vi.mock('@/components/explore-tab-new/courseled/CourseImageFallback', () => ({ CourseImageFallback: () => null }));
vi.mock('@/components/ui/BottomSheet', () => ({ BottomSheet: ({ children }: { children: React.ReactNode }) => <div role="dialog">{children}</div> }));

afterEach(cleanup);

const row = (id: string, listRank: number, memberRank: number): ArgumentRow =>
  ({ id, name: id, imageUrl: null, publishedRank: listRank, rating: 8, ratingCount: 5, memberRank, listRank, divergence: listRank - memberRank });
/* up: golfers put it 2 higher; down: 3 lower; same: agreed. */
const rows = [row('up', 3, 1), row('down', 1, 4), row('same', 2, 2), row('other', 4, 3)];
const badge = (c: HTMLElement, id: string) => c.querySelector(`button[aria-label="${id}"] .t100b-badge`);

describe('Brief 232: triangles instead of arrows', () => {
  it('the up gap renders ▴n in t100b-up', () => {
    const { container } = render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);
    expect(badge(container, 'up')?.textContent).toBe('\u25B42');
    expect(badge(container, 'up')?.className).toBe('t100b-badge t100b-up');
  });
  it('the down gap renders ▾n in t100b-down', () => {
    const { container } = render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);
    expect(badge(container, 'down')?.textContent).toBe('\u25BE3');
    expect(badge(container, 'down')?.className).toBe('t100b-badge t100b-down');
  });
  it('"=" is unchanged for a course golfers agree on', () => {
    const { container } = render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);
    expect(badge(container, 'same')?.textContent).toBe('=');
    expect(badge(container, 'same')?.className).toBe('t100b-badge');
  });
  it('the this-month line renders ▴ for a rise and ▾ for a fall, tone and link kept', () => {
    const baseline = new Map([['up', 3], ['down', 2]]);
    const { container } = render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} baseline={baseline} />);
    fireEvent.click(screen.getByRole('button', { name: 'up' }));
    let move = container.querySelector('[data-compare-detail] .t100b-move') as HTMLElement;
    expect(move.textContent).toBe('\u25B42 this month');
    expect(move.getAttribute('data-tone')).toBe('up');
    expect(container.querySelector('[data-compare-detail] .t100b-view')?.textContent).toBe('View course ›');
    fireEvent.click(screen.getByRole('button', { name: 'down' }));
    move = container.querySelector('[data-compare-detail] .t100b-move') as HTMLElement;
    expect(move.textContent).toBe('\u25BE2 this month');
    expect(move.getAttribute('data-tone')).toBe('down');
  });
  it('no ↑ or ↓ remains anywhere in Top100CompareChart.tsx', () => {
    const src = readFileSync('src/components/courses/top100/Top100CompareChart.tsx', 'utf8');
    expect(src).not.toMatch(/[\u2191\u2193]/);
    expect(src).toContain("`${up ? '\u25B4' : '\u25BE'}${Math.abs(row.divergence)}`");
  });
});
