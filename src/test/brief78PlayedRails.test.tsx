/** Brief 78: one stack of rails, one card. Structure only. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const f = vi.hoisted(() => ({ hook: null as any, tile: { holes: [], photos: [], hardestHole: null, ready: true } as any, counts: 0, videos: 0, calls: [] as any[] }));
// V6 §3: the section waits for Featured's reads; empty, ready signals here (ruled).
vi.mock('@/components/courses/browse/useFeaturedSignals', () => ({ useFeaturedSignals: () => ({ played: undefined, reviewed: undefined, top100: undefined, connected: undefined, likedPosts: undefined, ready: true }) }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' }, loading: false }) }));
vi.mock('@/components/courses/browse/usePlayedTile', () => ({ usePlayedTile: () => f.tile }));
vi.mock('@/hooks/useCourseMediaCounts', () => ({ useCourseMediaCounts: () => ({ data: { photos: f.counts, videos: f.videos, total: f.counts + f.videos } }) }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-face="" /> }));
vi.mock('@/integrations/supabase/client', () => {
  const builder = (table: string) => {
    const ops: any[] = []; const b: any = {};
    for (const op of ['select', 'eq', 'or', 'not', 'gte', 'order', 'range', 'in', 'limit']) b[op] = (...a: any[]) => { ops.push([op, ...a]); return b; };
    b.then = (r: any) => { f.calls.push({ table, ops }); return Promise.resolve({ data: [], error: null }).then(r); };
    return b;
  };
  return { supabase: { from: builder, rpc: (name: string, args: any) => { f.calls.push({ rpc: name, args }); return Promise.resolve({ data: [], error: null }); } } };
});
vi.mock('@/components/courses/browse/usePlayedRounds', async () => {
  const real = await vi.importActual<any>('@/components/courses/browse/usePlayedRounds');
  return { ...real, usePlayedRounds: () => f.hook };
});
import { WhoPlayingSection, groupActivity } from '@/components/courses/browse/WhoPlayingSection';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NEW_TAG_STYLE } from '@/components/courses/browse/RegionRails';
import { PlayedTile } from '@/components/courses/browse/PlayedTile';
import { buildRails, cardSummary, pickCardBackground, readSeen, type HomePlace, type PlacedCourse } from '@/components/courses/browse/playedRings';

const UKI = 'Britain & Ireland';
const c = (id: string, o: Partial<PlacedCourse & { name: string }>): PlacedCourse & { name: string; imageUrl: null } => ({ id, region: null, subCountry: null, country: UKI, continent: 'Europe', lat: null, lng: null, name: `${id} Golf Club`, imageUrl: null, ...o });
const home: HomePlace = { lat: null, lng: null, region: 'Kent', subCountry: 'England', country: UKI, continent: 'Europe' };
const round = (id: string, course: string, user: string, gross: number, date = '2026-11-10', name: string | null = `${user} Smith`) => ({ whs_score_id: id, course_id: course, course_name: null, play_date: date, user_id: user, display_name: name, profile_photo_url: null, gross_score: gross, course_par: 72, total_count: 0 });
const post = (id: string, course: string | null, user: string, at = '2026-11-11T10:00:00Z', tagged: string[] = [], actor = 'user') => ({ id, user_id: user, actor_type: actor, created_at: at, course_id: course, tagged_course_ids: tagged });
const review = (id: string, course: string, user: string, at = '2026-11-12T10:00:00Z', rating = 9.2, text = 'Greens quick and true.') => ({ id, course_id: course, user_id: user, rating, review: text, created_at: at });
const q = (data: unknown) => ({ data, isFetched: true, isError: false });
function setHook(o: { rounds?: any[]; posts?: any[]; reviews?: any[]; courses: ReturnType<typeof c>[]; faces?: Map<string, any>; ratings?: Map<string, number | null> }) {
  f.hook = { rounds: q(o.rounds ?? []), posts: q(o.posts ?? []), reviews: q(o.reviews ?? []), faces: q(o.faces ?? new Map()), ratings: q(o.ratings ?? new Map()), memberIds: [], unplayedIds: [],
    courses: q(new Map(o.courses.map((x) => [x.id, x]))), ids: o.courses.map((x) => x.id), home, homeReady: true };
}
const mount = () => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WhoPlayingSection /></MemoryRouter></QueryClientProvider>);
beforeEach(() => { window.localStorage.clear(); f.counts = 0; f.videos = 0; f.tile = { holes: [], photos: [], hardestHole: null, ready: true }; f.calls = []; });
afterEach(cleanup);


const kentA = c('kenta', { region: 'Kent', subCountry: 'England' });
const kentB = c('kentb', { region: 'Kent', subCountry: 'England' });
const surrey = c('surrey', { region: 'Surrey', subCountry: 'England' });
const fife = c('fife', { region: 'Fife', subCountry: 'Scotland' });
const spain = c('spain', { region: 'Andalusia', subCountry: 'Spain', country: 'Continental Europe' });
const all = [kentA, kentB, surrey, fife, spain];
const g = (id: string, activity: number, date = '2026-11-10') => ({ courseId: id, activity, latestDate: date, latestKey: `round:${id}`, keys: [`round:${id}`] });
const rails = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-region-rail]')];
const cardIds = (rail: HTMLElement) => [...rail.querySelectorAll('[data-rail-card]')].map((e) => e.getAttribute('data-rail-course'));

describe('Brief 78 (a) rail order and visibility', () => {
  it('runs For you, county, nation, rest, abroad', () => {
    setHook({ rounds: [round('1', 'kenta', 'ann', 70), round('2', 'surrey', 'bob', 75), round('3', 'fife', 'cy', 80), round('4', 'spain', 'di', 72)], courses: all });
    const { container } = mount();
    expect(rails(container).map((r) => r.getAttribute('data-region-rail'))).toEqual(['featured', 'county', 'home', 'rest', 'abroad']);
    expect(rails(container).map((r) => r.querySelector('h2')?.textContent)).toEqual(['Picked for you', 'Your county', 'Around the country', 'The rest of GB&I', 'Abroad']);
    expect(container.querySelector('[data-played-subline]')?.textContent).toBe('The last 30 days, nearest first.');
    expect(container.querySelector('[role="tab"]')).toBeNull();
  });
  it('hides empty rails', () => {
    setHook({ rounds: [round('1', 'kenta', 'ann', 70), round('4', 'spain', 'di', 72)], courses: all });
    const { container } = mount();
    expect(rails(container).map((r) => r.getAttribute('data-region-rail'))).toEqual(['featured', 'county', 'abroad']);
  });
  it('no home place: no county rail', () => {
    const rs = buildRails(all, [g('kenta', 1), g('fife', 1)], new Set(), null, { county: true, seen: {} });
    expect(rs.map((r) => r.kind)).toEqual(['rest']);
  });
});

describe('Brief 78 (b) one area rail per course', () => {
  it('each active course sits in exactly one area rail', () => {
    const rs = buildRails(all, all.map((x, i) => g(x.id, i + 1)), new Set(), home, { county: true, seen: {} });
    const ids = rs.flatMap((r) => r.courseIds);
    expect([...ids].sort()).toEqual(all.map((x) => x.id).sort());
    expect(new Set(ids).size).toBe(ids.length);
    expect(rs.find((r) => r.kind === 'home')!.courseIds).toEqual(['surrey']);
  });
});

describe('Brief 78 (c) unseen first from the load snapshot', () => {
  it('orders unseen courses first, then busiest', () => {
    const seen = { kentb: ['round:kentb'] };
    const rs = buildRails(all, [g('kentb', 9), g('kenta', 1)], new Set(), home, { county: true, seen });
    expect(rs[0].courseIds).toEqual(['kenta', 'kentb']);
    expect(buildRails(all, [g('kentb', 9), g('kenta', 1)], new Set(), home, { county: true, seen: {} })[0].courseIds).toEqual(['kentb', 'kenta']);
  });
});

describe('Brief 78 (d) opening a sheet marks seen', () => {
  it('drops NEW without moving the card', () => {
    setHook({ rounds: [round('1', 'kenta', 'ann', 70, '2026-11-10'), round('2', 'kentb', 'bob', 75, '2026-11-09'), round('3', 'kentb', 'cy', 75, '2026-11-08')], courses: all });
    const { container } = mount();
    expect(readSeen('me')).toEqual({});
    const county = () => container.querySelector<HTMLElement>('[data-region-rail="county"]')!;
    expect(cardIds(county())).toEqual(['kentb', 'kenta']);
    const card = () => county().querySelector<HTMLElement>('[data-rail-course="kenta"]')!;
    expect(card().querySelector('[data-rail-new]')).not.toBeNull();
    fireEvent.click(card());
    expect(readSeen('me')?.kenta).toEqual(['round:1']);
    expect(card().querySelector('[data-rail-new]')).toBeNull();
    expect(cardIds(county())).toEqual(['kentb', 'kenta']);
  });
});

describe('Brief 78 (e) card lead and footer', () => {
  const rows = (n: number) => Array.from({ length: n }, () => ({}));
  it('3 rounds, 1 review, 4 posts', () => {
    expect(cardSummary({ rows: rows(3), reviews: rows(1), posts: 4 })).toEqual({ chip: '3 rounds', lead: 'rounds', footer: '+1 round \u00B7 1 review \u00B7 4 posts' });
  });
  it('1 round, 2 posts', () => {
    expect(cardSummary({ rows: rows(1), reviews: [], posts: 2 })).toEqual({ chip: '1 round', lead: 'rounds', footer: '2 posts' });
  });
  it('review only', () => {
    expect(cardSummary({ rows: [], reviews: rows(1), posts: 0 })).toEqual({ chip: '1 review', lead: 'review', footer: null });
  });
  it('posts only', () => {
    expect(cardSummary({ rows: [], reviews: [], posts: 3 })).toEqual({ chip: '3 posts', lead: 'posts', footer: null });
  });
});

describe('Brief 78 (f) background order', () => {
  const since = '2026-11-01T00:00:00Z';
  const m = (id: string, type: string, user: string, at: string, actor = 'personal') => ({ id, media_type: type, post_user_id: user, post_actor_type: actor, post_created_at: at });
  const named = new Set(['ann']);
  it('1: the newest by a named golfer', () => {
    expect(pickCardBackground([m('v', 'video', 'zed', '2026-11-20'), m('a1', 'image', 'ann', '2026-11-10'), m('a2', 'image', 'ann', '2026-11-12')], named, since)?.id).toBe('a2');
  });
  it('2: else the newest member video', () => {
    expect(pickCardBackground([m('p', 'image', 'zed', '2026-11-20'), m('v1', 'video', 'zed', '2026-11-10'), m('v2', 'video', 'yan', '2026-11-11'), m('old', 'image', 'ann', '2026-10-01')], named, since)?.id).toBe('v2');
  });
  it('3: else the newest member photo', () => {
    expect(pickCardBackground([m('p1', 'image', 'zed', '2026-11-05'), m('p2', 'image', 'yan', '2026-11-06'), m('b', 'video', 'biz', '2026-11-20', 'business')], named, since)?.id).toBe('p2');
  });
  it('4: else none, so the muted course image shows', () => {
    expect(pickCardBackground([m('old', 'video', 'ann', '2026-10-01')], named, since)).toBeNull();
  });
});

describe('Brief 78 (g) sheet tile', () => {
  it('shows the review card alongside rounds, rounds first', () => {
    const grp = { ...groupActivity([round('1', 'kenta', 'ann', 70)], [], [review('v1', 'kenta', 'bob')]), }[0];
    const { container } = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><PlayedTile group={grp} course={kentA as any} tile={f.tile} /></MemoryRouter></QueryClientProvider>);
    const row = container.querySelector('[data-tile-row]')!;
    const kids = [...row.children];
    const r = kids.findIndex((k) => k.hasAttribute('data-best-lately'));
    const v = kids.findIndex((k) => k.hasAttribute('data-latest-review'));
    expect(r).toBe(0);
    expect(v).toBe(1);
  });
});

describe('Brief 78 (h) NEW tag', () => {
  it('is dark glass with amber letters, never solid amber', () => {
    expect(NEW_TAG_STYLE.background).toBe('rgba(10,10,12,.6)');
    expect(String(NEW_TAG_STYLE.background)).not.toMatch(/F7931E/i);
    setHook({ rounds: [round('1', 'kenta', 'ann', 70)], courses: all });
    const { container } = mount();
    const tag = container.querySelector<HTMLElement>('[data-rail-new]')!;
    expect(tag.style.background).toBe('rgba(10, 10, 12, 0.6)');
    for (const el of container.querySelectorAll<HTMLElement>('[data-rail-card] *')) expect(el.style.background).not.toMatch(/247, 147, 30|#F7931E/i);
  });
});
