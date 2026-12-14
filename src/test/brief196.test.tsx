/**
 * Brief 196 — Your courses fixes, part one.
 * §1 chip counts carry thousands separators; §2 every split totals 100%
 * (splitShareLabels); §3 "plays hardest", never "plays 1st hardest".
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ClubAnalyticsHole, ClubCourseAnalytics } from '@/features/business/clubAnalytics/types';
import * as rules from '@/features/courses/_shared/siLadderRules';

const f = vi.hoisted(() => ({ rows: {} as Record<string, unknown> }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { id: 'business', name: 'Sundridge Park Golf Club', club_id: 'club', is_verified: true, category: 'Golf Club' }, isLoading: false }) }));
vi.mock('@/features/business/clubAnalytics/useClubCourseLink', () => ({ useClubCourseLink: () => ({ data: { state: 'seed', courseId: 'east', courseName: 'East' }, isLoading: false }) }));
vi.mock('@/features/business/clubAnalytics/useClubCourseAnalytics', () => ({ useClubCourseAnalytics: (id?: string) => ({ data: id && f.rows[id] ? { state: 'ok', data: f.rows[id] } : undefined, isLoading: false }) }));
vi.mock('@/features/business/claimClub', () => ({ fetchGolfClub: async () => ({ name: 'Sundridge Park Golf Club' }) }));
vi.mock('@/components/business/RequestAnotherCourseSheet', () => ({ RequestAnotherCourseSheet: () => null }));

import ClubAnalyticsPage from '@/pages/ClubAnalyticsPage';
import { HoleBySection, HowItPlaysSection, IndexDisagreesSection, WhoPlaysSection, howItPlaysShare, splitShareLabels } from '@/features/business/clubAnalytics/sections';
import { splitShares } from '@/components/business/insights/insightsUi';

const EAST_OUTCOMES = [24, 1275, 9725, 10653, 5705];
const EAST_BANDS = [153, 300, 541, 492, 200, 49, 3];
const BAND_LABELS = ['Plus', 'Scratch to 4.9', '5 to 9.9', '10 to 14.9', '15 to 19.9', '20 to 27.9', '28 and above'];

function hole(n: number, split: [number, number, number, number]): ClubAnalyticsHole {
  return { hole_no: n, par: 4, stroke_index: n, measured_rank: n, avg_to_par: 0.5, rounds: 1521, yards: null,
    low_to_par: null, low_rows: 0, high_to_par: null, high_rows: 0, spread: null, si_should_be: null,
    places_gap: null, shots_gap: null, birdie_plus: split[0], par_count: split[1], bogey: split[2], double_plus: split[3] };
}
function payload(overrides: Partial<ClubCourseAnalytics> = {}): ClubCourseAnalytics {
  return { course_id: 'east', course_name: 'Sundridge Park Golf Club (East Course)',
    club_courses: [{ course_id: 'east', course_name: 'Sundridge Park Golf Club (East Course)', rounds: 1751 }, { course_id: 'west', course_name: 'Sundridge Park Golf Club (West Course)', rounds: 1594 }],
    rounds: 1751, complete_rounds: 1521, hole_rows: 27382, members: 21, first_round: null, last_round: null, avg_gross: 81.7,
    holes: [hole(1, [1, 1, 1, 0]), hole(2, [2, 1, 0, 0]), hole(3, [9, 15, 0, 0])],
    outcomes: { ace: 0, albatross: 0, eagle: 24, birdie: 1275, par: 9725, bogey: 10653, double_plus: 5705 },
    outcomes_total: 27382, months: [], weekdays: [], years: [], tees: [],
    handicap_bands: EAST_BANDS.map((rounds, i) => ({ label: BAND_LABELS[i], rounds, members: 2 })) as ClubCourseAnalytics['handicap_bands'],
    handicap_rounds: 1738, competition: null, record_book: null, ...overrides };
}
/** The share is the row's own <em> (How it plays) or <b> (the hole's four cells). */
const shareCells = (rowTestId: string) => screen.getAllByTestId(rowTestId).map(row => (row.querySelector('em') ?? row.querySelector('b'))?.textContent);
const whole = (labels: string[]) => labels.reduce((n, l) => n + Number(l.replace('%', '')), 0);

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Brief 196 §1 — course chip counts', () => {
  let cache: QueryClient;
  beforeEach(() => { cache = new QueryClient({ defaultOptions: { queries: { retry: false } } }); f.rows = { east: payload(), west: payload({ course_id: 'west', rounds: 1594 }) }; });
  afterEach(() => cache.clear());
  it('reads "1,751" and "1,594" for counts 1751 and 1594, labels unchanged', () => {
    render(<MemoryRouter><QueryClientProvider client={cache}><ClubAnalyticsPage /></QueryClientProvider></MemoryRouter>);
    const east = screen.getByRole('tab', { name: /East Course/ });
    const west = screen.getByRole('tab', { name: /West Course/ });
    expect(east.textContent).toBe('East Course1,751');
    expect(west.textContent).toBe('West Course1,594');
    expect(east.textContent).not.toContain('1751');
    expect(west.textContent).not.toContain('1594');
  });
});

describe('Brief 196 §2 — splitShareLabels', () => {
  it("East Course's How it plays outcomes", () => {
    expect(splitShareLabels(EAST_OUTCOMES)).toEqual(['<0.1%', '5%', '35%', '39%', '21%']);
  });
  it("East Course's Who plays here bands", () => {
    expect(splitShareLabels(EAST_BANDS)).toEqual(['9%', '17%', '31%', '28%', '12%', '3%', '0.2%']);
  });
  it('a total of 0 labels every row 0%', () => {
    expect(splitShareLabels([0, 0])).toEqual(['0%', '0%']);
    expect(splitShareLabels([])).toEqual([]);
  });
  it('a single row is 100%', () => {
    expect(splitShareLabels([5])).toEqual(['100%']);
  });
  it('ties go to the earlier row', () => {
    expect(splitShareLabels([1, 1, 1])).toEqual(['34%', '33%', '33%']);
    expect(splitShareLabels([2, 1])).toEqual(['67%', '33%']);
  });
  it("rows under 1% keep today's labels exactly", () => {
    const counts = [0, 1, 50, 3000, 6949];
    const labels = splitShareLabels(counts);
    const total = counts.reduce((n, c) => n + c, 0);
    expect(labels.slice(0, 3)).toEqual(['0%', '<0.1%', '0.5%']);
    [0, 1, 2].forEach(i => expect(labels[i]).toBe(howItPlaysShare(counts[i], total)));
    expect(labels.slice(3)).toEqual(['30%', '69%']);
  });
  it('the whole rows total 100 minus the rounded share of the sub-1% rows', () => {
    // 0.6% + 0.6% under 1% (1.2%, rounds to 1): the other rows share 99.
    const labels = splitShareLabels([6, 6, 494, 494]);
    expect(labels.slice(0, 2)).toEqual(['0.6%', '0.6%']);
    expect(whole(labels.slice(2))).toBe(99);
    expect(labels.slice(2)).toEqual(['50%', '49%']);
  });
  it('random splits of 2 to 8 rows with no sub-1% row total exactly 100', () => {
    let seed = 196;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    let checked = 0;
    for (let n = 0; n < 4000; n += 1) {
      const counts = Array.from({ length: 2 + Math.floor(rand() * 7) }, () => 1 + Math.floor(rand() * 5000));
      const total = counts.reduce((a, c) => a + c, 0);
      if (counts.some(c => c * 100 < total)) continue;
      checked += 1;
      const labels = splitShareLabels(counts);
      expect(labels.every(l => /^\d+%$/.test(l))).toBe(true);
      expect(whole(labels)).toBe(100);
      labels.forEach((l, i) => expect(Math.abs(Number(l.replace('%', '')) - (counts[i] / total) * 100)).toBeLessThan(1));
    }
    expect(checked).toBeGreaterThan(1000);
  });
  it('howItPlaysShare stays for single values, unchanged', () => {
    expect(howItPlaysShare(9725, 27382)).toBe('36%');
    expect(howItPlaysShare(24, 27382)).toBe('<0.1%');
    expect(howItPlaysShare(3, 1738)).toBe('0.2%');
    expect(howItPlaysShare(0, 10)).toBe('0%');
  });
  it('Insights splitShares is unchanged by its new optional arguments', () => {
    expect(splitShares([9, 15])).toEqual([38, 62]);
    expect(splitShares([1, 1, 1])).toEqual([34, 33, 33]);
    expect(splitShares([147, 1, 4])).toEqual([97, 1, 2]);
    expect(splitShares([0, 0])).toEqual([0, 0]);
  });
});

describe('Brief 196 §2 — the rendered splits', () => {
  it('How it plays renders the East Course labels', () => {
    render(<HowItPlaysSection data={payload()} />);
    expect(screen.getAllByTestId('how-it-plays-row').map(el => el.querySelector('span')?.textContent)).toEqual(['Eagle', 'Birdie', 'Par', 'Bogey', 'Double or worse']);
    expect(shareCells('how-it-plays-row')).toEqual(['<0.1%', '5%', '35%', '39%', '21%']);
  });
  it('How it plays includes albatross and hole in one in the same split when drawn', () => {
    render(<HowItPlaysSection data={payload({ outcomes: { ace: 1, albatross: 2, eagle: 24, birdie: 1275, par: 9725, bogey: 10653, double_plus: 5705 }, outcomes_total: 27385 })} />);
    const labels = shareCells('how-it-plays-row') as string[];
    expect(labels).toEqual(splitShareLabels([1, 2, 24, 1275, 9725, 10653, 5705]));
    expect(labels.slice(0, 3)).toEqual(['<0.1%', '<0.1%', '<0.1%']);
    expect(whole(labels.slice(3))).toBe(100);
  });
  it('the per-hole expanded split renders largest-remainder labels', () => {
    render(<HoleBySection data={payload()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Hole 1' }));
    expect(shareCells('hole-split-row')).toEqual(['34%', '33%', '33%', '0%']);
    fireEvent.click(screen.getByRole('button', { name: 'Hole 2' }));
    expect(shareCells('hole-split-row')).toEqual(['67%', '33%', '0%', '0%']);
    fireEvent.click(screen.getByRole('button', { name: 'Hole 3' }));
    expect(shareCells('hole-split-row')).toEqual(['38%', '62%', '0%', '0%']);
  });
  it('Who plays here renders the East Course labels for every band', () => {
    render(<WhoPlaysSection data={payload()} />);
    expect(screen.getAllByTestId('who-plays-row').map(row => row.querySelector('[data-share]')?.textContent)).toEqual(['9%', '17%', '31%', '28%', '12%', '3%', '0.2%']);
  });
});

describe('Brief 196 §3 — Card against course wording', () => {
  const row = (holeNo: number, strokeIndex: number, measuredRank: number, shotsGap: number, direction: rules.SiLadderDirection): rules.SiLadderRow =>
    ({ holeNo, strokeIndex, measuredRank, shotsGap, direction, avgToPar: 0, placesGap: measuredRank - strokeIndex, flagged: true });
  it('a rank-1 row reads "plays hardest" and a rank-4 row "plays 4th hardest"', () => {
    vi.spyOn(rules, 'buildSiLadder').mockReturnValue({ flagged: [row(18, 5, 1, 0.4, 'harder'), row(7, 9, 4, 0.2, 'harder')], rows: [], shotsFloor: 0.0673, rounds: 738, sd: 0.2019 });
    render(<IndexDisagreesSection data={{ holes: [], complete_rounds: 738 } as unknown as ClubCourseAnalytics} />);
    const rows = screen.getAllByTestId('card-against-row');
    expect(rows[0].firstElementChild?.firstElementChild?.textContent).toBe('Hole 18 plays hardest');
    expect(rows[0].textContent).not.toContain('1st');
    expect(rows[0].textContent).toContain('Your card makes it 5');
    expect(rows[1].firstElementChild?.firstElementChild?.textContent).toBe('Hole 7 plays 4th hardest');
  });
});
