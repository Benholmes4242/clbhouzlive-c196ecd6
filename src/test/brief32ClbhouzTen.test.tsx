import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { chartCardSize, chartVisible, prosEligible, movementLabel, type TenChart, type ChartRow } from '@/components/courses/browse/clbhouzTenRules';
const state = vi.hoisted(() => ({ everyone: null as TenChart | null, pros: null as TenChart | null }));
vi.mock('@/components/courses/browse/useClbhouzTenChart', () => ({ useClbhouzTenChart: (cohort: string) => ({ data: cohort === 'everyone' ? state.everyone : state.pros, isPending: false, isError: false }) }));
import { ClbhouzTenSection } from '@/components/courses/browse/ClbhouzTenSection';
import { ClbhouzTenSheet } from '@/components/courses/browse/ClbhouzTenSheet';
import { readFileSync } from 'node:fs';
function chart(count = 7, voters = 5): TenChart {
 return { week_start: '2026-11-23', cohort: 'everyone', everyone_voters: 20, pros_voters: voters, rows: Array.from({ length: count }, (_, i): ChartRow => ({ rank: i + 1, course_id: `course-${i}`, name: `Course ${i}`, region: 'Fife', sub_country: 'Scotland', country: 'GB', thumbnail_image: null, points: 20 - i, tens: 3, number_ones: 1, movement: null, delta: null, story: null, weeks_on_chart: 1, weeks_at_one: 0, best_rank: i + 1 })) };
}
beforeEach(() => {
 cleanup(); state.everyone = chart(); state.pros = chart(3);
 Element.prototype.scrollIntoView = vi.fn(); Element.prototype.scrollTo = vi.fn();
});
describe('Brief 32 chart rules', () => {
 it('floors a 390 container to 264 × 322', () => { expect(chartCardSize(390)).toEqual({ width: 264, height: 322 }); });
 it('floors a 320 container to 213 × 259', () => { expect(chartCardSize(320)).toEqual({ width: 213, height: 259 }); });
 it('requires three Everyone rows', () => { expect(chartVisible(chart(2))).toBe(false); expect(chartVisible(chart(3))).toBe(true); });
 it('requires five Pros voters and three Pros rows', () => { expect(prosEligible(chart(7, 4), chart(3))).toBe(false); expect(prosEligible(chart(7, 5), chart(2))).toBe(false); expect(prosEligible(chart(7, 5), chart(3))).toBe(true); });
 it('maps every movement and omits first-week movement', () => {
  expect(movementLabel({ movement: 'up', delta: 3 })).toBe('▲3');
  expect(movementLabel({ movement: 'down', delta: -2 })).toBe('▼2');
  expect(movementLabel({ movement: 'same', delta: 0 })).toBe('NO CHANGE');
  expect(movementLabel({ movement: 'new', delta: null })).toBe('NEW');
  expect(movementLabel({ movement: 're', delta: null })).toBe('RE');
  expect(movementLabel({ movement: null, delta: null })).toBeNull();
 });
 it('renders no section below the Everyone threshold', () => { state.everyone = chart(2); const { container } = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>); expect(container.querySelector('[data-clb-ten]')).toBeNull(); });
 it('renders no toggle at four voters and the toggle at five', () => { state.everyone = chart(7, 4); const view = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>); expect(screen.queryByRole('button', { name: 'Pros' })).toBeNull(); state.everyone = chart(7, 5); view.rerender(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>); expect(screen.getByRole('button', { name: 'Pros' })).toBeInTheDocument(); });
 it('draws #1 and rows 2 to 5 with no ticks, and the Pros board on cohort switch', () => {
  const { container } = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>);
  expect(container.querySelectorAll('[data-ten-one]')).toHaveLength(1); expect(container.querySelectorAll('[data-ten-row]')).toHaveLength(4); expect(container.querySelectorAll('.clb-ten-card, .clb-ten-tick')).toHaveLength(0);
  fireEvent.click(screen.getByRole('button', { name: 'Pros' })); expect(container.querySelectorAll('[data-ten-one]')).toHaveLength(1); expect(container.querySelectorAll('[data-ten-row]')).toHaveLength(2); expect(screen.getByRole('button', { name: 'Pros' })).toHaveAttribute('aria-pressed', 'true');
 });
 it('carries the band head with the week as day and month, never the raw date', () => {
  const { container } = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>);
  const eyebrow = container.querySelector('[data-ov48-head] [data-ten-eyebrow]'); const title = container.querySelector('[data-ov48-head] h2.ten222-title');
  expect(eyebrow).not.toBeNull(); expect(title).not.toBeNull();
  expect(eyebrow?.textContent).toContain('23 NOV');
  expect(container.textContent).not.toContain('2026-11-23');
 });
 it('marks exactly the requested course in the reusable sheet', () => {
  render(<MemoryRouter><ClbhouzTenSheet open cohort="everyone" highlightCourseId="course-3" onOpenChange={() => {}} /></MemoryRouter>);
  expect(document.querySelectorAll('[data-highlight=true]')).toHaveLength(1); expect(document.querySelector('[data-highlight=true]')).toHaveTextContent('Course 3');
 });
 it('prints the voters line where the swipe hint was', () => {
  const { container } = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>);
  expect(screen.queryByText('Swipe for 2 to 7')).toBeNull();
  expect(container.querySelector('[data-ten-voters]')).toHaveTextContent('20 golfers voted this week');
 });
 it('binds up and down movement pills to the signed-off colors', () => {
  const data = chart();
  data.rows[0] = { ...data.rows[0], movement: 'up', delta: 3 };
  data.rows[1] = { ...data.rows[1], movement: 'down', delta: -2 };
  state.everyone = data;
  const { container } = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>);
  expect(container.querySelector('[data-movement=up]')).toHaveTextContent('▲3');
  expect(container.querySelector('[data-movement=down]')).toHaveTextContent('▼2');
  const css = readFileSync('src/styles/clbhouz-ten.css', 'utf8');
  expect(css).toContain('--ten-up:#3DDC97'); expect(css).toContain('--ten-down:#F0544A');
  expect(css).toContain('.clb-ten-movement[data-movement=up]{color:var(--ten-up)}');
  expect(css).toContain('.clb-ten-movement[data-movement=down]{color:var(--ten-down)}');
 });
 it('omits every movement pill for null first-week movements', () => {
  const { container } = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>);
  expect(container.querySelectorAll('[data-ten-one], [data-ten-row]')).toHaveLength(5);
  expect(container.querySelectorAll('.clb-ten-movement, [data-ten-chip], [data-ten-move]')).toHaveLength(0);
 });
});
