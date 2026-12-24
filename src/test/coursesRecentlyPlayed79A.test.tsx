/** Brief 79A: concrete activity, geography and recommendation rules. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const f = vi.hoisted(() => ({ photos: 1, videos: 0, reads: [] as string[][], fail: false, hook: null as any, near: false, media: [] as Record<string, unknown>[], mediaReads: [] as string[] }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' }, loading: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(['darren']), isLoading: false }) }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-face="" /> }));
vi.mock('@/hooks/useCourseMediaCounts', () => ({ useCourseMediaCounts: () => ({ data: { photos: f.photos, videos: f.videos } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'me' } }) }));
vi.mock('@/components/courses/browse/useNewestCourseMedia', async (original) => ({ ...await original<typeof import('@/components/courses/browse/useNewestCourseMedia')>(), useNearViewport: () => [null, f.near] }));
vi.mock('@/components/courses/browse/usePlayedRounds', async (original) => ({ ...await original<typeof import('@/components/courses/browse/usePlayedRounds')>(), usePlayedRounds: () => f.hook }));
vi.mock('@/components/courses/browse/useFeaturedSignals', async (original) => ({ ...await original<typeof import('@/components/courses/browse/useFeaturedSignals')>(), useFeaturedSignals: () => ({ ready: true }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: async (_name: string, params: { p_course_id: string }) => { f.mediaReads.push(params.p_course_id); return { data: f.media, error: null }; }, from: () => {
  let requested: string[] = [];
  const b: any = { select: () => b, eq: () => b, in: (_field: string, values: string[]) => { requested = values; f.reads.push(values); return b; } };
  b.then = (resolve: any) => Promise.resolve({ data: requested.map((course_id) => ({ course_id, top100_lists: { slug: 'global', is_active: true } })), error: f.fail ? new Error('Affinity unavailable') : null }).then(resolve);
  return b;
} } }));
import { PlayedCard } from '@/components/courses/browse/RegionRails';
import { groupActivity, WhoPlayingSection } from '@/components/courses/browse/WhoPlayingSection';
import { distanceMiles, featuredScore, NO_SIGNALS, playedCardLocation, proximityScore, type FeaturedSignals } from '@/components/courses/browse/playedRings';
import { fetchTop100AffinityCount } from '@/components/courses/browse/useFeaturedSignals';
import { WhoPlayingShell } from '@/components/courses/browse/sectionShells';
import type { PlayedCourse, PlayedRoundRow } from '@/components/courses/browse/usePlayedRounds';
const course: PlayedCourse = { id: 'c', name: 'Etchinghill Golf Club', imageUrl: null, region: 'Kent', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null };
const round = (id = 'r', gross = 85, par: number | null = 74, at = '2026-12-01'): PlayedRoundRow => ({ whs_score_id: id, course_id: 'c', course_name: null, play_date: at, user_id: 'darren', display_name: 'Darren Goff', profile_photo_url: null, gross_score: gross, course_par: par, total_count: 1 });
const review = { id: 'v', course_id: 'c', user_id: 'simon', rating: 9, review: 'Review text must stay in the sheet.', created_at: '2026-12-01T12:00:00Z' };
const post = { id: 'p', course_id: 'c', user_id: 'billy', actor_type: 'personal', tagged_course_ids: [], created_at: '2026-12-01T13:00:00Z' };
const faces = new Map([['simon', { displayName: 'Simon Savage', username: null, photoUrl: null }], ['billy', { displayName: 'Billy Drummond', username: null, photoUrl: null }]]);
const groups = (rows: PlayedRoundRow[] = [], reviews = [] as typeof review[], posts = [] as typeof post[]) => groupActivity(rows, posts, reviews, faces)[0];
function mount(group = groups([round()]), c = course) {
  const onOpen = vi.fn();
  const v = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><PlayedCard group={group} course={c} homeCountry="England" autoplayGroup="79a" onOpen={onOpen} /></MemoryRouter></QueryClientProvider>);
  return { ...v, onOpen };
}
beforeEach(() => { window.localStorage.clear(); f.photos = 1; f.videos = 0; f.reads = []; f.fail = false; f.near = false; f.media = []; f.mediaReads = []; });
afterEach(cleanup);
// Brief 206 §1.1: the head is gone; the For you chip says it.
it('the section carries no Recently played / Picked for you head and no lead', () => {
  const q = (data: unknown) => ({ data, isFetched: true, isError: false });
  f.hook = { rounds: q([round()]), posts: q([]), reviews: q([]), faces: q(new Map()), ids: ['c'], courses: q(new Map([['c', course]])), home: course, homeReady: true };
  const { container } = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WhoPlayingSection /></MemoryRouter></QueryClientProvider>);
  expect(container.querySelector('[data-whats-been-played] [data-ov48-head], [data-whats-been-played] h2')).toBeNull();
  expect(container.querySelector('[data-whats-been-played]')?.firstElementChild).toHaveAttribute('role', 'tablist');
  expect(container.querySelector('[data-ct118-lead]')).toBeNull();
});
function railFixture(abroad = false) {
  const featured = Array.from({ length: 15 }, (_, i) => ({ ...course, id: `featured${i}`, region: i < 2 ? 'Kent' : 'Hertfordshire' }));
  const lower = [{ ...course, id: 'county' }, { ...course, id: 'nation', region: 'Surrey' }, { ...course, id: 'rest', region: 'Co. Cork', subCountry: 'Ireland' }];
  if (abroad) lower.forEach((c) => { c.country = 'Spain'; });
  const all = [...featured, ...lower];
  const rows = all.map((c, i) => ({ ...round(`r${i}`, 85, 74, `2026-12-${i === 0 || (abroad && c.id === 'rest') ? '01' : '02'}`), course_id: c.id, user_id: i < 15 ? 'me' : 'darren' }));
  // featured0's played signal outranks the busier county course when Kent is selected.
  rows.push({ ...round('county-extra1'), course_id: 'county' }, { ...round('county-extra2'), course_id: 'county' });
  const q = (data: unknown) => ({ data, isFetched: true, isError: false });
  f.hook = { rounds: q(rows), posts: q([]), reviews: q([]), faces: q(new Map()), ids: all.map((c) => c.id), courses: q(new Map(all.map((c) => [c.id, c]))), home: course, homeReady: true };
  return render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WhoPlayingSection /></MemoryRouter></QueryClientProvider>);
}
const idsIn = (container: HTMLElement, kind: string) => [...container.querySelectorAll(`[data-region-rail="${kind}"] [data-rail-course]`)].map((card) => card.getAttribute('data-rail-course'));
const lowerIds = (container: HTMLElement) => [...container.querySelectorAll('[data-region-rail]:not([data-region-rail="featured"])')].map((rail) => ({ kind: rail.getAttribute('data-region-rail'), ids: [...rail.querySelectorAll('[data-rail-course]')].map((card) => card.getAttribute('data-rail-course')) }));
describe('79A ruled rails and shell', () => {
  it('For you is the first pill and the default on every mount', () => {
    const { container, getByRole, unmount } = railFixture();
    expect(container.querySelector('[role="tab"]')).toHaveTextContent('For you');
    expect(getByRole('tab', { name: 'For you' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(getByRole('tab', { name: 'Kent' })); unmount();
    const next = railFixture();
    expect(next.getByRole('tab', { name: 'For you' })).toHaveAttribute('aria-selected', 'true');
  });
  it('an area pill filters only its courses in featured-score order, not busiest first', () => {
    const { container, getByRole } = railFixture();
    fireEvent.click(getByRole('tab', { name: 'Kent' }));
    expect(idsIn(container, 'featured')).toEqual(['featured1', 'featured0', 'county']);
  });
  it('initial For you courses never appear in any lower rail', () => {
    const { container } = railFixture(true);
    const top = idsIn(container, 'featured');
    expect(top).toHaveLength(15);
    const lower = lowerIds(container).flatMap((rail) => rail.ids);
    expect(idsIn(container, 'abroad')).toHaveLength(3);
    expect(lower).toHaveLength(3);
    expect(lower.filter((id) => top.includes(id))).toEqual([]);
  });
  it('lower rail membership and order are identical before and after a pill tap', () => {
    const { container, getByRole } = railFixture();
    const before = lowerIds(container);
    fireEvent.click(getByRole('tab', { name: 'Kent' }));
    expect(lowerIds(container)).toEqual(before);
    fireEvent.click(getByRole('tab', { name: 'England' }));
    expect(lowerIds(container)).toEqual(before);
  });
  it('shell reserves one pill-bone row and one card rail', () => {
    const { container } = render(<WhoPlayingShell />);
    expect(container.querySelectorAll('[data-who-shell-pills]')).toHaveLength(1);
    expect(container.querySelector('[data-who-shell-pills]')?.children.length).toBe(5);
    expect(container.querySelectorAll('[data-who-shell-rail]')).toHaveLength(1);
  });
  it('background promotion excludes current For you while retaining the original exclusion snapshot', () => {
    const v = railFixture(true);
    expect(idsIn(v.container, 'abroad')).toEqual(['county', 'nation', 'rest']);
    f.hook = { ...f.hook, rounds: { ...f.hook.rounds, data: [...f.hook.rounds.data, { ...round('promoted'), course_id: 'county', user_id: 'me' }] } };
    v.rerender(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WhoPlayingSection /></MemoryRouter></QueryClientProvider>);
    expect(idsIn(v.container, 'featured')).toContain('county');
    const lower = lowerIds(v.container).flatMap((rail) => rail.ids);
    expect(lower).toEqual(['nation', 'rest']);
    expect(lower.some((id) => idsIn(v.container, 'featured').includes(id))).toBe(false);
    expect(lower.some((id) => id?.startsWith('featured'))).toBe(false);
  });
  it('background activity refreshes lower cards without replacing their load-time seen ordering', () => {
    const v = railFixture(true);
    const before = lowerIds(v.container);
    f.hook = { ...f.hook, rounds: { ...f.hook.rounds, data: [...f.hook.rounds.data, { ...round('fresh-lower', 79, 72, '2026-12-03'), course_id: 'nation' }] } };
    v.rerender(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WhoPlayingSection /></MemoryRouter></QueryClientProvider>);
    expect(lowerIds(v.container)).toEqual(before);
    expect(v.container.querySelector('[data-region-rail="abroad"] [data-rail-course="nation"] [data-card-stat="round"] em')).toHaveTextContent('79');
  });
});
describe('79A card activity', () => {
  it('uses one latest round, actual gross and known to-par', () => {
    const { container } = mount(groups([round(), round('older', 70, 72, '2026-11-30')]));
    expect(container.querySelectorAll('[data-card-stat="round"]')).toHaveLength(1);
    expect(container.querySelector('[data-card-stat="round"] em')).toHaveTextContent('85');
    expect(container.querySelector('[data-card-stat="round"]')?.textContent).toBe('85 gross · +11');
    expect(container.querySelectorAll('[data-card-golfer]')).toHaveLength(1);
    expect(container.querySelector('[data-card-golfer]')).toHaveTextContent('Darren Goff');
  });
  it('omits to-par when course par is unknown', () => {
    const { container } = mount(groups([round('r', 85, null)]));
    expect(container.querySelector('[data-card-stat="round"] em')).toHaveTextContent('85');
    expect(container.querySelector('[data-card-stat="round"]')?.textContent).toBe('85 gross');
  });
  // Brief 206 §2.8e: the rating is a figure on the right of the golfer row, over RATED.
  it('review rating is the Rated stat line with no quote or round line', () => {
    const { container } = mount(groups([], [review]));
    expect(container.querySelector('[data-card-rated-line]')).toBeNull();
    expect(container.querySelector('[data-card-stat="review"]')?.textContent).toBe('Rated 9.0/10');
    expect(container.querySelector('[data-card-golfer]')).toHaveTextContent('Simon Savage');
    expect(container.querySelector('[data-card-stat="round"], [data-card-quote], [data-card-footer], [data-activity-stat]')).toBeNull();
    expect(container.textContent).not.toContain(review.review);
  });
  // Brief 206 §2.8e: video and photo counts are figures; singular at 1.
  it('posts show the latest poster and the media count stat line', () => {
    f.videos = 1; f.photos = 15;
    const { container } = mount(groups([], [], [post]));
    expect(container.querySelector('[data-card-golfer]')).toHaveTextContent('Billy Drummond');
    expect(container.querySelector('[data-activity-stat]')?.textContent).toBe('1 video · 15 photos');
  });
  it('round wins over one review and four posts on a three-round course', () => {
    const { container } = mount(groups([round('1'), round('2'), round('3')], [review], Array.from({ length: 4 }, (_, i) => ({ ...post, id: `p${i}` }))));
    expect(container.querySelector('[data-rail-card]')).toHaveAttribute('data-card-lead', 'rounds');
    expect(container.querySelector('[data-rail-count]')).toHaveTextContent('3 rounds');
    expect(container.querySelectorAll('[data-card-stat="round"]')).toHaveLength(1);
    expect(container.querySelector('[data-card-stat="review"], [data-activity-stat], [data-card-footer]')).toBeNull();
  });
  it.each(['rounds', 'review', 'posts'])('count chip names %s activity, not a bare figure', (kind) => {
    const group = kind === 'rounds' ? groups([round()]) : kind === 'review' ? groups([], [review]) : groups([], [], [post]);
    const { container } = mount(group);
    expect(container.querySelector('[data-rail-count]')).toHaveTextContent(kind === 'rounds' ? '1 round' : kind === 'review' ? '1 review' : '1 post');
  });
  it('retains the typical name source and canonical badge without claiming browser name fit', () => {
    const { container } = mount();
    const name = container.querySelector('.pro-inline-name');
    expect(name?.querySelector('.pro-inline-text')).toHaveTextContent('Darren Goff');
    expect(name?.querySelector('svg.verified-badge')).not.toBeNull();
    expect(name?.parentElement?.closest('[data-card-golfer]')).not.toBeNull();
  });
  it('card tap retains the existing sheet callback', () => {
    const { container, onOpen } = mount();
    const card = container.querySelector('[data-rail-card]');
    if (!card) throw new Error('Card missing');
    fireEvent.click(card); expect(onOpen).toHaveBeenCalledOnce();
  });
});
describe('79A Stage 5 displayed media', () => {
  const image = (owner: string, url: string) => ({ media_type: 'image', media_url: url, post_user_id: owner, post_actor_type: 'personal', post_created_at: new Date().toISOString(), width: 100, height: 150 });
  const card = (group: ReturnType<typeof groups>, client: QueryClient) => <QueryClientProvider client={client}><MemoryRouter><PlayedCard group={group} course={course} homeCountry="England" autoplayGroup="79a" onOpen={() => {}} /></MemoryRouter></QueryClientProvider>;
  // Brief 207 §3.1: the rows still refresh through the one key; the painted picture is pinned for the visit.
  it.each(['rounds', 'review', 'posts'])('same-course displayed %s owner change refreshes the rows through the existing query key and keeps the painted picture', async (kind) => {
    f.near = true;
    const before = kind === 'rounds' ? groups([round()]) : kind === 'review' ? groups([], [review]) : groups([], [], [post]);
    const beforeOwner = kind === 'rounds' ? 'darren' : kind === 'review' ? 'simon' : 'billy';
    f.media = [image(beforeOwner, '/before.jpg')];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const v = render(card(before, client));
    await waitFor(() => expect(v.container.querySelector('[data-rail-media] img')).toHaveAttribute('src', '/before.jpg'));
    f.media = [image(beforeOwner, '/before.jpg'), image('new-owner', '/after.jpg')];
    const after = kind === 'rounds' ? groups([{ ...round(), user_id: 'new-owner' }]) : kind === 'review' ? groups([], [{ ...review, user_id: 'new-owner' }]) : groups([], [], [{ ...post, user_id: 'new-owner' }]);
    v.rerender(card(after, client));
    await waitFor(() => expect(f.mediaReads).toEqual(['c', 'c']));
    await waitFor(() => expect(client.isFetching()).toBe(0));
    expect(v.container.querySelector('[data-rail-media] img')).toHaveAttribute('src', '/before.jpg');
    expect(client.getQueryCache().getAll().filter((q) => q.queryKey[0] === 'course-card-media').map((q) => q.queryKey)).toEqual([['course-card-media', 'c', 'me', 'personal', 'me']]);
  });
  it('a new displayed round refreshes rows but undisplayed activity reuses the cache; the painted picture stays', async () => {
    f.near = true;
    f.media = [image('darren', '/before.jpg')];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const v = render(card(groups([round()]), client));
    await waitFor(() => expect(v.container.querySelector('[data-rail-media] img')).toHaveAttribute('src', '/before.jpg'));
    v.rerender(card(groups([round()], [review], [post]), client));
    expect(f.mediaReads).toEqual(['c']);
    f.media = [image('darren', '/new-round.jpg')];
    v.rerender(card(groups([round('new-round', 79, 72, '2026-12-03'), round()], [review], [post]), client));
    await waitFor(() => expect(f.mediaReads).toEqual(['c', 'c']));
    await waitFor(() => expect(client.isFetching()).toBe(0));
    expect(v.container.querySelector('[data-rail-media] img')).toHaveAttribute('src', '/before.jpg');
  });
});
describe('79A geography', () => {
  it.each([
    [{ region: 'Kent' }, 'Kent'],
    [{ region: 'Co. Cork', subCountry: 'Ireland' }, 'Co. Cork, Ireland'],
    [{ region: null, subCountry: 'Ireland' }, 'Ireland'],
    [{ region: 'California', subCountry: 'United States' }, 'California, USA'],
    [{ region: 'California', subCountry: 'United States of America' }, 'California, USA'],
    [{ region: 'California', subCountry: 'USA' }, 'California, USA'],
  ])('formats %j as %s', (patch, expected) => expect(playedCardLocation({ ...course, ...patch }, 'England')).toBe(expected));
  it('course name and location have nonempty fallbacks', () => {
    const { container } = mount(groups([round()]), { ...course, name: 'Golf Club', region: null, subCountry: null, country: null });
    expect(container.querySelector('[data-card-name]')?.textContent?.trim().length).toBeGreaterThan(0);
    expect(container.querySelector('[data-card-location]')?.textContent?.trim().length).toBeGreaterThan(0);
  });
});
const g = { courseId: 'c', activity: 1, latestDate: '2026-12-01', latestKey: 'round:r', keys: ['round:r'] };
const seen = { c: ['round:r'] };
const score = (s: Partial<FeaturedSignals>) => featuredScore(g, { ...NO_SIGNALS, ...s }, seen);
const origin = { lat: 0, lng: 0 };
const point = (miles: number) => ({ lat: miles / 3958.7613 * 180 / Math.PI, lng: 0 });
describe('79A recommendation scoring', () => {
  it.each([[0, 8], [15, 8], [16, 5], [40, 5], [41, 2], [100, 2], [101, 0]])('%s miles scores +%s', (miles, expected) => {
    expect(distanceMiles(origin, point(miles))).toBeCloseTo(miles, 8);
    expect(proximityScore(origin, point(miles))).toBe(expected);
    expect(score({ home: { ...course, ...origin }, coursePlaces: new Map([['c', { ...course, ...point(miles) }]]) })).toBe(expected);
  });
  it('either point missing coordinates scores zero', () => {
    expect(distanceMiles({ lat: null, lng: 0 }, origin)).toBeNull();
    expect(proximityScore({ lat: 0, lng: null }, origin)).toBe(0);
    expect(proximityScore(origin, null)).toBe(0);
    expect(proximityScore(null, origin)).toBe(0);
  });
  it('following and connected use the higher score, never their sum', () => {
    expect(score({ connectedIds: new Set(['c']) })).toBe(5);
    expect(score({ followingIds: new Set(['c']) })).toBe(8);
    expect(score({ connectedIds: new Set(['c']), followingIds: new Set(['c']) })).toBe(8);
  });
  it.each([[0, 4], [2, 7], [5, 12], [9, 12]])('active Top 100 affinity n=%s scores +%s', (n, expected) => {
    expect(score({ top100Ids: new Set(['c']), top100AffinityCount: n })).toBe(expected);
  });
  it('failed affinity read returns zero and retains base four points', async () => {
    f.fail = true;
    const n = await fetchTop100AffinityCount(['c']);
    expect(n).toBe(0);
    expect(score({ top100Ids: new Set(['c']), top100AffinityCount: n })).toBe(4);
  });
  it('affinity reads unique course ids in chunks of at most 200', async () => {
    const ids = Array.from({ length: 401 }, (_, i) => `c${String(i).padStart(3, '0')}`);
    expect(await fetchTop100AffinityCount([...ids, 'c000'])).toBe(401);
    expect(f.reads.map((chunk) => chunk.length)).toEqual([200, 200, 1]);
    expect(f.reads.flat()).toEqual(ids);
  });
});