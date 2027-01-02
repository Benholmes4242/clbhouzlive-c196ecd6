/**
 * Brief 289 — Round of the week "the award" (mock A, signed off 1 Jan 2027).
 * State matrix: every headline, net / no net, 18 / 9 / no holes, follow,
 * own round, awards cell, skeleton, and the feed's inline hero left alone.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import courses from '@/locales/en/courses.json';
import common from '@/locales/en/common.json';
import type { FeaturedRound } from '@/features/explore-magazine/useFeaturedRound';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';

const net = vi.hoisted(() => ({ row: { netScore: 58 as number | null, courseHandicap: 20 as number | null } }));
vi.mock('@/features/explore-magazine/useFeaturedRound', async importOriginal => ({
  ...(await importOriginal<typeof import('@/features/explore-magazine/useFeaturedRound')>()),
  useFeaturedRoundNet: () => ({ data: net.row }),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => Promise.resolve({ data: [], error: null }) }) } }));

import { RoundOfTheWeekAward, RoundOfTheWeekAwardSkeleton } from '@/features/explore-magazine/RoundOfTheWeekAward';
import { awardHeadline, featHole } from '@/features/explore-magazine/roundOfTheWeekAwardRules';

const i18n = createInstance();
void i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { courses, common } }, initAsync: false, interpolation: { escapeValue: false } });
afterEach(() => { cleanup(); net.row = { netScore: 58, courseHandicap: 20 }; });

const base: FeaturedRound = {
  whs_score_id: 'score', user_id: 'tom', display_name: 'Tom Carter', photo_url: null, course_id: 'c',
  course_name: 'Littlestone Golf Course (Warren)', image_url: null, play_date: '2026-12-30',
  gross: 78, course_par: 67, to_par: 11, stableford: 45, birdies: 1, eagles: 0, albatrosses: 0,
  holes_in_one: 0, clean_card: false, net_score: 58, vs_hcp: -9, tier: 3, reason: 'stableford_45',
  joint_name: null, joint_count: null, birdie_run: null,
};

/* The mock's round: 78 gross off 20, par 67 (the Warren's card). */
const PARS = [4, 3, 4, 3, 4, 4, 3, 4, 3, 4, 4, 4, 4, 4, 4, 3, 4, 4];
const STROKES = [4, 2, 6, 3, 6, 4, 3, 5, 3, 4, 5, 5, 5, 5, 6, 3, 5, 4];
function shapeOf(pars = PARS, strokes: (number | null)[] = STROKES): HoleShape {
  return {
    coursePar: pars.reduce((a, b) => a + b, 0), series: [], beads: [], played: strokes.filter(s => s != null).length, birdies: 1,
    holes: pars.map((par, i) => ({ holeNo: i + 1, par, strokes: strokes[i], sheetStrokes: strokes[i], strokeIndex: i + 1, strokesAllowed: null })),
  };
}
const k = (key: string, opts?: Record<string, unknown>) => i18n.t(`courseDetail.featured.${key}`, { ns: 'courses', ...opts });

function mount(node: React.ReactNode) {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><I18nextProvider i18n={i18n}><MemoryRouter>{node}</MemoryRouter></I18nextProvider></QueryClientProvider>);
}

describe('Brief 289 — headline says why it won', () => {
  const h = (patch: Partial<FeaturedRound>, shape: HoleShape | null = null, n: number | null = null) => awardHeadline({ ...base, ...patch }, shape, n, k, 'en-GB');
  it('points', () => {
    expect(h({})).toEqual({ headline: '45 points', sub: 'Littlestone Golf Course (Warren)' });
    expect(h({ tier: 4, reason: 'stableford_40', stableford: 41 }).headline).toBe('41 points');
  });
  it('hole in one names the hole from the card, and falls back to the course', () => {
    const strokes = [...STROKES]; strokes[6] = 1;
    const ace = { tier: 1, reason: 'hole_in_one', holes_in_one: 1, course_name: "Royal St George's" };
    expect(h(ace, shapeOf(PARS, strokes))).toEqual({ headline: 'Hole in one', sub: "7th · Royal St George's" });
    expect(h(ace)).toEqual({ headline: 'Hole in one', sub: "Royal St George's" });
    expect(h({ ...ace, course_name: null }, shapeOf(PARS, strokes)).sub).toBe('7th hole');
  });
  it('albatross names its hole', () => {
    const strokes = [...STROKES]; strokes[10] = 1;
    expect(featHole(shapeOf(PARS, strokes), 'albatross')).toBe(11);
    expect(h({ tier: 1, reason: 'feed_albatross', albatrosses: 1 }, shapeOf(PARS, strokes))).toEqual({ headline: 'Albatross', sub: '11th · Littlestone Golf Course (Warren)' });
  });
  it('lowest gross and joint lowest gross carry the score', () => {
    expect(h({ tier: 2, reason: 'course_record', gross: 68, course_name: 'Walton Heath (Old)' })).toEqual({ headline: 'Lowest gross', sub: '68 · the lowest on clbhouz at Walton Heath (Old)' });
    expect(h({ tier: 2, reason: 'course_record', gross: 68, joint_count: 1, course_name: 'Walton Heath (Old)' })).toEqual({ headline: 'Joint lowest gross', sub: '68 · the joint lowest on clbhouz at Walton Heath (Old)' });
  });
  it('runs, braces, hauls, clean card, under par', () => {
    expect(h({ tier: 3, reason: 'birdie_run', birdie_run: 4 }).headline).toBe('4 birdies in a row');
    expect(h({ tier: 3, reason: 'eagle_brace', eagles: 2 }).headline).toBe('2 eagles');
    expect(h({ tier: 3, reason: 'under_par' }).headline).toBe('Under par');
    expect(h({ tier: 4, reason: 'birdie_haul', birdies: 6 }).headline).toBe('6 birdies');
    expect(h({ tier: 4, reason: 'clean_card' }).headline).toBe('Clean card');
  });
  it('beating the handicap reads plainly', () => {
    expect(h({ tier: 5, reason: 'vs_hcp', vs_hcp: -9, course_name: 'Sunningdale (New)' })).toEqual({ headline: '9 better than handicap', sub: 'Sunningdale (New)' });
    expect(h({ tier: 5, reason: 'vs_hcp', vs_hcp: 0 }).headline).toBe('Played to handicap');
    expect(h({ tier: 5, reason: 'vs_hcp', vs_hcp: 2 }).headline).toBe('+2 vs handicap');
    expect(h({ tier: 5, reason: 'vs_hcp', vs_hcp: null }, null, 61).headline).toBe('Net 61');
    expect(h({ tier: 5, reason: 'vs_hcp', vs_hcp: null })).toEqual({ headline: 'Littlestone Golf Course (Warren)', sub: null });
  });
});

describe('Brief 289 — the card', () => {
  const card = (patch: Partial<FeaturedRound> = {}, props: Partial<React.ComponentProps<typeof RoundOfTheWeekAward>> = {}) =>
    mount(<RoundOfTheWeekAward round={{ ...base, ...patch }} viewerId="viewer" shape={shapeOf()} onOpen={vi.fn()} square {...props} />);

  it('laurel, kicker, headline, course, golfer, rule and three centred figures', () => {
    const v = card();
    const root = v.container.querySelector('[data-featured-award]') as HTMLElement;
    expect(root).not.toBeNull();
    // Brief 290 took the laurel off: the kicker leads.
    expect(root.querySelector('[data-featured-laurel]')).toBeNull();
    expect(root.querySelector('[data-featured-kicker]')?.textContent).toBe('Round of the week');
    expect(root.querySelector('[data-featured-feat-name]')?.textContent).toBe('45 points');
    expect(root.querySelector('[data-featured-feat-sub]')?.textContent).toBe('Littlestone Golf Course (Warren)');
    expect(root.querySelector('[data-featured-name]')?.textContent).toContain('Tom Carter');
    expect(root.querySelector('[data-award-rule]')).not.toBeNull();
    const stats = [...root.querySelectorAll('[data-award-stat]')].map(el => el.textContent);
    expect(stats).toEqual(['58−9Net', '78+11Gross', '20Handicap']);
    expect(root.style.textAlign).toBe('center');
  });
  it('18 holes: two rows of nine in the award marks, each nine with its net to par', () => {
    const v = card();
    expect(v.container.querySelectorAll('[data-award-holes-row]')).toHaveLength(2);
    expect(v.container.querySelector('[data-award-hole="2"]')?.getAttribute('data-grade')).toBe('birdie');
    expect(v.container.querySelector('[data-award-hole="3"]')?.getAttribute('data-grade')).toBe('double');
    expect(v.container.querySelector('[data-award-hole="8"]')?.getAttribute('data-grade')).toBe('bogey');
    expect(v.container.querySelector('[data-award-hole="15"]')?.getAttribute('data-grade')).toBe('double');
    // Off 20: one stroke on SI 1-18, two more on SI 1-2 (holes 1-2).
    // Front gross to par +4, less 11 received = −7. Back +7, less 9 = −2.
    expect(v.container.querySelector('[data-award-nine-foot="out"]')?.textContent).toBe('OUT−7 Net');
    expect(v.container.querySelector('[data-award-nine-foot="in"]')?.textContent).toBe('IN−2 Net');
  });
  it('the marks use the award colours, declared once in index.css', () => {
    const css = readFileSync('src/index.css', 'utf8');
    // Brief 290: the award's marks became the app-wide --score-mark-* set.
    expect(css).toContain('--score-mark-birdie: #E5484D;');
    expect(css).toContain('--score-mark-double: #3B82F6;');
    // jsdom drops a border shorthand holding var(); read the owned rule instead.
    const src = readFileSync('src/features/explore-magazine/RoundOfTheWeekAward.tsx', 'utf8');
    expect(src).toContain("case 'birdie': return { ...box, border: '1.5px solid var(--score-mark-birdie)', borderRadius: '50%' };");
    expect(src).toContain("background: 'var(--score-mark-double-fill)'");
  });
  it('no net row: no NET figure, nine totals fall back to gross and say so', () => {
    net.row = { netScore: null, courseHandicap: null };
    const v = card();
    const stats = [...v.container.querySelectorAll('[data-award-stat]')].map(el => el.getAttribute('data-award-stat'));
    expect(stats).toEqual(['gross']);
    expect(v.container.querySelector('[data-award-nine-foot="out"]')?.textContent).toBe('OUT+4 Gross');
  });
  it('no hole data: no hole rows, the card closes up under the figures', () => {
    const v = card({}, { shape: null });
    expect(v.container.querySelector('[data-award-holes]')).toBeNull();
    expect(v.container.querySelector('[data-award-stats]')).not.toBeNull();
  });
  it('nine-hole round: one row, no OUT/IN foot', () => {
    const v = card({}, { shape: shapeOf(PARS.slice(0, 9), STROKES.slice(0, 9)) });
    expect(v.container.querySelectorAll('[data-award-holes-row]')).toHaveLength(1);
    expect(v.container.querySelector('[data-award-nine-foot]')).toBeNull();
  });
  it('awards show as a fourth figure only when the round has medals', () => {
    const v = card({}, { medals: { gold: 1, silver: 0, bronze: 2 } });
    expect(v.container.querySelector('[data-award-stat="awards"]')).not.toBeNull();
    cleanup();
    const w = card({}, { medals: { gold: 0, silver: 0, bronze: 0 } });
    expect(w.container.querySelector('[data-award-stat="awards"]')).toBeNull();
  });
  it('FOLLOW sits after the date and tapping it never opens the scorecard', () => {
    const onOpen = vi.fn(); const onFollow = vi.fn();
    const v = card({}, { onOpen, onFollow, isFollowed: false });
    const byline = v.container.querySelector('[data-featured-byline]') as HTMLElement;
    expect(byline.textContent).toMatch(/(30 Dec|Dec 30).*·FOLLOW$/);
    fireEvent.click(v.getByRole('button', { name: 'Follow' }));
    expect(onFollow).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(v.container.querySelector('[data-featured-feat-name]') as HTMLElement);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
  it('own round: "You", no follow', () => {
    const v = card({ user_id: 'viewer' }, { onFollow: vi.fn() });
    expect(v.container.querySelector('[data-featured-name]')?.textContent).toContain('You');
    expect(v.container.querySelector('[data-round-follow]')).toBeNull();
  });
  it('actions are centred under the holes, with the comment count', () => {
    const v = card({}, { engagement: { likeCount: 4, liked: false, likeAvailable: true, commentCount: 2, onToggleLike: vi.fn(), onOpenComments: vi.fn() } });
    const row = v.container.querySelector('[data-featured-engagement]') as HTMLElement;
    expect(row.style.justifyContent).toBe('center');
    expect(v.getByRole('button', { name: 'Comments, 2' })).toBeInTheDocument();
  });
  it('weights stay within 400-700 and nothing scales or recolours when pressed', () => {
    const v = card({}, { engagement: { likeCount: 4, liked: false, likeAvailable: true, commentCount: 2, onToggleLike: vi.fn(), onOpenComments: vi.fn() } });
    const weights = [...v.container.querySelectorAll<HTMLElement>('[data-featured-award] *')].filter(el => !el.closest('[data-featured-competition]')).map(el => getComputedStyle(el).fontWeight).filter(Boolean);
    for (const w of weights) expect(['400', '500', '600', '700', 'normal', 'bold']).toContain(w);
    const src = readFileSync('src/features/explore-magazine/RoundOfTheWeekAward.tsx', 'utf8');
    expect(src).not.toMatch(/scale\(|:active|onPointerDown|onTouchStart/);
  });
  it('the skeleton is the award shape', () => {
    const v = mount(<RoundOfTheWeekAwardSkeleton />);
    expect(v.container.querySelector('[data-featured-award-skeleton]')).not.toBeNull();
  });
});

describe('Brief 289 — only the week pick wears the award', () => {
  it('the week-pick hosts render the award; FeedCard keeps FeaturedRoundCard', () => {
    expect(readFileSync('src/features/explore-magazine/ConnectedFeaturedRoundCard.tsx', 'utf8')).toContain('<RoundOfTheWeekAward {...props}');
    expect(readFileSync('src/features/explore-magazine/ExploreMagazine.tsx', 'utf8')).toContain('<RoundOfTheWeekAwardSkeleton />');
    expect(readFileSync('src/components/feed/FeedCard.tsx', 'utf8')).toContain('<FeaturedRoundCard');
  });
});
