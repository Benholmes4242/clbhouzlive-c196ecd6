/** Brief 86 — Course tab, Hole by hole to the bottom (Parts A–D). */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));

const state = vi.hoisted(() => ({
  user: { id: 'me' } as { id: string } | null,
  holes: null as unknown,
  sample: [] as unknown[],
  record: null as unknown,
  open: vi.fn(),
  mapStatus: null as null | ((s: 'loaded' | 'failed') => void),
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: state.user, loading: false }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: () => ({ data: state.holes }) }));
vi.mock('@/components/courses/course-detail/about/AllHolesSheet', () => ({ default: () => null }));
vi.mock('@/hooks/useCourseReviewSample', () => ({ useCourseReviewSample: () => ({ data: state.sample, isLoading: false, isError: false }) }));
vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => state.record }));
vi.mock('@/utils/median/openExternalUrl', () => ({ openExternalUrl: (u: string) => state.open(u) }));
vi.mock('@/components/map/MapPreview', () => ({
  MapPreview: (p: { onStatus?: (s: 'loaded' | 'failed') => void }) => { state.mapStatus = p.onStatus ?? null; return <div data-testid="map-preview" />; },
}));
vi.mock('@/components/map/MapExpandedView', () => ({ MapExpandedView: () => null }));

import DefendsPar from '@/components/courses/course-detail/about/DefendsPar';
import WhatPeopleSay from '@/components/courses/course-detail/about/WhatPeopleSay';
import RecordBook from '@/components/courses/course-detail/about/RecordBook';
import WhereItIs from '@/components/courses/course-detail/about/WhereItIs';
import KeepExploring from '@/components/courses/course-detail/about/KeepExploring';
import ClaimedCourseProfileLink from '@/components/courses/course-detail/ClaimedCourseProfileLink';
import { CategoryBarGrid } from '@/components/shared/CategoryBarGrid';
import {
  toughestRun, ratingsTitle, viewerGap, RATING_IN_LINE_DELTA, recordViewerLine, placeText, bareDomain, activeTop100Row,
} from '@/components/courses/course-detail/about/lower86Rules';

const css = readFileSync(resolve(__dirname, '../components/courses/course-detail/about/lower86.css'), 'utf8');
const rule = (sel: string) => {
  const m = css.match(new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  return m ? m[1] : '';
};
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);
const AMBER = /F7931E|247,\s*147,\s*30/i;

const h = (n: number, avg: number, par = 4) => ({ hole_no: n, par, yards: null, stroke_index: n, rounds: 10, avg_to_par: avg, avg_gross: par + avg, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 1, par: 4, bogey: 4, double: 1 } });

beforeEach(() => {
  cleanup();
  state.user = { id: 'me' };
  state.open.mockReset();
  state.mapStatus = null;
});

describe('A — toughest run', () => {
  it('picks the three consecutive holes with the highest sum', () => {
    const holes = [0.2, 0.3, 0.1, 0.9, 0.8, 0.7, 0.1, 0.2, 0.3].map((v, i) => h(i + 1, v));
    expect(toughestRun(holes)).toMatchObject({ from: 4, to: 6 });
    expect(toughestRun(holes)!.sum).toBeCloseTo(2.4, 9);
  });
  it('a tie goes to the earliest run', () => {
    const holes = [0.5, 0.5, 0.5, 0.1, 0.5, 0.5, 0.5].map((v, i) => h(i + 1, v));
    expect(toughestRun(holes)).toMatchObject({ from: 1, to: 3 });
  });
  it('never wraps past 18 back to 1', () => {
    const holes = Array.from({ length: 18 }, (_, i) => h(i + 1, i === 0 || i >= 16 ? 1 : 0));
    // 17–18–1 would sum 3; the no-wrap best is 16–18 (2).
    expect(toughestRun(holes)).toMatchObject({ from: 16, to: 18 });
  });
  it('fewer than three holes with data gives no run and no third tile', () => {
    expect(toughestRun([h(1, 0.4), h(2, 0.6)])).toBeNull();
    state.holes = { total_rounds: 5, holes: [h(1, 0.4), h(2, 0.6)] };
    const { container } = wrap(<DefendsPar courseId="c" />);
    expect(container.querySelector('[data-defends-tile="run"]')).toBeNull();
  });
  it('renders the one-line lede, Front/Back/Toughest run, a key, and a white link', () => {
    state.holes = { total_rounds: 1552, holes: Array.from({ length: 18 }, (_, i) => h(i + 1, i >= 15 ? 0.8 + i * 0.01 : 0.3 - (i === 10 ? 0.25 : 0))) };
    const { container } = wrap(<DefendsPar courseId="c" />);
    expect(container.querySelector('[data-defends-lede]')!.textContent).toBe("The field's average over par on each hole, from 1,552 rounds with hole-by-hole detail.");
    expect(container.textContent).not.toContain('The scorecard says');
    const tiles = Array.from(container.querySelectorAll('[data-defends-tile]')).map((e) => e.getAttribute('data-defends-tile'));
    expect(tiles).toEqual(['front', 'back', 'run']);
    const run = container.querySelector('[data-defends-tile="run"]')!;
    expect(run.querySelector('b')!.textContent).toBe('16\u201318');
    expect(run.querySelector('small')!.textContent).toBe('+2.88 over 3');
    expect(container.querySelector('[data-defends-key]')!.textContent).toBe('HardestEasiest');
    expect(container.querySelector('[data-defends-said]')!.getAttribute('style')).toBeNull();
    expect(rule('.cp86-link')).toContain('color:var(--ov48-ink)');
    expect(container.querySelector('[data-defends-all]')!.getAttribute('style')).toBeNull();
  });
  it('uses a true minus for negative figures and the brief colours', () => {
    state.holes = { total_rounds: 5, holes: [h(1, -0.3, 3), h(2, 0.4), h(3, 0.9, 5)] };
    const { container } = wrap(<DefendsPar courseId="c" />);
    expect(container.querySelector('[data-testid="par-type-figure-3"]')!.textContent).toBe('\u22120.30');
    expect((container.querySelector('[data-testid="defends-bar-3"]') as HTMLElement).style.background).toBe('rgb(226, 75, 63)');
    expect((container.querySelector('[data-testid="defends-bar-1"]') as HTMLElement).style.background).toBe('rgb(47, 163, 90)');
  });
});

describe('B — what people say', () => {
  const row = (id: string, user_id: string, r: number, d: number, c: number, cl: number, f: number) =>
    ({ id, user_id, rating: r, design_score: d, condition_score: c, clubhouse_score: cl, facilities_score: f });
  const band = (key: string, label: string, mean: number) => ({ key, label, mean });

  it('names one, two, or "evenly" in the fixed category order', () => {
    expect(ratingsTitle([band('design', 'Design', 8.3), band('condition', 'Condition', 8.8)])).toEqual({ kind: 'one', a: 'Condition' });
    expect(ratingsTitle([band('clubhouse', 'Clubhouse', 8.8), band('design', 'Design', 8.3), band('condition', 'Condition', 8.8)]))
      .toEqual({ kind: 'two', a: 'Condition', b: 'Clubhouse' });
    expect(ratingsTitle([band('design', 'Design', 8), band('condition', 'Condition', 8), band('facilities', 'Facilities', 8)])).toEqual({ kind: 'even' });
  });
  it('reads "In line" under 0.2 and states the gap at 0.2', () => {
    expect(RATING_IN_LINE_DELTA).toBe(0.2);
    expect(viewerGap(8.5, 8.6)).toEqual({ kind: 'inLine' });
    expect(viewerGap(8.4, 8.6)).toEqual({ kind: 'below', d: '0.2' });
    expect(viewerGap(8.9, 8.6)).toEqual({ kind: 'above', d: '0.3' });
  });
  it('amber ticks only on categories the viewer scored', () => {
    const { container } = render(<CategoryBarGrid viewerTicks items={[
      { key: 'design', label: 'Design', value: 8.3, you: 8 },
      { key: 'condition', label: 'Condition', value: 8.8, you: null },
    ]} />);
    expect(container.querySelector('[data-category-bar="design"] [data-category-you-tick]')).not.toBeNull();
    expect(container.querySelector('[data-category-bar="design"] [data-category-you]')!.textContent).toBe('You 8.0');
    expect(container.querySelector('[data-category-bar="condition"] [data-category-you-tick]')).toBeNull();
    expect(container.querySelector('[data-category-bar="condition"] [data-category-you]')).toBeNull();
  });
  it('the default grid (Reviews tab) draws no ticks', () => {
    const { container } = render(<CategoryBarGrid items={[{ key: 'design', label: 'Design', value: 8.3, you: 8 }]} />);
    expect(container.querySelector('[data-category-you-tick]')).toBeNull();
  });
  it('two-way tie title is sentence case: only the first word capitalised', () => {
    state.sample = [
      row('1', 'a', 8.6, 8.0, 8.8, 8.8, 8.0), row('2', 'b', 8.6, 8.0, 8.8, 8.8, 8.0),
      row('3', 'c', 8.6, 8.0, 8.8, 8.8, 8.0),
    ];
    const { container } = wrap(<WhatPeopleSay courseId="c" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(container.querySelector('h2')!.textContent).toBe('Condition and clubhouse rate highest');
  });
  it('renders the card: title, amber viewer figure with gap, no pill, two buttons', () => {
    state.sample = [
      row('1', 'a', 8.6, 8.3, 8.8, 8.8, 8.6), row('2', 'b', 8.6, 8.3, 8.8, 8.8, 8.6),
      row('3', 'c', 8.6, 8.3, 8.8, 8.8, 8.6), row('4', 'd', 8.6, 8.3, 8.8, 8.8, 8.6),
      row('5', 'me', 8.4, 8.0, 8.5, null as unknown as number, 8.0),
    ];
    const { container } = wrap(<WhatPeopleSay courseId="c" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(container.querySelector('h2')!.textContent).toBe('Condition and clubhouse rate highest');
    const you = container.querySelector('[data-viewer-delta]')!;
    expect(you.querySelector('b')!.textContent).toBe('8.4');
    expect(you.querySelector('[data-viewer-gap]')!.textContent).toBe('0.2 below');
    expect(rule('.cp86-ryou b')).toContain('#F7931E');
    expect(container.querySelector('[data-category-bar="clubhouse"] [data-category-you-tick]')).toBeNull();
    expect(container.querySelector('[data-category-bar="design"] [data-category-you-tick]')).not.toBeNull();
    expect(container.querySelector('[data-wps-see-all]')!.textContent).toContain('See all 4 reviews');
    expect(container.textContent).not.toContain('Every review, the score spread');
  });
});

describe('C — the record book', () => {
  const r = (user_id: string, name: string, value: number, is_self = false) =>
    ({ user_id, user_display_name: name, user_photo_url: null, is_self, value, rank: 1 });
  it('counts back the right way round on higher- and lower-is-better boards', () => {
    expect(recordViewerLine('most_rounds_all_time', { signedIn: true, holds: false, viewerValue: 96, championValue: 169 }))
      .toEqual({ kind: 'back', value: '96', gap: '73' });
    expect(recordViewerLine('best_score_diff_all_time', { signedIn: true, holds: false, viewerValue: -4.2, championValue: -7 }))
      .toEqual({ kind: 'back', value: '\u22124.2', gap: '2.8' });
    expect(recordViewerLine('most_birdies_all_time', { signedIn: true, holds: true, viewerValue: 141, championValue: 141 })).toEqual({ kind: 'holds' });
    expect(recordViewerLine('most_rounds_all_time', { signedIn: true, holds: false, viewerValue: null, championValue: 169 })).toBeNull();
    expect(recordViewerLine('most_rounds_all_time', { signedIn: false, holds: false, viewerValue: 96, championValue: 169 })).toBeNull();
  });
  it('drops the gross row, wraps names, and prints each viewer line', () => {
    const gary = r('g', 'Gary Dulieu', 169), me = r('me', 'Benjamin Holmes', 141, true);
    const saul = r('s', 'Saul Cogswell', 47), pete = r('p', 'Pete Wilder', 47);
    state.record = {
      isLoading: false, unclaimedCount: 3, hasAnyHolder: true,
      viewerByCategory: new Map([['most_rounds_all_time', { row: r('me', 'B', 96, true) }]]),
      previewRows: [
        { category: 'lowest_gross_all_time', row: gary, rows: [gary] },
        { category: 'most_rounds_all_time', row: gary, rows: [gary] },
        { category: 'best_stableford_all_time', row: saul, rows: [saul, pete] },
        { category: 'most_birdies_all_time', row: me, rows: [me] },
      ],
    };
    const { container } = wrap(<RecordBook courseId="c" courseName="C" />);
    expect(container.querySelector('[data-record-row="lowest_gross_all_time"]')).toBeNull();
    expect(container.querySelector('[data-record-row="most_rounds_all_time"] [data-record-viewer="back"]')!.textContent).toBe('You 96 \u00B7 73 back');
    expect(container.querySelector('[data-record-row="most_birdies_all_time"] [data-record-viewer="holds"]')).not.toBeNull();
    expect(container.querySelector('[data-record-row="best_stableford_all_time"] [data-record-viewer]')).toBeNull();
    expect(container.querySelector('[data-record-row="best_stableford_all_time"] .cp86-rf')!.children).toHaveLength(2);
    expect(container.querySelector('[data-record-row="most_birdies_all_time"]')!.className).toContain('cp86-me');
    const names = container.querySelector('[data-record-names]') as HTMLElement;
    expect(names.getAttribute('style')).toBeNull();
    expect(rule('.cp86-rnm')).toContain('overflow-wrap:anywhere');
    expect(rule('.cp86-rnm')).not.toMatch(/ellipsis|nowrap|line-clamp/);
    expect(container.querySelector('[data-record-all]')).not.toBeNull();
  });
});

describe('D — photos, where it is, links, managing club', () => {
  it('place reads county, nation and never the grouping', () => {
    expect(placeText({ country: 'Britain & Ireland', sub_country: 'England', region: 'Kent' })).toBe('Kent, England');
    expect(placeText({ country: 'Britain & Ireland', sub_country: 'England', region: null })).toBe('England');
    expect(placeText({ country: 'Britain & Ireland', sub_country: null, region: null })).toBe('');
    expect(placeText({ country: 'USA', sub_country: 'California', region: null })).toBe('California, USA');
  });
  it('shows the dimmed photo while loading and after a failure, the map once loaded', () => {
    const props = { courseName: 'C', locationText: 'Kent, England', nearby: [], heroPhoto: 'https://x/p.jpg' };
    const { container, rerender } = wrap(<WhereItIs {...props} coords={null} coordsLoading />);
    expect(container.querySelector('[data-where-fallback]')).not.toBeNull();
    rerender(<MemoryRouter><WhereItIs {...props} coords={{ lat: 51, lng: 0 }} coordsLoading={false} /></MemoryRouter>);
    expect(container.querySelector('[data-where-fallback="loading"]')).not.toBeNull();
    expect((container.querySelector('[data-where-fallback]') as HTMLElement).style.backgroundImage).toContain('p.jpg');
    act(() => state.mapStatus!('loaded'));
    expect(container.querySelector('[data-where-fallback]')).toBeNull();
    cleanup();
    const second = wrap(<WhereItIs {...props} coords={{ lat: 51, lng: 0 }} coordsLoading={false} />);
    act(() => state.mapStatus!('failed'));
    expect(second.container.querySelector('[data-where-fallback="failed"]')).not.toBeNull();
    expect(second.container.querySelector('[data-testid="map-preview"]')).toBeNull();
    expect(second.container.querySelector('[data-where-place]')!.textContent).toBe('Kent, England');
    expect(rule('.cp86-fallback')).toContain('brightness(.55)');
  });
  const base = { id: 'c1', name: 'C', country: 'Britain & Ireland', sub_country: 'England', region: 'Kent' };
  it('the website row opens the URL directly and is absent without one', () => {
    wrap(<KeepExploring course={{ ...base, website_url: 'https://www.sundridgepark.com/home' }} />);
    expect(document.querySelector('[data-website-domain]')!.textContent).toBe('sundridgepark.com');
    fireEvent.click(document.querySelector('[data-explore-row="website"]')!);
    expect(state.open).toHaveBeenCalledWith('https://www.sundridgepark.com/home');
    expect(bareDomain('http://example.org')).toBe('example.org');
    cleanup();
    wrap(<KeepExploring course={{ ...base, website_url: null }} />);
    expect(document.querySelector('[data-explore-row="website"]')).toBeNull();
    expect(document.querySelector('[data-explore-row="nearby"]')!.textContent).toContain('More courses nearby');
    expect(document.querySelector('[data-explore-row="nearby"] [data-explore-area]')!.textContent).toBe('Kent');
  });
  it('the Top 100 row shows only for active lists, most specific first', () => {
    const m = (slug: string, rank: number, is_active: boolean) => ({ rank, top100_lists: { slug, name: slug, is_active } });
    expect(activeTop100Row('c1', [m('global', 40, true), m('gb-i', 28, true)])).toMatchObject({ rank: 28, label: 'GB&I Top 100' });
    expect(activeTop100Row('c1', [m('global', 40, true), m('gb-i', 28, false)])).toMatchObject({ rank: 40, label: 'World Top 100' });
    expect(activeTop100Row('c1', [m('usa', 9, true), m('europe', 12, true)])).toMatchObject({ label: 'Europe Top 100' });
    expect(activeTop100Row('c1', [m('gb-i', 28, false)])).toBeNull();
    wrap(<KeepExploring course={{ ...base, course_top100_memberships: [m('gb-i', 28, true)] }} />);
    expect(document.querySelector('[data-explore-row="top100"]')!.textContent).toContain('#28 on the GB&I Top 100');
    cleanup();
    wrap(<KeepExploring course={{ ...base, course_top100_memberships: [m('gb-i', 28, false)] }} />);
    expect(document.querySelector('[data-explore-row="top100"]')).toBeNull();
    expect(document.body.textContent).not.toContain('Explore the full list');
  });
  it('Visit profile is white outlined, never amber', () => {
    wrap(<ClaimedCourseProfileLink business={{ id: 'b', name: 'Sundridge Park Golf Club', slug: 'sp', is_verified: true, logo_url: null }} />);
    const btn = document.querySelector('[data-visit-profile]') as HTMLElement;
    expect(btn.outerHTML).not.toMatch(AMBER);
    expect(rule('.cp86-vp')).toContain('border:1px solid rgba(255,255,255,.3)');
    expect(rule('.cp86-vp')).not.toMatch(AMBER);
    expect(rule('.cp86-vp')).toContain('color:var(--ov48-ink)');
  });
});

describe('Brief 86 — house rules', () => {
  it('weights stay at or under 700 and press feedback is opacity only', () => {
    const weights = Array.from(css.matchAll(/font-weight:(\d+)/g)).map((m) => Number(m[1]));
    expect(Math.max(...weights)).toBeLessThanOrEqual(700);
    expect(css).not.toMatch(/scale\(/);
    expect(css).toMatch(/:active[^{]*\{ opacity:\.6; \}/);
  });
});
