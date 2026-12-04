import { describe, it, expect, vi } from 'vitest';
import React, { useState } from 'react';
import { render, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/i18n/format', () => ({ formatDayMonthYearShortGB: (d: Date) => d.toISOString().slice(0, 10) }));
vi.mock('@/lib/courses/listRank', async (orig) => ({ ...(await orig<object>()), useCourseListRanks: () => ({ data: new Map() }) }));
vi.mock('@/hooks/useProTourCourses', () => ({ useProTourCourses: () => ({ data: new Map() }) }));
vi.mock('@/hooks/played/useSetCoursePlayed', () => ({ useSetCoursePlayed: () => ({ toggle: () => {} }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => {} } }));

import * as R from '@/components/profile/courses/coursesTab100Rules';
import DossierCard from '@/components/profile/courses/DossierCard';
import { Archive100 } from '@/components/profile/courses/Archive100';
import type { RatedCourseData } from '@/components/profile/courses/my-ratings/myRatingsTiers';
import type { UserAnalyticsCourse } from '@/hooks/gam/useUserAnalyticsCourses';
import type { Top100ListProgress } from '@/hooks/useTop100ProgressForUser';
import type { SignatureModel } from '@/components/profile/courses/yourSignature';

const sc = (over: Partial<UserAnalyticsCourse>): UserAnalyticsCourse => ({ course_id: 'c1', course_name: 'C', rounds_count: 3, last_played: null, avg_to_par: 2, hardest_hole_no: 7, hardest_hole_avg: 0.8, eagles_plus_pct: 1, birdies_pct: 10, pars_pct: 50, bogeys_plus_pct: 39, eagles_plus_count: null, birdies_count: null, pars_count: null, bogeys_plus_count: null, eagles_plus_pct_exact: null, birdies_pct_exact: null, pars_pct_exact: null, bogeys_plus_pct_exact: null, ...over });
const list = (listSlug: string, played: number, total = 100): Top100ListProgress => ({ listId: listSlug, listSlug, listName: listSlug, played, rated: 0, total, course_ids: [] });
const course = (over: Partial<RatedCourseData> = {}): RatedCourseData => ({ id: 'c1', name: 'Centurion Club', country: 'England', sub_country: 'England', thumbnail_image: null, is_top100: false, global_rank: null, last_played_at: '2026-09-03T00:00:00Z', rating_value: 8.4, rating_id: 'r1', design_score: 8, condition_score: 8, clubhouse_score: 7, facilities_score: 7, review: 'Lovely', review_date: '2026-09-03', ...over });
const cat = (label: string, mean: number) => ({ label, mean, n: 5 });
const noop = () => {};

describe('Brief 100 pure rules', () => {
  it('rowDate takes the latest valid date; visitor analytics are excluded', () => {
    expect(R.rowDate('2026-05-01', '2018-04-02', null)).toBe('2026-05-01');
    expect(R.rowDate('2026-05-01', '2018-04-02', null, false)).toBe('2018-04-02');
    expect(R.rowDate(null, 'bad', '2020-01-01')).toBe('2020-01-01');
    expect(R.rowDate(null, null, null)).toBeNull();
  });
  it('Sundridge: 2026 analytics with 2018 played_at groups under 2026 and prints the 2026 date', () => {
    const d = R.rowDate('2026-06-14T00:00:00Z', '2018-07-01T00:00:00Z', null);
    expect(R.yearGroups([{ last_played_at: d, sub_country: 'England' }])[0].year).toBe(2026);
    expect(R.dateLabel(d, 2026)).toBe('14 Jun');
    expect(R.dateLabel(d, 2027)).toBe('14 Jun 2026');
  });
  it('yearGroups puts undated rows under null and counts distinct countries', () => {
    const g = R.yearGroups([{ last_played_at: '2025-01-01', sub_country: 'Wales' }, { last_played_at: '2025-03-01', sub_country: 'Wales' }, { last_played_at: null, sub_country: 'X' }]);
    expect(g.map(x => [x.year, x.courses.length, x.countries])).toEqual([[2025, 2, 1], [null, 1, 1]]);
    expect(R.groupMeta(1, 1)).toBe('1 course · 1 country');
    expect(R.groupMeta(2, 3)).toBe('2 courses · 3 countries');
  });
  it('archiveTitle covers every sort, chip and region combination', () => {
    const tails = { 'recently-played': 'latest first', 'rating-high-low': 'highest rated first', 'rating-low-high': 'lowest rated first' } as const;
    for (const [sort, tail] of Object.entries(tails) as [R.ArchiveSort, string][]) {
      expect(R.archiveTitle(sort, false, 'global', 9)).toBe(`Every course, ${tail}`);
      expect(R.archiveTitle(sort, true, 'global', 4)).toBe(`4 Top 100 courses, ${tail}`);
      expect(R.archiveTitle(sort, false, 'gb-i', 6)).toBe(`6 GB&I courses, ${tail}`);
      expect(R.archiveTitle(sort, true, 'gb-i', 3)).toBe(`3 GB&I Top 100 courses, ${tail}`);
    }
    expect(R.archiveTitle('recently-played', true, 'usa', 1)).toBe('1 USA Top 100 course, latest first');
  });
  it('headTitle and whereTitle', () => {
    expect(R.headTitle(null, null, [])).toBe('Your course record');
    expect(R.headTitle(12, 1, [{ country: 'England', courses: 12 }])).toBe('12 courses in England');
    expect(R.headTitle(1, 3, [])).toBe('1 course in 3 countries');
    expect(R.whereTitle([{ country: 'England', courses: 5 }, { country: 'Scotland', courses: 2 }])).toBe('England, then Scotland');
    expect(R.whereTitle([{ country: 'England', courses: 5 }])).toBe('All in England');
  });
  it('strongestList and listsLede', () => {
    const lists = [list('global', 3), list('gb-i', 20), list('usa', 0), list('europe', 1)];
    expect(R.strongestList(lists)?.listSlug).toBe('gb-i');
    expect(R.listsLede(lists, true, null)).toBe("Your strongest list. 3 of the World's, 1 of Europe's, none yet in the USA.");
    expect(R.listsLede(lists, false, 'Andrew', [list('gb-i', 7)])).toBe("Andrew's strongest list. You have played 7 of the same 100.");
    expect(R.listsLede(lists, false, null)).toBe('Their strongest list.');
    expect(R.listsLede([], true, null)).toBe('');
  });
  it('signatureTitle agrees with its subject', () => {
    const voter: SignatureModel = { categories: [], baseline: 7, high: cat('Design', 8), low: cat('Clubhouse', 6) };
    const even: SignatureModel = { categories: [], baseline: 7, high: cat('Design', 7), low: cat('Clubhouse', 7) };
    expect(R.signatureTitle(voter, true, null)).toBe('You reward design');
    expect(R.signatureTitle(voter, false, 'Andrew')).toBe('Andrew rewards design');
    expect(R.signatureTitle(voter, false, ' ')).toBe('They reward design');
    expect(R.signatureTitle(even, false, 'Andrew')).toBe('Andrew rates all four evenly');
  });
  it('highestLowest needs three rated courses that differ', () => {
    const r = (course_id: string, rating: number | null) => ({ course_id, rating, review_date: null });
    expect(R.highestLowest([r('a', 9), r('b', 6)])).toBeNull();
    expect(R.highestLowest([r('a', 7), r('b', 7), r('c', 7)])).toBeNull();
    const hl = R.highestLowest([r('a', 9), r('b', 6), r('c', 7), r('d', null)]);
    expect([hl?.high.course_id, hl?.low.course_id]).toEqual(['a', 'b']);
  });
  it('scoringRows: min 3 rounds, null avg excluded, max 5, ascending', () => {
    const rows = [sc({ course_id: 'two', rounds_count: 2, avg_to_par: -5 }), sc({ course_id: 'null', avg_to_par: null }), ...[4, 1, 3, 0, 2, 5].map(v => sc({ course_id: `a${v}`, avg_to_par: v }))];
    expect(R.scoringRows(rows).map(r => r.course_id)).toEqual(['a0', 'a1', 'a2', 'a3', 'a4']);
  });
  it('inCommonCount counts distinct shared courses', () => {
    expect(R.inCommonCount([{ course_id: 'a' }, { course_id: 'a' }, { course_id: 'b' }, { course_id: 'c' }], [{ course_id: 'a' }, { course_id: 'c' }, { course_id: 'z' }])).toBe(2);
    expect(R.inCommonCount([{ course_id: 'a' }], [])).toBe(0);
  });
  it('ordinal and signed formatting', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 103, 111].map(R.ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '103rd', '111th']);
    expect([2.04, -1.25, 0.04, -0.04, 0].map(R.signed)).toEqual(['+2.0', '−1.3', 'E', 'E', 'E']);
  });
  it('thin rules', () => {
    const t = R.thinRules;
    expect([t.where(1), t.where(2)]).toEqual([false, true]);
    expect([t.top100([list('global', 0)]), t.top100([list('global', 1)])]).toEqual([false, true]);
    expect([t.signature(null), t.signature({ categories: [], baseline: 7, high: cat('D', 7), low: cat('C', 7) })]).toEqual([false, true]);
    expect([t.highestLowest(2, true), t.highestLowest(3, false), t.highestLowest(3, true)]).toEqual([false, false, true]);
    expect([t.scoring([sc({ rounds_count: 2 })]), t.scoring([sc({})])]).toEqual([false, true]);
    expect([t.stillToRate(0), t.stillToRate(1)]).toEqual([false, true]);
    expect([t.regions(1), t.regions(2)]).toEqual([false, true]);
    expect([t.top100Chip(0), t.top100Chip(1)]).toEqual([false, true]);
  });
});

const panel = (props: Partial<React.ComponentProps<typeof DossierCard>>) => render(<DossierCard variant="pf100" expanded course={course()} onCourseClick={noop} onFullReview={noop} {...props} />).container;
const actionCount = (c: HTMLElement) => c.querySelectorAll('[data-testid="row-actions"] button').length;

describe('Brief 100 expanded panel structure', () => {
  it('own rated with scoring: score band, scoring tiles, holes and three actions', () => {
    const c = panel({ isOwnProfile: true, scoring: sc({}), onEditReview: noop });
    expect(c.querySelector('.pc100-panel')).not.toBeNull();
    expect(c.querySelectorAll('[data-testid="pc100-own-scoring"] .pc100-stat')).toHaveLength(3);
    expect(c.querySelector('.pc100-holes')).not.toBeNull();
    expect(actionCount(c)).toBe(3);
    expect(c.querySelector('.pc100-remove')).toBeNull();
  });
  it('own ticked-only: no scoring, unrated note, two actions and remove', () => {
    const c = panel({ isOwnProfile: true, unrated: true, scoring: null, playedOnly: 'own', onRate: noop, onRemovePlayed: noop, course: course({ review: null }) });
    expect(c.querySelector('[data-testid="pc100-own-scoring"]')).toBeNull();
    expect(c.querySelector('.pc100-unrated')).not.toBeNull();
    expect(actionCount(c)).toBe(2);
    expect(c.querySelector('.pc100-remove')).not.toBeNull();
  });
  it('own unrated with rounds: scoring tiles, no remove', () => {
    const c = panel({ isOwnProfile: true, unrated: true, scoring: sc({ rounds_count: 4 }), playedOnly: null, onRate: noop, onRemovePlayed: noop });
    expect(c.querySelector('[data-testid="pc100-own-scoring"]')).not.toBeNull();
    expect(c.querySelector('.pc100-unrated')).not.toBeNull();
    expect(c.querySelector('.pc100-remove')).toBeNull();
  });
  it('visitor rated never shows scoring, even if scoring is passed', () => {
    const c = panel({ isOwnProfile: false, scoring: sc({}) });
    expect(c.querySelector('[data-testid="pc100-own-scoring"]')).toBeNull();
    expect(c.querySelector('.pc100-holes')).toBeNull();
    expect(c.querySelector('[data-testid="meta-line-2"]')).toBeNull();
    expect(actionCount(c)).toBe(2);
  });
});

describe('Brief 100 archive accordion and date', () => {
  const rows = [{ id: 'a', name: 'Sundridge Park East', country: 'Britain & Ireland', sub_country: 'England', thumbnail_image: null, global_rank: null }, { id: 'b', name: 'Other', country: 'Britain & Ireland', sub_country: 'England', thumbnail_image: null, global_rank: null }];
  const activity = [{ user_id: 'u', course_id: 'a', played_at: '2018-07-01T00:00:00Z', has_review: false, has_rating: true, has_played: true, rating_value: 8 }, { user_id: 'u', course_id: 'b', played_at: '2024-02-01T00:00:00Z', has_review: false, has_rating: true, has_played: true, rating_value: 7 }];
  const view = () => render(<MemoryRouter><Archive100 userId="u" isOwnProfile courseRows={rows} activity={activity} ratingRows={[]} scoringByCourseId={new Map([['a', sc({ course_id: 'a', last_played: '2026-06-14T00:00:00Z' })]])} /></MemoryRouter>).container;
  it('opens one row at a time; a second tap closes it', () => {
    const c = view();
    const headers = () => [...c.querySelectorAll('.pc100-row-header')] as HTMLElement[];
    fireEvent.click(headers()[0]);
    expect(c.querySelectorAll('.pc100-row[data-open]')).toHaveLength(1);
    fireEvent.click(headers()[1]);
    expect(c.querySelectorAll('.pc100-row[data-open]')).toHaveLength(1);
    expect(headers()[1].getAttribute('aria-expanded')).toBe('true');
    expect(headers()[0].getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(headers()[1]);
    expect(c.querySelectorAll('.pc100-row[data-open]')).toHaveLength(0);
  });
  it('Sundridge groups under 2026 with its row first', () => {
    const c = view();
    expect(c.querySelector('.pc100-group b')?.textContent).toBe('2026');
    expect(c.querySelector('.pc100-row-name')?.textContent).toBe('Sundridge Park East');
  });
});

describe('Brief 100 default DossierCard and CSS', () => {
  it('DossierCard without variant renders the default card, never the pf100 row', () => {
    const { container } = render(<DossierCard course={course()} onCourseClick={noop} onFullReview={noop} scoring={sc({ rounds_count: 1 })} />);
    expect(container.querySelector('article')).not.toBeNull();
    expect(container.querySelector('[class*="pc100"]')).toBeNull();
  });
  it('profileCourses100.css carries no amber', () => {
    const css = readFileSync(process.cwd() + '/src/components/profile/courses/profileCourses100.css', 'utf8');
    expect(css.toLowerCase()).not.toContain('#f7931e');
    expect(css.toLowerCase()).not.toMatch(/amber|247,\s*147,\s*30/);
  });
});
