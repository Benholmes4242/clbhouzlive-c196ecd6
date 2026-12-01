/** BRIEF_WHATS_BEEN_PLAYED_V3 §6. */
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
import { mediaLine } from '@/components/courses/browse/RegionRails';
import { buildRails, railHeading, type HomePlace, type PlacedCourse } from '@/components/courses/browse/playedRings';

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


const kentA = c('kenta', { region: 'Kent', subCountry: 'England', name: 'Knole Park Golf Club' });
const surrey = c('surrey', { region: 'Surrey', subCountry: 'England', name: 'Walton Heath Golf Club' });
const fife = c('fife', { region: 'Fife', subCountry: 'Scotland', name: 'Kingsbarns Golf Links' });
const kerry = c('kerry', { region: 'Kerry', subCountry: 'Ireland', name: 'Waterville Golf Links' });
const spain = c('spain', { region: 'Andalusia', subCountry: 'Spain', country: 'Continental Europe', name: 'Valderrama Golf Club' });
const faces = new Map([['tom', { displayName: 'Thomas Holmes', username: 'tom', photoUrl: null }], ['dan', { displayName: 'Danny Holmes', username: 'dan', photoUrl: null }]]);
const base = () => setHook({
  rounds: [round('1', 'kenta', 'ann', 71), round('2', 'kenta', 'bob', 76, '2026-11-09'), round('3', 'surrey', 'cy', 80, '2026-11-08'), round('4', 'surrey', 'dee', 78, '2026-11-07'), round('5', 'kerry', 'ed', 74)],
  reviews: [review('v1', 'fife', 'fi')],
  courses: [kentA, surrey, fife, kerry, spain], faces,
});

describe('V3 §3 rail cards', () => {
  it('media wording: both, one, none; no star', () => {
    expect(mediaLine(2, 5)).toBe('2 videos & 5 photos');
    expect(mediaLine(1, 1)).toBe('1 video & 1 photo');
    expect(mediaLine(0, 3)).toBe('3 photos');
    expect(mediaLine(4, 0)).toBe('4 videos');
    expect(mediaLine(0, 0)).toBeNull();
    base(); f.videos = 2; f.counts = 3;
    const { container } = mount();
    // Brief 78 §3: a review-only course leads with its review, not the media line.
    const fifeCard = container.querySelector('[data-rail-card][data-rail-course="fife"]') as HTMLElement;
    expect(fifeCard.getAttribute('data-card-lead')).toBe('review');
    expect(fifeCard.querySelector('[data-activity-stat]')).toBeNull();
    expect(container.querySelector('[data-region-rails]')?.textContent).not.toContain('\u2605');
  });
  it('no top-ups: no NOT PLAYED LATELY card', () => {
    base();
    const { container } = mount();
    expect(container.querySelector('[data-rail-card="not-played"]')).toBeNull();
    expect(container.textContent).not.toContain('NOT PLAYED LATELY');
  });
});

describe('V3 §4 one rest-of rail', () => {
  it('home nation, then one BEYOND rail for every other nation, then Abroad', () => {
    base();
    const { container } = mount();
    const rails = [...container.querySelectorAll('[data-region-rail]')] as HTMLElement[];
    expect(rails.map((r) => r.getAttribute('data-region-rail'))).toEqual(['featured', 'county', 'home', 'rest']);
    expect(rails[3].textContent).toContain('BEYOND ENGLAND');
    expect(rails[3].textContent).toContain('The rest of GB&I');
    expect(rails[3].querySelectorAll('[data-rail-card]')).toHaveLength(2);
    expect(rails[3].querySelector('[data-rail-see-all]')).toBeNull();
  });
  it('rest rail is capped at ten, busiest first, never See all; other groupings say Played lately', () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ ...c(`s${i}`, { subCountry: i % 2 ? 'Scotland' : 'Wales' }) }));
    const rails = buildRails(many, many.map((x, i) => ({ courseId: x.id, activity: i + 1, latestDate: '2026-11-10', latestKey: `round:${x.id}` })), new Set(), home);
    expect(rails.map((r) => r.kind)).toEqual(['rest']);
    expect(rails[0].courseIds).toHaveLength(10);
    expect(rails[0].courseIds[0]).toBe('s11');
    expect(railHeading('rest', 'Texas', 'Rest of World').title).toBe('Played lately');
  });
});

describe('V3 §5 page', () => {
  it('By region and Tough tracks are unmounted and out of the gate', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/components/courses/CoursesBrowsePage.tsx'), 'utf8');
    expect(src).not.toContain('<ByRegionSection');
    expect(src).not.toContain('<HardestSection');
    expect(src).not.toContain("'byRegion'");
    expect(src).not.toContain("'hardest'");
  });
});
