/* Brief 126 — Courses page: hero label, calmer Courses tab, leaner Top 100 tab,
   top-10 comparison toggle and Tour-style heads. Structural assertions. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/components/explore-tab-new/courseled/CourseImageFallback', () => ({ CourseImageFallback: () => null }));
vi.mock('@/components/ui/BottomSheet', () => ({ BottomSheet: ({ children }: { children: React.ReactNode }) => <div role="dialog">{children}</div> }));
import { HeroCourseRecord } from '@/components/courses/course-detail/about/HeroCourseRecord';
import { Top100CompareChart, chartRows, sortedRows } from '@/components/courses/top100/Top100CompareChart';
import { comparisonLead } from '@/components/courses/top100/top100Tab119Rules';
import { ArgumentShell, Top100PageShell } from '@/components/courses/top100/top100Shells';
import { holdRailOrder, type RailPlan } from '@/components/courses/browse/playedRings';
import type { ArgumentRow } from '@/components/courses/top100/theArgument';

afterEach(cleanup);
const read = (p: string) => readFileSync(p, 'utf8');
const holder = (user_id: string, name: string, value: number) => ({ user_id, user_display_name: name, user_photo_url: null, is_self: false, value, rank: 1 });
/** n rows; golfers' order reverses the official order so both views differ. */
const rows = (n: number): ArgumentRow[] => Array.from({ length: n }, (_, i) => ({ id: `c${i + 1}`, name: `Course ${i + 1}`, imageUrl: null, publishedRank: i + 1, rating: 8, ratingCount: 5, listRank: i + 1, memberRank: n - i, divergence: (i + 1) - (n - i) }));
const ids = (root: ParentNode) => [...root.querySelectorAll('[data-compare-row]')].map(e => e.getAttribute('data-compare-row'));

describe('Brief 126 hero tile', () => {
  it('with rounds: Lowest gross label and Best of n rounds sub', () => {
    const { container } = render(<HeroCourseRecord holders={[holder('a', 'Dan Smith', 65)] as never} rounds={1707} />);
    expect(container.querySelector('.ov48-glass-label')?.textContent).toBe('Lowest gross');
    expect(container.querySelector('.ov48-glass-sub')?.textContent).toMatch(/^Best of .+ rounds$/);
    expect(container.textContent).not.toMatch(/Course record|Lowest gross of/);
  });
  it('no rounds: Lowest gross label, unchanged title and new sub', () => {
    const { container } = render(<HeroCourseRecord holders={[]} rounds={0} />);
    expect(container.querySelector('.ov48-glass-label')?.textContent).toBe('Lowest gross');
    expect(container.textContent).toContain('No rounds logged here yet');
    expect(container.querySelector('.cp87-empty-sub')?.textContent).toBe('The first member round sets it');
  });
  it('the same tile serves the courses page hero and the course page', () => {
    expect(read('src/components/courses/CoursesPageHero.tsx')).toMatch(/HeroCourseRecord/);
    expect(read('src/components/golf-club/GolfClubView.tsx')).toMatch(/HeroCourseRecord/);
  });
});

describe('Brief 126 Courses tab rails', () => {
  const who = read('src/components/courses/browse/WhoPlayingSection.tsx');
  const rails = read('src/components/courses/browse/RegionRails.tsx');
  it('lower rails are built without the county rail and keep only Abroad', () => {
    expect(who).toMatch(/buildRails\([^)]*\{ county: false, seen: fixedLower\.seen \}\)\.filter\(\(plan\) => plan\.kind === 'abroad'\)/);
    expect(who).not.toMatch(/county: true/);
  });
  it('no NEW tag on rail tiles', () => {
    expect(rails).not.toMatch(/data-rail-new|NEW_TAG_STYLE|isNew/);
  });
  it('a fresh round does not reorder the Abroad rail and a new course appends at the end', () => {
    const plan = (ids: string[]): RailPlan => ({ key: 'abroad', kind: 'abroad', nations: [], kicker: '', title: '', courseIds: ids, allIds: ids, playedTotal: ids.length, activity: 0 });
    const held = new Map<string, string[]>();
    expect(holdRailOrder([plan(['a', 'b', 'c'])], held)[0].courseIds).toEqual(['a', 'b', 'c']);
    expect(holdRailOrder([plan(['c', 'a', 'b'])], held)[0].courseIds).toEqual(['a', 'b', 'c']);
    expect(holdRailOrder([plan(['d', 'c', 'a', 'b'])], held)[0].courseIds).toEqual(['a', 'b', 'c', 'd']);
  });
  it('unseen-first order and the seen read/write remain', () => {
    expect(who).toMatch(/unseenFirst\(/); expect(who).toMatch(/readSeen\(/); expect(who).toMatch(/writeSeen/);
  });
});

describe('Brief 126 Top 100 tab', () => {
  const panel = read('src/components/courses/Top100CoursesHubPanel.tsx');
  it('One rating away and the leaderboard no longer render', () => {
    expect(panel).not.toMatch(/Top100OneRatingAway|Top100Leaderboard|oneRatingAway/);
  });
  it('page order: comparison, Waiting for your rating, The list', () => {
    const a = panel.indexOf('<TheArgumentSection'), w = panel.indexOf('<WaitingForRating'), l = panel.indexOf('data-t119-list');
    expect(a).toBeGreaterThan(0); expect(w).toBeGreaterThan(a); expect(l).toBeGreaterThan(w);
  });
  it("'race' is gone from the gate and the count line still reads the board", () => {
    expect(panel).toMatch(/TOP100_GATE_IDS = \['list', 'progress', 'enrichment', 'passport'\] as const/); /* Brief 276 */
    expect(panel).toMatch(/top100ControlCount\(courses\.length,boardMe\)/);
  });
  it('remembered shape keeps cmp only and ignores a stored near', () => {
    expect(panel).toMatch(/function readTop100Shape\(list: string\): \{ cmp: boolean \}/);
    expect(panel).not.toMatch(/near:/);
  });
  it('the page shell has no near shell', () => {
    const { container } = render(<Top100PageShell comparison />);
    expect(container.querySelector('[data-near-shell]')).toBeNull();
    expect(container.querySelector('[data-comparison-shell]')).not.toBeNull();
  });
});

describe('Brief 126 list cards', () => {
  const css = read('src/components/courses/top100/top100Compare.css');
  it('no divider borders inside Top 100 cards', () => {
    expect(css).not.toMatch(/\.t119-course-card[^{]*\{[^}]*border-top/);
    expect(css).not.toMatch(/\.t119-course-card \.course-list-body \{ gap:0; \}/);
  });
  it('the no-rounds line has no border, margin or padding', () => {
    const rule = css.match(/\.t119-rated-no-rounds \{[^}]*\}/)![0];
    expect(rule).not.toMatch(/border|margin|padding/);
    expect(rule).toMatch(/color:var\(--t100b-dim\)/);
  });
});

describe('Brief 126 comparison toggle', () => {
  it('default official view shows listRank 1–5', () => { /* Brief 276 */
    const { container } = render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />);
    expect(ids(container)).toEqual(Array.from({ length: 5 }, (_, i) => `c${i + 1}`));
  });
  it('golfers view shows memberRank 1–5', () => { /* Brief 276 */
    const { container } = render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />);
    fireEvent.click(container.querySelector('[data-compare-view="golfers"]')!);
    expect(ids(container)).toEqual(Array.from({ length: 5 }, (_, i) => `c${19 - i}`));
    expect(chartRows(rows(19), 'golfers').map(r => r.memberRank)).toEqual([1,2,3,4,5]);
  });
  it('all four lead strings', () => {
    expect(comparisonLead(19, 'Global', 'official')).toBe('The official top 5 of the 19 Global courses with 2 or more golfer ratings, and where golfers put each. Tap a course to see why.');
    expect(comparisonLead(19, 'Global', 'golfers')).toBe('Golfers’ top 5 of the 19 Global courses with 2 or more golfer ratings, and where the official list puts each. Tap a course to see why.');
    expect(comparisonLead(5, 'Global', 'official')).toBe('The 5 Global courses with 2 or more golfer ratings, in official order. Tap a course to see why.');
    expect(comparisonLead(5, 'Global', 'golfers')).toBe('The 5 Global courses with 2 or more golfer ratings, in golfers’ order. Tap a course to see why.'); /* Brief 276 */
  });
  it('toggle aria-pressed and long/short labels', () => {
    const { container } = render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />);
    const off = container.querySelector('[data-compare-togglerow] [data-compare-view="official"]')!;
    const gol = container.querySelector('[data-compare-togglerow] [data-compare-view="golfers"]')!;
    expect(off.getAttribute('aria-pressed')).toBe('true'); expect(gol.getAttribute('aria-pressed')).toBe('false');
    expect(off.querySelector('.t100b-long')?.textContent).toBe('Official'); /* Brief 276 */ expect(off.querySelector('.t100b-short')?.textContent).toBe('Official');
    expect(gol.querySelector('.t100b-long')?.textContent).toBe('Golfers’'); /* Brief 276 */ expect(gol.querySelector('.t100b-short')?.textContent).toBe('Golfers’');
    fireEvent.click(gol); expect(gol.getAttribute('aria-pressed')).toBe('true');
    const css = read('src/components/courses/top100/top100Compare.css');
    expect(css).toMatch(/@media \(max-width:359px\) \{ \.t100b-long \{ display:none; \} \.t100b-short \{ display:inline; \} \}/);
  });
  it('See all shows only when n > 5, in the toggle row; the key has its own row', () => { /* Brief 276 */
    const big = render(<Top100CompareChart rows={rows(11)} onOpenCourse={vi.fn()} />);
    expect(big.container.querySelector('[data-compare-togglerow] .t100b-see-all')?.textContent).toMatch(/SEE ALL 11/);
    expect(big.container.querySelector('.t100b-keyrow .t100b-see-all')).toBeNull();
    big.unmount();
    const small = render(<Top100CompareChart rows={rows(5)} onOpenCourse={vi.fn()} />);
    expect(small.container.querySelector('.t100b-see-all')).toBeNull();
  });
  it('switching view clears the open row detail', () => {
    const { container } = render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />);
    fireEvent.click(container.querySelector('[data-compare-row="c1"]')!);
    expect(container.querySelector('[data-compare-detail]')).not.toBeNull();
    fireEvent.click(container.querySelector('[data-compare-view="golfers"]')!);
    expect(container.querySelector('[data-compare-detail]')).toBeNull();
  });
  it('sheet opens in the current view, has its own toggle, subs and orders; page view unchanged', () => {
    const { container } = render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />);
    fireEvent.click(container.querySelector('[data-compare-togglerow] [data-compare-view="golfers"]')!);
    fireEvent.click(container.querySelector('.t100b-see-all')!);
    const sheet = within(screen.getByRole('dialog')).getByText('All 19 compared').closest('[data-compare-sheet]') as HTMLElement;
    expect(sheet.querySelector('.t100b-sub')?.textContent).toBe('In golfers’ order. Tap a course to see why.');
    expect(ids(sheet)).toEqual(sortedRows(rows(19), 'golfers').map(r => r.id));
    expect(ids(sheet)).toHaveLength(19);
    const sOff = sheet.querySelector('[data-compare-view="official"]')!;
    expect(sOff.querySelector('.t100b-long')?.textContent).toBe('Official order');
    expect(sheet.querySelector('[data-compare-view="golfers"] .t100b-long')?.textContent).toBe('Golfers’ order');
    fireEvent.click(sOff);
    expect(sheet.querySelector('.t100b-sub')?.textContent).toBe('In official order. Tap a course to see why.');
    expect(ids(sheet)).toEqual(sortedRows(rows(19), 'official').map(r => r.id));
    expect(container.querySelector('[data-compare-togglerow] [data-compare-view="golfers"]')!.getAttribute('aria-pressed')).toBe('true');
  });
  it('comparison shell carries two lead bones and the toggle-row bone', () => {
    const { container } = render(<ArgumentShell />);
    const lead = container.querySelector('[data-argument-shell-lead]')!.children;
    expect(lead).toHaveLength(2);
    expect((lead[0] as HTMLElement).style.height).toBe('12px'); expect((lead[1] as HTMLElement).style.width).toBe('70%'); expect((lead[1] as HTMLElement).style.marginTop).toBe('6px');
    const toggle = container.querySelector('[data-argument-shell-toggle]') as HTMLElement;
    expect(toggle.style.margin).toBe('14px 20px 0px');
    const [l, r] = [...toggle.children] as HTMLElement[];
    expect([l.style.width, l.style.height, l.style.borderRadius]).toEqual(['190px', '34px', '999px']);
    expect([r.style.width, r.style.height]).toEqual(['70px', '11px']);
    expect(container.querySelectorAll('.t100b-shell-row')).toHaveLength(5);
  });
});

describe('Brief 126 heads and 320', () => {
  const css = read('src/components/courses/browse/coursesTab118.css');
  it('Tour-style kicker and title under [data-ct126-heads]', () => {
    const k = css.match(/\[data-ct126-heads\] \.cp86-head \.ov48-kicker \{[^}]*\}/)![0];
    expect(k).toMatch(/color:var\(--ov48-ink, #F8FAFC\)/); expect(k).toMatch(/line-height:1;/); expect(k).toMatch(/font-size:11px/);
    const t = css.match(/\[data-ct126-heads\] \.cp86-title \{[^}]*\}/)![0];
    expect(t).toMatch(/margin:5px 0 0/); expect(t).toMatch(/font-size:21px/); expect(t).toMatch(/line-height:1\.05/);
    const content = read('src/components/courses/CoursesContent.tsx');
    expect(content.match(/data-ct126-heads/g)).toHaveLength(2);
  });
  it('hero kickers are not section heads and are not targeted', () => {
    expect(read('src/components/courses/CoursesPageHero.tsx')).not.toMatch(/cp86-head/);
    expect(css).not.toMatch(/\[data-ct126-heads\] \.ov48-kicker/);
  });
  it('at 320 the toggle row wraps nothing off-screen (shortened labels, see-all nowrap)', () => {
    const c = read('src/components/courses/top100/top100Compare.css');
    expect(c).toMatch(/\.t100b-togglerow \{ display:flex; justify-content:space-between; align-items:center; gap:10px; margin:14px 20px 0; min-width:0; \}/);
    expect(c).not.toMatch(/font-weight:(8|9)00/);
  });
});
