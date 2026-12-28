/** Brief 259 — GB&I Top 100 collection: pure rules, page states and the two
 * once-only seen-marking paths. No live backend is contacted. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CollectionLogo } from '@/features/top100-collection/CollectionLogo';
import { Top100CollectionPage } from '@/features/top100-collection/Top100CollectionPage';
import {
  collectionHowLabel,
  fallbackCourseName,
  formatCollectionDate,
  formatCollectionMonth,
  groupCollectionByYear,
  logoDimensions,
  nationLabel,
  projectCollectionPoint,
  sortCollectionCourses,
  type CollectionCourse,
  type CollectionPayload,
} from '@/features/top100-collection/collectionRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));

const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
const q = (selector: string) => document.querySelector<HTMLElement>(selector);
const qa = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));

function course(rank: number, over: Partial<CollectionCourse> = {}): CollectionCourse {
  return {
    course_id: `course-${rank}`, rank, name: `Course ${rank}`, short_name: `Course ${rank}`,
    logo_url: null, lat: 55, lng: -4, nation: 'Scotland', collected: rank <= 2,
    date: rank === 1 ? '2024-06-02' : rank === 2 ? '2025-01-04' : null, how: 'played', ...over,
  };
}
const courses = () => Array.from({ length: 100 }, (_, index) => course(index + 1));
function data(over: Partial<CollectionPayload> = {}): CollectionPayload {
  return {
    visible: true, own: true, list: { slug: 'gb-i', name: 'GB&I Top 100' },
    holder: { name: 'A Member', avatar_url: null }, total: 100, collected: 2,
    since: '2024-06-02', latest: { course_id: 'course-1', short_name: 'Course 1', date: '2024-06-02' },
    tier: null, bronze: 25, silver: 50, gold: 75,
    nations: ['Scotland', 'England', 'Wales', 'Northern Ireland', 'Ireland'].map((nation) => ({ nation, total: 20, collected: nation === 'Scotland' ? 2 : 0 })),
    courses: courses(), intro_seen: true, new_course_ids: [], ...over,
  };
}
function mount(payload: CollectionPayload, own = true) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  rpc.mockImplementation((name: string) => Promise.resolve(name === 'get_top100_collection' ? { data: payload, error: null } : { data: {}, error: null }));
  const onClose = vi.fn();
  const view = render(<QueryClientProvider client={client}><MemoryRouter><Top100CollectionPage userId="member-1" own={own} onClose={onClose} /></MemoryRouter></QueryClientProvider>);
  return { ...view, client, onClose };
}
const markCalls = () => rpc.mock.calls.filter(([name]) => name === 'mark_top100_seen');

afterEach(() => { cleanup(); vi.clearAllMocks(); vi.useRealTimers(); });

describe('Brief 259 pure collection rules', () => {
  it('fits wide, tall and square logos by area and caps both axes', () => {
    expect(logoDimensions(96, 400, 96).width).toBeCloseTo(88.32);
    expect(logoDimensions(96, 400, 96).height).toBeLessThanOrEqual(67.2);
    expect(logoDimensions(96, 48, 400).height).toBeCloseTo(67.2);
    expect(logoDimensions(96, 48, 400).width).toBeLessThanOrEqual(88.32);
    const square = logoDimensions(96, 100, 100);
    expect(square.width).toBeCloseTo(square.height);
    expect(square.width).toBeLessThan(88.32);
  });
  it('sorts A–Z without a leading The, by rank, and Recent by year', () => {
    const rows = [course(2, { short_name: 'The Old Course', date: '2024-01-01' }), course(1, { short_name: 'Aberdeen', date: '2026-01-01' }), course(3, { short_name: 'Royal Birkdale', date: '2025-01-01' })];
    expect(sortCollectionCourses(rows, 'az').map((row) => row.short_name)).toEqual(['Aberdeen', 'The Old Course', 'Royal Birkdale']);
    expect(sortCollectionCourses(rows, 'rank').map((row) => row.rank)).toEqual([1, 2, 3]);
    expect(sortCollectionCourses(rows, 'recent').map((row) => row.rank)).toEqual([1, 3, 2]);
    expect(groupCollectionByYear(rows).map((group) => group.year)).toEqual(['2026', '2025', '2024']);
  });
  it('maps the nation label, dates, how and map projection', () => {
    expect(nationLabel('Northern Ireland')).toBe('N. Ireland');
    expect(nationLabel('Scotland')).toBe('Scotland');
    expect(collectionHowLabel('played')).toBe('Handicap round');
    expect(collectionHowLabel('rated')).toBe('Reviewed');
    expect(collectionHowLabel('ticked')).toBe('Ticked as played');
    expect(formatCollectionDate('2024-06-02')).toBe('2 Jun 2024');
    expect(formatCollectionMonth('2024-06-02')).toBe('Jun 2024');
    expect(fallbackCourseName('The Old Course (Championship)')).toBe('THE OLD COURSE');
    expect(projectCollectionPoint(55, -4)?.x).toBeCloseTo((-4 + 10.8) * 0.5807029557 * 10);
  });
});

describe('Brief 259 logo fallbacks', () => {
  it('uses the bracket-free upper-case name when no logo exists', () => {
    render(<CollectionLogo src={null} shortName="The Old Course (Championship)" size={96} />);
    expect(screen.getByText('THE OLD COURSE')).toBeInTheDocument();
  });
  it('falls back when a logo fails to load', async () => {
    render(<CollectionLogo src="broken-logo" shortName="Broken Course" size={96} />);
    fireEvent.error(document.querySelector('img')!);
    await waitFor(() => expect(screen.getByText('BROKEN COURSE')).toBeInTheDocument());
  });
});

describe('Brief 259 page states', () => {
  it('keeps five nation labels on one non-wrapping row', async () => {
    mount(data());
    await screen.findByText('GB&I Top 100');
    expect(qa('[data-collection-nations] .tp100-nation')).toHaveLength(6); /* Brief 268: All leads the rail. */ 
    const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
    expect(css).toMatch(/\.tp100-nations\{[^}]*flex-wrap:nowrap/);
    expect(css).toMatch(/\.tp100-nation label\{[^}]*white-space:nowrap/);
    expect(window.innerWidth).toBeGreaterThan(0);
    expect(screen.getByText('N. Ireland')).toBeInTheDocument();
  });
  it('does not show progress, ghosts or marking calls on someone else\'s page', async () => {
    const { onClose } = mount(data({ own: false, intro_seen: false, new_course_ids: ['course-1'] }), false);
    await screen.findByText('GB&I Top 100');
    expect(q('[data-collection-progress]')).toBeNull();
    expect(q('[data-collection-section="Still to collect"]')).toBeNull();
    expect(q('[data-collection-intro]')).toBeNull();
    expect(q('[data-collection-spotlight]')).toBeNull();
    expect(markCalls()).toHaveLength(0);
    expect(onClose).not.toHaveBeenCalled();
  });
  it('closes immediately when the read says visible false', async () => {
    const { onClose } = mount(data({ visible: false }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(q('[data-collection-content]')).toBeNull();
  });
  it('shows the empty state with no sort switch and one hundred still to collect', async () => {
    mount(data({ collected: 0, since: null, latest: null, courses: courses().map((row) => ({ ...row, collected: false, date: null })), nations: data().nations.map((nation) => ({ ...nation, collected: 0 })) }));
    await screen.findByText('Play a course on the list, review it or tick it as played, and its stamp lands here.');
    expect(screen.queryByRole('tablist')).toBeNull();
    const section = q('[data-collection-section="Still to collect"]');
    expect(section).not.toBeNull();
    expect(section?.querySelector('.tp100-count')?.textContent).toBe('100');
  });
  it('shows the title page only before intro_seen and marks it once on start', async () => {
    mount(data({ intro_seen: false }));
    await screen.findByText(/^Collect them all\.\s*Build your legacy\.$/); /* Brief 268 */
    expect(q('[data-collection-intro]')).not.toBeNull();
    press(screen.getByRole('button', { name: 'Start collecting' }));
    await waitFor(() => expect(markCalls()).toHaveLength(1));
    expect(markCalls()[0][1]).toEqual({ p_list_slug: 'gb-i', p_course_ids: [], p_intro: true });
    await waitFor(() => expect(q('[data-collection-intro]')).toBeNull());
    expect(markCalls()).toHaveLength(1);
  });
  it('runs at most five spotlights and marks every new id once', async () => {
    const newIds = Array.from({ length: 7 }, (_, index) => `course-${index + 1}`);
    mount(data({ collected: 10, new_course_ids: newIds, intro_seen: true, courses: courses().map((row) => ({ ...row, collected: row.rank <= 10, date: `2026-12-${String(row.rank).padStart(2, '0')}` })) }));
    await screen.findByText('GB&I Top 100');
    await waitFor(() => expect(q('[data-collection-spotlight]')).not.toBeNull());
    for (let index = 0; index < 5; index += 1) {
      await waitFor(() => expect(q('[data-collection-spotlight]')).not.toBeNull());
      press(q('[data-collection-spotlight]')!);
    }
    await waitFor(() => expect(markCalls()).toHaveLength(1));
    expect(markCalls()[0][1]).toEqual({ p_list_slug: 'gb-i', p_course_ids: newIds, p_intro: false });
    expect(q('[data-collection-spotlight]')).toBeNull();
  });
  it('restores the previous page and status-bar colours on close', async () => {
    const shield = document.createElement('div'); shield.id = 'safe-area-shield'; shield.style.backgroundColor = '#444444'; document.body.appendChild(shield);
    const meta = document.createElement('meta'); meta.name = 'theme-color'; meta.content = '#333333'; document.head.appendChild(meta);
    document.documentElement.style.backgroundColor = '#111111'; document.body.style.backgroundColor = '#222222';
    const htmlBefore = document.documentElement.style.backgroundColor;
    const bodyBefore = document.body.style.backgroundColor;
    const view = mount(data());
    await screen.findByText('GB&I Top 100');
    view.unmount();
    expect(document.documentElement.style.backgroundColor).toBe(htmlBefore);
    expect(document.body.style.backgroundColor).toBe(bodyBefore);
    expect(shield.style.backgroundColor).toBe('rgb(68, 68, 68)');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#333333');
    shield.remove(); meta.remove();
  });
});

/** Brief 259B — review corrections; original Brief 259 assertions retained. */
describe('Brief 259B six collection fixes', () => {
  it('keeps count animation classes separate from progress-bar ticks after landing', async () => {
    mount(data({ new_course_ids: ['course-1'] }));
    await waitFor(() => expect(q('[data-collection-spotlight]')).not.toBeNull());
    press(q('[data-collection-spotlight]')!);
    await waitFor(() => expect(q('[data-collection-spotlight]')).toBeNull());
    expect(q('.tp100-field-value.big span')?.className).toBe('tp100-count-tick');
    expect(q('[data-collection-progress]')).toBeNull();
    expect(q('.tp100-field-value.big .tp100-tick')).toBeNull();
    expect(q('.tp100-track .tp100-count-tick')).toBeNull();
    const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
    expect(css).toContain('@keyframes tp100-count-tick');
    expect(css).toMatch(/prefers-reduced-motion[\s\S]*\.tp100-count-tick\{animation:none\}/);
  });
  it('pins the logo sheet and dim outside the scroller that holds header and grid', async () => {
    mount(data());
    await screen.findByText('GB&I Top 100');
    const scroller = q('.tp100-scroll')!;
    scroller.scrollTop = 600;
    press(screen.getByRole('button', { name: /^Course 1$/ }));
    await waitFor(() => expect(q('[data-collection-sheet]')).not.toBeNull());
    expect(scroller.querySelector('.tp100-header')).not.toBeNull();
    expect(scroller.querySelector('.tp100-grid')).not.toBeNull();
    for (const selector of ['.tp100-dim', '.tp100-sheet']) {
      expect(q(selector)?.parentElement).toBe(q('[data-top100-collection]'));
      expect(scroller.querySelector(selector)).toBeNull();
    }
  });
  it('pins the intro outside the scroller', async () => {
    mount(data({ intro_seen: false }));
    await screen.findByText(/^Collect them all\.\s*Build your legacy\.$/); /* Brief 268 */
    expect(q('.tp100-intro')?.parentElement).toBe(q('[data-top100-collection]'));
    expect(q('.tp100-scroll .tp100-intro')).toBeNull();
  });
  it('starts spotlight on Recent at scrollTop zero and releases the sort choice after landing', async () => {
    mount(data({ new_course_ids: ['course-1'] }));
    await waitFor(() => expect(q('[data-collection-spotlight]')).not.toBeNull());
    expect(screen.getByRole('tab', { name: /^Recent$/ })).toHaveAttribute('aria-selected', 'true');
    expect(q('.tp100-scroll')?.scrollTop).toBe(0);
    expect(q('.tp100-spot')?.parentElement).toBe(q('[data-top100-collection]'));
    expect(q('.tp100-scroll .tp100-spot')).toBeNull();
    press(q('[data-collection-spotlight]')!);
    await waitFor(() => expect(q('[data-collection-spotlight]')).toBeNull());
    press(screen.getByRole('tab', { name: /^A–Z$/ }));
    expect(screen.getByRole('tab', { name: /^A–Z$/ })).toHaveAttribute('aria-selected', 'true');
  });
  it('retains A–Z as the default without new ids', async () => {
    mount(data());
    await screen.findByText('GB&I Top 100');
    expect(screen.getByRole('tab', { name: /^A–Z$/ })).toHaveAttribute('aria-selected', 'true');
    expect(q('[data-collection-spotlight]')).toBeNull();
  });
  it('uses the fixed display name for title, root, sheet and spotlight instead of list.name', async () => {
    mount(data({ list: { slug: 'gb-i', name: 'Britain & Ireland Top 100' }, new_course_ids: ['course-1'] }));
    await waitFor(() => expect(q('[data-collection-spotlight]')).not.toBeNull());
    expect(q('.tp100-title')?.textContent).toBe('GB&I Top 100');
    expect(q('[data-top100-collection]')).toHaveAttribute('aria-label', 'GB&I Top 100');
    expect(q('.tp100-spot-sub')?.textContent).toBe('No. 1 · GB&I Top 100 · 2 Jun 2024');
    press(q('[data-collection-spotlight]')!);
    await waitFor(() => expect(q('[data-collection-spotlight]')).toBeNull());
    press(screen.getByRole('button', { name: /^Course 1$/ }));
    expect(q('.tp100-sheet-sub')?.textContent).toBe('No. 1 · GB&I Top 100');
    expect(screen.queryByText(/Britain & Ireland Top 100/)).toBeNull();
  });
  it('keeps the page non-scrolling and the fade solid paper through 52 percent', () => {
    const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
    expect(css).toMatch(/\.tp100-page\{[^}]*overflow:hidden/);
    expect(css).toMatch(/\.tp100-scroll\{[^}]*position:absolute;inset:0;overflow-y:auto/);
    expect(css).toContain('linear-gradient(180deg,#ECE6D8 0%,#ECE6D8 52%,rgba(236,230,216,0) 100%)');
  });
  it('a back pop closes only the logo sheet and a second closes the page', async () => {
    const { onClose } = mount(data());
    await screen.findByText('GB&I Top 100');
    press(screen.getByRole('button', { name: /^Course 1$/ }));
    await waitFor(() => expect(q('[data-collection-sheet]')).not.toBeNull());
    await act(async () => { await new Promise<void>((resolve) => queueMicrotask(resolve)); });
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    await waitFor(() => expect(q('[data-collection-sheet]')).toBeNull());
    expect(q('[data-top100-collection]')).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

/** Brief 260 — view choices and fullscreen paper chrome. */
describe('Brief 260 collection views', () => {
  it('hides collection tabs for visitors', async () => {
    mount(data({ own: false }), false);
    await screen.findByText('GB&I Top 100');
    expect(screen.queryByRole('tablist', { name: 'Collection view' })).toBeNull();
    expect(qa('[data-ghost="true"]')).toHaveLength(0);
  });
  it('hides both tab rows for an empty own collection and orders ghosts by rank', async () => {
    mount(data({ collected: 0, courses: courses().reverse().map((row) => ({ ...row, collected: false, date: null })) }));
    await screen.findByText('GB&I Top 100');
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(qa('[data-collection-course]').map((el) => Number(el.dataset.rank))).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });
  it('defaults to Collected with no ghosts or Still to collect section', async () => {
    mount(data());
    await screen.findByText('GB&I Top 100');
    expect(screen.getByRole('tab', { name: /^Collected 2$/ })).toHaveAttribute('aria-selected', 'true');
    expect(qa('[data-collection-course]')).toHaveLength(2);
    expect(qa('[data-ghost="true"]')).toHaveLength(0);
    expect(q('[data-collection-section="Still to collect"]')).toBeNull();
  });
  it('All 100 Top ranked interleaves all one hundred cells in rank order', async () => {
    mount(data({ courses: courses().reverse().map((row) => ({ ...row, collected: row.rank % 2 === 0 })), collected: 50 }));
    await screen.findByText('GB&I Top 100');
    press(screen.getByRole('tab', { name: /^All 100$/ }));
    press(screen.getByRole('tab', { name: /^Top ranked$/ }));
    const cells = qa('[data-collection-course]');
    expect(cells.map((el) => Number(el.dataset.rank))).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    expect(cells.map((el) => el.dataset.ghost)).toEqual(Array.from({ length: 100 }, (_, i) => i % 2 === 0 ? 'true' : 'false'));
    expect(qa('[data-collection-section]')).toHaveLength(1);
    expect(q('[data-collection-section="All 100"] .tp100-count')?.textContent).toBe('50 collected');
    press(screen.getByRole('button', { name: /^Course 1$/ }));
    expect(q('[data-collection-sheet]')).not.toBeNull();
  });
  it('All A–Z alphabetises collected and ghosts together ignoring leading The', async () => {
    mount(data({ total: 3, courses: [course(1, { short_name: 'The Zebra' }), course(2, { short_name: 'The Beta' }), course(3, { short_name: 'Alpha' })] }));
    await screen.findByText('GB&I Top 100');
    press(screen.getByRole('tab', { name: /^All 3$/ }));
    expect(qa('[data-collection-course]').map((el) => el.dataset.rank)).toEqual(['3', '2', '1']);
  });
  it('All Recent shows collected years then Not yet collected ordered by rank', async () => {
    mount(data({ courses: courses().reverse() }));
    await screen.findByText('GB&I Top 100');
    press(screen.getByRole('tab', { name: /^All 100$/ }));
    press(screen.getByRole('tab', { name: /^Recent$/ }));
    expect(qa('[data-collection-section]').map((el) => el.dataset.collectionSection)).toEqual(['2025', '2024', 'Not yet collected']);
    expect(qa('[data-collection-section="Not yet collected"] [data-collection-course]').map((el) => Number(el.dataset.rank))).toEqual(Array.from({ length: 98 }, (_, i) => i + 3));
  });
  it('keeps sort independent of tabs and resets both choices on reopening', async () => {
    const view = mount(data());
    await screen.findByText('GB&I Top 100');
    press(screen.getByRole('tab', { name: /^Recent$/ }));
    press(screen.getByRole('tab', { name: /^All 100$/ }));
    expect(screen.getByRole('tab', { name: /^Recent$/ })).toHaveAttribute('aria-selected', 'true');
    press(screen.getByRole('tab', { name: /^Collected 2$/ }));
    expect(screen.getByRole('tab', { name: /^Recent$/ })).toHaveAttribute('aria-selected', 'true');
    view.unmount();
    mount(data());
    await screen.findByText('GB&I Top 100');
    expect(screen.getByRole('tab', { name: /^Collected 2$/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /^A–Z$/ })).toHaveAttribute('aria-selected', 'true');
  });
  it('bleeds paper through the notch and restores the previous class shield and backgrounds', async () => {
    const shield = document.createElement('div'); shield.id = 'safe-area-shield'; shield.style.backgroundColor = '#445566'; document.body.appendChild(shield);
    document.body.classList.remove('route-fullscreen-overlay');
    document.documentElement.style.backgroundColor = '#112233'; document.body.style.backgroundColor = '#223344';
    const previous = { html: document.documentElement.style.backgroundColor, body: document.body.style.backgroundColor, shield: shield.style.backgroundColor };
    const view = mount(data());
    await screen.findByText('GB&I Top 100');
    expect(document.body).toHaveClass('route-fullscreen-overlay');
    expect(shield.style.backgroundColor).toBe('transparent');
    expect(document.documentElement.style.backgroundColor).toBe('rgb(236, 230, 216)');
    expect(document.body.style.backgroundColor).toBe('rgb(236, 230, 216)');
    view.unmount();
    expect(document.body).not.toHaveClass('route-fullscreen-overlay');
    expect(shield.style.backgroundColor).toBe(previous.shield);
    expect(document.documentElement.style.backgroundColor).toBe(previous.html);
    expect(document.body.style.backgroundColor).toBe(previous.body);
    shield.remove();
  });
});

/** Brief 261 — the collection page uses a Back chevron. */
describe('Brief 261 collection back control', () => {
  it('renders a 20px chevron instead of an X and still closes the page', async () => {
    const { onClose } = mount(data());
    await screen.findByText('GB&I Top 100');
    const back = screen.getByRole('button', { name: 'Back' });
    const icon = back.querySelector('svg');
    expect(icon).toHaveClass('lucide-chevron-left');
    expect(icon).toHaveAttribute('width', '20');
    expect(icon).toHaveAttribute('height', '20');
    expect(icon).toHaveAttribute('stroke-width', '2.2');
    expect(icon).toHaveAttribute('stroke', '#1D2533');
    expect(back.querySelector('.lucide-x')).toBeNull();
    press(back);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
