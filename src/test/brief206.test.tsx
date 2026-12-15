/** Brief 206: Courses page refit — one card size, a shorter run-in, a new section order. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const f = vi.hoisted(() => ({
  user: { id: 'me' } as { id: string } | null, photos: 0, videos: 0, hook: null as any, near: false, media: [] as Record<string, unknown>[],
  /** 'area' empties the top rail for any area chip; 'all' empties it for For you too. */
  empty: null as null | 'area' | 'all', total: 0, mounts: {} as Record<string, number>, unmounts: {} as Record<string, number>,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user, loading: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map([['pro', {}]]), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/ProLabel', () => ({ ProLabel: () => <span data-pro-label="" /> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: ({ size }: { size: number }) => <span data-face="" data-face-size={size} /> }));
vi.mock('@/hooks/useCourseMediaCounts', () => ({ useCourseMediaCounts: () => ({ data: { photos: f.photos, videos: f.videos } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'me' } }) }));
vi.mock('@/components/courses/browse/useNewestCourseMedia', async (original) => ({ ...await original<typeof import('@/components/courses/browse/useNewestCourseMedia')>(), useNearViewport: () => [null, f.near] }));
vi.mock('@/components/courses/browse/usePlayedRounds', async (original) => ({ ...await original<typeof import('@/components/courses/browse/usePlayedRounds')>(), usePlayedRounds: () => f.hook }));
vi.mock('@/components/courses/browse/useFeaturedSignals', async (original) => ({ ...await original<typeof import('@/components/courses/browse/useFeaturedSignals')>(), useFeaturedSignals: () => ({ ready: true }) }));
vi.mock('@/components/courses/browse/playedRings', async (original) => {
  const real = await original<typeof import('@/components/courses/browse/playedRings')>();
  return { ...real, featuredCourses: ((groups, signals, seen) => (f.empty === 'all' || (f.empty === 'area' && groups.length < f.total) ? [] : real.featuredCourses(groups, signals, seen))) as typeof real.featuredCourses };
});
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: async () => ({ data: f.media, error: null }), from: () => {
  const b: any = { select: () => b, eq: () => b, in: () => b };
  b.then = (resolve: any) => Promise.resolve({ data: [], error: null }).then(resolve);
  return b;
} } }));
// The page's other sections: stand-ins that record their own mounts, so order and remounts are observable.
function stub(id: string) {
  return function Stub() {
    React.useEffect(() => { f.mounts[id] = (f.mounts[id] ?? 0) + 1; return () => { f.unmounts[id] = (f.unmounts[id] ?? 0) + 1; }; }, []);
    return <section data-page-section={id} />;
  };
}
vi.mock('@/components/courses/browse/ClbhouzTenSection', () => ({ ClbhouzTenSection: stub('clbhouzTen') }));
vi.mock('@/components/courses/browse/LatestHolesSection', () => ({ LatestHolesSection: stub('latestHoles'), LATEST_HOLE_W: 220, LATEST_HOLE_H: 293 }));
vi.mock('@/components/courses/browse/LatestReviewsSection', () => ({ LatestReviewsSection: stub('latestReviews') }));
vi.mock('@/components/courses/StatBrowse', () => ({ default: stub('list') }));
vi.mock('@/components/courses/useBrowseReviews', () => ({ useBrowseReviews: () => ({ pool: [], isLoading: false, isPending: false }) }));
vi.mock('@/components/courses/browse/useOpenLatestReview', () => ({ useOpenLatestReview: () => () => {} }));
vi.mock('@/components/courses/useStatBrowse', () => ({ useCourseBrowseTruth: () => ({ isFetched: true }) }));
vi.mock('@/components/courses/browse/useLatestReviewEngagement', () => ({ useLatestReviewEngagement: () => ({ engagement: undefined, commentsId: null, closeComments: () => {} }) }));
vi.mock('@/features/comments-v2/LazyCommentsSheetV2', () => ({ LazyCommentsSheetV2: () => null }));

import CoursesBrowsePage from '@/components/courses/CoursesBrowsePage';
import { mediaFigures, PlayedCard, PLAYED_CARD_FADE, playedCardBox } from '@/components/courses/browse/RegionRails';
import { emptyChipLine, groupActivity, WhoPlayingSection } from '@/components/courses/browse/WhoPlayingSection';
import { ClbhouzTenShell, WhoPlayingShell } from '@/components/courses/browse/sectionShells';
import { chartCardSize } from '@/components/courses/browse/clbhouzTenRules';
import type { PlayedCourse, PlayedRoundRow } from '@/components/courses/browse/usePlayedRounds';

const course: PlayedCourse = { id: 'c', name: 'Worplesdon Golf Club', imageUrl: null, region: 'Surrey', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null };
const round = (id = 'r', gross: number | null = 82, par: number | null = 71, at = '2026-12-01', user = 'ben'): PlayedRoundRow => ({ whs_score_id: id, course_id: 'c', course_name: null, play_date: at, user_id: user, display_name: 'Benjamin Holmes', profile_photo_url: null, gross_score: gross as number, course_par: par, total_count: 1 });
const review = { id: 'v', course_id: 'c', user_id: 'simon', rating: 8.5, review: 'Stays in the sheet.', created_at: '2026-12-01T12:00:00Z' };
const post = { id: 'p', course_id: 'c', user_id: 'billy', actor_type: 'personal', tagged_course_ids: [], created_at: '2026-12-01T13:00:00Z' };
const faces = new Map([['simon', { displayName: 'Simon Savage', username: null, photoUrl: null }], ['billy', { displayName: 'Billy Drummond', username: null, photoUrl: null }]]);
const group = (rows: PlayedRoundRow[] = [], reviews = [] as typeof review[], posts = [] as typeof post[]) => groupActivity(rows, posts, reviews, faces)[0];
const wrap = (node: React.ReactNode, client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) => <QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>;
const mountCard = (g = group([round()]), size?: { width: number; height: number }, c = course) => render(wrap(<PlayedCard group={g} course={c} homeCountry="England" autoplayGroup="206" onOpen={() => {}} size={size} />));
const q = (data: unknown, done = true) => ({ data, isFetched: done, isError: false });
/** Fifteen home courses (the For you set) plus three abroad, as the 79A fixture. */
function fixture({ abroad = true, settled = true } = {}) {
  const featured = Array.from({ length: 15 }, (_, i) => ({ ...course, id: `featured${i}`, region: i < 2 ? 'Kent' : 'Surrey' }));
  const lower = ['a', 'b', 'c2'].map((id) => ({ ...course, id, region: 'Algarve', subCountry: null as unknown as string, country: abroad ? 'Portugal' : course.country, continent: 'Europe' }));
  const all = [...featured, ...lower];
  const rows = all.map((c, i) => ({ ...round(`r${i}`, 82, 71, '2026-12-02', i < 15 ? 'me' : 'ben'), course_id: c.id }));
  f.total = all.length;
  f.hook = { rounds: q(settled ? rows : undefined, settled), posts: q([]), reviews: q([]), faces: q(new Map()), ids: all.map((c) => c.id), courses: q(new Map(all.map((c) => [c.id, c]))), home: { ...course, region: 'Kent' }, homeReady: true };
}
const order = (root: ParentNode) => [...root.querySelectorAll('[data-whats-been-played], [data-who-shell], [data-page-section], [data-further-afield]')]
  .map((el) => el.getAttribute('data-page-section') ?? (el.hasAttribute('data-further-afield') ? 'furtherAfield' : el.hasAttribute('data-who-shell') ? 'pickedShell' : 'picked'));
const width = (px: number) => Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: px });
const css = readFileSync('src/index.css', 'utf8');
const tabCss = readFileSync('src/components/courses/browse/coursesTab118.css', 'utf8');
const rule = (selector: string) => { const at = css.indexOf(`${selector} {`); if (at < 0) throw new Error(`No rule ${selector}`); return css.slice(at, css.indexOf('}', at)); };

beforeEach(() => { window.localStorage.clear(); f.user = { id: 'me' }; f.photos = 0; f.videos = 0; f.near = false; f.media = []; f.empty = null; f.mounts = {}; f.unmounts = {}; width(430); });
afterEach(cleanup);

describe('§1 shorter run-in', () => {
  it('renders no Recently played / Picked for you heading; the chips come first in the section', () => {
    fixture();
    const { container } = render(wrap(<WhoPlayingSection />));
    const picked = container.querySelector('[data-whats-been-played]') as HTMLElement;
    expect(picked.querySelector('h2, [data-ov48-head], .ov48-kicker')).toBeNull();
    expect(picked.textContent).not.toMatch(/Recently played|Picked for you/i);
    expect(picked.firstElementChild?.getAttribute('role')).toBe('tablist');
    expect(picked.querySelector('[role="tab"]')).toHaveTextContent('For you');
    expect((picked.firstElementChild as HTMLElement).style.marginTop).toBe('');
  });
  it('the played block and its shell lead 16px under the switch; other sections keep 34px', () => {
    fixture();
    const { container } = render(wrap(<WhoPlayingSection />));
    expect(container.querySelector('[data-whats-been-played]')).toHaveClass('ct118-section', 'played206-lead');
    expect(container.querySelector('[data-further-afield]')).toHaveClass('ct118-section');
    expect(container.querySelector('[data-further-afield]')).not.toHaveClass('played206-lead');
    expect(render(<WhoPlayingShell />).container.querySelector('[data-who-shell]')).toHaveClass('ct118-section', 'played206-lead');
    expect(tabCss).toContain('.ct118-section.played206-lead { margin-top:16px; }');
    expect(tabCss).toContain('.ct118-section { margin-top:34px;');
  });
  it('the Picked for you rail sits 14px under the chips', () => {
    fixture();
    const { container } = render(wrap(<WhoPlayingSection />));
    const rail = container.querySelector('[data-region-rail="featured"]') as HTMLElement;
    expect(rail.style.paddingTop).toBe('0px');
    expect((rail.querySelector('[data-played-rail]') as HTMLElement).style.marginTop).toBe('14px');
  });
});

describe('§3 section order', () => {
  it('signed in: Picked for you → clbhouz Ten → Latest holes → Further afield → Latest reviews → list', () => {
    fixture();
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    const page = container.querySelector('[data-courses-fallback]')?.nextElementSibling ?? container;
    expect(order(page)).toEqual(['picked', 'clbhouzTen', 'latestHoles', 'furtherAfield', 'latestReviews', 'list']);
    expect(container.querySelectorAll('[data-whats-been-played] [data-region-rail="featured"] [data-rail-card]').length).toBe(15);
    expect(container.querySelectorAll('[data-further-afield] [data-region-rail="abroad"] [data-rail-card]').length).toBe(3);
    expect(container.querySelector('[data-whats-been-played] [data-region-rail="abroad"]')).toBeNull();
    expect(container.querySelector('[data-further-afield] h2')).toHaveTextContent('Abroad');
    expect((container.querySelector('[data-further-afield] [data-region-rail]') as HTMLElement).style.paddingTop).toBe('0px');
  });
  it('signed out: clbhouz Ten → Latest holes → Latest reviews, with no played rails', () => {
    f.user = null; fixture();
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    const page = container.querySelector('[data-courses-fallback]')?.nextElementSibling ?? container;
    expect(order(page)).toEqual(['clbhouzTen', 'latestHoles', 'latestReviews', 'list']);
    expect(container.querySelector('[data-rail-card], [data-whats-been-played], [data-further-afield], [role="tablist"]')).toBeNull();
  });
  it('signed in with nothing played: the same order, and nothing of the played section', () => {
    fixture(); f.hook = { ...f.hook, rounds: q([]), ids: [], courses: q(new Map()) };
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    const page = container.querySelector('[data-courses-fallback]')?.nextElementSibling ?? container;
    expect(order(page)).toEqual(['clbhouzTen', 'latestHoles', 'latestReviews', 'list']);
  });
  it('the Ten and Latest holes are mounted while the played section shows its shell, and never remount when it settles', () => {
    fixture({ settled: false });
    const client = new QueryClient();
    const v = render(wrap(<WhoPlayingSection between={<><section data-page-section="clbhouzTen" /><Counted id="holes" /></>} />, client));
    expect(order(v.container)).toEqual(['pickedShell', 'clbhouzTen', 'holes']);
    expect(f.mounts.holes).toBe(1);
    fixture();
    v.rerender(wrap(<WhoPlayingSection between={<><section data-page-section="clbhouzTen" /><Counted id="holes" /></>} />, client));
    expect(order(v.container)).toEqual(['picked', 'clbhouzTen', 'holes', 'furtherAfield']);
    expect(f.mounts.holes).toBe(1);
    expect(f.unmounts.holes).toBeUndefined();
  });
  it('the page mounts the real slot sections behind the shell too', () => {
    fixture({ settled: false });
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    const page = container.querySelector('[data-courses-fallback]')?.nextElementSibling as HTMLElement;
    expect(order(page)).toEqual(['pickedShell', 'clbhouzTen', 'latestHoles', 'latestReviews', 'list']);
    expect(f.mounts.clbhouzTen).toBe(1);
    expect(f.mounts.latestHoles).toBe(1);
  });
});
const Counted = stub('holes');

/* The brief and mock write 294×359 for a 430 phone; chartCardSize(430) is 294×358
   (floor(1.22 × 294) = floor(358.68)), which is what the clbhouz Ten itself draws.
   These tests hold the cards to chartCardSize, the stated rule. Reported for a ruling. */
describe('§2 one card size', () => {
  it.each([[390, 264, 322], [430, 294, 358], [320, 213, 259]])('at %i wide a card is chartCardSize: %i×%i', (screen, w, h) => {
    width(screen);
    expect(chartCardSize(screen)).toEqual({ width: w, height: h });
    const card = mountCard().container.querySelector('[data-rail-card]') as HTMLElement;
    expect(card.style.width).toBe(`${w}px`);
    expect(card.style.height).toBe(`${h}px`);
    expect(card.getAttribute('data-card-shape')).toBe('portrait');
    expect(card.hasAttribute('data-card-narrow')).toBe(screen === 320);
  });
  it('the rail hands every card the measured size', () => {
    fixture(); width(390);
    const { container } = render(wrap(<WhoPlayingSection />));
    const cards = [...container.querySelectorAll<HTMLElement>('[data-rail-card]')];
    expect(cards).toHaveLength(18);
    for (const card of cards) { expect(card.style.width).toBe('264px'); expect(card.style.height).toBe('322px'); }
  });
  it.each([[200, 100], [100, 100], [96, 100]])('landscape or square media (%i×%i) gives a square card of the same height', async (w, h) => {
    f.near = true;
    f.media = [{ media_type: 'image', media_url: '/wide.jpg', post_user_id: 'ben', post_actor_type: 'personal', post_created_at: new Date().toISOString(), width: w, height: h }];
    const { container } = mountCard(group([round()]), chartCardSize(430));
    const card = container.querySelector('[data-rail-card]') as HTMLElement;
    await waitFor(() => expect(card.getAttribute('data-card-shape')).toBe('square'));
    expect(card.style.width).toBe('358px');
    expect(card.style.height).toBe('358px');
  });
  it('portrait media and the stock course image both give the portrait card', async () => {
    expect(playedCardBox(chartCardSize(430), null)).toEqual({ width: 294, height: 358, wide: false });
    expect(playedCardBox(chartCardSize(430), { width: 100, height: 150 })).toEqual({ width: 294, height: 358, wide: false });
    expect(playedCardBox(chartCardSize(430), { width: null, height: null })).toEqual({ width: 294, height: 358, wide: false });
    f.near = true;
    f.media = [{ media_type: 'image', media_url: '/tall.jpg', post_user_id: 'ben', post_actor_type: 'personal', post_created_at: new Date().toISOString(), width: 100, height: 150 }];
    const { container } = mountCard(group([round()]), chartCardSize(430));
    await waitFor(() => expect(container.querySelector('[data-rail-media] img')).not.toBeNull());
    const card = container.querySelector('[data-rail-card]') as HTMLElement;
    expect(card.style.width).toBe('294px');
    expect(card.getAttribute('data-card-shape')).toBe('portrait');
  });
  it('the shell is radius 20 on the placeholder ground under the Ten\'s fade, and snaps to the rail', () => {
    const card = mountCard().container.querySelector('[data-rail-card]') as HTMLElement;
    expect(card.style.borderRadius).toBe('20px');
    expect(card.style.overflow).toBe('hidden');
    expect(card.style.background).toMatch(/#1C1C21|rgb\(28, 28, 33\)/i);
    expect(card.style.scrollSnapAlign).toBe('start');
    expect(PLAYED_CARD_FADE).toBe('linear-gradient(0deg, rgba(4,6,4,.88) 0%, rgba(4,6,4,.45) 34%, rgba(4,6,4,0) 58%)');
    expect(card.querySelector('[data-card-fade]')).not.toBeNull();
  });
  it('the rail has a 10px gap and scroll-snap', () => {
    fixture();
    const { container } = render(wrap(<WhoPlayingSection />));
    const rails = [...container.querySelectorAll<HTMLElement>('[data-played-rail]')];
    expect(rails).toHaveLength(2);
    for (const rail of rails) {
      expect(rail.style.display).toBe('flex');
      expect(rail.style.gap).toBe('10px');
      expect(rail.style.padding).toBe('0px 16px');
      expect(rail.style.overflowX).toBe('auto');
      expect(rail.style.scrollSnapType).toBe('x mandatory');
      expect(rail.style.scrollPaddingLeft).toBe('16px');
    }
  });
});

describe('§2.8 figures per lead', () => {
  const figures = (c: HTMLElement) => [...c.querySelectorAll('[data-card-figure]')].map((el) => [el.querySelector('b')?.textContent, el.querySelector('small')?.textContent]);
  it('round leads: gross over GROSS, then to par over TO PAR', () => {
    const { container } = mountCard(group([round(), round('older', 70, 71, '2026-11-30')]));
    expect(figures(container)).toEqual([['82', 'Gross'], ['+11', 'To par']]);
    expect(container.querySelector('[data-card-golfer]')).toHaveTextContent('Benjamin Holmes');
    expect(container.textContent).not.toMatch(/Latest round/i);
  });
  it('round with no gross: no figures; gross but no par: GROSS only', () => {
    expect(figures(mountCard(group([round('r', null)])).container)).toEqual([]);
    cleanup();
    expect(figures(mountCard(group([round('r', 82, null)])).container)).toEqual([['82', 'Gross']]);
  });
  it.each([['portrait', 100, 150], ['square', 200, 100]])('review leads: 8.5 /10 over RATED on the %s card', async (shape, w, h) => {
    f.near = true;
    f.media = [{ media_type: 'image', media_url: '/m.jpg', post_user_id: 'simon', post_actor_type: 'personal', post_created_at: new Date().toISOString(), width: w, height: h }];
    const { container } = mountCard(group([], [review]), chartCardSize(430));
    await waitFor(() => expect(container.querySelector('[data-rail-card]')?.getAttribute('data-card-shape')).toBe(shape));
    expect(figures(container)).toEqual([['8.5/10', 'Rated']]);
    expect(container.querySelector('[data-card-figure] b i')).toHaveTextContent('/10');
    expect(container.querySelector('[data-card-golfer]')).toHaveTextContent('Simon Savage');
    expect(container.querySelector('[data-card-golfer] [data-card-rating], [data-card-rated-line]')).toBeNull();
    expect(container.textContent).not.toContain(review.review);
  });
  it('posts only: VIDEOS and PHOTOS; 0 drops out; both 0 → none; singular at 1', () => {
    const posts = group([], [], [post]);
    f.videos = 2; f.photos = 5;
    expect(figures(mountCard(posts).container)).toEqual([['2', 'Videos'], ['5', 'Photos']]);
    cleanup(); f.videos = 0; f.photos = 5;
    expect(figures(mountCard(posts).container)).toEqual([['5', 'Photos']]);
    cleanup(); f.videos = 3; f.photos = 0;
    expect(figures(mountCard(posts).container)).toEqual([['3', 'Videos']]);
    cleanup(); f.videos = 1; f.photos = 1;
    expect(figures(mountCard(posts).container)).toEqual([['1', 'Video'], ['1', 'Photo']]);
    cleanup(); f.videos = 0; f.photos = 0;
    const none = mountCard(posts).container;
    expect(figures(none)).toEqual([]);
    expect(none.querySelector('[data-card-golfer]')).toHaveTextContent('Billy Drummond');
    expect(mediaFigures(0, 0)).toEqual([]);
  });
  it('the golfer is drawn by the app at 22, with the pro badge kept', () => {
    const { container } = mountCard(group([{ ...round(), user_id: 'pro' }]));
    expect(container.querySelector('[data-card-golfer] [data-face]')?.getAttribute('data-face-size')).toBe('22');
    expect(container.querySelector('[data-card-golfer] .pro-inline-name [data-pro-label]')).not.toBeNull();
  });
  it.each([['rounds', '4 rounds'], ['review', '3 reviews'], ['posts', '1 post']])('count pill wording is unchanged for %s', (kind, text) => {
    const g = kind === 'rounds' ? group([1, 2, 3, 4].map((i) => round(`r${i}`)))
      : kind === 'review' ? group([], [1, 2, 3].map((i) => ({ ...review, id: `v${i}` }))) : group([], [], [post]);
    expect(mountCard(g).container.querySelector('[data-rail-count]')).toHaveTextContent(text);
  });
  it('name and place: the short course name, and the place line', () => {
    const { container } = mountCard();
    expect(container.querySelector('[data-card-name]')).toHaveClass('played206-name');
    expect(container.querySelector('[data-card-location]')).toHaveTextContent('Surrey');
  });
  it('tap still opens the sheet callback', () => {
    const onOpen = vi.fn();
    const { container } = render(wrap(<PlayedCard group={group([round()])} course={course} autoplayGroup="206" onOpen={onOpen} />));
    fireEvent.click(container.querySelector('[data-rail-card]') as HTMLElement);
    expect(onOpen).toHaveBeenCalledOnce();
  });
});

describe('§2 the signed-off type, read from the stylesheet', () => {
  const has = (selector: string, ...declarations: string[]) => { const body = rule(selector); for (const d of declarations) expect(body).toContain(d); };
  it('count pill', () => has('.played206-pill', 'top:16px', 'right:14px', 'font-size:11.5px', 'font-weight:700', 'letter-spacing:.02em', 'tabular-nums', 'padding:4px 9px', 'border-radius:999px', 'background:rgba(10,10,12,.5)', 'backdrop-filter:blur(10px)', 'box-shadow:inset 0 0 0 .5px rgba(255,255,255,.22)'));
  it('bottom block, name and place', () => {
    has('.played206-bottom', 'left:16px', 'right:16px', 'bottom:16px');
    has('.played206-name', 'font-size:19px', 'font-weight:700', 'letter-spacing:-.02em', 'line-height:1.15', '-webkit-line-clamp:2');
    has('.played206-place', 'margin-top:4px', 'font-size:12px', 'font-weight:600', 'color:rgba(255,255,255,.72)', 'white-space:nowrap', 'text-overflow:ellipsis');
  });
  it('row, golfer and figures', () => {
    has('.played206-row', 'display:flex', 'align-items:flex-end', 'gap:14px', 'margin-top:12px', 'padding-top:11px', 'border-top:1px solid rgba(255,255,255,.16)');
    has('.played206-who', 'flex:1', 'min-width:0', 'align-self:center', 'gap:8px');
    has('.played206-member', 'font-size:13px', 'font-weight:600', 'white-space:nowrap');
    has('.played206-figure b', 'font-size:16px', 'font-weight:700', 'letter-spacing:-.02em', 'line-height:1.2', 'tabular-nums');
    has('.played206-figure b i', 'font-size:11px', 'font-weight:600', 'color:rgba(255,255,255,.55)', 'margin-left:1px');
    has('.played206-figure small', 'margin-top:2px', 'font-size:8.5px', 'font-weight:700', 'letter-spacing:.16em', 'text-transform:uppercase', 'color:rgba(255,255,255,.55)', 'line-height:1.2');
    has('.played206-figures', 'flex:none');
  });
  it('320pt: the golfer keeps face + gap + 40px before the figures can squeeze it', () => has('[data-card-narrow] .played206-who', 'min-width:70px'));
  it('the old small type is gone, and nothing is heavier than 700 or amber', () => {
    expect(css).not.toMatch(/\.played79-(name|location|who|member|rating|latest)|\.played80-/);
    const block = css.slice(css.indexOf('.played206-pill'), css.indexOf('[data-rail-card="played"]'));
    expect([...block.matchAll(/font-weight:(\d+)/g)].every((m) => [400, 500, 600, 700].includes(Number(m[1])))).toBe(true);
    expect(block).not.toMatch(/F7931E|amber/i);
  });
});

describe('§4 states', () => {
  it('an area chip with nothing picked shows the line under the chips; Abroad is never the fallback', () => {
    fixture(); f.empty = 'area';
    const { container, getByRole } = render(wrap(<WhoPlayingSection />));
    fireEvent.click(getByRole('tab', { name: 'Kent' }));
    const picked = container.querySelector('[data-whats-been-played]') as HTMLElement;
    expect(picked.children).toHaveLength(2);
    expect(picked.firstElementChild?.getAttribute('role')).toBe('tablist');
    const line = picked.querySelector('[data-played-empty]') as HTMLElement;
    expect(line).toHaveTextContent('Nothing played in Kent in the last 30 days.');
    expect(line).toHaveClass('played206-none');
    expect(picked.querySelector('[data-region-rail], [data-rail-card]')).toBeNull();
    expect(container.querySelectorAll('[data-further-afield] [data-region-rail="abroad"] [data-rail-card]')).toHaveLength(3);
    const noneRule = rule('.played206-none');
    for (const d of ['margin:16px 0 0', 'padding:0 16px', 'font-size:13px', 'font-weight:500', 'color:rgba(248,250,252,.62)']) expect(noneRule).toContain(d);
  });
  it('For you with nothing picked says so', () => {
    fixture(); f.empty = 'all';
    const { container } = render(wrap(<WhoPlayingSection />));
    expect(container.querySelector('[data-whats-been-played] [data-played-empty]')).toHaveTextContent('Nothing picked for you in the last 30 days.');
    expect(container.querySelector('[data-whats-been-played] [data-region-rail]')).toBeNull();
  });
  it('the chip label is written as stored, never uppercased', () => {
    expect(emptyChipLine('Europe')).toBe('Nothing played in Europe in the last 30 days.');
    expect(emptyChipLine('GB&I')).toBe('Nothing played in GB&I in the last 30 days.');
    expect(emptyChipLine(null)).toBe('Nothing picked for you in the last 30 days.');
  });
  it.each([[430, 294, 358], [390, 264, 322]])('shell at %i: no head bars, five chip bars and two card bars at chartCardSize', (screen, w, h) => {
    width(screen);
    const shell = render(<WhoPlayingShell />).container.querySelector('[data-who-shell]') as HTMLElement;
    expect([...shell.children].map((el) => el.hasAttribute('data-who-shell-pills') ? 'chips' : el.hasAttribute('data-who-shell-rail') ? 'rail' : 'other')).toEqual(['chips', 'rail']);
    const chips = shell.querySelector('[data-who-shell-pills]') as HTMLElement;
    expect([...chips.children].map((el) => (el as HTMLElement).style.width)).toEqual(['81px', '62px', '88px', '62px', '82px']);
    for (const bar of [...chips.children] as HTMLElement[]) { expect(bar.style.height).toBe('34px'); expect(bar.style.borderRadius).toBe('17px'); }
    expect(chips.style.gap).toBe('8px');
    expect(chips.style.padding).toBe('0px 16px');
    const rail = shell.querySelector('[data-who-shell-rail]') as HTMLElement;
    expect(rail.style.marginTop).toBe('14px');
    expect(rail.style.gap).toBe('10px');
    expect(rail.style.padding).toBe('0px 16px');
    expect(rail.children).toHaveLength(2);
    for (const bar of [...rail.children] as HTMLElement[]) {
      expect(bar.style.width).toBe(`${w}px`); expect(bar.style.height).toBe(`${h}px`); expect(bar.style.borderRadius).toBe('20px');
      expect(bar.style.backgroundColor).toMatch(/#1C1C21|rgb\(28, 28, 33\)/i);
    }
  });
  it('the page fallback: the played shell signed in, the Ten\'s own pending shell signed out', () => {
    fixture({ settled: false });
    const signedIn = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />)).container.querySelector('[data-courses-fallback]') as HTMLElement;
    expect(signedIn.firstElementChild?.hasAttribute('data-who-shell')).toBe(true);
    cleanup(); f.user = null;
    const signedOut = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />)).container.querySelector('[data-courses-fallback]') as HTMLElement;
    expect(signedOut.children).toHaveLength(1);
    expect(signedOut.firstElementChild?.hasAttribute('data-clb-ten-shell')).toBe(true);
    expect(signedOut.firstElementChild).toHaveClass('clb-ten', 'ct118-section');
    expect(signedOut.firstElementChild).not.toHaveClass('played206-lead');
  });
  it('the Ten\'s pending shell carries the measured card size', () => {
    width(390);
    const shell = render(<ClbhouzTenShell />).container.querySelector('[data-clb-ten-shell]') as HTMLElement;
    expect(shell.style.getPropertyValue('--ten-card-w')).toBe('264px');
    expect(shell.style.getPropertyValue('--ten-card-h')).toBe('322px');
    expect(shell.querySelectorAll('.clb-ten-shell-card')).toHaveLength(2);
  });
});
