/** Brief 268 — Top 100 refinements: the reads reach the database, every way in How,
 *  the nation filter, the title page, the covers, the Europe outline and the page spacing. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100CollectionPage, useLogosReady } from '@/features/top100-collection/Top100CollectionPage';
import { useTop100CourseCard, useTop100CollectionsOpened } from '@/features/top100-collection/useTop100Card';
import { waysLabel } from '@/features/top100-collection/stampCardRules';
import { EUROPE_VIEW, projectEuropePoint, type CollectionPayload } from '@/features/top100-collection/collectionRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
/* The client's rpc needs its own `this`, exactly as supabase-js does. */
const calls = vi.hoisted(() => [] as unknown[][]);
const answer = vi.hoisted(() => ({ fn: (_n: string): unknown => null }));
vi.mock('@/integrations/supabase/client', () => {
  const client = {
    rest: { ok: true },
    rpc(this: { rest?: { ok: boolean } }, ...args: unknown[]) {
      if (!this || !this.rest) throw new TypeError("Cannot read properties of undefined (reading 'rest')");
      calls.push(args);
      return Promise.resolve({ data: answer.fn(args[0] as string), error: null });
    },
  };
  return { supabase: client };
});
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn(() => Promise.resolve()) } }));

const q = (s: string) => document.querySelector<HTMLElement>(s);
const qa = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const press = (el: Element) => act(() => { for (const t of ['pointerdown', 'pointerup']) el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
const wrap = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;
afterEach(() => { cleanup(); calls.length = 0; vi.useRealTimers(); });

const course = (rank: number, nation: string, collected: boolean) => ({ course_id: `c${rank}`, rank, name: `Course ${rank}`, short_name: `Course ${rank}`, logo_url: null, lat: 54, lng: -5, nation, collected, date: collected ? '2026-01-01' : null, how: collected ? 'played' as const : null });
function payload(): CollectionPayload {
  const courses = [course(1, 'Northern Ireland', true), course(2, 'Northern Ireland', true), course(3, 'Northern Ireland', true), course(4, 'England', true), course(5, 'England', false), course(6, 'Scotland', false), course(7, 'Scotland', false)];
  return { visible: true, own: true, list: { slug: 'gb-i', name: 'x' }, holder: { name: 'Ben Holmes', avatar_url: null }, total: 100, collected: 4, since: '2021-12-01', latest: null, tier: null, bronze: 25, silver: 50, gold: 75,
    nations: [{ nation: 'England', total: 44, collected: 1 }, { nation: 'Scotland', total: 31, collected: 0 }, { nation: 'Northern Ireland', total: 3, collected: 3 }], courses, intro_seen: true, new_course_ids: [] };
}
function mount(card: unknown = null) {
  answer.fn = (name) => name === 'get_top100_collection' ? payload() : name === 'get_top100_course_card' ? card : null;
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><Top100CollectionPage userId="owner" own slug="gb-i" onClose={vi.fn()} /></MemoryRouter></QueryClientProvider>);
}
const ready = () => waitFor(() => expect(q('[data-collection-content]')).not.toBeNull());

describe('Brief 268 reads', () => {
  it('T1 both new reads call rpc on the client itself, so they reach the database', async () => {
    answer.fn = (name) => name === 'get_top100_collections_opened' ? false : { visible: true, own: true, friends: { total: 0, people: [] }, members: 7, list_collectors: 64, share_pct: 10.9, rare: false, you: null, played_with: null, ways: ['played'] };
    const card = renderHook(() => useTop100CourseCard('owner', 'c1', 'gb-i'), { wrapper: wrap });
    const opened = renderHook(() => useTop100CollectionsOpened('owner', true), { wrapper: wrap });
    await waitFor(() => expect(card.result.current.data?.members).toBe(7));
    await waitFor(() => expect(opened.result.current.data).toBe(false));
    expect(calls).toEqual([['get_top100_course_card', { p_user_id: 'owner', p_course_id: 'c1', p_list_slug: 'gb-i' }], ['get_top100_collections_opened']]);
  });
});

describe('Brief 268 How', () => {
  it('T2 says every way, a round outranks a tick, and only your own says not yet reviewed', () => {
    expect(waysLabel(['played', 'rated'], true)).toBe('Handicap round · Reviewed');
    expect(waysLabel(['played'], true)).toBe('Handicap round · Not yet reviewed');
    expect(waysLabel(['played'], false)).toBe('Handicap round');
    expect(waysLabel(['rated'], true)).toBe('Reviewed');
    expect(waysLabel(['ticked'], true)).toBe('Ticked as played · Not yet reviewed');
    expect(waysLabel(['played', 'rated', 'ticked'], true)).toBe('Handicap round · Reviewed');
    expect(waysLabel([], true)).toBeNull(); expect(waysLabel(undefined, true)).toBeNull();
  });
  it('T3 the sheet shows the card\'s ways once read, and the stored way before', async () => {
    mount({ visible: true, own: true, ways: ['played', 'rated'], friends: { total: 0, people: [] }, members: 7, list_collectors: 64, share_pct: 10.9, rare: false, you: { rounds: 1, best: 82, rating: 8.7 }, played_with: null });
    await ready();
    press(q('[data-collection-course="c1"]')!);
    await waitFor(() => expect(q('[data-stamp-how]')!.textContent).toBe('Handicap round · Reviewed'));
    expect(q('[data-stamp-members]')!.textContent).toBe('7 members have this stamp1 in 9 GB&I collectors');
  });
});

describe('Brief 268 nation filter', () => {
  it('T4 All leads the rail and is on; tapping a nation filters the list and both tab counts', async () => {
    mount(); await ready();
    expect(qa('[data-collection-nation]').map((n) => n.getAttribute('data-collection-nation'))).toEqual(['all', 'England', 'Scotland', 'Northern Ireland']);
    expect(q('[data-collection-nation="all"] .tp100-nation-value')!.textContent).toBe('4/100');
    expect(q('[data-collection-nation="all"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(qa('.tp100-view-tab').map((t) => t.textContent)).toEqual(['Collected 4', 'All 100']);
    press(q('[data-collection-nation="Northern Ireland"]')!);
    expect(q('[data-collection-nation="Northern Ireland"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-collection-nations]')!.getAttribute('data-filtered')).toBe('true');
    expect(qa('.tp100-view-tab').map((t) => t.textContent)).toEqual(['Collected 3', 'All 3']);
    expect(qa('[data-collection-course]').map((c) => c.getAttribute('data-collection-course'))).toEqual(['c1', 'c2', 'c3']);
    press(q('[data-collection-nation="England"]')!); press(qa('.tp100-view-tab')[1]);
    expect(qa('.tp100-view-tab').map((t) => t.textContent)).toEqual(['Collected 1', 'All 44']);
    expect(q('[data-collection-section="All 44"] .tp100-count')!.textContent).toBe('1 collected');
    press(q('[data-collection-nation="all"]')!);
    expect(q('[data-collection-nations]')!.hasAttribute('data-filtered')).toBe(false);
    expect(qa('.tp100-view-tab').map((t) => t.textContent)).toEqual(['Collected 4', 'All 100']);
  });
  it('T5 a nation with nothing collected says so and lists what is still to collect', async () => {
    mount(); await ready();
    press(q('[data-collection-nation="Scotland"]')!);
    expect(q('[data-collection-empty]')!.textContent).toBe('Nothing collected in Scotland yet. Play one, review it or tick it as played, and its stamp lands here.');
    expect(q('[data-collection-section="Still to collect"] .tp100-count')!.textContent).toBe('2');
  });
  it('T6 the map dims the dots outside the chosen nation', async () => {
    mount(); await ready();
    expect(qa('.tp100-dot-dim')).toHaveLength(0);
    press(q('[data-collection-nation="England"]')!);
    expect(qa('.tp100-dot-on.tp100-dot-dim')).toHaveLength(3);
    expect(qa('.tp100-dot-off.tp100-dot-dim')).toHaveLength(2);
    expect(q('.tp100-dot-on.tp100-dot-dim')!.style.opacity).toBe('0.2');
  });
});

describe('Brief 268 title page', () => {
  it('T7 the subtitle reads "Collect them all. Build your legacy." and the logos wait to fade in together', async () => {
    answer.fn = (name) => name === 'get_top100_collection' ? { ...payload(), intro_seen: false } : null;
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><Top100CollectionPage userId="owner" own slug="gb-i" onClose={vi.fn()} /></MemoryRouter></QueryClientProvider>);
    await waitFor(() => expect(q('.tp100-intro-subtitle')).not.toBeNull());
    expect(q('.tp100-intro-subtitle')!.innerHTML).toBe('Collect them all.<br>Build your legacy.');
    const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
    expect(css).toContain('.tp100-intro-middle{opacity:0;transition:opacity .6s ease}');
    expect(css).toContain('.tp100-intro-middle.ready{opacity:1}');
  });
  it('T8 useLogosReady waits for every logo, and a ceiling stops a slow one holding the page', () => {
    vi.useFakeTimers();
    const made: { onload: (() => void) | null; onerror: (() => void) | null; src: string }[] = [];
    const Real = globalThis.Image;
    globalThis.Image = class { onload: (() => void) | null = null; onerror: (() => void) | null = null; src = ''; constructor() { made.push(this); } } as unknown as typeof Image;
    try {
      const a = renderHook(() => useLogosReady(['a', 'b']));
      expect(a.result.current).toBe(false);
      act(() => made[0].onload!()); expect(a.result.current).toBe(false);
      act(() => made[1].onerror!()); expect(a.result.current).toBe(true);
      const b = renderHook(() => useLogosReady(['c'], 2500));
      expect(b.result.current).toBe(false);
      act(() => { vi.advanceTimersByTime(2500); }); expect(b.result.current).toBe(true);
      expect(renderHook(() => useLogosReady([])).result.current).toBe(true);
    } finally { globalThis.Image = Real; }
  });
});

describe('Brief 268 layout', () => {
  it('T9 covers: bigger centred figures; note says passport', () => {
    const css = readFileSync('src/features/top100-collection/top100Courses.css', 'utf8');
    expect(css).toContain('justify-content:center;');
    expect(css).toContain('font-size:13.5px; font-weight:700; letter-spacing:-.025em;');
    expect(css).toContain('.t100c-n { margin-top:8px; margin-bottom:auto; padding-top:0; font-size:21px;');
    expect(readFileSync('src/features/top100-collection/Top100Courses.tsx', 'utf8')).toContain('Tap a passport to open it.');
  });
  it('T10 page: room under the back button, a bottom safe area, centred maps', () => {
    const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
    expect(css).toContain('.tp100-content{padding-top:calc(env(safe-area-inset-top,0px) + 66px);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 48px)');
    expect(css).toContain('.tp100-map{flex:1;min-width:0;height:180px;display:flex;justify-content:center;overflow:visible}');
    expect(css).toContain('.tp100-map.tp100-map-europe svg{width:100%;max-width:230px;height:auto;aspect-ratio:100/83.6}');
  });
  it('T11 Europe: the wider outline ships with the app and the projection matches it', () => {
    const svg = readFileSync('public/maps/top100-europe.svg', 'utf8');
    expect(svg).toContain(`viewBox="0 0 ${EUROPE_VIEW.width.toFixed(1)} ${EUROPE_VIEW.height}"`);
    const iceland = projectEuropePoint(64.1, -21.9)!; const antalya = projectEuropePoint(36.85, 31.0)!;
    for (const p of [iceland, antalya]) { expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(EUROPE_VIEW.width); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(EUROPE_VIEW.height); }
  });
});
