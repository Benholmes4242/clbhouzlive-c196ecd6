/** Brief 247 — Honours Phase 6: courses and clubs. The hero line, the plate
 *  beside course names, the course card, the club line, Rating status in
 *  Insights, the club moment and the two business Activity rows. Structure
 *  and rules from the brief and the signed-off mock; no JSX so the file keeps
 *  the name the brief gives it. */
import React from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ rpc: vi.fn(), answers: {} as Record<string, unknown>, track: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'in', 'eq', 'neq', 'not', 'or', 'lte', 'order', 'limit', 'update', 'insert']) chain[k] = () => chain;
  chain.maybeSingle = () => Promise.resolve({ data: null, error: null });
  chain.single = () => Promise.resolve({ data: null, error: null });
  chain.then = (r: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(r);
  return {
    SUPABASE_URL: 'https://example.supabase.co',
    supabase: {
      from: () => chain,
      rpc: (...a: unknown[]) => h.rpc(...a),
      auth: { getSession: () => Promise.resolve({ data: { session: null }, error: null }), getUser: () => Promise.resolve({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
      channel: () => ({ on() { return this; }, subscribe() { return this; } }),
      removeChannel: () => Promise.resolve(),
    },
  };
});
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...a: unknown[]) => { h.track(...a); return Promise.resolve(); }, notifications: { clicked: vi.fn() } } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));

import { CourseHeroStatus, ClubHeroStatus } from '@/features/course-status/CourseHeroStatus';
import { CourseNameStatus } from '@/features/course-status/CourseStatusMark';
import { CourseStatusCard } from '@/features/course-status/CourseStatusCard';
import { CourseStatusTeam } from '@/features/course-status/CourseStatusTeam';
import { invalidateCourseStatuses } from '@/features/course-status/courseStatusesCache';
import {
  CARD_SOURCE_LINE, COURSE_STATUSES_CHUNK, COURSE_STATUS_STALE_MS, RISK_BODY, TEAM_EYEBROW, TOP_BODY, scoreScalePosition, teamState,
} from '@/features/course-status/courseStatusRules';
import type { CourseStatus, TeamCourseStatus, UnseenCourseStatus } from '@/features/course-status/courseStatusTypes';
import { HonourEarnedGate } from '@/features/honours/HonourEarnedGate';
import { SCALE_LEFT, SCALE_RIGHT } from '@/features/status/statusRules';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { resolveKind, isCrownNotifType } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { RETIRED_ACTIVITY_KINDS } from '@/features/activity-v2/retiredActivityKinds';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

const e = React.createElement;
const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
const Where: React.FC = () => { const l = useLocation(); return e('span', { 'data-testid': 'where' }, l.pathname + l.search); };
function mount(node: React.ReactNode, path = '/courses') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(e(QueryClientProvider, { client }, e(MemoryRouter, { initialEntries: [path] }, node, e(Where))));
  return { ...view, client };
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const text = (sel: string) => q(sel)?.textContent ?? null;
const calls = (name: string) => h.rpc.mock.calls.filter((c) => c[0] === name);
const settle = async () => { await act(async () => { await new Promise((r) => setTimeout(r, 30)); }); };

/* The mock's real figures: 285 courses, top 2 / 14 / 26. */
const COUNTS = { top1: 2, top5: 14, top10: 26 };
const YAS: CourseStatus = { tier: 'top1', pct: '1%', place: 1, pool: 285, avg_rating: 10, golfers: 3, counts: COUNTS, window_months: 12 };
const TRALEE: CourseStatus = { tier: 'top5', pct: '5%', place: 3, pool: 285, avg_rating: 9.77, golfers: 3, counts: COUNTS, window_months: 12 };
const MORFONTAINE: CourseStatus = { tier: 'top10', pct: '10%', place: 22, pool: 285, avg_rating: 10, golfers: 1, counts: COUNTS, window_months: 12 };

beforeEach(() => {
  h.answers = {};
  h.track.mockClear();
  h.rpc.mockReset();
  h.rpc.mockImplementation((name: string) => {
    const value = h.answers[name];
    if (value instanceof Promise) return value;
    if (value instanceof Error) return Promise.resolve({ data: null, error: { message: value.message } });
    return Promise.resolve({ data: value ?? null, error: null });
  });
  invalidateCourseStatuses();
});
afterEach(() => { cleanup(); });

describe('Brief 247 §1 the course page hero line', () => {
  it('a held tier draws the golfer status line: small plate, the words, the chevron', async () => {
    h.answers.get_course_status = YAS;
    mount(e(CourseHeroStatus, { courseId: 'c-yas', name: 'Yas Links Abu Dhabi' }));
    await waitFor(() => expect(q('[data-course-status-line]')).not.toBeNull());
    const line = q('[data-course-status-line]')!;
    expect(line.getAttribute('data-course-status-line')).toBe('top1');
    expect(line.classList.contains('st-line')).toBe(true);
    expect(line.querySelector('[data-status-plate]')!.getAttribute('data-size')).toBe('small');
    expect(line.querySelector('[data-status-plate]')!.getAttribute('data-kind')).toBe('gold');
    expect(line.querySelector('.st-line-text')!.textContent).toBe('Top 1% of courses on clbhouz');
    expect(line.querySelector('.st-chev svg')).not.toBeNull();
    expect(calls('get_course_status')[0][1]).toEqual({ p_course_id: 'c-yas' });
  });
  it.each([['top5', 'Top 5% of courses on clbhouz', 'silver'], ['top10', 'Top 10% of courses on clbhouz', 'bronze']] as const)('%s reads its own words and plate', async (tier, words, kind) => {
    h.answers.get_course_status = { ...YAS, tier, pct: tier === 'top5' ? '5%' : '10%' };
    mount(e(CourseHeroStatus, { courseId: 'c1', name: 'A course' }));
    await waitFor(() => expect(text('.st-line-text')).toBe(words));
    expect(q('[data-course-status-line] [data-status-plate]')!.getAttribute('data-kind')).toBe(kind);
  });
  it('nothing at all while the read is out, with no tier, and when the read fails', async () => {
    let release: (v: unknown) => void = () => {};
    h.answers.get_course_status = new Promise((resolve) => { release = resolve; });
    const pendingView = mount(e('div', { 'data-holder': '' }, e(CourseHeroStatus, { courseId: 'c1', name: 'Pennard Golf Club' })));
    await settle();
    expect(q('[data-holder]')!.innerHTML).toBe('');
    await act(async () => { release({ data: { tier: null }, error: null }); });
    await settle();
    expect(q('[data-holder]')!.innerHTML).toBe('');
    pendingView.unmount();
    h.answers.get_course_status = new Error('down');
    mount(e('div', { 'data-holder': '' }, e(CourseHeroStatus, { courseId: 'c2', name: 'Pennard Golf Club' })));
    await waitFor(() => expect(calls('get_course_status').length).toBe(2));
    await settle();
    expect(q('[data-holder]')!.innerHTML).toBe('');
  });
  it('tapping the line opens the course card', async () => {
    h.answers.get_course_status = YAS;
    mount(e(CourseHeroStatus, { courseId: 'c-yas', name: 'Yas Links Abu Dhabi' }));
    await waitFor(() => expect(q('[data-course-status-line]')).not.toBeNull());
    press(q('[data-course-status-line]')!);
    await waitFor(() => expect(q('[data-course-status-card]')).not.toBeNull());
    expect(h.track).toHaveBeenCalledWith('course_status_line_tap', { course_id: 'c-yas', tier: 'top1', surface: 'course' });
  });
  it('the reads refetch on mount and focus and go stale after a minute', () => {
    const body = readFileSync('src/features/course-status/useCourseStatus.ts', 'utf8');
    expect(COURSE_STATUS_STALE_MS).toBe(60_000);
    expect(body).toContain('staleTime: COURSE_STATUS_STALE_MS, refetchOnMount: true, refetchOnWindowFocus: true');
  });
  it('the course hero places the line under the venue line, above the course record', () => {
    const body = readFileSync('src/components/golf-club/GolfClubView.tsx', 'utf8');
    const venue = body.indexOf('data-course-venue');
    const line = body.indexOf('<CourseHeroStatus courseId={courseId} name={course.name} />');
    const record = body.indexOf('<HeroCourseRecord holders={recordHolders}');
    expect(venue).toBeGreaterThan(-1);
    expect(line).toBeGreaterThan(venue);
    expect(record).toBeGreaterThan(line);
  });
});

describe('Brief 247 §2 the plate beside course names', () => {
  const row = (id: string, name: string, onRow: () => void) => e('button', { key: id, type: 'button', 'data-row': id, onClick: onRow },
    e(CourseNameStatus, { courseId: id, name, children: e('span', { 'data-name': id }, name) }));

  it('one batched read for the rows on screen; only courses holding a status get the plate, after the name', async () => {
    h.answers.get_course_statuses = [{ course_id: 'a', tier: 'top1', pct: '1%' }, { course_id: 'c', tier: 'top10', pct: '10%' }];
    const onRow = vi.fn();
    mount(e('div', null, row('a', 'Yas Links Abu Dhabi', onRow), row('b', 'Pennard Golf Club', onRow), row('c', 'Morfontaine (Grand Parcours)', onRow)));
    await waitFor(() => expect(qa('[data-course-status-mark]')).toHaveLength(2));
    expect(calls('get_course_statuses')).toHaveLength(1);
    expect([...(calls('get_course_statuses')[0][1] as { p_course_ids: string[] }).p_course_ids].sort()).toEqual(['a', 'b', 'c']);
    const a = q('[data-row="a"]')!;
    expect(a.querySelector('[data-course-name-status]')!.getAttribute('data-course-name-status')).toBe('top1');
    const kids = Array.from(a.querySelector('[data-course-name-status]')!.children);
    expect(kids[0].getAttribute('data-name')).toBe('a');
    expect(kids[1].getAttribute('data-course-status-mark')).toBe('top1');
    /* The small plate only: no words. */
    expect(kids[1].textContent).toBe('1%');
    expect(kids[1].querySelector('[data-status-plate]')!.getAttribute('data-size')).toBe('small');
    expect(q('[data-row="c"] [data-status-plate]')!.getAttribute('data-kind')).toBe('bronze');
    /* No status: the name exactly as given, no wrapper. */
    expect(q('[data-row="b"]')!.innerHTML).toBe('<span data-name="b">Pennard Golf Club</span>');
  });
  it('tapping the plate opens the card and never the row; tapping the row still opens the row', async () => {
    h.answers.get_course_statuses = [{ course_id: 'a', tier: 'top1', pct: '1%' }];
    h.answers.get_course_status = YAS;
    const onRow = vi.fn();
    mount(row('a', 'Yas Links Abu Dhabi', onRow));
    await waitFor(() => expect(q('[data-course-status-mark]')).not.toBeNull());
    const mark = q('[data-course-status-mark]')!;
    expect(mark.getAttribute('role')).toBe('button');
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend']) fireEvent(mark, new Event(type, { bubbles: true, cancelable: true }));
    fireEvent.click(mark);
    expect(onRow).not.toHaveBeenCalled();
    await waitFor(() => expect(q('[data-course-status-card]')).not.toBeNull());
    expect(text('[data-course-status-body]')).toContain('Yas Links Abu Dhabi is 1st of the 285 courses');
    /* A tap inside the open card does not reach the row either. */
    fireEvent.click(q('[data-course-status-card]')!);
    expect(onRow).not.toHaveBeenCalled();
    fireEvent.click(q('[data-name="a"]')!);
    expect(onRow).toHaveBeenCalledTimes(1);
  });
  it('a failed read draws no plate and leaves the row as it was', async () => {
    h.answers.get_course_statuses = new Error('down');
    mount(row('a', 'Yas Links Abu Dhabi', vi.fn()));
    await waitFor(() => expect(calls('get_course_statuses')).toHaveLength(1));
    await settle();
    expect(q('[data-course-status-mark]')).toBeNull();
    expect(q('[data-row="a"]')!.innerHTML).toBe('<span data-name="a">Yas Links Abu Dhabi</span>');
  });
  it('at most 500 ids go in one call, and the name gives way before the plate', () => {
    expect(COURSE_STATUSES_CHUNK).toBe(500);
    const css = readFileSync('src/features/course-status/courseStatus.css', 'utf8');
    expect(css).toMatch(/\.cs-name \{[^}]*display:flex;[^}]*min-width:0/);
    expect(css).toMatch(/\.cs-name > :first-child \{ min-width:0; \}/);
    expect(css).toMatch(/\.cs-mark \{[^}]*flex:none/);
  });
  it.each([
    'src/features/search-v2/components/CourseRow.tsx', 'src/components/courses/CourseSearchSheet.tsx', 'src/components/courses/CourseDirectorySheet.tsx',
    'src/components/courses/CourseListRow.tsx', 'src/components/courses/BrowseCourseCard.tsx', 'src/components/courses/browse/ClbhouzTenSection.tsx',
    'src/components/courses/browse/ClbhouzTenSheet.tsx', 'src/components/courses/browse/RegionRails.tsx',
    'src/components/courses/top100/Top100CompareChart.tsx', 'src/components/courses/top100/YourHundredSection.tsx',
  ])('%s wraps its course name', (path) => {
    expect(readFileSync(path, 'utf8')).toContain('<CourseNameStatus ');
  });
});

describe('Brief 247 §3 the course card', () => {
  it.each([
    ['top1', YAS, 'Yas Links Abu Dhabi', 'Top 1%', 'Yas Links Abu Dhabi is 1st of the 285 courses golfers rated on clbhouz in the last 12 months.', '10.0', '3'],
    ['top5', TRALEE, 'Tralee Golf Club', 'Top 5%', 'Tralee is 3rd of the 285 courses golfers rated on clbhouz in the last 12 months.', '9.8', '3'],
    ['top10', MORFONTAINE, 'Morfontaine (Grand Parcours)', 'Top 10%', 'Morfontaine · Grand Parcours is 22nd of the 285 courses golfers rated on clbhouz in the last 12 months.', '10.0', '1'],
  ] as const)('%s: plate, title, place, the two rows and the ladder with its rung on', async (tier, status, name, title, body, avg, golfers) => {
    h.answers.get_course_status = status;
    mount(e(CourseStatusCard, { courseId: 'c1', name, onClose: vi.fn() }));
    await waitFor(() => expect(q('[data-course-status-card]')).not.toBeNull());
    expect(q('[data-course-status-card]')!.getAttribute('data-course-status-card')).toBe(tier);
    expect(q('.st-top [data-status-plate]')!.getAttribute('data-size')).toBe('large');
    expect(q('.st-top [data-status-plate]')!.getAttribute('data-status-plate')).toBe(tier);
    expect(text('.st-tt')).toBe(title);
    expect(text('[data-course-status-body]')).toBe(body);
    expect(text('[data-course-status-body] b')).toBe(body.slice(body.indexOf(' is ') + 4, body.indexOf(' golfers rated')));
    expect(qa('[data-course-status-rows] > div').map((d) => [d.querySelector('span')!.textContent, d.querySelector('b')!.textContent]))
      .toEqual([['Average rating', avg], ['Golfers who rated it', golfers]]);
    expect(qa('[data-course-status-rung]').map((r) => [r.getAttribute('data-course-status-rung'), r.getAttribute('data-on'), r.children[1].textContent, r.querySelector('em')!.textContent]))
      .toEqual([['top1', String(tier === 'top1'), 'Top 1%', 'top 2 of 285'], ['top5', String(tier === 'top5'), 'Top 5%', 'top 14'], ['top10', String(tier === 'top10'), 'Top 10%', 'top 26']]);
    expect(text('.st-src')).toBe(CARD_SOURCE_LINE);
    /* It never carries a score. */
    expect(q('[data-course-status-card]')!.textContent).not.toMatch(/score/i);
  });
  it('one wide ghost button opens the existing rate-a-course route for that course', async () => {
    h.answers.get_course_status = YAS;
    const onClose = vi.fn();
    const view = mount(e(CourseStatusCard, { courseId: 'c-yas', name: 'Yas Links Abu Dhabi', onClose }));
    await waitFor(() => expect(q('[data-course-status-rate]')).not.toBeNull());
    const button = q('[data-course-status-rate]')!;
    expect(qa('[data-course-status-card] .hon-btn')).toHaveLength(1);
    expect(button.textContent).toBe('Rate this course');
    expect(button.classList.contains('ghost') && button.classList.contains('wide')).toBe(true);
    press(button);
    expect(onClose).toHaveBeenCalled();
    await waitFor(() => expect(view.getByTestId('where').textContent).toBe('/courses/c-yas/rate'));
  });
  it('a course that no longer holds a status has no card', async () => {
    h.answers.get_course_status = { tier: null };
    const onClose = vi.fn();
    mount(e(CourseStatusCard, { courseId: 'c1', name: 'Pennard Golf Club', onClose }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(q('[data-course-status-card]')).toBeNull();
  });
});

describe('Brief 247 §4 the club profile line', () => {
  it('the club profile hands the line to the hero slot; the hero itself reads nothing and never draws the golfer line', () => {
    const page = readFileSync('src/pages/BusinessProfilePage.tsx', 'utf8');
    expect(page).toContain("import { ClubHeroStatus } from '@/features/course-status/CourseHeroStatus';");
    expect(page.match(/courseLine=\{<ClubHeroStatus businessId=\{business\.id\} enabled=\{isClub\} \/>\}/g)).toHaveLength(1);
    const hero = readFileSync('src/components/business/hero/BusinessProfileHero.tsx', 'utf8');
    expect(hero).toContain('statusLine={courseLine} glass={glass} />');
    expect(hero).not.toMatch(/features\/status\/|features\/course-status|useMemberStatus|useBusinessCourseStatus/);
  });
  it('one claimed course: the plain line, and the tap opens that course\'s card', async () => {
    h.answers.get_business_course_status = { tier: 'top10', pct: '10%', course_id: 'c-red', course_name: 'St George\'s Hill (Red & Blue)', named: false, place: 26, pool: 285 };
    h.answers.get_course_status = { ...MORFONTAINE, place: 26 };
    mount(e(ClubHeroStatus, { businessId: 'b1' }));
    await waitFor(() => expect(q('[data-course-status-line]')).not.toBeNull());
    expect(text('.st-line-text')).toBe('Top 10% of courses on clbhouz');
    expect(q('[data-course-status-line-name]')).toBeNull();
    expect(calls('get_business_course_status')[0][1]).toEqual({ p_business_id: 'b1' });
    press(q('[data-course-status-line]')!);
    await waitFor(() => expect(q('[data-course-status-card]')).not.toBeNull());
    expect(calls('get_course_status')[0][1]).toEqual({ p_course_id: 'c-red' });
  });
  it('more than one claimed course: the course name and its dot lead, in the muted colour', async () => {
    h.answers.get_business_course_status = { tier: 'top10', pct: '10%', course_id: 'c-red', course_name: 'St George\'s Hill (Red & Blue)', named: true, place: 26, pool: 285 };
    mount(e(ClubHeroStatus, { businessId: 'b1' }));
    await waitFor(() => expect(q('[data-course-status-line]')).not.toBeNull());
    expect(text('.st-line-text')).toBe('Red & Blue · Top 10% of courses on clbhouz');
    expect(text('[data-course-status-line-name]')).toBe('Red & Blue · ');
    expect(q('[data-course-status-line-name]')!.classList.contains('cs-cn')).toBe(true);
    expect(readFileSync('src/features/course-status/courseStatus.css', 'utf8')).toMatch(/\.cs-cn \{ color:rgba\(248,250,252,\.62\); \}/);
  });
  it('nothing with no tier, and no read at all for a business with no claimed course', async () => {
    h.answers.get_business_course_status = { tier: null };
    const first = mount(e('div', { 'data-holder': '' }, e(ClubHeroStatus, { businessId: 'b1' })));
    await waitFor(() => expect(calls('get_business_course_status')).toHaveLength(1));
    await settle();
    expect(q('[data-holder]')!.innerHTML).toBe('');
    first.unmount();
    mount(e('div', { 'data-holder': '' }, e(ClubHeroStatus, { businessId: 'b2', enabled: false })));
    await settle();
    expect(calls('get_business_course_status')).toHaveLength(1);
    expect(q('[data-holder]')!.innerHTML).toBe('');
  });
});

describe('Brief 247 §5 Rating status in Insights, team only', () => {
  const base: TeamCourseStatus = { course_id: 'c1', course_name: 'Royal St George\'s Golf Club', rated: true, pool: 285, window_months: 12 };
  const CHASING: TeamCourseStatus = { ...base, tier: 'top10', pct: '10%', score: 8.68, place: 15, ratings: 6, avg_rating: 9.1, at_risk: false, hold_line: 8.63, above_line: 0.05, scale_low: 8.63, next_tier: 'top5', next_pct: '5%', next_line: 8.7, to_go: 0.02, one_rating: 8.8, tens_needed: null };
  const RISK: TeamCourseStatus = { ...base, course_name: 'Worplesdon Golf Club', tier: 'top10', pct: '10%', score: 8.64, place: 24, at_risk: true, hold_line: 8.63, above_line: 0.01, scale_low: 8.63, next_tier: 'top5', next_pct: '5%', next_line: 8.7, to_go: 0.06, one_rating: 9.4 };
  const TOP: TeamCourseStatus = { ...base, tier: 'top1', pct: '1%', score: 9.36, place: 2, at_risk: false, hold_line: 9.07, above_line: 0.29, next_tier: null, next_pct: null, next_line: null, to_go: null };
  const NOT_IN: TeamCourseStatus = { ...base, course_name: 'Pennard Golf Club', tier: null, pct: null, score: 8.62, place: 30, at_risk: false, next_tier: 'top10', next_pct: '10%', next_line: 8.63, to_go: 0.01, one_rating: 8.7 };
  const UNRATED: TeamCourseStatus = { ...base, course_name: 'Pennard Golf Club', rated: false, tier: null, score: null, place: null };
  const show = async (courses: TeamCourseStatus[]) => {
    h.answers.get_course_status_team = { visible: true, courses };
    const view = mount(e(CourseStatusTeam, { businessId: 'b1' }));
    await waitFor(() => expect(q('[data-course-status-team="ready"]')).not.toBeNull());
    return view;
  };
  const card = () => q('[data-course-team-card]')!;

  it('chasing: the held plate, the next line, the figure in white and the scale between the two lines', async () => {
    await show([CHASING]);
    expect(text('.cs-team-eyebrow')).toBe(TEAM_EYEBROW);
    expect(TEAM_EYEBROW).toBe('RATING STATUS · TEAM ONLY');
    expect(card().getAttribute('data-course-team-card')).toBe('chasing');
    expect(card().classList.contains('st-next')).toBe(true);
    expect(card().querySelector('.st-nl-top [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
    expect(card().querySelector('.st-nl-top [data-status-plate]')!.getAttribute('data-size')).toBe('large');
    expect(text('[data-course-team-title]')).toBe('Top 5% next');
    expect(text('[data-course-team-sub]')).toBe('You hold Top 10% · 15th of 285');
    expect(text('[data-course-team-figure]')).toBe('0.02');
    expect(text('[data-course-team-unit]')).toBe('to go');
    expect(qa('[data-course-team-scale-label]').map((l) => [l.getAttribute('data-course-team-scale-label'), l.textContent])).toEqual([['Top 10%', '8.63Top 10%'], ['you', '8.68you'], ['Top 5%', '8.70Top 5%']]);
    const you = scoreScalePosition(CHASING);
    expect(you).toBeGreaterThan(SCALE_LEFT);
    expect(you).toBeLessThan(SCALE_RIGHT);
    expect(q('[data-course-team-you]')!.style.left).toBe(`${you}%`);
    expect(text('[data-course-team-body]')).toBe("On today's lines, one more rating of 8.8 or better takes you into Top 5%. Lines move with every rating on clbhouz, so they can come to you too.");
    expect(text('[data-course-team-body] b')).toBe('one more rating of 8.8 or better');
    /* No viewer-owned colour: nothing here carries the golfer's own-figure class. */
    expect(q('[data-course-status-team] .st-own')).toBeNull();
    expect(calls('get_course_status_team')[0][1]).toEqual({ p_business_id: 'b1' });
  });
  it('chasing with no single rating that would do it reads the tens needed', async () => {
    await show([{ ...CHASING, one_rating: null, tens_needed: 3 }]);
    expect(text('[data-course-team-body] b')).toBe('3 more ratings of 10');
    expect(text('[data-course-team-body]')).toContain("On today's lines, 3 more ratings of 10 takes you into Top 5%.");
  });
  it('at risk: the edge in the held tier\'s colour, score and line with two decimals, no scale', async () => {
    await show([RISK]);
    expect(card().getAttribute('data-course-team-card')).toBe('risk');
    expect(card().getAttribute('data-risk')).toBe('true');
    expect(card().style.getPropertyValue('--st-edge')).toBe('rgba(169,104,58,.45)');
    expect(text('[data-course-team-title]')).toBe('Top 10% · at risk');
    expect(text('[data-course-team-sub]')).toBe('Score 8.64 · the line is 8.63 · 24th of 285');
    expect(text('[data-course-team-figure]')).toBe('0.01');
    expect(text('[data-course-team-unit]')).toBe('above the line');
    expect(text('[data-course-team-body]')).toBe(RISK_BODY);
    expect(q('[data-course-team-scale]')).toBeNull();
  });
  it('Top 1% and not at risk: the gold plate, the place, above the line, no scale', async () => {
    await show([TOP]);
    expect(card().getAttribute('data-course-team-card')).toBe('top1');
    expect(card().querySelector('[data-status-plate]')!.getAttribute('data-kind')).toBe('gold');
    expect(text('[data-course-team-title]')).toBe('Top 1%');
    expect(text('[data-course-team-sub]')).toBe('2nd of 285');
    expect(text('[data-course-team-figure]')).toBe('0.29');
    expect(text('[data-course-team-unit]')).toBe('above the line');
    expect(text('[data-course-team-body]')).toBe(TOP_BODY);
    expect(q('[data-course-team-scale]')).toBeNull();
  });
  it('not in yet: the next tier\'s plate, the score and place, the gap, no scale', async () => {
    await show([NOT_IN]);
    expect(card().getAttribute('data-course-team-card')).toBe('not_in');
    expect(card().querySelector('[data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
    expect(card().querySelector('[data-status-plate]')!.getAttribute('data-dim')).toBeNull();
    expect(text('[data-course-team-title]')).toBe('Top 10% next');
    expect(text('[data-course-team-sub]')).toBe('Score 8.62 · 30th of 285');
    expect(text('[data-course-team-figure]')).toBe('0.01');
    expect(text('[data-course-team-unit]')).toBe('to go');
    expect(text('[data-course-team-body] b')).toBe('one more rating of 8.7 or better');
    expect(q('[data-course-team-scale]')).toBeNull();
  });
  it('no ratings: the dimmed bronze plate, no figure, and the one action shares the rating link', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true, writable: true });
    try {
      await show([UNRATED]);
      expect(card().getAttribute('data-course-team-card')).toBe('unrated');
      expect(card().querySelector('[data-status-plate]')!.getAttribute('data-dim')).toBe('true');
      expect(text('[data-course-team-title]')).toBe('Top 10% next');
      expect(text('[data-course-team-sub]')).toBe('No ratings in the last 12 months');
      expect(q('[data-course-team-figure]')).toBeNull();
      expect(text('[data-course-team-body]')).toBe("Once golfers rate Pennard on clbhouz, it's ranked against every other course.");
      const button = q('[data-course-team-share]')!;
      expect(button.textContent).toBe('Share your rating link');
      expect(button.classList.contains('ghost') && button.classList.contains('wide')).toBe(true);
      press(button);
      await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
      expect((share.mock.calls[0][0] as { url: string }).url).toBe(`${window.location.origin}/courses/c1/rate`);
    } finally { delete (navigator as { share?: unknown }).share; }
  });
  it('more than one claimed course: each card\'s sub line leads with the course, in the order returned', async () => {
    await show([{ ...CHASING, course_id: 'c1', course_name: 'St George\'s Hill (Red & Blue)' }, { ...NOT_IN, course_id: 'c2', course_name: 'St George\'s Hill (Green)' }]);
    expect(qa('[data-course-team-card]').map((c) => c.getAttribute('data-course-id'))).toEqual(['c1', 'c2']);
    expect(qa('[data-course-team-sub]').map((s) => s.textContent)).toEqual(["St George's Hill · Red & Blue · You hold Top 10% · 15th of 285", "St George's Hill · Green · Score 8.62 · 30th of 285"]);
  });
  it('loading: the card shell in its exact size, hidden from assistive tech', async () => {
    h.answers.get_course_status_team = new Promise(() => {});
    mount(e(CourseStatusTeam, { businessId: 'b1' }));
    await waitFor(() => expect(q('[data-course-status-team="loading"]')).not.toBeNull());
    expect(q('[data-course-status-team]')!.getAttribute('aria-hidden')).toBe('true');
    expect(card().getAttribute('data-course-team-card')).toBe('loading');
    expect(qa('[data-course-team-card] .st-sk').map((s) => s.className)).toEqual(['st-sk pl', 'st-sk ln3', 'st-sk ln4', 'st-sk fig', 'st-sk bar']);
  });
  it.each([
    ['refused', { visible: false }], ['no courses', { visible: true, courses: [] }], ['a failed read', new Error('down')],
  ] as const)('%s: no section at all', async (_name, answer) => {
    h.answers.get_course_status_team = answer;
    mount(e('div', { 'data-holder': '' }, e(CourseStatusTeam, { businessId: 'b1' })));
    await waitFor(() => expect(calls('get_course_status_team')).toHaveLength(1));
    await waitFor(() => expect(q('[data-holder]')!.innerHTML).toBe(''));
  });
  it('the state rule', () => {
    expect([CHASING, RISK, TOP, NOT_IN, UNRATED].map(teamState)).toEqual(['chasing', 'risk', 'top1', 'not_in', 'unrated']);
  });
  it('the section sits at the top of the club\'s Insights page', () => {
    const body = readFileSync('src/pages/BusinessInsightsPageV2.tsx', 'utf8');
    const page = body.indexOf('<div data-insights-page>');
    expect(body.indexOf('<CourseStatusTeam businessId={business.id} />')).toBeGreaterThan(page);
    expect(body.indexOf('<CourseStatusTeam businessId={business.id} />')).toBeLessThan(body.indexOf('<InsightsFunnel '));
  });
});

describe('Brief 247 §6 the club moment', () => {
  const EVENT: UnseenCourseStatus = { event_id: 'ev-1', course_id: 'c-rsg', course_name: 'Royal St George\'s Golf Club', business_id: 'b-rsg', club_name: 'Royal St George\'s', tier: 'top5', pct: '5%', place: 14, pool: 285, window_months: 12 };
  const seen = () => calls('mark_course_status_seen').map((c) => (c[1] as { p_event_id: string }).p_event_id);

  it('shows the sheet of mock part 10 and marks it seen as it is shown', async () => {
    h.answers.get_unseen_course_status = EVENT;
    mount(e(HonourEarnedGate));
    await waitFor(() => expect(q('[data-course-status-moment]')).not.toBeNull());
    expect(q('[data-course-status-moment]')!.getAttribute('data-course-status-moment')).toBe('ev-1');
    expect(q('[data-course-status-moment] .st-top [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top5');
    expect(q('[data-course-status-moment] .st-top [data-status-plate]')!.getAttribute('data-size')).toBe('large');
    expect(text('[data-course-status-moment] h3')).toBe("Royal St George's is Top 5%");
    expect(text('[data-course-status-body]')).toBe('A new rating moved your course to 14th of the 285 courses rated on clbhouz in the last 12 months.');
    expect(text('[data-course-status-body] b')).toBe('14th of the 285 courses');
    expect(qa('[data-course-status-moment] .hon-btn').map((b) => [b.textContent, b.classList.contains('solid')])).toEqual([['Share', false], ['See Insights', true]]);
    expect(seen()).toEqual(['ev-1']);
  });
  it('See Insights goes to the club\'s Insights, and the sheet is never offered twice in one open', async () => {
    h.answers.get_unseen_course_status = EVENT;
    const view = mount(e(HonourEarnedGate));
    await waitFor(() => expect(q('[data-course-status-moment-see]')).not.toBeNull());
    press(q('[data-course-status-moment-see]')!);
    await waitFor(() => expect(view.getByTestId('where').textContent).toBe('/business/b-rsg/insights'));
    await waitFor(() => expect(q('[data-course-status-moment]')).toBeNull());
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    await settle();
    expect(q('[data-course-status-moment]')).toBeNull();
    expect(calls('get_unseen_course_status')).toHaveLength(1);
    expect(seen()).toEqual(['ev-1']);
  });
  it('Share shares the course page link', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true, writable: true });
    try {
      h.answers.get_unseen_course_status = EVENT;
      mount(e(HonourEarnedGate));
      await waitFor(() => expect(q('[data-course-status-moment-share]')).not.toBeNull());
      press(q('[data-course-status-moment-share]')!);
      await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
      expect((share.mock.calls[0][0] as { url: string }).url).toBe(`${window.location.origin}/courses/c-rsg`);
    } finally { delete (navigator as { share?: unknown }).share; }
  });
  it('nothing with no event, and it waits behind the member\'s own status', async () => {
    h.answers.get_unseen_course_status = { event_id: null };
    const first = mount(e(HonourEarnedGate));
    await waitFor(() => expect(calls('get_unseen_course_status')).toHaveLength(1));
    await settle();
    expect(q('[data-course-status-moment]')).toBeNull();
    expect(seen()).toEqual([]);
    first.unmount();
    h.answers.get_unseen_course_status = EVENT;
    h.answers.get_unseen_status = [{ id: 41, tier: 'top5', pct: '5%', index: -3.1, index_text: '+3.1', rank: 3, rank_text: '3rd', pool_size: 82, pool_label: 'men' }];
    mount(e(HonourEarnedGate));
    await waitFor(() => expect(q('[data-status-earned]')).not.toBeNull());
    expect(q('[data-course-status-moment]')).toBeNull();
    expect(seen()).toEqual([]);
  });
});

describe('Brief 247 §7 the business Activity rows', () => {
  const notif = (type: string, data: Record<string, unknown>, over: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 => ({
    notif_id: 'n1', notif_type: type, created_at: new Date(Date.now() - 2 * 3_600_000).toISOString(), is_read: false,
    message: '14th of 285 courses on clbhouz', title: "Royal St George's is Top 5%", entity_id: null, entity_type: null, data,
    actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
    liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null, ...over,
  } as ActivityFeedRowV2);

  it('course_status_earned: the status plate from data.tier, title and message as written, and the tap to Insights', () => {
    const view = mount(e(LedgerRow, { row: notif('course_status_earned', { tier: 'top5', pct: '5%', course_id: 'c-rsg', business_id: 'b-rsg', place: 14, pool: 285 }), onMarkRead: vi.fn(), onLongPress: vi.fn() }));
    const plate = q('[data-status-activity-plate] [data-status-plate]')!;
    expect(plate.getAttribute('data-status-plate')).toBe('top5');
    expect(plate.getAttribute('data-size')).toBe('large');
    expect(text('[data-status-activity] > b')).toBe("Royal St George's is Top 5%");
    expect(text('[data-status-activity] > span')).toBe('14th of 285 courses on clbhouz');
    fireEvent.click(view.container.querySelector('[role="button"]')!);
    expect(view.getByTestId('where').textContent).toBe('/business/b-rsg/insights');
  });
  it('course_status_risk: the held tier\'s plate and the same destination', () => {
    const view = mount(e(LedgerRow, { row: notif('course_status_risk', { tier: 'top10', pct: '10%', course_id: 'c-w', business_id: 'b-w', score: 8.64, line: 8.63 }, { title: "Worplesdon's Top 10% is at risk", message: '0.01 above the line' }), onMarkRead: vi.fn(), onLongPress: vi.fn() }));
    expect(q('[data-status-activity-plate] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
    expect(text('[data-status-activity] > b')).toBe("Worplesdon's Top 10% is at risk");
    expect(text('[data-status-activity] > span')).toBe('0.01 above the line');
    fireEvent.click(view.container.querySelector('[role="button"]')!);
    expect(view.getByTestId('where').textContent).toBe('/business/b-w/insights');
  });
  it.each(['course_status_earned', 'course_status_risk'])('%s resolves to the status plate, is not a crown type and is not retired', (type) => {
    expect(resolveKind({ notif_type: type, data: { tier: 'top1' } })).toMatchObject({ left: 'status', right: 'none', titled: true, status: { tier: 'top1' } });
    expect(isCrownNotifType(type)).toBe(false);
    expect([...RETIRED_ACTIVITY_KINDS]).not.toContain(type);
    expect(getActivityLink(notif(type, { tier: 'top5', business_id: 'b1' }))).toBe('/business/b1/insights');
    expect(getActivityLink(notif(type, { tier: 'top5' }))).toBe('');
  });
});

describe('Brief 247 guards over src/features/course-status', () => {
  const dir = 'src/features/course-status';
  const files = readdirSync(dir).map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') }));
  const code = files.filter((f) => /\.tsx?$/.test(f.name));
  const css = files.find((f) => f.name === 'courseStatus.css')!.text;

  it('no brand orange anywhere, and none of the golfer\'s own-figure class', () => {
    for (const f of files) {
      expect(f.text, f.name).not.toMatch(/#F7931E|247,\s*147,\s*30/i);
      expect(f.text, f.name).not.toContain('st-own');
    }
  });
  it('every button is a Pressable, nothing scales when pressed, and no new plate is made', () => {
    for (const f of code) {
      expect(f.text, f.name).not.toMatch(/<button\b|whileTap|active:scale/);
      if (/onPress=/.test(f.text)) expect(f.text, f.name).toContain("import Pressable from '@/components/ui/Pressable'");
    }
    /* The one onClick is the plate's span, which must stop the row behind it. */
    expect(code.filter((f) => /onClick=/.test(f.text)).map((f) => f.name)).toEqual(['CourseStatusMark.tsx']);
    expect(css).not.toMatch(/:active|scale\(|transform\s*:/);
    expect(css).not.toMatch(/\.st-plate|\.st-foil/);
    for (const f of code.filter((x) => x.text.includes('data-status-plate'))) expect(f.name).toBe('');
  });
  it('font weights are 400, 500, 600 or 700 only', () => {
    const weights = [...css.matchAll(/font-weight:\s*(\d+)/g)].map((m) => m[1]);
    expect(weights.length).toBeGreaterThan(0);
    for (const w of weights) expect(['400', '500', '600', '700']).toContain(w);
    for (const f of code) for (const m of f.text.matchAll(/fontWeight:\s*(\d+)/g)) expect(['400', '500', '600', '700']).toContain(m[1]);
  });
  it('no line, count or score is written down in the app', () => {
    for (const f of code) expect(f.text, f.name).not.toMatch(/\b(285|8\.63|8\.70|9\.07)\b/);
  });
});
