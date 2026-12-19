/** Brief 222: Courses page — smaller course cards, the clbhouz Ten as a chart, Latest shots,
 *  and the two people rails (Pros & coaches, Clubs & businesses). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

type Rpc = (args: Record<string, unknown>) => unknown;
const f = vi.hoisted(() => ({
  user: { id: 'me' } as { id: string } | null,
  hook: null as any,
  rpc: {} as Record<string, unknown>,
  calls: [] as Array<[string, Record<string, unknown>]>,
  follow: vi.fn(),
  guestCard: vi.fn(),
  open: vi.fn(),
  infinite: [] as any[],
  io: [] as Array<(entries: Array<{ isIntersecting: boolean }>) => void>,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user, loading: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map([['pro-teach', {}], ['pro-teach-2', {}], ['pro-tour', {}], ['pro-tour-2', {}]]), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/ProLabel', () => ({ ProLabel: () => <span data-pro-label="" /> }));
vi.mock('@/components/ui/VerifiedBadge', () => ({ VerifiedBadge: () => <span data-verified-tick="" /> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: ({ size }: { size: number }) => <span data-face="" data-face-size={size} /> }));
vi.mock('@/hooks/useCourseMediaCounts', () => ({ useCourseMediaCounts: () => ({ data: { photos: 0, videos: 0 } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'me' } }) }));
vi.mock('@/components/courses/browse/usePlayedRounds', async (original) => ({ ...await original<typeof import('@/components/courses/browse/usePlayedRounds')>(), usePlayedRounds: () => f.hook }));
vi.mock('@/components/courses/browse/useFeaturedSignals', async (original) => ({ ...await original<typeof import('@/components/courses/browse/useFeaturedSignals')>(), useFeaturedSignals: () => ({ ready: true }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }), getUser: async () => ({ data: { user: null } }), getSession: async () => ({ data: { session: null } }) },
  rpc: (name: string, args: Record<string, unknown> = {}) => {
    f.calls.push([name, args]);
    const answer = f.rpc[name];
    const value = typeof answer === 'function' ? (answer as Rpc)(args) : answer;
    return value instanceof Promise ? value : Promise.resolve(value && typeof value === 'object' && 'error' in (value as object) ? value : { data: value ?? [], error: null });
  },
  from: () => {
    const b: any = { select: () => b, eq: () => b, in: () => b, insert: () => b };
    b.then = (resolve: any) => Promise.resolve({ data: [], error: null }).then(resolve);
    return b;
  },
} }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutateAsync: (params: unknown) => f.follow(params) }) }));
vi.mock('@/features/guest/guestGateStore', async (original) => ({ ...await original<typeof import('@/features/guest/guestGateStore')>(), openGuestCard: (request: unknown) => f.guestCard(request) }));
vi.mock('@/lib/openWithOrigin', () => ({ openWithOrigin: (...args: unknown[]) => f.open(...args) }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@tanstack/react-query', async (original) => {
  const real = await original<typeof import('@tanstack/react-query')>();
  return { ...real, useInfiniteQuery: ((options: unknown) => { f.infinite.push(options); return real.useInfiniteQuery(options as never); }) as typeof real.useInfiniteQuery };
});
// The page's two sections this brief leaves alone: stand-ins that carry their real heads and report ready.
vi.mock('@/components/courses/browse/LatestReviewsSection', () => ({ LatestReviewsSection: () => <section><h2>Latest reviews</h2></section> }));
vi.mock('@/components/courses/StatBrowse', async () => {
  const gate = await import('@/components/courses/browse/PageLoadGate');
  return { default: function List() { gate.useSectionReady('list', true); return <section><h2>Rated by golfers</h2></section>; } };
});
vi.mock('@/components/courses/useBrowseReviews', () => ({ useBrowseReviews: () => ({ pool: [], isLoading: false, isPending: false }) }));
vi.mock('@/components/courses/browse/useOpenLatestReview', () => ({ useOpenLatestReview: () => () => {} }));
vi.mock('@/components/courses/useStatBrowse', () => ({ useCourseBrowseTruth: () => ({ isFetched: true }) }));
vi.mock('@/components/courses/browse/useLatestReviewEngagement', () => ({ useLatestReviewEngagement: () => ({ engagement: undefined, commentsId: null, closeComments: () => {} }) }));
vi.mock('@/features/comments-v2/LazyCommentsSheetV2', () => ({ LazyCommentsSheetV2: () => null }));

import CoursesBrowsePage from '@/components/courses/CoursesBrowsePage';
import { PlayedCard, playedCardBox, RAIL_CARD_GAP } from '@/components/courses/browse/RegionRails';
import { groupActivity, WhoPlayingSection } from '@/components/courses/browse/WhoPlayingSection';
import { ClbhouzTenShell, WhoPlayingShell } from '@/components/courses/browse/sectionShells';
import { ClbhouzTenSection } from '@/components/courses/browse/ClbhouzTenSection';
import { BAND_ROWS, tenEyebrow, tenTitle, votersLine, weekLabel, type ChartRow, type TenChart } from '@/components/courses/browse/clbhouzTenRules';
import { LatestHolesSection, LATEST_SHOTS_RPC, type LatestHoleMedia } from '@/components/courses/browse/LatestHolesSection';
import { CoursesPeopleRail } from '@/components/courses/browse/CoursesPeopleRail';
import { peopleGuestName, peoplePath, peoplePlace, peopleReason, type PeopleRailRow } from '@/components/courses/browse/coursesPeopleRules';
import { COURSE_PLACES } from '@/lib/courseMedia/places';
import { placeShotLabel } from '@/lib/courseMedia/placeShotLabel';
import { latestHoleRowsToFeedPosts } from '@/lib/courseMedia/memberShotPosts';
import type { PlayedCourse, PlayedRoundRow } from '@/components/courses/browse/usePlayedRounds';

/* ── fixtures ─────────────────────────────────────────────────────────── */
const course: PlayedCourse = { id: 'c', name: 'Worplesdon Golf Club', imageUrl: null, region: 'Surrey', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null };
const round = (id = 'r', user = 'ben'): PlayedRoundRow => ({ whs_score_id: id, course_id: 'c', course_name: null, play_date: '2026-12-01', user_id: user, display_name: 'Benjamin Holmes', profile_photo_url: null, gross_score: 82, course_par: 71, total_count: 1 });
const q = (data: unknown) => ({ data, isFetched: true, isError: false });
/** Fifteen home courses (Picked for you) plus three abroad (Further afield), as Brief 206's fixture. */
function played() {
  const featured = Array.from({ length: 15 }, (_, i) => ({ ...course, id: `featured${i}`, region: i < 2 ? 'Kent' : 'Surrey' }));
  const lower = ['a', 'b', 'c2'].map((id) => ({ ...course, id, region: 'Algarve', subCountry: null as unknown as string, country: 'Portugal', continent: 'Europe' }));
  const all = [...featured, ...lower];
  const rows = all.map((c, i) => ({ ...round(`r${i}`, i < 15 ? 'me' : 'ben'), course_id: c.id }));
  f.hook = { rounds: q(rows), posts: q([]), reviews: q([]), faces: q(new Map()), ids: all.map((c) => c.id), courses: q(new Map(all.map((c) => [c.id, c]))), home: { ...course, region: 'Kent' }, homeReady: true };
}
function nothingPlayed() {
  f.hook = { rounds: q([]), posts: q([]), reviews: q([]), faces: q(new Map()), ids: [], courses: q(new Map()), home: null, homeReady: true };
}
const chartRow = (i: number, over: Partial<ChartRow> = {}): ChartRow => ({ rank: i + 1, course_id: `course-${i}`, name: `Course ${i}`, region: 'Fife', sub_country: 'Scotland', country: 'GB', thumbnail_image: null, points: 48 - i, tens: 7, number_ones: 1, movement: null, delta: null, story: null, weeks_on_chart: 1, weeks_at_one: 0, best_rank: i + 1, ...over });
function chart(count = 7, over: Partial<TenChart> = {}, rows: Record<number, Partial<ChartRow>> = {}): TenChart {
  return { week_start: '2026-12-14', cohort: 'everyone', everyone_voters: 27, pros_voters: 6, rows: Array.from({ length: count }, (_, i) => chartRow(i, rows[i])), ...over };
}
/** The chart read answers per cohort; Pros defaults to three rows so the switch qualifies. */
function charts(everyone: TenChart | null, pros: TenChart | null = chart(3, { cohort: 'pros' })) {
  f.rpc.get_top_ten_chart = (args: Record<string, unknown>) => (args.p_cohort === 'pros' ? pros : everyone);
}
const shot = (id: string, over: Partial<LatestHoleMedia> = {}): LatestHoleMedia => ({ id, kind: 'hole', place: null, course_id: `course-${id}`, course_name: `Course ${id}`, hole_no: 4, media_type: 'image', media_url: `/photo-${id}.jpg`, poster_url: null, stream_id: null, duration_seconds: null, exif_captured_at: null, added_at: '2026-12-02T10:00:00Z', created_at: `2026-12-02T10:00:${id.padStart(2, '0').slice(-2)}Z`, member_id: 'member', member_name: 'Simon Savage', member_avatar_url: null, par: 3, yards: 182, ...over });
const placeShot = (id: string, place: string | null) => shot(id, { kind: 'place', place, hole_no: null, par: null, yards: null });
const person = (id: string, over: Partial<PeopleRailRow> = {}): PeopleRailRow => ({ actor_type: 'personal', actor_id: id, name: 'Thomas Muchmore', handle: 'tmuch', avatar_url: null, cover_url: null, pro_kind: 'teaching_pro', pro_tour: null, club_name: 'Ashford GC', category: null, is_verified: true, place_region: 'Kent', place_nation: 'England', tier: 1, is_following: false, last_active_at: null, ...over });
const business = (id: string, over: Partial<PeopleRailRow> = {}): PeopleRailRow => ({ actor_type: 'business', actor_id: id, name: 'Ashford Golf Club', handle: 'ashford-golf-club', avatar_url: null, cover_url: null, pro_kind: null, pro_tour: null, club_name: null, category: 'Golf Club', is_verified: true, place_region: 'Kent', place_nation: 'England', tier: 1, is_following: false, last_active_at: null, ...over });
const PROS = [person('pro-teach'), person('pro-tour', { name: 'Mason Essam', handle: null, pro_kind: 'tour_pro', pro_tour: 'Alps Tour', club_name: null, place_region: null, place_nation: null }), person('pro-teach-2', { name: 'Grant Neal', club_name: null }), person('pro-tour-2', { name: 'Chris Wood', pro_kind: 'tour_pro', pro_tour: null, is_following: true })];
const BUSINESSES = [business('biz-1'), business('biz-2', { name: 'Brand name', category: 'Brand / Manufacturer', place_region: null, place_nation: null }), business('biz-3', { name: 'Travel company', is_verified: false, handle: null, category: 'Golf Travel' })];
function rails(pros: unknown = PROS, businesses: unknown = BUSINESSES) {
  f.rpc.get_courses_people_rail = (args: Record<string, unknown>) => (args.p_kind === 'pros' ? pros : businesses);
}

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
function Where() { const at = useLocation(); return <span data-where={at.pathname} />; }
const wrap = (node: React.ReactNode, c = client()) => <QueryClientProvider client={c}><MemoryRouter>{node}<Where /></MemoryRouter></QueryClientProvider>;
const where = (root: ParentNode) => root.querySelector('[data-where]')?.getAttribute('data-where');
const callsTo = (name: string) => f.calls.filter(([n]) => n === name).map(([, args]) => args);
const src = (path: string) => readFileSync(path, 'utf8');

beforeEach(() => {
  window.localStorage.clear();
  f.user = { id: 'me' }; f.rpc = {}; f.calls = []; f.infinite = []; f.io = [];
  f.follow.mockReset(); f.follow.mockResolvedValue({ next: true }); f.guestCard.mockReset(); f.open.mockReset();
  nothingPlayed(); charts(chart()); rails();
  f.rpc[LATEST_SHOTS_RPC] = [shot('1'), shot('2'), shot('3')];
  Element.prototype.scrollIntoView = vi.fn();
  (window as any).IntersectionObserver = class { constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) { f.io.push(cb); } observe() {} unobserve() {} disconnect() {} };
});
afterEach(cleanup);

/* ── 7.1 card sizes ───────────────────────────────────────────────────── */
describe('7.1 course card sizes', () => {
  it('a portrait card is 220 × 293 and a landscape one is 293 × 293', () => {
    expect(playedCardBox(null)).toEqual({ width: 220, height: 293, wide: false });
    expect(playedCardBox({ width: 100, height: 150 })).toEqual({ width: 220, height: 293, wide: false });
    expect(playedCardBox({ width: 200, height: 100 })).toEqual({ width: 293, height: 293, wide: true });
    expect(playedCardBox({ width: 100, height: 100 })).toEqual({ width: 293, height: 293, wide: true });
  });
  it('a card in Picked for you and in a Further afield rail is 220 × 293, whatever the screen width', async () => {
    played();
    for (const screenWidth of [430, 375]) {
      Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: screenWidth });
      const { container } = render(wrap(<WhoPlayingSection />));
      const picked = [...container.querySelectorAll<HTMLElement>('[data-whats-been-played] [data-rail-card]')];
      const further = [...container.querySelectorAll<HTMLElement>('[data-further-afield] [data-rail-card]')];
      expect(picked).toHaveLength(15);
      expect(further).toHaveLength(3);
      for (const card of [...picked, ...further]) {
        expect(card.style.width).toBe('220px');
        expect(card.style.height).toBe('293px');
        expect(card.style.borderRadius).toBe('20px');
        expect(card.getAttribute('data-card-shape')).toBe('portrait');
      }
      cleanup();
    }
  });
  it('landscape member media makes the card 293 × 293', async () => {
    f.rpc.get_course_media_v2 = [{ media_type: 'image', media_url: '/wide.jpg', post_user_id: 'ben', post_actor_type: 'personal', post_created_at: new Date().toISOString(), width: 200, height: 100 }];
    const group = groupActivity([round()], [], [], new Map())[0];
    const { container } = render(wrap(<PlayedCard group={group} course={course} homeCountry="England" autoplayGroup="222" onOpen={() => {}} />));
    const card = container.querySelector('[data-rail-card]') as HTMLElement;
    await waitFor(() => expect(card.getAttribute('data-card-shape')).toBe('square'));
    expect(card.style.width).toBe('293px');
    expect(card.style.height).toBe('293px');
  });
  it('both rails have an 8px gap', () => {
    played();
    const { container } = render(wrap(<WhoPlayingSection />));
    const railsFound = [...container.querySelectorAll<HTMLElement>('[data-played-rail]')];
    expect(railsFound).toHaveLength(2);
    for (const rail of railsFound) expect(rail.style.gap).toBe('8px');
    expect(RAIL_CARD_GAP).toBe(8);
  });
  it('the loading shell blocks match: a 293 square and a 220 portrait, both 293 tall, radius 20, 8px apart', () => {
    const rail = render(<WhoPlayingShell />).container.querySelector('[data-who-shell-rail]') as HTMLElement;
    expect(rail.style.gap).toBe('8px');
    expect([...rail.children].map((el) => [(el as HTMLElement).style.width, (el as HTMLElement).style.height, (el as HTMLElement).style.borderRadius]))
      .toEqual([['293px', '293px', '20px'], ['220px', '293px', '20px']]);
  });
  it('the card type follows the mock: name 19/700 on two lines, place 13, golfer 13/600, rating 18 with /10 at 12 and RATED at 9', () => {
    const css = src('src/index.css');
    const rule = (selector: string) => { const at = css.indexOf(`${selector} {`); expect(at).toBeGreaterThan(-1); return css.slice(at, css.indexOf('}', at)); };
    expect(rule('.played206-name')).toContain('font-size:19px');
    expect(rule('.played206-name')).toContain('font-weight:700');
    expect(rule('.played206-name')).toContain('-webkit-line-clamp:2');
    expect(rule('.played206-place')).toContain('font-size:13px');
    expect(rule('.played206-member')).toContain('font-size:13px');
    expect(rule('.played206-member')).toContain('font-weight:600');
    expect(rule('.played206-figure b')).toContain('font-size:18px');
    expect(rule('.played206-figure b i')).toContain('font-size:12px');
    expect(rule('.played206-figure small')).toContain('font-size:9px');
  });
});

/* ── 7.2 the Ten ──────────────────────────────────────────────────────── */
describe('7.2 the clbhouz Ten as a chart', () => {
  const mount = async () => {
    const view = render(wrap(<ClbhouzTenSection />));
    await waitFor(() => expect(view.container.querySelector('[data-clb-ten], [data-clb-ten-shell]') === null || view.container.querySelector('[data-clb-ten]') !== null).toBe(true));
    await waitFor(() => expect(view.container.querySelector('[data-clb-ten-shell]')).toBeNull());
    return view;
  };
  const ranks = (root: ParentNode, selector: string) => [...root.querySelectorAll(selector)].map((el) => el.getAttribute('data-ten-rank'));

  it('with five or more rows it renders the #1 card and rows 2 to 5 only', async () => {
    const { container } = await mount();
    expect(BAND_ROWS).toBe(5);
    expect(ranks(container, '[data-ten-one]')).toEqual(['1']);
    expect(ranks(container, '[data-ten-row]')).toEqual(['2', '3', '4', '5']);
    expect(container.textContent).not.toContain('Course 5');
  });
  it('with three rows it renders #1 and two rows', async () => {
    charts(chart(3));
    const { container } = await mount();
    expect(ranks(container, '[data-ten-one]')).toEqual(['1']);
    expect(ranks(container, '[data-ten-row]')).toEqual(['2', '3']);
  });
  it('with fewer than three rows it renders nothing', async () => {
    charts(chart(2));
    const { container } = await mount();
    expect(container.querySelector('[data-clb-ten], [data-ten-one], [data-ten-row]')).toBeNull();
  });
  it('the week label is "14 DEC" from week_start 2026-12-14, on its own line above the title row', async () => {
    expect(weekLabel('2026-12-14')).toBe('14 DEC');
    expect(weekLabel('2026-01-05')).toBe('5 JAN');
    expect(weekLabel(null)).toBeNull();
    expect(tenEyebrow('2026-12-14')).toBe('The clbhouz ten \u00B7 14 DEC');
    const { container } = await mount();
    const eyebrow = container.querySelector('[data-ten-eyebrow]') as HTMLElement;
    expect(eyebrow.textContent).toBe('The clbhouz ten \u00B7 14 DEC');
    const row = eyebrow.nextElementSibling as HTMLElement;
    expect(row.querySelector('h2')?.textContent).toBe(tenTitle('everyone'));
    expect(row.querySelector('.clb-ten-switch')).not.toBeNull();
    expect(eyebrow.querySelector('h2, button')).toBeNull();
  });
  it.each([
    ['up', 3, '▲3', '▲3'], ['down', -2, '▼2', '▼2'], ['same', 0, 'NO CHANGE', '–'], ['new', null, 'NEW', 'NEW'], ['re', null, 'RE', 'RE'],
  ] as const)('movement %s renders on the #1 chip and on a row', async (movement, delta, chipText, rowText) => {
    charts(chart(5, {}, { 0: { movement, delta }, 1: { movement, delta } }));
    const { container } = await mount();
    const chip = container.querySelector('[data-ten-one] [data-ten-chip]') as HTMLElement;
    expect(chip.textContent).toBe(chipText);
    expect(chip.getAttribute('data-movement')).toBe(movement);
    const rowMove = container.querySelector('[data-ten-row][data-ten-rank="2"] [data-ten-move]') as HTMLElement;
    expect(rowMove.textContent).toBe(rowText);
    expect(rowMove.getAttribute('data-movement')).toBe(movement);
  });
  it('a row with no movement shows none, on the card and in the row', async () => {
    const { container } = await mount();
    expect(container.querySelector('[data-ten-chip], [data-ten-move]')).toBeNull();
  });
  it('movement colours: green up, red down, 40% white for same, white tags for NEW and RE', () => {
    const css = src('src/components/courses/browse/clbhouzTenBand.css');
    expect(css).toContain('.ten222-mv[data-movement=up] { color:var(--ten-up); }');
    expect(css).toContain('.ten222-mv[data-movement=down] { color:var(--ten-down); }');
    expect(css).toContain('.ten222-mv[data-movement=same] { color:rgba(255,255,255,.4); }');
    expect(css).toMatch(/\.ten222-mv\[data-movement=new\], \.ten222-mv\[data-movement=re\] \{[^}]*color:#FFFFFF;[^}]*background:#26262B;/);
    expect(css).toMatch(/\.ten222-chip\[data-movement=up\] \{[^}]*color:var\(--ten-up\)/);
    expect(css).toMatch(/\.ten222-chip\[data-movement=down\] \{[^}]*color:var\(--ten-down\)/);
  });
  it('no #1 thumbnail: no photo layer element at all, and the band is flat', async () => {
    const { container } = await mount();
    expect(container.querySelector('[data-ten-glow], [data-ten-one-photo], .ten222-veil, .ten222-one-shade')).toBeNull();
    expect(container.querySelector('[data-clb-ten]')?.getAttribute('data-ten-band')).toBe('flat');
  });
  // Ruling 6 (19 Dec 2026): the #1 card's shade is the mock's own gradient, not the existing Ten fade.
  it('the #1 shade is the mock\'s gradient with a photo, and is absent with no photo', async () => {
    charts(chart(5, {}, { 0: { thumbnail_image: 'https://example.test/one.jpg' } }));
    const withPhoto = await mount();
    const shades = withPhoto.container.querySelectorAll('[data-ten-one] .ten222-one-shade');
    expect(shades).toHaveLength(1);
    const rules = src('src/components/courses/browse/clbhouzTenBand.css').split('\n').filter(line => line.startsWith('.ten222-one-shade'));
    expect(rules).toEqual(['.ten222-one-shade { position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,0) 34%, rgba(0,0,0,.55) 64%, rgba(0,0,0,.85)); }']);
    withPhoto.unmount();
    charts(chart(5));
    const noPhoto = await mount();
    expect(noPhoto.container.querySelector('[data-ten-one]')).not.toBeNull();
    expect(noPhoto.container.querySelector('.ten222-one-shade')).toBeNull();
  });
  it('a #1 thumbnail draws the blurred layer and the card photo; a thumbnail that fails to load removes both', async () => {
    charts(chart(5, {}, { 0: { thumbnail_image: 'https://example.test/one.jpg' }, 2: { thumbnail_image: 'https://example.test/three.jpg' } }));
    const { container } = await mount();
    expect(container.querySelector('[data-ten-glow]')).not.toBeNull();
    expect(container.querySelector('[data-ten-one-photo]')).not.toBeNull();
    expect(container.querySelector('[data-ten-row][data-ten-rank="2"] [data-ten-thumb]')?.getAttribute('data-ten-thumb')).toBe('empty');
    expect(container.querySelector('[data-ten-row][data-ten-rank="2"] [data-ten-thumb] *')).toBeNull();
    expect(container.querySelector('[data-ten-row][data-ten-rank="3"] [data-ten-thumb] img')).not.toBeNull();
    fireEvent.error(container.querySelector('[data-ten-one-photo]') as HTMLElement);
    expect(container.querySelector('[data-ten-glow], [data-ten-one-photo]')).toBeNull();
  });
  it('voters copy for everyone and pros, singular and plural', async () => {
    expect(votersLine('everyone', 27)).toBe('27 golfers voted this week');
    expect(votersLine('everyone', 1)).toBe('1 golfer voted this week');
    expect(votersLine('pros', 6)).toBe('6 pros voted this week');
    expect(votersLine('pros', 1)).toBe('1 pro voted this week');
    const { container } = await mount();
    expect(container.querySelector('[data-ten-voters]')?.textContent).toBe('27 golfers voted this week');
    fireEvent.click(screen.getByRole('button', { name: 'Pros' }));
    expect(container.querySelector('[data-ten-voters]')?.textContent).toBe('6 pros voted this week');
    expect(container.querySelector('.ten222-title')?.textContent).toBe('The courses in pros\u2019 top tens');
    expect(ranks(container, '[data-ten-row]')).toEqual(['2', '3']);
  });
  it('the switch shows only when prosEligible', async () => {
    charts(chart(7, { pros_voters: 4 }));
    const first = await mount();
    expect(first.container.querySelector('.clb-ten-switch')).toBeNull();
    cleanup();
    charts(chart(7, { pros_voters: 5 }), chart(2, { cohort: 'pros' }));
    const second = await mount();
    expect(second.container.querySelector('.clb-ten-switch')).toBeNull();
    cleanup();
    charts(chart(7, { pros_voters: 5 }), chart(3, { cohort: 'pros' }));
    const third = await mount();
    expect(third.container.querySelector('.clb-ten-switch')).not.toBeNull();
  });
  it('Full chart opens the existing sheet, which reads the top fifty', async () => {
    await mount();
    expect(callsTo('get_top_ten_chart').some((args) => args.p_limit === 50)).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Full chart ›' }));
    await waitFor(() => expect(document.querySelector('.clb-ten-sheet')).not.toBeNull());
    await waitFor(() => expect(callsTo('get_top_ten_chart')).toContainEqual({ p_cohort: 'everyone', p_limit: 50 }));
  });
  it('tapping #1 and a row opens the course, as a Ten card did', async () => {
    const one = await mount();
    fireEvent.click(one.container.querySelector('[data-ten-one]') as HTMLElement);
    expect(where(one.container)).toBe('/courses/course-0');
    cleanup();
    const row = await mount();
    fireEvent.click(row.container.querySelector('[data-ten-row][data-ten-rank="4"]') as HTMLElement);
    expect(where(row.container)).toBe('/courses/course-3');
  });
  it('#1 carries POINTS, TENS and the story line', async () => {
    charts(chart(5, {}, { 0: { story: '1st week at #1' } }));
    const { container } = await mount();
    const one = container.querySelector('[data-ten-one]') as HTMLElement;
    expect([...one.querySelectorAll('.ten222-fig')].map((el) => [el.querySelector('b')?.textContent, el.querySelector('small')?.textContent])).toEqual([['48', 'Points'], ['7', 'Tens']]);
    expect(one.querySelector('[data-ten-story]')?.textContent).toBe('1st week at #1');
    expect(container.querySelector('[data-ten-row] .ten222-points small')?.textContent).toBe('Points');
  });
  it('the pending shell takes the band\'s shape: the #1 block and four row blocks, no glow', () => {
    const shell = render(<ClbhouzTenShell />).container.querySelector('[data-clb-ten-shell]') as HTMLElement;
    expect(shell.getAttribute('aria-busy')).toBe('true');
    expect(shell.querySelectorAll('[data-ten-shell-one]')).toHaveLength(1);
    expect(shell.querySelectorAll('[data-ten-shell-row]')).toHaveLength(4);
    expect(shell.querySelector('[data-ten-glow], .ten222-veil')).toBeNull();
  });
  it('the band reads the signed-off geometry from its stylesheet', () => {
    const css = src('src/components/courses/browse/clbhouzTenBand.css');
    expect(css).toMatch(/\.clb-ten\.ten222 \{[^}]*padding:28px 16px 22px;/);
    expect(css).toMatch(/\.ten222-glow \{[^}]*inset:-60px;[^}]*filter:blur\(40px\) saturate\(1\.15\);[^}]*opacity:\.5;/);
    expect(css).toMatch(/\.ten222-one \{[^}]*height:250px;[^}]*border-radius:20px;/);
    expect(css).toMatch(/\.ten222-one-photo \{[^}]*object-position:center 40%;/);
    expect(css).toMatch(/\.ten222-one-rank \{[^}]*font-size:84px; font-weight:700;/);
    expect(css).toMatch(/\.ten222-one-name \{[^}]*font-size:24px; font-weight:700;/);
    expect(css).toMatch(/\.ten222-title \{[^}]*max-width:220px;/);
    expect(css).toMatch(/\.ten222-rank \{[^}]*width:24px; font-size:22px; font-weight:700;/);
    expect(css).toMatch(/\.ten222-thumb \{[^}]*width:46px; height:46px; border-radius:12px;/);
    expect(css).toMatch(/\.ten222-name \{[^}]*font-size:15px; font-weight:600;[^}]*text-overflow:ellipsis;/);
    expect(css).toMatch(/\.ten222-place \{[^}]*font-size:12\.5px; color:rgba\(255,255,255,\.56\);[^}]*text-overflow:ellipsis;/);
    expect(css).toMatch(/\.ten222-points b \{[^}]*font-size:17px; font-weight:700;/);
    expect(css).toMatch(/\.ten222-move \{[^}]*width:34px;/);
    expect(css).toMatch(/\.ten222-row \{[^}]*border-bottom:1px solid rgba\(255,255,255,\.08\);/);
    expect(css).toMatch(/\.ten222-full \{[^}]*font-size:15px; font-weight:600;/);
  });
});

/* ── 7.3 Latest shots ─────────────────────────────────────────────────── */
describe('7.3 Latest shots', () => {
  const mount = async (count = 3) => {
    const view = render(wrap(<LatestHolesSection />));
    if (count >= 3) await waitFor(() => expect(view.container.querySelectorAll('.latest-hole-card')).toHaveLength(count));
    else await waitFor(() => expect(view.container.querySelector('section[aria-hidden]')).toBeNull());
    return view;
  };
  it('the title is "Latest shots" under the unchanged eyebrow', async () => {
    const { container } = await mount();
    expect(container.querySelector('[data-ov48-head] .ov48-kicker')?.textContent).toBe('Through members\u2019 eyes');
    expect(container.querySelector('[data-ov48-head] h2')?.textContent).toBe('Latest shots');
  });
  it('reads get_latest_course_shots under its own key, and asks for page 2 with the last row\'s cursor', async () => {
    const page = Array.from({ length: 20 }, (_, i) => shot(String(i + 1)));
    f.rpc[LATEST_SHOTS_RPC] = (args: Record<string, unknown>) => (args.p_before_id ? [] : page);
    await mount(20);
    expect(LATEST_SHOTS_RPC).toBe('get_latest_course_shots');
    expect(callsTo('get_latest_hole_media')).toEqual([]);
    expect(callsTo('get_latest_course_shots')).toEqual([{ p_limit: 20 }]);
    expect(f.infinite[0].queryKey).toEqual(['gam_rpc', 'get_latest_course_shots', 'infinite', 'me', false]);
    // The rail's own sentinel asks for the next page.
    await act(async () => { f.io[f.io.length - 1]?.([{ isIntersecting: true }]); });
    await waitFor(() => expect(callsTo('get_latest_course_shots')).toHaveLength(2));
    expect(callsTo('get_latest_course_shots')[1]).toEqual({ p_limit: 20, p_before_at: page[19].created_at, p_before_id: '20' });
  });
  it.each([
    ['clubhouse', 'CLUBHOUSE'], ['food_drink', 'FOOD & DRINK'], ['practice', 'PRACTICE'], ['pro_shop', 'PRO SHOP'], ['views', 'VIEWS'],
    ['golfers', 'GOLFERS'], ['conditions', 'CONDITIONS'], ['stay', 'STAY'], ['other', 'AROUND THE CLUB'],
  ])('place %s renders its own icon and the label %s', async (place, label) => {
    f.rpc[LATEST_SHOTS_RPC] = [shot('1'), placeShot('2', place), shot('3')];
    const { container } = await mount();
    const card = container.querySelectorAll('.latest-hole-card')[1] as HTMLElement;
    const figure = card.querySelector('.latest-hole-figure') as HTMLElement;
    expect(figure.getAttribute('data-shot-place')).toBe(place);
    expect(figure.querySelector('.latest-hole-label')?.textContent).toBe(label);
    expect(figure.querySelector('.latest-hole-number')).toBeNull();
    const Icon = COURSE_PLACES.find((entry) => entry.id === place)!.icon;
    const expected = render(<Icon size={26} strokeWidth={2} color="#FFFFFF" aria-hidden="true" />).container.querySelector('svg') as SVGElement;
    const drawn = figure.querySelector('.latest-hole-place-icon svg') as SVGElement;
    expect(drawn.innerHTML).toBe(expected.innerHTML);
    expect(drawn.getAttribute('width')).toBe('26');
    expect(drawn.getAttribute('stroke-width')).toBe('2');
    expect(drawn.getAttribute('stroke')).toBe('#FFFFFF');
    expect(card.getAttribute('aria-label')).toBe(`${placeShotLabel(place)}, Course 2, Simon Savage \u00B7 Dec 2026`);
    expect(card.querySelector('.latest-hole-credit')?.textContent).toBe('Simon Savage \u00B7 Dec 2026');
  });
  it.each(['car_park', '', null])('an unknown place (%s) renders AROUND THE CLUB with the "other" icon', async (place) => {
    f.rpc[LATEST_SHOTS_RPC] = [placeShot('1', place), shot('2'), shot('3')];
    const { container } = await mount();
    const figure = container.querySelector('.latest-hole-card .latest-hole-figure') as HTMLElement;
    expect(figure.querySelector('.latest-hole-label')?.textContent).toBe('AROUND THE CLUB');
    const Other = COURSE_PLACES.find((entry) => entry.id === 'other')!.icon;
    expect(figure.querySelector('svg')?.innerHTML).toBe(render(<Other size={26} />).container.querySelector('svg')?.innerHTML);
    expect(placeShotLabel('toString')).toBe('Around the club');
  });
  it('a hole card renders exactly as before', async () => {
    f.rpc[LATEST_SHOTS_RPC] = [shot('1', { hole_no: 12, par: 5, yards: 458 }), placeShot('2', 'clubhouse'), shot('3', { par: null, yards: null })];
    const { container } = await mount();
    const cards = container.querySelectorAll<HTMLElement>('.latest-hole-card');
    expect(cards[0].getAttribute('aria-label')).toBe('Hole 12, Course 1, Par 5, 458 yards, Simon Savage \u00B7 Dec 2026');
    expect(cards[0].querySelector('.latest-hole-number')?.textContent).toBe('12');
    expect(cards[0].querySelector('.latest-hole-label')?.textContent).toBe('PAR 5 \u00B7 458 YDS');
    expect(cards[0].querySelector('[data-shot-place], .latest-hole-place-icon')).toBeNull();
    expect(cards[2].querySelector('.latest-hole-label')).toBeNull();
    for (const card of cards) { expect(card.style.width).toBe('220px'); expect(card.style.height).toBe('293px'); }
    expect([...cards[0].querySelector('.latest-hole-name')!.children].map((el) => el.className)).toEqual(['latest-hole-course', 'latest-hole-credit']);
  });
  it.each([0, 1, 2])('under 3 rows the section is absent (%i)', async (count) => {
    f.rpc[LATEST_SHOTS_RPC] = [shot('1'), placeShot('2', 'views')].slice(0, count);
    const { container } = await mount(count);
    expect(container.querySelector('.latest-hole-card, h2, [data-ov48-head]')).toBeNull();
  });
  it('tapping a place card opens the same viewer at that shot, as a place shot and never as hole 0', async () => {
    f.rpc[LATEST_SHOTS_RPC] = [shot('1'), placeShot('2', 'food_drink'), shot('3')];
    const { container } = await mount();
    fireEvent.click(container.querySelectorAll('.latest-hole-card')[1]);
    expect(f.open).toHaveBeenCalledTimes(1);
    const args = f.open.mock.calls[0][0] as { posts: Array<{ id: string; mediaItems: Array<{ id: string; memberShot?: { kicker?: string; title?: string; detail?: string } }> }>; index: number; mediaId: string; openedFrom: string; options: unknown };
    expect(args.posts.map((post) => post.mediaItems.map((item) => item.id))).toEqual([['1'], ['2'], ['3']]);
    expect(args.index).toBe(1);
    expect(args.mediaId).toBe('2');
    expect(args.openedFrom).toBe('courses-latest-holes');
    expect(args.options).toEqual({ syntheticPosts: true });
    const placed = args.posts[1].mediaItems[0].memberShot!;
    expect(placed.kicker).toBe('Food & drink');
    expect(placed.title).toBe('Course 2');
    expect(placed.detail).toBeUndefined();
    expect(JSON.stringify(args.posts[1])).not.toMatch(/0th|Hole 0|The 0/);
    expect(args.posts[0].mediaItems[0].memberShot!.kicker).toBe('The fourth');
  });
  it('the viewer mapping leaves hole rows as they were', () => {
    const [hole] = latestHoleRowsToFeedPosts([shot('1')]);
    expect(hole.id).toBe('shots:latest-hole:1');
    expect(hole.mediaItems[0].memberShot).toMatchObject({ kicker: 'The fourth', title: 'Course 1', detail: 'Par 3 \u00B7 182 yards' });
  });
  it('the gate id, the autoplay group and the tag refresh still reach the rail', () => {
    const section = src('src/components/courses/browse/LatestHolesSection.tsx');
    expect(section).toContain("useSectionReady('latestHoles', ready)");
    expect(section).toContain('autoplayGroup="courses-latest-holes"');
    for (const tagger of ['src/components/course-media-tab/CourseGalleryTagger.tsx', 'src/components/course-media-tab/AdminHoleTagging.tsx']) {
      expect(src(tagger)).toContain("q.queryKey.includes('get_latest_course_shots')");
    }
  });
});

/* ── 7.4 people rails ─────────────────────────────────────────────────── */
describe('7.4 Pros & coaches and Clubs & businesses', () => {
  const mount = async (kind: 'pros' | 'businesses' = 'pros', expectCards: number | null = null) => {
    const view = render(wrap(<CoursesPeopleRail kind={kind} />));
    const count = expectCards ?? (kind === 'pros' ? PROS.length : BUSINESSES.length);
    if (count >= 3) await waitFor(() => expect(view.container.querySelectorAll('.follow-tile')).toHaveLength(count));
    else await waitFor(() => expect(callsTo('get_courses_people_rail').length).toBeGreaterThan(0));
    return view;
  };
  const cards = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>('.follow-tile')];
  const followButton = (card: HTMLElement) => card.querySelector('.follow-tile-follow') as HTMLButtonElement;

  it('each kind calls get_courses_people_rail with its kind and a limit of 30', async () => {
    await mount('pros');
    expect(callsTo('get_courses_people_rail')).toEqual([{ p_kind: 'pros', p_limit: 30 }]);
    cleanup(); f.calls = [];
    await mount('businesses');
    expect(callsTo('get_courses_people_rail')).toEqual([{ p_kind: 'businesses', p_limit: 30 }]);
  });
  it('the heads: eyebrow and title for each kind, through the Courses section head', async () => {
    const pros = await mount('pros');
    expect(pros.container.querySelector('[data-people-rail="pros"]')).toHaveClass('ct118-section');
    expect(pros.container.querySelector('[data-ov48-head] .ov48-kicker')?.textContent).toBe('Who\u2019s teaching and playing');
    expect(pros.container.querySelector('[data-ov48-head] h2')?.textContent).toBe('Pros & coaches');
    cleanup();
    const biz = await mount('businesses');
    expect(biz.container.querySelector('[data-ov48-head] .ov48-kicker')?.textContent).toBe('On clbhouz');
    expect(biz.container.querySelector('[data-ov48-head] h2')?.textContent).toBe('Clubs & businesses');
  });
  it.each([0, 1, 2])('under 3 rows (%i) the section and its head are absent', async (count) => {
    rails(PROS.slice(0, count));
    const { container } = await mount('pros', count);
    await act(async () => { await Promise.resolve(); });
    expect(container.querySelector('[data-people-rail], .follow-tile, h2, [data-ov48-head]')).toBeNull();
    expect(callsTo('get_follow_tile_media')).toEqual([]);
  });
  it('on an error the section and its head are absent', async () => {
    rails({ data: null, error: { message: 'boom' } });
    const { container } = await mount('pros', 0);
    await act(async () => { await Promise.resolve(); });
    expect(container.querySelector('[data-people-rail], .follow-tile, h2, [data-ov48-head]')).toBeNull();
  });
  it('the reason line: teaching pro with and without a club, tour pro with and without a tour, and a business', () => {
    expect(peopleReason(person('a'))).toBe('Teaching pro at Ashford GC');
    expect(peopleReason(person('a', { club_name: null }))).toBe('Teaching pro');
    expect(peopleReason(person('a', { club_name: '  ' }))).toBe('Teaching pro');
    expect(peopleReason(person('a', { pro_kind: 'tour_pro', pro_tour: 'Alps Tour' }))).toBe('Tour pro \u00B7 Alps Tour');
    expect(peopleReason(person('a', { pro_kind: 'tour_pro', pro_tour: null }))).toBe('Tour pro');
    expect(peopleReason(business('b'))).toBe('Golf club');
    expect(peopleReason(business('b', { category: 'Brand / Manufacturer' }))).not.toBe('');
  });
  it('the place line: joined, single, same-value and empty', () => {
    expect(peoplePlace({ place_region: 'Kent', place_nation: 'England' })).toBe('Kent \u00B7 England');
    expect(peoplePlace({ place_region: 'Kent', place_nation: null })).toBe('Kent');
    expect(peoplePlace({ place_region: '', place_nation: 'England' })).toBe('England');
    expect(peoplePlace({ place_region: 'Scotland', place_nation: 'Scotland' })).toBe('Scotland');
    expect(peoplePlace({ place_region: null, place_nation: ' ' })).toBe('');
  });
  it('a card prints its name, mark, reason and place; an empty place prints nothing', async () => {
    const { container } = await mount('pros');
    const [teach, tour] = cards(container);
    expect(teach.querySelector('.follow-tile-name > span')?.textContent).toBe('Thomas Muchmore');
    expect(teach.querySelector('.follow-tile-name [data-pro-label]')).not.toBeNull();
    expect(teach.querySelector('.follow-tile-reason')?.textContent).toBe('Teaching pro at Ashford GC');
    expect(teach.querySelector('.follow-tile-stat')?.textContent).toBe('Kent \u00B7 England');
    expect(tour.querySelector('.follow-tile-reason')?.textContent).toBe('Tour pro \u00B7 Alps Tour');
    expect(tour.querySelector('.follow-tile-stat')?.textContent).toBe('');
    cleanup();
    const biz = await mount('businesses');
    const [club, , unverified] = cards(biz.container);
    expect(club.querySelector('.follow-tile-name [data-verified-tick]')).not.toBeNull();
    expect(club.querySelector('.follow-tile-name [data-pro-label]')).toBeNull();
    expect(club.querySelector('.follow-tile-reason')?.textContent).toBe('Golf club');
    expect(unverified.querySelector('.follow-tile-name [data-verified-tick], .follow-tile-name [data-pro-label]')).toBeNull();
  });
  it('the card is the feed\'s card: 186 × 300, radius 18, with no dismiss button', async () => {
    const { container } = await mount('pros');
    for (const card of cards(container)) {
      expect(card.style.width).toBe('186px');
      expect(card.style.height).toBe('300px');
      expect(card.style.borderRadius).toBe('18px');
      expect(card.querySelector('.follow-tile-dismiss')).toBeNull();
      expect(within(card).queryByRole('button', { name: /hide/i })).toBeNull();
    }
    expect((container.querySelector('[data-people-rail-cards]') as HTMLElement).style.gap).toBe('8px');
  });
  it('picture order: newest media, else the row\'s cover, else the large avatar; one media read with the rail\'s ids', async () => {
    rails([person('pro-teach'), person('pro-tour', { cover_url: 'https://example.test/cover.jpg' }), person('pro-teach-2', { cover_url: 'https://example.test/cover-2.jpg' }), person('pro-tour-2')]);
    f.rpc.get_follow_tile_media = [
      { kind: 'person', id: 'pro-teach', media_type: 'video', image_url: 'https://example.test/poster.jpg', aspect_ratio: 0.8, posted_at: '2026-12-10T10:00:00Z' },
      { kind: 'person', id: 'pro-teach-2', media_type: 'image', image_url: 'https://example.test/newest.jpg', aspect_ratio: 0.8, posted_at: '2026-12-10T10:00:00Z' },
    ];
    const { container } = await mount('pros');
    await waitFor(() => expect(cards(container).map((card) => card.getAttribute('data-follow-tile-source'))).toEqual(['media', 'cover', 'media', 'none']));
    const [video, cover, image, none] = cards(container);
    expect(video.querySelector('.follow-tile-image')?.getAttribute('src')).toBe('https://example.test/poster.jpg');
    expect(video.querySelector('[data-follow-tile-play]')).not.toBeNull();
    expect(cover.querySelector('.follow-tile-image')?.getAttribute('src')).toBe('https://example.test/cover.jpg');
    expect(cover.querySelector('[data-follow-tile-play]')).toBeNull();
    expect(image.querySelector('.follow-tile-image')?.getAttribute('src')).toBe('https://example.test/newest.jpg');
    expect(cover.querySelector('[data-follow-tile-avatar="small"] [data-face]')?.getAttribute('data-face-size')).toBe('34');
    expect(none.querySelector('.follow-tile-image')).toBeNull();
    expect(none.querySelector('[data-follow-tile-avatar="large"] [data-face]')?.getAttribute('data-face-size')).toBe('84');
    expect(callsTo('get_follow_tile_media')).toEqual([{ p_user_ids: ['pro-teach', 'pro-tour', 'pro-teach-2', 'pro-tour-2'], p_business_ids: [] }]);
    // A picture that fails walks on to the next source.
    fireEvent.error(image.querySelector('.follow-tile-image') as HTMLElement);
    expect(image.getAttribute('data-follow-tile-source')).toBe('cover');
  });
  it('rows render in the order returned, never re-sorted', async () => {
    const order = [person('z', { name: 'Zed', tier: 3, is_following: true }), person('a', { name: 'Alpha', tier: 1 }), person('m', { name: 'Mid', tier: 2 }), person('b', { name: 'Bravo', tier: 1, last_active_at: '2026-12-18T00:00:00Z' })];
    rails(order);
    const { container } = await mount('pros');
    expect(cards(container).map((card) => card.querySelector('.follow-tile-name > span')?.textContent)).toEqual(['Zed', 'Alpha', 'Mid', 'Bravo']);
  });
  it('Follow becomes Following and back, and the card neither moves nor leaves', async () => {
    const c = client();
    const view = render(wrap(<CoursesPeopleRail kind="pros" />, c));
    await waitFor(() => expect(cards(view.container)).toHaveLength(4));
    const names = () => cards(view.container).map((card) => card.querySelector('.follow-tile-name > span')?.textContent);
    const before = names();
    const first = () => followButton(cards(view.container)[0]);
    expect(first().textContent).toBe('Follow');
    await act(async () => { fireEvent.click(first()); });
    expect(first().textContent).toBe('Following');
    expect(first().style.background).toMatch(/rgba\(255,\s*255,\s*255,\s*0?\.12\)/);
    expect(f.follow).toHaveBeenLastCalledWith(expect.objectContaining({ targetActorType: 'personal', targetActorId: 'pro-teach', targetUserId: 'pro-teach', viewerActorType: 'personal', viewerActorId: 'me', viewerUserId: 'me', isFollowing: false }));
    expect(names()).toEqual(before);
    await act(async () => { fireEvent.click(first()); });
    expect(first().textContent).toBe('Follow');
    expect(f.follow).toHaveBeenLastCalledWith(expect.objectContaining({ targetActorId: 'pro-teach', isFollowing: true }));
    expect(names()).toEqual(before);
    // Marked stale, never refetched: the rail was read once.
    expect(callsTo('get_courses_people_rail')).toHaveLength(1);
    expect(c.getQueryState(['courses-people-rail', 'pros', 'me', false])?.isInvalidated).toBe(true);
    expect(where(view.container)).toBe('/');
  });
  it('a follow that fails puts the button back', async () => {
    f.follow.mockRejectedValueOnce(new Error('no'));
    const { container } = await mount('pros');
    await act(async () => { fireEvent.click(followButton(cards(container)[0])); });
    expect(followButton(cards(container)[0]).textContent).toBe('Follow');
  });
  it('a row with is_following true starts as Following', async () => {
    const { container } = await mount('pros');
    expect(cards(container).map((card) => followButton(card).textContent)).toEqual(['Follow', 'Follow', 'Follow', 'Following']);
  });
  it('a business follow names the business as the target', async () => {
    const { container } = await mount('businesses');
    await act(async () => { fireEvent.click(followButton(cards(container)[0])); });
    expect(f.follow).toHaveBeenCalledWith(expect.objectContaining({ targetActorType: 'business', targetActorId: 'biz-1', isFollowing: false }));
  });
  it('signed out, Follow opens the guest follow card and makes no follow call', async () => {
    f.user = null;
    const { container } = await mount('pros');
    await act(async () => { fireEvent.click(followButton(cards(container)[0])); });
    expect(f.guestCard).toHaveBeenCalledWith({ kind: 'action', surface: 'courses', action: 'follow', firstName: 'Thomas' });
    expect(f.follow).not.toHaveBeenCalled();
    expect(followButton(cards(container)[0]).textContent).toBe('Follow');
    expect(where(container)).toBe('/');
    cleanup(); f.guestCard.mockReset();
    const biz = await mount('businesses');
    await act(async () => { fireEvent.click(followButton(cards(biz.container)[0])); });
    expect(f.guestCard).toHaveBeenCalledWith({ kind: 'action', surface: 'courses', action: 'follow', firstName: 'Ashford Golf Club' });
    expect(f.follow).not.toHaveBeenCalled();
    expect(peopleGuestName(person('a', { name: 'Thomas Muchmore' }))).toBe('Thomas');
  });
  it('tapping the card anywhere else opens the profile: a person\'s profile, a business\'s page', async () => {
    const pros = await mount('pros');
    fireEvent.click(cards(pros.container)[0].querySelector('.follow-tile-reason') as HTMLElement);
    expect(where(pros.container)).toBe('/profile/tmuch');
    cleanup();
    const biz = await mount('businesses');
    fireEvent.click(cards(biz.container)[0]);
    expect(where(biz.container)).toBe('/business/ashford-golf-club');
    expect(peoplePath(person('pro-tour', { handle: null }))).toBe('/profile/pro-tour');
    expect(peoplePath(business('biz-3', { handle: null }))).toBe('/business/biz-3');
  });
});

/* ── 7.5 page order ───────────────────────────────────────────────────── */
describe('7.5 page order', () => {
  const heads = (root: ParentNode) => [...root.querySelectorAll('[data-whats-been-played], h2')]
    .map((el) => (el.hasAttribute('data-whats-been-played') ? 'Picked for you' : el.textContent));
  const page = (container: HTMLElement) => container.querySelector('[data-courses-fallback]')?.nextElementSibling ?? container;
  it('signed in: Picked for you, the Ten, Latest shots, Pros & coaches, Further afield, Clubs & businesses, Latest reviews, Rated by golfers', async () => {
    played();
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    await waitFor(() => expect(heads(page(container))).toHaveLength(8));
    expect(heads(page(container))).toEqual(['Picked for you', 'The courses in golfers\u2019 top tens', 'Latest shots', 'Pros & coaches', 'Abroad', 'Clubs & businesses', 'Latest reviews', 'Rated by golfers']);
    expect(container.querySelector('[data-further-afield] h2')?.textContent).toBe('Abroad');
  });
  it('signed out: the Ten, Latest shots, Pros & coaches, Clubs & businesses, Latest reviews, Rated by golfers', async () => {
    f.user = null; played();
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    await waitFor(() => expect(heads(page(container))).toHaveLength(6));
    expect(heads(page(container))).toEqual(['The courses in golfers\u2019 top tens', 'Latest shots', 'Pros & coaches', 'Clubs & businesses', 'Latest reviews', 'Rated by golfers']);
    expect(container.querySelector('[data-whats-been-played], [data-further-afield], [data-rail-card]')).toBeNull();
  });
  it('the order comment at the top of the page file names the new order', () => {
    const text = src('src/components/courses/CoursesBrowsePage.tsx');
    expect(text).toMatch(/Picked for you, clbhouz Ten, Latest shots, Pros & coaches,\s*\n? ?\*? ?the Further afield rails, Clubs & businesses, Latest reviews/);
  });
});

/* ── 7.6 gate ─────────────────────────────────────────────────────────── */
describe('7.6 the page gate', () => {
  const deferred = () => { let resolve!: (value: unknown) => void; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; };
  const gated = (container: HTMLElement) => container.querySelector('[data-courses-fallback]')?.nextElementSibling as HTMLElement | null;
  it('the page expects both new rail ids', () => {
    expect(src('src/components/courses/CoursesBrowsePage.tsx')).toMatch(/GATE_IDS = \[[^\]]*'prosRail', 'businessRail'[^\]]*\]/);
  });
  it('the page waits for both rails, and still settles when either read errors', async () => {
    f.user = null;
    const pros = deferred(); const businesses = deferred();
    f.rpc.get_courses_people_rail = (args: Record<string, unknown>) => (args.p_kind === 'pros' ? pros.promise : businesses.promise);
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    // Everything else settles; the page stays behind its shell.
    await waitFor(() => expect(container.querySelector('[data-clb-ten]')).not.toBeNull());
    await waitFor(() => expect(container.querySelectorAll('.latest-hole-card')).toHaveLength(3));
    expect(container.querySelector('[data-courses-fallback]')).not.toBeNull();
    expect(gated(container)?.style.display).toBe('none');
    // One rail answers: still held by the other.
    await act(async () => { pros.resolve({ data: PROS, error: null }); await pros.promise; });
    await waitFor(() => expect(container.querySelectorAll('[data-people-rail="pros"] .follow-tile')).toHaveLength(4));
    expect(container.querySelector('[data-courses-fallback]')).not.toBeNull();
    expect(gated(container)?.style.display).toBe('none');
    // The other read errors: the page appears in one piece, without that section.
    await act(async () => { businesses.resolve({ data: null, error: { message: 'boom' } }); await businesses.promise; });
    await waitFor(() => expect(container.querySelector('[data-courses-fallback]')).toBeNull());
    expect(container.querySelector('[data-people-rail="businesses"]')).toBeNull();
    expect(container.querySelector('[data-people-rail="pros"]')).not.toBeNull();
  });
  it('a rail under 3 rows also lets the page through', async () => {
    f.user = null; rails(PROS.slice(0, 2), []);
    const { container } = render(wrap(<CoursesBrowsePage onOpenDirectory={() => {}} />));
    await waitFor(() => expect(container.querySelector('[data-courses-fallback]')).toBeNull());
    expect(container.querySelector('[data-people-rail]')).toBeNull();
  });
});

/* ── 7.8 source guards ────────────────────────────────────────────────── */
describe('7.8 source guards over the new and changed files', () => {
  const FILES = [
    'src/components/courses/CoursesBrowsePage.tsx',
    'src/components/courses/browse/ClbhouzTenSection.tsx',
    'src/components/courses/browse/ClbhouzTenPendingShell.tsx',
    'src/components/courses/browse/clbhouzTenBand.css',
    'src/components/courses/browse/clbhouzTenRules.ts',
    'src/components/courses/browse/CoursesPeopleRail.tsx',
    'src/components/courses/browse/coursesPeopleRules.ts',
    'src/components/courses/browse/LatestHolesSection.tsx',
    'src/components/courses/browse/latestHoles.css',
    'src/components/courses/browse/RegionRails.tsx',
    'src/components/courses/browse/railTileHeights.ts',
    'src/components/courses/browse/sectionShells.tsx',
    'src/features/find-people/FollowTile.tsx',
    'src/lib/courseMedia/placeShotLabel.ts',
  ];
  /** Code only: comments may name what a file does not do. */
  const code = (path: string) => src(path).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  it.each(FILES)('%s: nothing scales or transforms on press', (path) => {
    const text = code(path);
    expect(text).not.toMatch(/active:scale|whileTap|scale\(|hover:scale/);
    for (const rule of text.matchAll(/[^{}]*:active[^{}]*\{([^}]*)\}/g)) {
      expect(rule[1].trim()).toBe('opacity:.7;');
    }
  });
  it.each(FILES)('%s: no font weight outside 400 to 700', (path) => {
    const weights = [...code(path).matchAll(/font-?[wW]eight\s*:\s*['"]?(\d+)/g)].map((m) => Number(m[1]));
    for (const weight of weights) expect([400, 500, 600, 700]).toContain(weight);
    expect(code(path)).not.toMatch(/font-(extrabold|black)\b|font-?[wW]eight\s*:\s*['"]?(bold|bolder)/);
  });
  it.each(FILES)('%s: no amber', (path) => {
    expect(code(path)).not.toMatch(/F7931E|A\.AMBER|amber|--brand|GOLD/i);
  });
  it('the Courses card type block in the app stylesheet stays within 400 to 700 and carries no amber', () => {
    const css = src('src/index.css');
    const block = css.slice(css.indexOf('.played206-pill'), css.indexOf('[data-rail-card="played"]'));
    expect([...block.matchAll(/font-weight:(\d+)/g)].every((m) => [400, 500, 600, 700].includes(Number(m[1])))).toBe(true);
    expect(block).not.toMatch(/F7931E|amber/i);
  });
});
