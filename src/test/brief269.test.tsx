/** Brief 269 — the collection page's six additions: next level, your place among friends,
 *  rarest stamp and foil, closest to collect, a country complete, and targets. No live reads. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100CollectionPage } from '@/features/top100-collection/Top100CollectionPage';
import { closestToCollect, isRare, levelLine, milesBetween, milesLabel, nationToCelebrate, ordinal, rarestStamp, standingLines } from '@/features/top100-collection/extrasRules';
import type { CollectionCourse, CollectionPayload } from '@/features/top100-collection/collectionRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const calls = vi.hoisted(() => [] as unknown[][]);
const answers = vi.hoisted(() => ({ map: {} as Record<string, unknown> }));
const navigate = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => {
  const client = { rest: {}, rpc(this: { rest?: unknown }, ...args: unknown[]) {
    if (!this?.rest) throw new TypeError('detached');
    calls.push(args);
    const a = answers.map[args[0] as string];
    return a instanceof Promise ? a : Promise.resolve({ data: typeof a === 'function' ? (a as (x: unknown) => unknown)(args[1]) : a ?? null, error: null });
  } };
  return { supabase: client };
});
vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useNavigate: () => navigate }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn(() => Promise.resolve()) } }));

const q = (s: string) => document.querySelector<HTMLElement>(s);
const qa = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const press = (el: Element) => act(() => { for (const t of ['pointerdown', 'pointerup']) el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
afterEach(() => { cleanup(); calls.length = 0; answers.map = {}; navigate.mockReset(); });

const HOME = { lat: 51.4167, lng: 0.0379 };
const course = (rank: number, nation: string, collected: boolean, lat: number, lng: number): CollectionCourse => ({ course_id: `c${rank}`, rank, name: `Course ${rank}`, short_name: `Course ${rank}`, logo_url: null, lat, lng, nation, collected, date: collected ? '2026-01-01' : null, how: collected ? 'played' : null });
const COURSES = [
  course(1, 'Northern Ireland', true, 54.2, -5.9), course(5, 'Northern Ireland', true, 55.2, -6.6), course(90, 'Northern Ireland', true, 55.18, -6.7),
  course(7, 'England', true, 51.3, 1.37), course(8, 'England', false, 51.39, -0.62), course(11, 'England', false, 51.39, -0.62), course(20, 'England', false, 51.36, -0.49),
  course(4, 'Scotland', false, 56.04, -2.82), course(2, 'Scotland', false, 56.34, -2.8),
];
const payload = (own = true): CollectionPayload => ({ visible: true, own, list: { slug: 'gb-i', name: 'x' }, holder: { name: 'Ben Holmes', avatar_url: null }, total: 100, collected: 4, since: '2021-12-01', latest: null, tier: null, bronze: 25, silver: 50, gold: 75,
  nations: [{ nation: 'England', total: 44, collected: 1 }, { nation: 'Scotland', total: 31, collected: 0 }, { nation: 'Northern Ireland', total: 3, collected: 3 }],
  courses: own ? COURSES : COURSES.filter((c) => c.collected), intro_seen: true, new_course_ids: [] });
const P = (id: string, name: string) => ({ user_id: id, name, avatar_url: null });
const extras = (over: Record<string, unknown> = {}) => ({ visible: true, own: true, collectors: 64, rarity: { c1: 4.2, c5: 30, c90: 6.3, c7: 22 },
  home: { name: 'Sundridge Park', ...HOME, source: 'club' },
  friends: { place: 2, of: 3, rows: [{ ...P('a', 'Andrew Yetzes'), count: 7, place: 1, you: false }, { ...P('me', 'Ben Holmes'), count: 4, place: 2, you: true }, { ...P('t', 'Thomas Holmes'), count: 2, place: 3, you: false }] },
  wishlist: ['c8', 'c4'], target_news: [{ ...P('t', 'Thomas Holmes'), course_id: 'c8', how: 'played', date: new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10) }], seen_nations: ['Northern Ireland'], ...over });
function mount(x: unknown = extras(), own = true) {
  answers.map = { get_top100_collection: payload(own), get_top100_collection_extras: x, get_top100_course_card: null, toggle_top100_wishlist: false, mark_top100_nation_seen: true };
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><Top100CollectionPage userId="owner" own={own} slug="gb-i" onClose={vi.fn()} /></MemoryRouter></QueryClientProvider>);
}
const ready = () => waitFor(() => expect(q('[data-collection-content]')).not.toBeNull());

describe('Brief 269 rules', () => {
  it('T1 miles, labels and the three closest uncollected, nearest first', () => {
    expect(milesBetween(51.5, -0.12, 48.86, 2.35)).toBeCloseTo(212.6, 0);
    expect(milesLabel(0.4)).toBe('Under 1 mi'); expect(milesLabel(22.4)).toBe('22 mi'); expect(milesLabel(1234)).toBe('1,234 mi');
    expect(closestToCollect(COURSES, HOME).map((c) => c.course.course_id)).toEqual(['c20', 'c8', 'c11']);
    expect(closestToCollect(COURSES, null)).toEqual([]);
  });
  it('T2 the next level and how far through the step the bar sits', () => {
    const t = { bronze: 25, silver: 50, gold: 75 };
    expect(levelLine(10, t)).toMatchObject({ label: 'Bronze at 25', to_go: 15, pct: 40, done: false });
    expect(levelLine(25, t)).toMatchObject({ label: 'Silver at 50', to_go: 25, pct: 0 });
    expect(levelLine(80, t)).toMatchObject({ label: 'All 100', to_go: 20, pct: 20 });
    expect(levelLine(100, t)).toMatchObject({ label: 'All 100 collected', to_go: 0, done: true });
  });
  it('T3 rare is under one in ten; the rarest is the lowest share you hold', () => {
    expect([isRare(9.9), isRare(10), isRare(0), isRare(null)]).toEqual([true, false, false, false]);
    expect(rarestStamp(COURSES, { c1: 4.2, c90: 6.3, c8: 1 })?.course.course_id).toBe('c1');
    expect(rarestStamp(COURSES, {})).toBeNull();
  });
  it('T4 a country to celebrate is complete and not yet seen; none while the seen list is unknown', () => {
    const n = payload().nations;
    expect(nationToCelebrate(n, [])?.nation).toBe('Northern Ireland');
    expect(nationToCelebrate(n, ['Northern Ireland'])).toBeNull();
    expect(nationToCelebrate(n, null)).toBeNull();
  });
  it('T5 standing lines: behind, level, leading and alone', () => {
    const rows = (counts: number[]) => counts.map((c, i) => ({ name: ['You Me', 'Andrew Y', 'Mark D'][i], count: c, place: 0, you: i === 0 }));
    expect([ordinal(1), ordinal(2), ordinal(3), ordinal(4), ordinal(11), ordinal(22), ordinal(33)]).toEqual(['1st', '2nd', '3rd', '4th', '11th', '22nd', '33rd']);
    expect(standingLines(rows([25, 28, 40]), 3, 3)).toEqual({ title: '3rd of 3 friends', sub: 'Andrew is 3 ahead' });
    expect(standingLines(rows([25, 25, 10]), 1, 3)).toEqual({ title: '1st of 3 friends', sub: 'Level with Andrew' });
    expect(standingLines(rows([25, 20, 10]), 1, 3)).toEqual({ title: '1st of 3 friends', sub: 'You lead Andrew by 5' });
    expect(standingLines(rows([25]), 1, 1)).toEqual({ title: 'None of your friends collecting yet', sub: 'Invite a friend to race you round the list' });
  });
});

describe('Brief 269 page', () => {
  it('T6 reads the extras for this list, then shows the level bar, your place and your rarest stamp', async () => {
    mount(); await ready();
    await waitFor(() => expect(q('[data-collection-extras="own"]')).not.toBeNull());
    expect(calls).toContainEqual(['get_top100_collection_extras', { p_user_id: 'owner', p_list_slug: 'gb-i' }]);
    expect(q('[data-collection-level] .tx-level-text')!.textContent).toBe('Bronze at 25 · 21 to go');
    expect(q('[data-collection-level] .tx-level-bar span')!.style.width).toBe('16%');
    expect(q('[data-collection-standing] .tx-txt')!.textContent).toBe('2nd of 3 friendsAndrew is 3 ahead');
    expect(q('[data-collection-rarest] .tx-txt b')!.textContent).toBe('Your rarest: Course 1');
    expect(q('[data-collection-rarest] .tx-txt > span')!.textContent).toBe('Held by 4% of collectors on this list');
  });
  it('T7 your place opens the friends table; a friend opens their profile, you do not', async () => {
    mount(); await ready(); await waitFor(() => expect(q('[data-collection-standing]')).not.toBeNull());
    press(q('[data-collection-standing]')!);
    await waitFor(() => expect(q('[data-collection-standing-sheet]')).not.toBeNull());
    expect(qa('[data-standing-row] .ts-txt b').map((b) => b.textContent)).toEqual(['Andrew Yetzes', 'You', 'Thomas Holmes']);
    expect(qa('[data-standing-row] .tx-count').map((b) => b.textContent)).toEqual(['7', '4', '2']);
    press(q('[data-standing-row="me"]')!); expect(q('[data-collection-standing-sheet]')).not.toBeNull();
    press(q('[data-standing-row="a"]')!);
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/profile/a'));
  });
  it('T8 closest to collect: three nearest from home, with miles and a star on targets, and it follows the country filter', async () => {
    mount(); await ready(); await waitFor(() => expect(q('[data-collection-closest]')).not.toBeNull());
    expect(q('[data-collection-closest] .tx-from')!.textContent).toBe('from Sundridge Park');
    expect(qa('[data-closest-course]').map((c) => c.getAttribute('data-closest-course'))).toEqual(['c20', 'c8', 'c11']);
    expect(q('[data-closest-course="c8"] .tx-card-sub')!.textContent).toMatch(/^\d+ mi · ★$/);
    press(q('[data-collection-nation="Scotland"]')!);
    expect(q('[data-collection-closest] .tp100-kicker')!.textContent).toBe('Closest to collect · Scotland');
    expect(qa('[data-closest-course]').map((c) => c.getAttribute('data-closest-course'))).toEqual(['c4', 'c2']);
    press(q('[data-closest-course="c4"]')!);
    await waitFor(() => expect(q('[data-collection-sheet]')).not.toBeNull());
  });
  it('T9 targets: the row, friends\' news, the grid marker and the map ring', async () => {
    mount(); await ready(); await waitFor(() => expect(q('[data-collection-targets]')).not.toBeNull());
    expect(q('[data-collection-targets]')!.getAttribute('data-collection-targets')).toBe('2');
    expect(q('[data-target-news="c8"]')!.textContent).toBe('TThomas played Course 8 · 2 weeks ago');
    press(qa('.tp100-view-tab')[1]);
    expect(q('[data-collection-course="c8"]')!.getAttribute('data-target')).toBe('true');
    expect(q('[data-collection-course="c8"] .tp100-sub')!.textContent).toBe('No. 8 · ★ Target');
    expect(qa('.tp100-dot-target')).toHaveLength(2);
  });
  it('T10 starring from the sheet flips at once, before the write answers, and writes once', async () => {
    mount(); await ready(); await waitFor(() => expect(q('[data-collection-targets]')).not.toBeNull());
    press(q('[data-closest-course="c11"]')!);
    await waitFor(() => expect(q('[data-stamp-target]')).not.toBeNull());
    expect(q('[data-stamp-target]')!.textContent).toBe('☆Add to your targets');
    answers.map.toggle_top100_wishlist = new Promise(() => {}); /* the write never answers: the flip must not wait for it */
    press(q('[data-stamp-target]')!);
    await waitFor(() => expect(q('[data-stamp-target]')!.getAttribute('data-stamp-target')).toBe('on'));
    expect(q('[data-stamp-target]')!.textContent).toBe('★On your targets');
    expect(q('[data-collection-targets]')!.getAttribute('data-collection-targets')).toBe('3');
    expect(calls.filter((c) => c[0] === 'toggle_top100_wishlist')).toEqual([['toggle_top100_wishlist', { p_course_id: 'c11' }]]);
  });
  it('T11 no star button on a stamp you hold', async () => {
    mount(); await ready(); await waitFor(() => expect(q('[data-collection-extras]')).not.toBeNull());
    press(q('[data-collection-course="c1"]')!);
    await waitFor(() => expect(q('[data-collection-sheet]')).not.toBeNull());
    expect(q('[data-stamp-target]')).toBeNull();
  });
  it('T12 rare stamps carry the foil; a complete country is sealed on the row', async () => {
    mount(); await ready(); await waitFor(() => expect(q('[data-collection-extras]')).not.toBeNull());
    expect(qa('[data-rare="true"]').map((c) => c.getAttribute('data-collection-course')).sort()).toEqual(['c1', 'c90']);
    expect(qa('[data-nation-sealed]')).toHaveLength(1);
    expect(q('[data-collection-nation="Northern Ireland"] [data-nation-sealed]')).not.toBeNull();
    expect(q('[data-collection-nation="Northern Ireland"] label')!.textContent).toBe('N. Ireland');
  });
  it('T13 a country completes once: the sheet, then mark seen, then never again this visit', async () => {
    mount(extras({ seen_nations: [] })); await ready();
    await waitFor(() => expect(q('[data-nation-complete="Northern Ireland"]')).not.toBeNull());
    expect(q('[data-nation-complete] .tl-title')!.textContent).toBe('Northern Ireland');
    expect(q('[data-nation-complete] .tl-sub')!.textContent).toBe('Every one of its 3 GB&I Top 100 courses');
    expect(qa('[data-nation-complete] .tx-complete-logo')).toHaveLength(3);
    press(q('[data-nation-complete-done]')!);
    await waitFor(() => expect(q('[data-nation-complete]')).toBeNull());
    expect(calls).toContainEqual(['mark_top100_nation_seen', { p_list_slug: 'gb-i', p_nation: 'Northern Ireland' }]);
  });
  it('T14 someone else\'s page: the level bar, their rarest and foil, nothing personal', async () => {
    mount({ visible: true, own: false, collectors: 64, rarity: { c1: 4.2 }, home: null, friends: null, wishlist: null, target_news: null, seen_nations: null }, false); await ready();
    await waitFor(() => expect(q('[data-collection-extras="visitor"]')).not.toBeNull());
    expect(q('[data-collection-rarest] .tx-txt b')!.textContent).toBe('Rarest: Course 1');
    expect(q('[data-collection-level]')).not.toBeNull();
    for (const s of ['[data-collection-standing]', '[data-collection-closest]', '[data-collection-targets]', '[data-nation-complete]']) expect(q(s)).toBeNull();
  });
  it('T15 a failed read leaves the page as it was', async () => {
    mount(null); await ready();
    await waitFor(() => expect(calls.some((c) => c[0] === 'get_top100_collection_extras')).toBe(true));
    await act(async () => { await Promise.resolve(); });
    expect(q('[data-collection-extras]')).toBeNull();
    expect(q('[data-collection-level]')).not.toBeNull();
  });
  it('T16 the styles keep house rules: weights 400-700, no amber, nothing moves when pressed', () => {
    const css = readFileSync('src/features/top100-collection/collectionExtras.css', 'utf8');
    for (const w of css.match(/font-weight:\s*(\d+)/g) ?? []) expect(['400', '500', '600', '700']).toContain(w.replace(/\D/g, ''));
    expect(css.toLowerCase()).not.toMatch(/#f5a623|#f59e0b|amber/);
    expect(css).not.toMatch(/:active|scale\(|(^|[;{\s])transform:/);
  });
});
