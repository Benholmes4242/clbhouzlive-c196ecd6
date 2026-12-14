/**
 * Brief 198 — Your courses redesign (phase two), against the signed-off
 * your_courses_mock.html. Structure and the brief's own literals are asserted;
 * translated words are not (the i18n mock returns defaultValue or '').
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ClubCourseAnalytics, ClubAnalyticsHole } from '@/features/business/clubAnalytics/types';

const f = vi.hoisted(() => ({ selectedLoading: false, rows: {} as Record<string, unknown> }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { id: 'business', name: 'Sundridge Park Golf Club', club_id: 'club', is_verified: true, category: 'Golf Club' }, isLoading: false }) }));
vi.mock('@/features/business/clubAnalytics/useClubCourseLink', () => ({ useClubCourseLink: () => ({ data: { state: 'seed', courseId: 'east', courseName: 'East' }, isLoading: false }) }));
vi.mock('@/features/business/clubAnalytics/useClubCourseAnalytics', () => ({ useClubCourseAnalytics: (id?: string) => ({ data: id && f.rows[id] ? { state: 'ok', data: f.rows[id] } : undefined, isLoading: id === 'west' && f.selectedLoading }) }));
vi.mock('@/features/business/claimClub', () => ({ fetchGolfClub: async () => ({ name: 'Sundridge Park Golf Club' }) }));
vi.mock('@/components/business/RequestAnotherCourseSheet', () => ({ RequestAnotherCourseSheet: () => null }));

import ClubAnalyticsPage from '@/pages/ClubAnalyticsPage';
import {
  HowItPlaysSection, HoleBySection, IndexDisagreesSection, SampleSection, RecordBookSection, TeesSection,
  TeeSheetSection, WhoPlaysSection, howItPlaysModel, sampleTitle, sampleFinePrint, weekSplit,
} from '@/features/business/clubAnalytics/sections';
import { CourseHero, StandOutSection, courseKpis, standOutRows } from '@/features/business/clubAnalytics/courseHero';
import { courseHero, latestRoundLabel, weekRoom } from '@/features/business/clubAnalytics/courseLead';
import { buildSiLadder } from '@/features/courses/_shared/siLadderRules';

const css = readFileSync('src/index.css', 'utf8');
const NOW = new Date('2026-12-14T12:00:00Z');

/** hole, par, declared stroke index, mean over par: the mock's East Course table. */
const TABLE: [number, number, number, number][] = [
  [18, 4, 5, 1.30], [7, 4, 2, 1.12], [2, 4, 6, 1.08], [14, 4, 1, 1.03], [4, 4, 4, 0.99], [12, 4, 3, 0.98],
  [5, 3, 8, 0.87], [15, 3, 11, 0.82], [17, 4, 9, 0.80], [10, 4, 7, 0.79], [1, 4, 10, 0.78], [8, 4, 12, 0.70],
  [16, 4, 13, 0.69], [9, 3, 16, 0.62], [13, 5, 15, 0.61], [3, 5, 18, 0.59], [6, 5, 14, 0.57], [11, 3, 17, 0.48],
];
const hole = ([hole_no, par, stroke_index, avg_to_par]: [number, number, number, number], rank: number): ClubAnalyticsHole => ({
  hole_no, par, stroke_index, avg_to_par, measured_rank: rank, rounds: 1304, yards: 400,
  low_to_par: null, low_rows: 0, high_to_par: null, high_rows: 0, spread: null, si_should_be: null, places_gap: null, shots_gap: null,
  birdie_plus: 52, par_count: 326, bogey: 496, double_plus: 430,
});
const WEEK: [number, number, number][] = [[91, 25, 66], [42, 0, 42], [114, 23, 91], [262, 173, 89], [146, 12, 134], [716, 558, 158], [380, 285, 95]];

function east(overrides: Partial<ClubCourseAnalytics> = {}): ClubCourseAnalytics {
  return {
    course_id: 'east', course_name: 'Sundridge Park Golf Club (East Course)',
    club_courses: [
      { course_id: 'east', course_name: 'Sundridge Park Golf Club (East Course)', rounds: 1751 },
      { course_id: 'west', course_name: 'Sundridge Park Golf Club (West Course)', rounds: 1594 },
    ],
    rounds: 1751, complete_rounds: 1304, hole_rows: 27382, members: 37, first_round: '2018-03-12', last_round: '2026-12-13', avg_gross: 85.3,
    holes: TABLE.map((row, i) => hole(row, i + 1)),
    outcomes: { ace: 0, albatross: 0, eagle: 24, birdie: 1275, par: 9725, bogey: 10653, double_plus: 5705 }, outcomes_total: 27382,
    months: [43, 46, 122, 174, 171, 152, 248, 287, 229, 121, 114, 44].map((rounds, i) => ({ month: i + 1, rounds })),
    weekdays: WEEK.map(([rounds, competition, social], i) => ({ dow: i + 1, rounds, competition, social })),
    years: [49, 58, 67, 109, 170, 219, 244, 414, 421].map((rounds, i) => ({ year: 2018 + i, rounds, partial: i === 8 })),
    tees: [
      { yards: 6600, rounds: 229, avg_to_par: 12.6, mean_index: 5.2, low: 140, mid: 70, high: 19, with_index: 229 },
      { yards: 6500, rounds: 861, avg_to_par: 15.0, mean_index: 8.7, low: 330, mid: 350, high: 181, with_index: 861 },
      { yards: 6400, rounds: 35, avg_to_par: 13.4, mean_index: null, low: 0, mid: 0, high: 0, with_index: 0 },
    ],
    handicap_bands: [
      { label: 'Plus', rounds: 153, members: 3 }, { label: 'Scratch to 4.9', rounds: 300, members: 5 }, { label: '5 to 9.9', rounds: 541, members: 9 },
      { label: '10 to 14.9', rounds: 492, members: 11 }, { label: '15 to 19.9', rounds: 200, members: 6 }, { label: '20 to 27.9', rounds: 49, members: 3 },
      { label: '28 and above', rounds: 3, members: 1 },
    ],
    handicap_rounds: 1738, competition: { competition: 1076, social: 675 },
    record_book: {
      lowest_gross: { value: 65, attained_at: '2026-06-27', changed_hands: 4 },
      best_stableford: { value: 47, attained_at: '2021-07-20' },
      most_birdies: { value: 141, attained_at: null }, rounds_since_record: 240,
    },
    ...overrides,
  };
}
/** The same week with the two new keys missing, as an older payload sends it. */
const plainWeek = WEEK.map(([rounds], i) => ({ dow: i + 1, rounds }));
/** A card that agrees with the course: declared index equals measured position. */
const agreeing = TABLE.map((row, i) => hole([row[0], row[1], i + 1, row[3]], i + 1));

const texts = (els: Iterable<Element>) => Array.from(els).map(el => el.textContent);
const rule = (selector: string) => {
  const at = css.indexOf(`\n${selector} {`);
  if (at < 0) throw new Error(`No rule for ${selector}`);
  return css.slice(at, css.indexOf('}', at));
};

let clients: QueryClient[] = [];
function mountPage() {
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false } } }); clients.push(cache);
  return render(<MemoryRouter><QueryClientProvider client={cache}><ClubAnalyticsPage /></QueryClientProvider></MemoryRouter>);
}
beforeEach(() => { f.selectedLoading = false; f.rows = { east: east(), west: east({ course_id: 'west', course_name: 'Sundridge Park Golf Club (West Course)', rounds: 1594 }) }; });
afterEach(() => { cleanup(); clients.forEach(client => client.clear()); clients = []; vi.restoreAllMocks(); });

describe('Brief 198 §1 — order of sections', () => {
  it('runs hero, What stands out, How it plays, Hole by hole, Card against course, When they play, Who plays here, Your tees, Records, The sample, then the foot', () => {
    const view = mountPage();
    const order = Array.from(view.container.querySelectorAll('[data-testid]')).map(el => el.getAttribute('data-testid'))
      .filter(id => ['course-hero', 'stands-out', 'how-it-plays', 'hole-by-hole', 'card-against-course', 'tee-sheet', 'who-plays', 'tees', 'records', 'sample', 'missing-course-row', 'page-foot'].includes(id!));
    expect(order).toEqual(['course-hero', 'stands-out', 'how-it-plays', 'hole-by-hole', 'card-against-course', 'tee-sheet', 'who-plays', 'tees', 'records', 'sample', 'missing-course-row', 'page-foot']);
  });
  it('every card is the Insights card', () => {
    const view = mountPage();
    for (const id of ['stands-out', 'how-it-plays', 'hole-by-hole', 'card-against-course', 'tee-sheet', 'who-plays', 'tees', 'records', 'sample']) {
      expect(view.getByTestId(id)).toHaveClass('ins-card');
    }
  });
});

describe('Brief 198 §2 — course chips', () => {
  it('a one-course club has no chips and a singular title', () => {
    f.rows = { east: east({ club_courses: [] }) };
    mountPage();
    expect(screen.queryByRole('tablist', { name: 'Course' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Your course' })).toBeInTheDocument();
  });
  it('two courses give two chips, each with its name and its count with separators', () => {
    mountPage();
    const chips = within(screen.getByRole('tablist', { name: 'Course' })).getAllByRole('tab');
    expect(texts(chips)).toEqual(['East Course1,751', 'West Course1,594']);
    expect(texts(chips.map(chip => chip.querySelector('em')!))).toEqual(['1,751', '1,594']);
    expect(screen.getByRole('heading', { name: 'Your courses' })).toBeInTheDocument();
  });
  it('the chip is the Insights period chip, reused: selected is the white fill with dark text', () => {
    mountPage();
    const [eastChip, westChip] = within(screen.getByRole('tablist', { name: 'Course' })).getAllByRole('tab');
    expect(eastChip).toHaveClass('ins-pchip');
    expect(eastChip).toHaveAttribute('aria-selected', 'true');
    expect(westChip).toHaveAttribute('aria-selected', 'false');
    expect(rule('.ins-pchip[aria-selected="true"]')).toMatch(/background: var\(--team-ink\); border-color: var\(--team-ink\); color: #0A0A0C/);
    expect(rule('.ins-pchip')).toMatch(/height: 32px; padding: 0 14px; border-radius: 16px;/);
    expect(css).not.toMatch(/\.yc-pchip/);
  });
  it('the row is left-aligned with a 6px gap and scrolls sideways', () => {
    expect(rule('.yc-chips')).toMatch(/justify-content: flex-start; gap: 6px; padding: 4px 16px 12px; overflow-x: auto/);
    expect(rule('.yc-chips .ins-pchip em')).toMatch(/font-weight: 600; opacity: \.6; margin-left: 4px; font-variant-numeric: tabular-nums/);
  });
  it('choosing a chip selects that course', () => {
    mountPage();
    fireEvent.click(screen.getByRole('tab', { name: /West Course/ }));
    expect(screen.getByRole('tab', { name: /West Course/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('course-hero').querySelector('h2')).toHaveTextContent('go round the West Course in 85.3.');
  });
});

describe('Brief 198 §3 — hero', () => {
  const context = { courseCount: 2, businessName: 'Sundridge Park Golf Club' };
  it('reads the headline with the emphasis after it, and the line with the latest round', () => {
    render(<CourseHero data={east()} {...context} now={NOW} />);
    const h2 = screen.getByTestId('course-hero').querySelector('h2')!;
    expect(h2.textContent).toBe('Golfers on clbhouz go round the East Course in 85.3. Hole 18 plays hardest.');
    expect(h2.querySelector('span')).toHaveTextContent('Hole 18 plays hardest.');
    expect(screen.getByTestId('course-hero-line').textContent).toBe('From 1,751 rounds by 37 golfers since March 2018. Latest round 13 Dec.');
  });
  it.each([[49, true], [50, false]])('the Early data pill shows under 50 rounds (%i)', (rounds, early) => {
    render(<CourseHero data={east({ rounds })} {...context} now={NOW} />);
    expect(!!screen.queryByTestId('course-early')).toBe(early);
    if (early) expect(screen.getByTestId('course-early')).toHaveTextContent('Early data');
  });
  it('the pill is the mock\'s: 22px high, 11px/600, not upper case', () => {
    expect(rule('.yc-early')).toMatch(/margin-bottom: 10px; height: 22px; line-height: 20px; padding: 0 9px; border-radius: 11px; border: 1px solid rgba\(255,255,255,\.22\); font-size: 11px; font-weight: 600/);
    expect(rule('.yc-early')).not.toMatch(/uppercase/);
  });
  it('a null average reads "have played … n times" with no emphasis and a dash in the first KPI', () => {
    const data = east({ avg_gross: null, rounds: 9, members: 3, complete_rounds: 0, first_round: '2026-10-02' });
    expect(courseHero(data, context, NOW)).toMatchObject({ headline: 'Golfers on clbhouz have played the East Course 9 times.', emphasis: '' });
    expect(courseHero(east({ avg_gross: null, rounds: 1 }), context, NOW).headline).toBe('Golfers on clbhouz have played the East Course once.');
    expect(courseKpis(data)[0]).toEqual({ id: 'average', figure: '–', label: 'average 18-hole score, once a full round is in' });
  });
  it('the latest round carries its year only when that is not the current year', () => {
    expect(latestRoundLabel('2026-12-13', NOW)).toBe('13 Dec');
    expect(latestRoundLabel('2025-12-13', NOW)).toBe('13 Dec 2025');
    expect(latestRoundLabel(null, NOW)).toBeNull();
    expect(courseHero(east({ last_round: '2025-08-02' }), context, NOW).line).toBe('From 1,751 rounds by 37 golfers since March 2018. Latest round 2 Aug 2025.');
    expect(courseHero(east({ last_round: null }), context, NOW).line).toBe('From 1,751 rounds by 37 golfers since March 2018.');
  });
  it('the weekday sentence has left the hero', () => {
    const line = courseHero(east(), context, NOW).line;
    expect(line).not.toMatch(/busiest|most room/);
  });
  it('the "too few full rounds" clause ends the sentence and the latest round is left out', () => {
    const line = courseHero(east({ rounds: 60, complete_rounds: 0 }), context, NOW).line;
    expect(line).toBe('From 60 rounds by 37 golfers since March 2018, too few full rounds yet to say which hole plays hardest.');
  });
  it('the early sentence follows last', () => {
    expect(courseHero(east({ rounds: 24, members: 6 }), context, NOW).line).toBe('From 24 rounds by 6 golfers since March 2018. Latest round 13 Dec. Every figure firms up as more of your members connect.');
    expect(courseHero(east({ rounds: 9, members: 3, complete_rounds: 0 }), context, NOW).line.endsWith('plays hardest. Every figure firms up as more of your members connect.')).toBe(true);
  });
  it('the KPI strip carries average, par or better, rounds and golfers', () => {
    render(<CourseHero data={east()} {...context} now={NOW} />);
    const cells = Array.from(screen.getByTestId('course-kpis').children);
    expect(cells.map(cell => [cell.querySelector('b')!.textContent, cell.querySelector('span')!.textContent])).toEqual([
      ['85.3', 'average 18-hole score'], ['40%', 'of holes in par or better'], ['1,751', 'rounds'], ['37', 'golfers'],
    ]);
    expect(rule('.yc-kpis')).toMatch(/grid-template-columns: repeat\(4, minmax\(0, 1fr\)\); margin-top: 16px; border-top: 1px solid var\(--team-border\); padding-top: 12px/);
    expect(rule('.yc-kpis b')).toMatch(/font-size: 20px; font-weight: 700; line-height: 1\.1; letter-spacing: 0/);
  });
  it('a course with no rounds keeps the lead it had and draws no KPI strip', () => {
    f.rows = { east: east({ rounds: 0, members: 0, complete_rounds: 0, avg_gross: null, club_courses: [], weekdays: [], first_round: null, last_round: null }) };
    const view = mountPage();
    expect(view.queryByTestId('course-hero')).toBeNull();
    expect(view.container.querySelector('.club-course-lead-line')).toHaveTextContent('From 0 rounds by 0 golfers.');
  });
});

describe('Brief 198 §4 — What stands out', () => {
  it('lists the Card, When and Who findings in that order', () => {
    expect(standOutRows(east())).toEqual([
      { id: 'card', label: 'Card', lead: 'Hole 18 plays hardest.', rest: 'Your card makes it 5.' },
      { id: 'when', label: 'When', lead: 'Monday and Tuesday have the most room.', rest: '133 of 1,751 rounds.' },
      { id: 'who', label: 'Who', lead: 'Golfers off 20 and above play 3% of rounds.', rest: 'The group you see least.' },
    ]);
  });
  it('the Card row is absent when no hole plays harder than its card', () => {
    expect(standOutRows(east({ holes: agreeing })).map(row => row.id)).toEqual(['when', 'who']);
  });
  it('the Card row names an ordinal when the flagged hole is not the hardest', () => {
    // Hole 5 plays 7th hardest; declaring it index 12 puts it five places out.
    const holes = TABLE.map((row, i) => hole(row[0] === 5 ? [5, 3, 12, row[3]] : row[0] === 18 ? [18, 4, 1, row[3]] : row, i + 1));
    const harder = buildSiLadder(holes, 1304)!.flagged.filter(row => row.direction === 'harder').sort((a, b) => a.measuredRank - b.measuredRank)[0];
    expect(harder.measuredRank).toBeGreaterThan(1);
    expect(standOutRows(east({ holes }))[0].lead).toMatch(/^Hole \d+ plays \d+(st|nd|rd|th) hardest\.$/);
  });
  it('the When row is absent without dated rounds', () => {
    expect(standOutRows(east({ weekdays: [] })).map(row => row.id)).toEqual(['card', 'who']);
  });
  it('one quiet day reads "has"', () => {
    const week = [1, 50, 2, 50, 50, 100, 50].map((rounds, i) => ({ dow: i + 1, rounds }));
    expect(standOutRows(east({ weekdays: week })).find(row => row.id === 'when')!.lead).toBe('Monday has the most room.');
  });
  it('the Who row is absent when the section is withheld for early data, and when no group is seen least', () => {
    expect(standOutRows(east({ rounds: 29 })).map(row => row.id)).not.toContain('who');
    const even = east().handicap_bands.map(band => ({ ...band, rounds: 100 }));
    expect(standOutRows(east({ handicap_bands: even })).map(row => row.id)).not.toContain('who');
  });
  it('the card is absent when no finding exists', () => {
    const view = render(<StandOutSection data={east({ holes: agreeing, weekdays: [], handicap_bands: [] })} />);
    expect(view.container).toBeEmptyDOMElement();
  });
  it('each row is a full-width button with its label, and the kicker has no right part', () => {
    render(<StandOutSection data={east()} />);
    const card = screen.getByTestId('stands-out');
    const rows = within(card).getAllByRole('button');
    expect(rows.map(row => row.getAttribute('data-stand-out'))).toEqual(['card', 'when', 'who']);
    expect(rows[0]).toHaveAttribute('data-first');
    expect(rows[1]).not.toHaveAttribute('data-first');
    expect(card.querySelector('.insights-visits-kicker')!.children).toHaveLength(1);
    expect(rule('.yc-grow')).toMatch(/justify-content: space-between; align-items: center; gap: 12px; width: 100%;[^}]*padding: 12px 0/);
  });
  it.each(['card', 'when', 'who'] as const)('tapping the %s row scrolls its card into view below the header', (id) => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const view = mountPage();
    fireEvent.click(view.container.querySelector(`[data-stand-out="${id}"]`)!);
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.mock.instances[0]).toBe(view.container.querySelector(`[data-yc-card="${id}"]`));
    expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect((scroll.mock.instances[0] as HTMLElement).style.scrollMarginTop).toMatch(/^\d+px$/);
  });
});

describe('Brief 198 §5 — How it plays', () => {
  const outcomes = (o: Partial<ClubCourseAnalytics['outcomes']>) => ({ ace: 0, albatross: 0, eagle: 0, birdie: 10, par: 10, bogey: 10, double_plus: 10, ...o });
  it.each([
    ['Bogey', outcomes({ bogey: 40 })], ['Par', outcomes({ par: 40 })], ['Birdie', outcomes({ birdie: 40 })], ['Double or worse', outcomes({ double_plus: 40 })],
  ])('the title names %s when it is the largest outcome', (label, o) => {
    expect(howItPlaysModel(east({ outcomes: o, outcomes_total: 70 })).title).toBe(`${label} is the most common score here`);
  });
  it('a tie goes to the earlier of Birdie, Par, Bogey, Double or worse; eagles never lead', () => {
    expect(howItPlaysModel(east({ outcomes: outcomes({ par: 40, bogey: 40 }), outcomes_total: 100 })).title).toBe('Par is the most common score here');
    expect(howItPlaysModel(east({ outcomes: outcomes({ eagle: 90 }), outcomes_total: 130 })).title).toBe('Birdie is the most common score here');
  });
  it('draws the kicker, title, second line, split and closing line, and no tiles', () => {
    render(<HowItPlaysSection data={east()} />);
    const card = screen.getByTestId('how-it-plays');
    expect(screen.getByTestId('how-it-plays-total')).toHaveTextContent('27,382 holes');
    expect(within(card).getByRole('heading')).toHaveTextContent('Bogey is the most common score here');
    expect(card.querySelector('.ins-line2')).toHaveTextContent('Every hole of every round, all handicaps together.');
    expect(texts(card.querySelectorAll('[data-testid="how-it-plays-row"] span'))).toEqual(['Eagle', 'Birdie', 'Par', 'Bogey', 'Double or worse']);
    expect(texts(card.querySelectorAll('[data-testid="how-it-plays-row"] em'))).toEqual(['<0.1%', '5%', '35%', '39%', '21%']);
    expect(screen.getByTestId('how-it-plays-note')).toHaveTextContent('No hole in one or albatross here yet.');
    expect(card.querySelector('[data-testid="how-it-plays-tile"]')).toBeNull();
    expect(card.querySelector('.ins-t')).toBeNull();
  });
  it('"Double +" appears nowhere on the page', () => {
    const view = mountPage();
    fireEvent.click(screen.getByRole('button', { name: 'Hole 18' }));
    expect(view.container.textContent).not.toContain('Double +');
    expect(view.container.textContent).toContain('Double or worse');
  });
});

describe('Brief 198 §6 — When they play', () => {
  const title = () => within(screen.getByTestId('tee-sheet')).getByRole('heading', { level: 3 }).textContent;
  it('says "mostly competitions" when competitions are over half the busiest day', () => {
    render(<TeeSheetSection data={east()} />);
    expect(title()).toBe('Saturday is busiest, mostly competitions. Monday and Tuesday have the most room');
    expect(screen.getByTestId('tee-sheet').querySelector('.insights-visits-kicker')!.textContent).toBe('When they play1,751 rounds');
  });
  it('keeps the plain title at exactly half and below', () => {
    const half = WEEK.map(([rounds, competition, social], i) => ({ dow: i + 1, rounds, competition: i === 5 ? 358 : competition, social: i === 5 ? 358 : social }));
    render(<TeeSheetSection data={east({ weekdays: half })} />);
    expect(title()).toBe('Saturday is busiest. Monday and Tuesday have the most room');
  });
  it('the second line states the busiest day\'s competitions, the two leading social days and the quiet days\' social rounds', () => {
    render(<TeeSheetSection data={east()} />);
    const line = screen.getByTestId('week-line');
    expect(line.textContent).toBe('558 of Saturday\'s 716 rounds are competitions. For social golf Saturday and Friday lead, and only 108 social rounds fall on a Monday or Tuesday.');
    expect(line.querySelector('b')).toHaveTextContent('558 of Saturday\'s 716 rounds');
  });
  it('social ties go Monday-first', () => {
    const week = weekRoom(plainWeek)!;
    const tied = WEEK.map(([rounds], i) => ({ dow: i + 1, rounds, competition: 0, social: 10 }));
    const split = weekSplit(tied, week);
    expect(split.present && split.social).toEqual(['Monday', 'Tuesday']);
  });
  it('with the split each bar is stacked, competition above social, with a legend', () => {
    render(<TeeSheetSection data={east()} />);
    const chart = screen.getByTestId('week-chart');
    expect(chart).toHaveAttribute('data-stacked');
    const saturday = chart.querySelector('[data-column="6"] .yc-stk')!;
    expect(Array.from(saturday.children).map(seg => [seg.getAttribute('data-seg'), (seg as HTMLElement).style.flexGrow])).toEqual([['competition', '558'], ['social', '158']]);
    // Tuesday has no competition rounds, so it draws the social part alone.
    expect(Array.from(chart.querySelector('[data-column="2"] .yc-stk')!.children).map(seg => seg.getAttribute('data-seg'))).toEqual(['social']);
    expect(texts(screen.getByTestId('week-legend').querySelectorAll('span'))).toEqual(['Social', 'Competition']);
    expect(rule('.yc-stk i[data-seg="social"]')).toMatch(/background: var\(--team-ink\)/);
    expect(rule('.yc-stk i[data-seg="competition"]')).toMatch(/background: rgba\(248,250,252,\.3\)/);
    expect(rule('.yc-stk')).toMatch(/flex-direction: column; gap: 1px; border-radius: 3px 3px 1px 1px/);
  });
  it('bar heights are proportional to the day\'s total, the tallest at 80% of the area', () => {
    render(<TeeSheetSection data={east()} />);
    const bar = (dow: number) => (screen.getByTestId('week-chart').querySelector(`[data-column="${dow}"] [data-bar]`) as HTMLElement).style.height;
    expect(bar(6)).toBe('80%');
    expect(parseFloat(bar(7))).toBeCloseTo((380 / 716) * 80, 5);
    expect(parseFloat(bar(2))).toBeCloseTo((42 / 716) * 80, 5);
    expect(rule('.yc-cols')).toMatch(/height: 110px;[^}]*gap: 6px/);
    expect(rule('.yc-chart')).toMatch(/margin-top: 12px; background: var\(--insights-inset\); border-radius: 14px; padding: 22px 12px 10px/);
  });
  it('the busiest day\'s value is the one in ink, and the axis reads M T W T F S S', () => {
    render(<TeeSheetSection data={east()} />);
    const chart = screen.getByTestId('week-chart');
    expect(Array.from(chart.querySelectorAll('.yc-bn[data-hl]')).map(el => el.textContent)).toEqual(['716']);
    expect(texts(chart.querySelectorAll('.yc-axis span'))).toEqual(['M', 'T', 'W', 'T', 'F', 'S', 'S']);
  });
  it('without the two keys the page still works: single bars, the plain title, the earlier line and no legend', () => {
    render(<TeeSheetSection data={east({ weekdays: plainWeek })} />);
    expect(title()).toBe('Saturday is busiest. Monday and Tuesday have the most room');
    expect(screen.getByTestId('week-line').textContent).toBe('Only 133 of 1,751 rounds were played on a Monday or Tuesday.');
    const chart = screen.getByTestId('week-chart');
    expect(chart).not.toHaveAttribute('data-stacked');
    expect(chart.querySelector('.yc-stk')).toBeNull();
    expect(chart.querySelectorAll('.yc-b')).toHaveLength(7);
    expect(chart.querySelectorAll('.yc-b[data-hl]')).toHaveLength(1);
    expect(screen.queryByTestId('week-legend')).toBeNull();
  });
  it('the year chart follows its sub-heading and plain line, the busiest month in ink', () => {
    render(<TeeSheetSection data={east()} />);
    const card = screen.getByTestId('tee-sheet');
    expect(texts(card.querySelectorAll('[data-sub-head]'))).toEqual(['Across the week', 'Across the year']);
    expect(screen.getByTestId('month-line')).toHaveClass('ins-line');
    const chart = screen.getByTestId('month-chart');
    expect(Array.from(chart.querySelectorAll('.yc-b[data-hl]')).map(el => el.parentElement!.getAttribute('data-column'))).toEqual(['8']);
    expect(Array.from(chart.querySelectorAll('.yc-bn[data-hl]')).map(el => el.textContent)).toEqual(['287']);
    expect(texts(chart.querySelectorAll('.yc-axis span')).join('')).toBe('JFMAMJJASOND');
  });
});

describe('Brief 198 §7 — Hole by hole', () => {
  it('circles the stroke index exactly for the holes the ladder flags', () => {
    render(<HoleBySection data={east()} />);
    const flagged = buildSiLadder(east().holes, 1304)!.flagged.map(row => row.holeNo).sort((a, b) => a - b);
    expect(flagged).toEqual([18]);
    const circled = Array.from(screen.getByTestId('hole-by-hole').querySelectorAll('[data-si][data-flag]')).map(el => Number(el.parentElement!.getAttribute('data-hole'))).sort((a, b) => a - b);
    expect(circled).toEqual(flagged);
    expect(rule('.yc-hrow > span[data-flag]')).toMatch(/width: 24px; height: 24px; margin-left: -5px; border-radius: 50%; border: 1\.5px solid #E24B3F; color: var\(--team-ink\); font-weight: 700/);
  });
  it('circles nothing when the card agrees, or under the ladder\'s round floor', () => {
    const agree = render(<HoleBySection data={east({ holes: agreeing })} />);
    expect(agree.container.querySelector('[data-flag]')).toBeNull();
    agree.unmount();
    const few = render(<HoleBySection data={east({ complete_rounds: 99 })} />);
    expect(few.container.querySelector('[data-flag]')).toBeNull();
  });
  it('shows all 18 holes hardest first, and in card order on the second chip', () => {
    render(<HoleBySection data={east()} />);
    const holes = () => screen.getAllByRole('button', { name: /^Hole \d+$/ }).map(row => Number(row.getAttribute('data-hole')));
    expect(holes()).toEqual(TABLE.map(row => row[0]));
    fireEvent.click(screen.getByRole('tab', { name: 'Card order' }));
    expect(holes()).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(screen.getByRole('tab', { name: 'Card order' })).toHaveAttribute('aria-selected', 'true');
    expect(rule('.yc-sort button')).toMatch(/height: 30px; padding: 0 13px; border-radius: 15px;[^}]*font-size: 12\.5px; font-weight: 600/);
  });
  it('the table sits on the 30 30 30 1fr 46 grid with the four headings', () => {
    render(<HoleBySection data={east()} />);
    expect(texts(screen.getByTestId('hole-table-head').querySelectorAll('span'))).toEqual(['Hole', 'Par', 'SI', 'Over par', '']);
    expect(rule('.yc-hhead, .yc-hrow')).toMatch(/grid-template-columns: 30px 30px 30px minmax\(0, 1fr\) 46px; gap: 8px/);
  });
  it('the bar is the hole\'s shots over par against the largest', () => {
    render(<HoleBySection data={east()} />);
    const bar = (n: number) => (screen.getByRole('button', { name: `Hole ${n}` }).querySelector('[data-bar]') as HTMLElement).style.width;
    expect(bar(18)).toBe('100%');
    expect(parseFloat(bar(11))).toBeCloseTo((0.48 / 1.3) * 100, 5);
    expect(screen.getByRole('button', { name: 'Hole 18' }).querySelector('strong')).toHaveTextContent('+1.3');
  });
  it('tapping a hole opens its four-segment bar, four cells and the rank-1 note', () => {
    render(<HoleBySection data={east()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Hole 18' }));
    expect(screen.getByRole('button', { name: 'Hole 18' })).toHaveAttribute('aria-expanded', 'true');
    expect(Array.from(screen.getByTestId('hole-split-bar').children).map(seg => (seg as HTMLElement).style.flexGrow)).toEqual(['52', '326', '496', '430']);
    expect(screen.getAllByTestId('hole-split-row').map(cell => [cell.querySelector('b')!.textContent, cell.querySelector('span')!.textContent])).toEqual([
      ['4%', 'Birdie or better'], ['25%', 'Par'], ['38%', 'Bogey'], ['33%', 'Double or worse'],
    ]);
    expect(screen.getByTestId('hole-note').textContent).toBe('Plays hardest of the 18; the card makes it 5. From 1,304 full rounds.');
    expect(rule('.yc-hrow[aria-expanded="true"]')).toMatch(/border-bottom: 0/);
    expect(rule('.yc-hexp')).toMatch(/padding: 2px 0 14px; border-bottom: 1px solid var\(--team-hairline\)/);
  });
  it('a hole that is not the hardest reads its ordinal', () => {
    render(<HoleBySection data={east()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Hole 5' }));
    expect(screen.getByTestId('hole-note').textContent).toBe('Plays 7th hardest of the 18; the card makes it 8. From 1,304 full rounds.');
    expect(screen.getAllByTestId('hole-inset')).toHaveLength(1);
  });
  it('the fine print explains the circle', () => {
    render(<HoleBySection data={east()} />);
    expect(screen.getByTestId('hole-fine').textContent).toMatch(/^From 1,304 full rounds, every handicap pooled\. A stroke index is circled where the hole plays 4 or more places from it/);
    expect(screen.getByTestId('hole-fine').textContent).toMatch(/This orders holes by how hard they play, which is not what a stroke index measures\.$/);
  });
  it('no full rounds yet: a title and a second line, and nothing else', () => {
    render(<HoleBySection data={east({ complete_rounds: 0 })} />);
    const card = screen.getByTestId('hole-by-hole');
    expect(within(card).getByRole('heading')).toHaveTextContent('No full rounds yet');
    expect(card.querySelector('.ins-line2')).toHaveTextContent('The hole table needs rounds with all 18 holes scored. It fills in as they arrive.');
    expect(card.querySelector('.insights-visits-kicker')!.children).toHaveLength(1);
    expect(card.children).toHaveLength(3);
  });
});

describe('Brief 198 §8 — Card against course', () => {
  it('nothing flagged reads the new title and second line with the full-rounds kicker', () => {
    render(<IndexDisagreesSection data={east({ holes: agreeing })} />);
    const card = screen.getByTestId('card-against-course');
    expect(within(card).getByRole('heading')).toHaveTextContent('Every hole plays close to its stroke index');
    expect(card.querySelector('.ins-line2')).toHaveTextContent('No hole sits 4 or more places, and a meaningful share of a shot, from its card.');
    expect(card.querySelector('.insights-visits-kicker')!.textContent).toBe('Card against course1,304 full rounds');
    expect(screen.queryAllByTestId('card-against-row')).toHaveLength(0);
  });
  it('a flagged hole keeps the Brief 196 wording under its sub-heading', () => {
    render(<IndexDisagreesSection data={east()} />);
    const row = screen.getByTestId('card-against-row');
    expect(within(screen.getByTestId('card-group-harder')).getByRole('heading', { level: 4 })).toHaveTextContent('Plays harder than its card');
    expect(screen.getByTestId('card-shots').style.color).toBe('rgb(248, 250, 252)');
    expect(row.querySelector('b')).toHaveTextContent('Hole 18 plays hardest');
    expect(row.querySelector('span')).toHaveTextContent('Your card makes it 5');
    expect(row.querySelector('[data-r] span')).toHaveTextContent('shots');
    expect(rule('.yc-crow > [data-r] strong')).toMatch(/font-size: 16px; font-weight: 700; font-variant-numeric: tabular-nums/);
  });
});

describe('Brief 198 §9 — Who plays here', () => {
  it('adds the Golfers column from each band\'s members, under its header row', () => {
    render(<WhoPlaysSection data={east()} />);
    expect(texts(screen.getByTestId('who-plays-head').querySelectorAll('span'))).toEqual(['', '', 'Rounds', 'Golfers']);
    const rows = screen.getAllByTestId('who-plays-row');
    expect(rows.map(row => row.querySelector('[data-golfers]')!.textContent)).toEqual(['3', '5', '9', '11', '6', '3', '1']);
    expect(rows.map(row => row.querySelector('[data-share]')!.textContent)).toEqual(['9%', '17%', '31%', '28%', '12%', '3%', '0.2%']);
    expect(rows.map(row => row.querySelector('span')!.textContent).at(-1)).toBe('28 and above');
    expect(rows.map(row => row.getAttribute('data-few'))).toEqual(['false', 'false', 'false', 'false', 'false', 'true', 'true']);
    expect(screen.getByTestId('who-plays').querySelector('.insights-visits-kicker')!.textContent).toBe('Who plays here1,738 rounds');
    expect(rule('.yc-bhead, .yc-brow')).toMatch(/grid-template-columns: 98px minmax\(0, 1fr\) 64px 46px; gap: 10px/);
  });
  it('the bar is the band\'s rounds against the largest', () => {
    render(<WhoPlaysSection data={east()} />);
    const widths = screen.getAllByTestId('who-plays-row').map(row => (row.querySelector('[data-bar]') as HTMLElement).style.width);
    expect(widths[2]).toBe('100%');
    expect(parseFloat(widths[0])).toBeCloseTo((153 / 541) * 100, 5);
  });
  it('under the early-data floor it waits, with real progress and no kicker count', () => {
    render(<WhoPlaysSection data={east({ rounds: 24 })} />);
    const card = screen.getByTestId('who-plays');
    expect(within(card).getByRole('heading')).toHaveTextContent('Rounds by the handicap played off');
    const wait = screen.getByTestId('who-plays-wait');
    expect(wait.textContent).toBe('24 of 30 rounds. The handicap split shows once 30 rounds are in, so no golfer can be picked out.');
    expect(wait.querySelector('b')).toHaveTextContent('24 of 30 rounds.');
    expect((wait.querySelector('[data-progress]') as HTMLElement).style.width).toBe('80%');
    expect(card.querySelector('.insights-visits-kicker')!.children).toHaveLength(1);
    expect(screen.queryAllByTestId('who-plays-row')).toHaveLength(0);
  });
  it('at the floor the split shows', () => {
    render(<WhoPlaysSection data={east({ rounds: 30 })} />);
    expect(screen.queryByTestId('who-plays-wait')).toBeNull();
    expect(screen.getAllByTestId('who-plays-row')).toHaveLength(7);
  });
});

describe('Brief 198 §10 — Your tees', () => {
  it('each tee has a low / mid / high split bar in proportion, absent when no round carries an index', () => {
    render(<TeesSection data={east()} />);
    const rows = screen.getAllByTestId('tee-row');
    const mix = (row: Element) => Array.from(row.querySelectorAll('[data-testid="tee-mix"] i')).map(part => [part.getAttribute('data-part'), (part as HTMLElement).style.flexGrow]);
    expect(mix(rows[0])).toEqual([['low', '140'], ['mid', '70'], ['high', '19']]);
    expect(mix(rows[1])).toEqual([['low', '330'], ['mid', '350'], ['high', '181']]);
    expect(rows[2].querySelector('[data-testid="tee-mix"]')).toBeNull();
    expect(rule('.yc-tmix')).toMatch(/grid-column: 1 \/ 4; display: flex; gap: 2px; height: 5px; margin-top: 9px; border-radius: 3px/);
  });
  it('says "average index", drops it when null, and totals the shares to 100%', () => {
    render(<TeesSection data={east()} />);
    expect(screen.getAllByTestId('tee-sub').map(el => el.textContent)).toEqual(['20% of play · average index 5.2', '77% of play · average index 8.7', '3% of play']);
    expect(screen.getByTestId('tees').textContent).not.toContain('mean index');
    expect(screen.getByTestId('tees').querySelector('.insights-visits-kicker')!.textContent).toBe('Your tees1,125 rounds');
  });
  it('the header, legend and fine print are the mock\'s', () => {
    render(<TeesSection data={east()} />);
    const card = screen.getByTestId('tees');
    expect(texts(card.querySelectorAll('.yc-thead span'))).toEqual(['Yardage', 'Rounds', 'To par']);
    expect(texts(screen.getByTestId('tee-legend').querySelectorAll('span'))).toEqual(['Under 9', '9 to 14.9', '15 and above']);
    expect(card.querySelector('.ins-fine')!.textContent).toMatch(/^Each bar splits that tee's rounds by the index played off\./);
    expect(rule('.yc-thead, .yc-trow')).toMatch(/grid-template-columns: minmax\(0, 1fr\) 60px 56px/);
  });
  it('no tee returned: the title and second line, and no kicker count', () => {
    render(<TeesSection data={east({ tees: [] })} />);
    const card = screen.getByTestId('tees');
    expect(within(card).getByRole('heading')).toHaveTextContent('No tee has 10 full rounds yet');
    expect(card.querySelector('.ins-line2')).toHaveTextContent('A tee shows here once 10 full rounds have been played from it.');
    expect(card.querySelector('.insights-visits-kicker')!.children).toHaveLength(1);
    expect(screen.queryAllByTestId('tee-row')).toHaveLength(0);
  });
});

describe('Brief 198 §11 — Records', () => {
  it('reads "held by n golfers"', () => {
    render(<RecordBookSection data={east()} onSeeChampions={() => {}} />);
    expect(screen.getAllByTestId('record-meta')[0].textContent).toBe('Set 27 Jun 2026 · 240 rounds since · held by 4 golfers');
    expect(screen.getByTestId('records').textContent).not.toContain('have held it');
    expect(screen.getAllByTestId('record-value').map(el => el.textContent)).toEqual(['65', '47', '141']);
    expect(rule('.yc-crow > strong')).toMatch(/font-size: 26px; font-weight: 700; letter-spacing: 0/);
    expect(screen.getByRole('button', { name: /See who holds them/ })).toHaveClass('ins-linkr');
  });
  it('no record: the title and second line', () => {
    render(<RecordBookSection data={east({ record_book: null })} />);
    const card = screen.getByTestId('records');
    expect(within(card).getByRole('heading')).toHaveTextContent('No records set here yet');
    expect(card.querySelector('.ins-line2')).toHaveTextContent('The lowest round, best Stableford and most birdies appear once golfers have played here.');
    expect(screen.queryAllByTestId('record-row')).toHaveLength(0);
  });
});

describe('Brief 198 §12 — The sample', () => {
  const years = (rounds: number[], partialLast = true) => rounds.map((r, i) => ({ year: 2018 + i, rounds: r, partial: partialLast && i === rounds.length - 1 }));
  it('the title says the data has grown when every complete year holds at least the year before', () => {
    expect(sampleTitle(east().years)).toBe('Your data has grown every year since 2018');
    expect(sampleTitle(years([10, 10, 30, 5]))).toBe('Your data has grown every year since 2018');
  });
  it('otherwise, and with fewer than two complete years, it reads "Rounds by year"', () => {
    expect(sampleTitle(years([10, 9, 30, 50]))).toBe('Rounds by year');
    expect(sampleTitle(years([10, 50]))).toBe('Rounds by year');
    expect(sampleTitle([])).toBe('Rounds by year');
  });
  it('the second line carries the first month and the latest round in bold', () => {
    render(<SampleSection data={east()} now={NOW} />);
    const line = screen.getByTestId('sample-line');
    expect(line.textContent).toBe('Every golfer who connects their handicap adds their rounds here, back to March 2018. Latest round 13 Dec.');
    expect(line.querySelector('b')).toHaveTextContent('13 Dec');
  });
  it('three tiles: full rounds, competition and social; the last two absent when competition is null', () => {
    const view = render(<SampleSection data={east()} now={NOW} />);
    expect(screen.getAllByTestId('sample-tile').map(tile => [tile.querySelector('b')!.textContent, tile.querySelector('span')!.textContent])).toEqual([
      ['1,304', 'full 18-hole rounds, behind every hole figure'], ['1,076', 'competition rounds'], ['675', 'social rounds'],
    ]);
    expect(view.container.textContent).not.toMatch(/Golfers|Since/);
    view.unmount();
    render(<SampleSection data={east({ competition: null })} now={NOW} />);
    expect(screen.getAllByTestId('sample-tile').map(tile => tile.getAttribute('data-tile'))).toEqual(['full']);
  });
  it('the year in progress is hollow, the latest complete year is in ink, labels are two digits', () => {
    render(<SampleSection data={east()} now={NOW} />);
    const cols = screen.getAllByTestId('sample-year');
    expect(cols.map(col => col.getAttribute('data-tone'))).toEqual(['ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'busiest', 'partial']);
    expect(cols[8].querySelector('.yc-b')).toHaveAttribute('data-part');
    expect(texts(screen.getByTestId('sample-years').querySelectorAll('.yc-axis span'))).toEqual(['18', '19', '20', '21', '22', '23', '24', '25', '26']);
    expect(rule('.yc-b[data-part]')).toMatch(/background: none; border: 1\.5px dashed rgba\(248,250,252,\.45\)/);
  });
  it('the fine print names the hollow year and the last complete one, only when a year is in progress', () => {
    expect(sampleFinePrint(east().years)).toBe('2026 so far, drawn hollow. 2025 is the last complete year.');
    expect(sampleFinePrint(years([10, 20, 30], false))).toBeNull();
    render(<SampleSection data={east({ years: years([10, 20, 30], false) })} now={NOW} />);
    expect(screen.queryByTestId('sample-fine')).toBeNull();
  });
});

describe('Brief 198 §13 and §14 — foot, loading and notices', () => {
  it('the Missing a course row sits in a slim card before the privacy line', () => {
    const view = mountPage();
    const row = view.getByTestId('missing-course-row');
    expect(row.parentElement).toHaveClass('ins-card', 'yc-miss');
    expect(row.querySelector('span')).toHaveTextContent('Missing a course?');
    expect(row.querySelector('b')).toHaveTextContent('Request it ›');
    expect(rule('.yc-miss.ins-card')).toMatch(/padding: 0 16px/);
    expect(rule('.yc-miss button')).toMatch(/padding: 15px 0/);
    expect(view.getByTestId('page-foot').textContent).toContain('No member, round or score is shown');
  });
  it('switching course shows the loading shapes under the chips', () => {
    const view = mountPage();
    f.selectedLoading = true;
    fireEvent.click(screen.getByRole('tab', { name: /West Course/ }));
    expect(screen.getByRole('tablist', { name: 'Course' })).toBeInTheDocument();
    const loading = view.container.querySelector('[data-yc-loading]')!;
    const dims = (root: Element) => Array.from(root.querySelectorAll(':scope > [data-sk]')).map(el => { const s = (el as HTMLElement).style; return [s.width, s.height, s.marginTop]; });
    expect(dims(loading.querySelector('[data-sk-hero]')!)).toEqual([['85%', '24px', '0px'], ['60%', '24px', '8px'], ['70%', '12px', '12px']]);
    const cells = Array.from(loading.querySelector('[data-sk-kpis]')!.children);
    expect(cells).toHaveLength(4);
    for (const cell of cells) expect(dims(cell)).toEqual([['60%', '20px', '0px'], ['80%', '10px', '6px']]);
    expect(dims(loading.querySelector('[data-sk-card="rows"]')!)).toEqual([['40%', '10px', '0px'], ['100%', '30px', '14px'], ['100%', '30px', '14px'], ['100%', '30px', '14px']]);
    expect(dims(loading.querySelector('[data-sk-card="chart"]')!)).toEqual([['40%', '10px', '0px'], ['100%', '120px', '14px']]);
    expect(view.queryByTestId('course-hero')).toBeNull();
    expect(rule('.ins-sk')).toMatch(/background: var\(--team-hairline\); border-radius: 8px/);
  });
});

describe('Brief 198 §0 — shared look', () => {
  it('no Your courses rule uses a weight outside 400/600/700 or negative letter spacing', () => {
    const block = css.slice(css.indexOf('/* Brief 198 — Your courses'), css.indexOf('/* Signed-off ten-step review bars'));
    expect(block.length).toBeGreaterThan(2000);
    const weights = Array.from(block.matchAll(/font-weight: (\d+)/g)).map(m => m[1]);
    expect(new Set(weights)).toEqual(new Set(['400', '600', '700']));
    expect(block).not.toMatch(/letter-spacing: -/);
  });
  it('the sections draw with the Insights card, title, lines and fine print, not copies of them', () => {
    const src = readFileSync('src/features/business/clubAnalytics/sections.tsx', 'utf8');
    for (const cls of ['ins-card', 'ins-title', 'ins-line2', 'ins-fine', 'ins-seg', 'ins-src', 'ins-t', 'ins-hbt', 'ins-wait', 'ins-ptrack']) expect(src).toContain(cls);
    expect(css).not.toMatch(/\.yc-(card|title|line2|fine|kick|seg|src)\b/);
  });
});
