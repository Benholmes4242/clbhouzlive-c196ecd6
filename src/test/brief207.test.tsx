/** Brief 207: Courses page rail cards ask for their picture early and paint it once. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

type Reply = { data: unknown; error: unknown };
const f = vi.hoisted(() => ({
  hook: null as any,
  /** Every get_course_media_v2 call, in the order it was sent. */
  calls: [] as string[],
  /** Requests sent and not yet answered. */
  open: [] as Array<{ id: string; answer: (reply: { data: unknown; error: unknown }) => void }>,
  /** null = hold every request open until the test answers it. */
  auto: null as null | ((courseId: string) => { data: unknown; error: unknown }),
  peak: 0, observers: 0,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' }, loading: false }) }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-face="" /> }));
// Brief 247 ruling 2: the rail card's status plate read answers with no statuses, so it is not a card-media request.
vi.mock('@/features/course-status/useCourseStatuses', () => ({ useCourseStatuses: () => ({ courses: new Map(), isLoading: false }) }));
vi.mock('@/hooks/useCourseMediaCounts', () => ({ useCourseMediaCounts: () => ({ data: { photos: 0, videos: 0 } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'me' } }) }));
vi.mock('@/components/courses/browse/usePlayedRounds', async (original) => ({ ...await original<typeof import('@/components/courses/browse/usePlayedRounds')>(), usePlayedRounds: () => f.hook }));
vi.mock('@/components/courses/browse/useFeaturedSignals', async (original) => ({ ...await original<typeof import('@/components/courses/browse/useFeaturedSignals')>(), useFeaturedSignals: () => ({ ready: true }) }));
// The player's own still, as HoleInlineVideo draws it.
vi.mock('@/components/course-media-tab/HoleInlineVideo', () => ({ HoleInlineVideo: (p: { media: { poster_url?: string | null } }) => <img data-video-poster="" src={p.media.poster_url ?? ''} alt="" /> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (_name: string, params: { p_course_id: string }) => {
  const id = params.p_course_id;
  f.calls.push(id);
  if (f.auto) return Promise.resolve(f.auto(id));
  return new Promise((resolve) => {
    const entry = { id, answer: (reply: { data: unknown; error: unknown }) => { f.open.splice(f.open.indexOf(entry), 1); resolve(reply); } };
    f.open.push(entry);
    f.peak = Math.max(f.peak, f.open.length);
  });
}, from: () => {
  const b: any = { select: () => b, eq: () => b, in: () => b };
  b.then = (resolve: any) => Promise.resolve({ data: [], error: null }).then(resolve);
  return b;
} } }));

import { PlayedCard, PLAYED_CARD_GROUND, PLAYED_PICTURE_FADE, RegionRails, STOCK_FILTER } from '@/components/courses/browse/RegionRails';
import { FIRST_PICTURES_CAP_MS, groupActivity, WhoPlayingSection } from '@/components/courses/browse/WhoPlayingSection';
import { CARD_MEDIA_MAX_IN_FLIGHT, cardMediaQueryOptions, prefetchCardMedia } from '@/components/courses/browse/useNewestCourseMedia';
import { PageLoadGate } from '@/components/courses/browse/PageLoadGate';
import type { PlayedCourse, PlayedRoundRow } from '@/components/courses/browse/usePlayedRounds';

const STOCK = 'https://stock/course.jpg';
const course: PlayedCourse = { id: 'c', name: 'Worplesdon Golf Club', imageUrl: STOCK, region: 'Surrey', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null };
const round = (id = 'r', gross = 82, par: number | null = 71, at = '2026-12-01', user = 'ben', name = 'Benjamin Holmes'): PlayedRoundRow => ({ whs_score_id: id, course_id: 'c', course_name: null, play_date: at, user_id: user, display_name: name, profile_photo_url: null, gross_score: gross, course_par: par, total_count: 1 });
const group = (rows: PlayedRoundRow[] = [round()]) => groupActivity(rows, [], [], new Map())[0];
const photo = (url: string, owner = 'ben', at = new Date().toISOString()) => ({ media_type: 'image', media_url: url, post_user_id: owner, post_actor_type: 'personal', post_created_at: at, width: 100, height: 150 });
const video = (poster: string) => ({ ...photo('https://stream/abc/manifest/video.m3u8'), media_type: 'video', stream_id: 'abc', poster_url: poster });
const ok = (data: unknown): Reply => ({ data, error: null });
const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const wrap = (node: React.ReactNode, client = newClient()) => <QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>;
const card = (g = group(), props: Partial<React.ComponentProps<typeof PlayedCard>> = {}) => <PlayedCard group={g} course={course} homeCountry="England" autoplayGroup="207" onOpen={() => {}} {...props} />;
const q = (data: unknown) => ({ data, isFetched: true, isError: false });
/** Fifteen home courses (the For you set, two of them in Kent) plus three abroad. */
function fixture() {
  const featured = Array.from({ length: 15 }, (_, i) => ({ ...course, id: `featured${i}`, region: i < 2 ? 'Kent' : 'Surrey' }));
  const lower = ['a', 'b', 'c2'].map((id) => ({ ...course, id, region: 'Algarve', subCountry: null as unknown as string, country: 'Portugal' }));
  const all = [...featured, ...lower];
  const rows = all.map((c, i) => ({ ...round(`r${i}`, 82, 71, '2026-12-02', i < 15 ? 'me' : 'ben'), course_id: c.id }));
  f.hook = { rounds: q(rows), posts: q([]), reviews: q([]), faces: q(new Map()), ids: all.map((c) => c.id), courses: q(new Map(all.map((c) => [c.id, c]))), home: { ...course, region: 'Kent' }, homeReady: true };
}
const railIds = (root: ParentNode, rail: string) => [...root.querySelectorAll(`${rail} [data-rail-course]`)].map((el) => el.getAttribute('data-rail-course') as string);
/** Answer one open request, by course id or the oldest. */
const answer = (reply: Reply, id?: string) => act(async () => { (id ? f.open.find((o) => o.id === id) : f.open[0])?.answer(reply); await Promise.resolve(); });
/** Answer everything outstanding so no request outlives its test. */
async function drain(reply: Reply = ok([])) { for (let i = 0; i < 200 && f.open.length; i += 1) await answer(reply); }
/** Every <img> src that ever entered the card, from before the first render. */
function watchSrcs(root: Element) {
  const seen = new Set<string>();
  const note = (node: Node) => { if (node instanceof Element) [node, ...node.querySelectorAll('img')].forEach((el) => { if (el instanceof HTMLImageElement) seen.add(el.getAttribute('src') ?? ''); }); };
  const observer = new MutationObserver((records) => records.forEach((r) => { r.addedNodes.forEach(note); if (r.type === 'attributes') note(r.target); }));
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  return { seen, flush: () => { observer.takeRecords().forEach((r) => { r.addedNodes.forEach(note); if (r.type === 'attributes') note(r.target); }); note(root); } };
}

class NeverNear { constructor() { f.observers += 1; } observe() {} disconnect() {} unobserve() {} takeRecords() { return []; } }
let realIO: unknown;
beforeEach(() => {
  window.localStorage.clear(); f.calls = []; f.open = []; f.auto = null; f.peak = 0; f.observers = 0;
  realIO = (window as any).IntersectionObserver; (window as any).IntersectionObserver = NeverNear;
});
afterEach(async () => { await drain(); cleanup(); vi.useRealTimers(); (window as any).IntersectionObserver = realIO; });

describe('§1 ask early', () => {
  it('asks for every course on the rails as soon as they exist, in rail order, once each, never more than four at a time, with nothing scrolled near', async () => {
    fixture();
    const { container } = render(wrap(<WhoPlayingSection />));
    const picked = railIds(container, '[data-whats-been-played]');
    const afield = railIds(container, '[data-further-afield]');
    expect(picked).toHaveLength(15);
    expect(afield).toHaveLength(3);
    expect(CARD_MEDIA_MAX_IN_FLIGHT).toBe(4);
    // Four go at once; the rest wait their turn.
    expect(f.calls).toEqual(picked.slice(0, 4));
    await drain();
    expect(f.calls).toEqual([...picked, ...afield]);
    expect(new Set(f.calls).size).toBe(18);
    expect(f.peak).toBe(4);
  });
  it('changing chip asks for the newly shown courses only', async () => {
    f.auto = () => ok([]);
    fixture();
    const { container, getAllByRole } = render(wrap(<WhoPlayingSection />));
    await waitFor(() => expect(f.calls).toHaveLength(18));
    const before = [...f.calls];
    fireEvent.click(getAllByRole('tab')[1]);
    await waitFor(() => expect(railIds(container, '[data-whats-been-played]').length).toBeLessThan(15));
    await act(async () => { await Promise.resolve(); });
    // Every course on the area rail was already asked for under For you: no repeat request.
    expect(railIds(container, '[data-whats-been-played]').every((id) => before.includes(id))).toBe(true);
    expect(f.calls).toEqual(before);
  });
  it('prefetchCardMedia de-duplicates its list and holds to four in flight', async () => {
    const client = newClient();
    prefetchCardMedia(client, ['a', 'b', 'a', 'c', 'd', 'e', 'b', 'f'], 'me', 'personal', 'me');
    await act(async () => { await Promise.resolve(); });
    expect(f.calls).toEqual(['a', 'b', 'c', 'd']);
    await drain();
    expect(f.calls).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(f.peak).toBe(4);
  });
  it('the hook issues no second request for a prefetched course, and shares its cache entry', async () => {
    const client = newClient();
    prefetchCardMedia(client, ['c'], 'me', 'personal', 'me');
    const { container } = render(wrap(card(), client));
    expect(container.querySelector('[data-rail-card]')).toHaveAttribute('data-card-picture', 'pending');
    await answer(ok([photo('https://media/member.jpg')]));
    await waitFor(() => expect(container.querySelector('[data-rail-media="image"] img')).not.toBeNull());
    expect(f.calls).toEqual(['c']);
    expect(client.getQueryCache().getAll().map((entry) => entry.queryKey)).toEqual([cardMediaQueryOptions('c', 'me', 'personal', 'me').queryKey]);
  });
});

describe('§2 one paint per card', () => {
  it('a pending card shows the ground and the dark shimmer, and no thumbnail or stock image', () => {
    const { container } = render(wrap(card()));
    const el = container.querySelector('[data-rail-card]') as HTMLElement;
    expect(el).toHaveAttribute('data-card-picture', 'pending');
    expect(el.querySelector('img')).toBeNull();
    const shimmer = el.querySelector('[data-card-pending]') as HTMLElement;
    expect(shimmer).toHaveClass('clb-shimmer-dark');
    expect(shimmer.style.backgroundColor).toBe('rgb(28, 28, 33)');
    expect(PLAYED_CARD_GROUND).toBe('#1C1C21');
    // Under the fade, pill and text layers, which are already there.
    expect(shimmer.compareDocumentPosition(el.querySelector('[data-card-fade]') as Element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(el.querySelector('[data-rail-count]')).toHaveTextContent('1 round');
    expect(el.querySelector('[data-card-name]')).not.toBeNull();
    expect(el).toHaveAttribute('data-card-shape', 'portrait');
  });
  it('settled with a member pick: only that media renders, and the course thumbnail never renders at any point', async () => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const watch = watchSrcs(host);
    const { container } = render(wrap(card()), { container: host });
    watch.flush();
    await answer(ok([photo('https://media/member.jpg')]));
    await waitFor(() => expect(container.querySelector('[data-rail-card]')).toHaveAttribute('data-card-picture', 'member'));
    watch.flush();
    expect([...watch.seen]).toEqual(['https://media/member.jpg']);
    expect(container.querySelectorAll('[data-rail-card] img')).toHaveLength(1);
    expect(container.querySelector('[data-card-pending]')).toBeNull();
  });
  it.each([['no pick', ok([])], ['a failed request', { data: null, error: new Error('unavailable') }]])('settled with %s: the stock image with STOCK_FILTER', async (_name, reply) => {
    const { container } = render(wrap(card()));
    await answer(reply as Reply);
    await waitFor(() => expect(container.querySelector('[data-rail-card]')).toHaveAttribute('data-card-picture', 'stock'));
    const stock = container.querySelector('[data-rail-card] img') as HTMLImageElement;
    expect(stock.getAttribute('src')).toBe(STOCK);
    expect((stock.parentElement as HTMLElement).style.filter).toBe(STOCK_FILTER);
    expect(container.querySelector('[data-rail-media], [data-card-pending]')).toBeNull();
  });
  it('a member image that fails to load falls back to the stock state', async () => {
    f.auto = () => ok([photo('https://media/broken.jpg')]);
    const { container } = render(wrap(card()));
    await waitFor(() => expect(container.querySelector('[data-rail-media] img')).not.toBeNull());
    fireEvent.error(container.querySelector('[data-rail-media] img') as Element);
    expect(container.querySelector('[data-rail-card]')).toHaveAttribute('data-card-picture', 'stock');
    expect(container.querySelector('[data-rail-card] img')?.getAttribute('src')).toBe(STOCK);
  });
  it('the picture fades in once on load: opacity 0, then 1 over 180ms ease-out', async () => {
    f.auto = () => ok([photo('https://media/member.jpg')]);
    const { container } = render(wrap(card()));
    await waitFor(() => expect(container.querySelector('[data-rail-media] img')).not.toBeNull());
    const img = container.querySelector('[data-rail-media] img') as HTMLImageElement;
    expect(img.style.opacity).toBe('0');
    expect(PLAYED_PICTURE_FADE).toBe('opacity 180ms ease-out');
    expect(img.style.transition).toBe(PLAYED_PICTURE_FADE);
    fireEvent.load(img);
    expect(img.style.opacity).toBe('1');
    expect(img.style.transition).toBe(PLAYED_PICTURE_FADE);
  });
  it('an image already complete when mounted starts at opacity 1 with no fade', async () => {
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const natural = vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(640);
    try {
      f.auto = () => ok([photo('https://media/member.jpg')]);
      const { container } = render(wrap(card()));
      await waitFor(() => expect(container.querySelector('[data-rail-media] img')).not.toBeNull());
      const img = container.querySelector('[data-rail-media] img') as HTMLImageElement;
      expect(img.style.opacity).toBe('1');
      expect(img.style.transition).toBe('none');
    } finally { complete.mockRestore(); natural.mockRestore(); }
  });
  it('a video fades in on its poster image\u2019s load', async () => {
    f.auto = () => ok([video('https://stream/abc/thumb.jpg')]);
    const { container } = render(wrap(card()));
    await waitFor(() => expect(container.querySelector('[data-rail-media="video"] [data-video-poster]')).not.toBeNull());
    const poster = container.querySelector('[data-video-poster]') as HTMLImageElement;
    const layer = poster.parentElement as HTMLElement;
    expect(layer.style.opacity).toBe('0');
    expect(layer.style.transition).toBe(PLAYED_PICTURE_FADE);
    act(() => { poster.dispatchEvent(new Event('load')); });
    expect(layer.style.opacity).toBe('1');
    expect(container.querySelector('[data-rail-card] img[src="' + STOCK + '"]')).toBeNull();
  });
  it('a card still pending stays portrait, then takes its shape from the settled pick', async () => {
    const { container } = render(wrap(card(group())));
    const el = container.querySelector('[data-rail-card]') as HTMLElement;
    expect(el.style.width).toBe('220px');
    await answer(ok([{ ...photo('https://media/wide.jpg'), width: 1600, height: 900 }]));
    await waitFor(() => expect(el).toHaveAttribute('data-card-shape', 'square'));
    expect(el.style.width).toBe('293px');
    expect(el.style.height).toBe('293px');
  });
});

describe('§3 no later swaps', () => {
  it('the picture is pinned through a refetch with a newer item and a change of displayed activity; pill, golfer and figures still update', async () => {
    f.auto = () => ok([photo('https://media/first.jpg', 'ben', '2026-12-10T10:00:00Z')]);
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
    const client = newClient();
    const v = render(wrap(card(group([round()])), client));
    const src = () => v.container.querySelector('[data-rail-media] img')?.getAttribute('src');
    await waitFor(() => expect(src()).toBe('https://media/first.jpg'));
    // The rows refetch and return a newer item.
    f.auto = () => ok([photo('https://media/newer.jpg', 'ben', '2026-12-14T10:00:00Z'), photo('https://media/first.jpg', 'ben', '2026-12-10T10:00:00Z')]);
    await act(async () => { await client.invalidateQueries(); });
    expect(f.calls).toEqual(['c', 'c']);
    expect(src()).toBe('https://media/first.jpg');
    // The displayed activity changes owner (cardActivityIdentity), which invalidates the rows again.
    f.auto = () => ok([photo('https://media/theirs.jpg', 'sam', '2026-12-15T09:00:00Z')]);
    v.rerender(wrap(card(group([round('r2', 76, 71, '2026-12-14', 'sam', 'Sam Carter'), round()])), client));
    await waitFor(() => expect(f.calls).toEqual(['c', 'c', 'c']));
    await act(async () => { await Promise.resolve(); });
    expect(src()).toBe('https://media/first.jpg');
    expect(v.container.querySelectorAll('[data-rail-card] img')).toHaveLength(1);
    // Everything but the picture is live.
    expect(v.container.querySelector('[data-rail-count]')).toHaveTextContent('2 rounds');
    expect(v.container.querySelector('[data-card-golfer]')).toHaveTextContent('Sam Carter');
    expect(v.container.querySelector('[data-card-figure="Gross"] b')).toHaveTextContent('76');
  });
  it('a stock card stays stock when media arrives later in the visit', async () => {
    f.auto = () => ok([]);
    const client = newClient();
    const v = render(wrap(card(), client));
    await waitFor(() => expect(v.container.querySelector('[data-rail-card]')).toHaveAttribute('data-card-picture', 'stock'));
    f.auto = () => ok([photo('https://media/late.jpg')]);
    await act(async () => { await client.invalidateQueries(); });
    expect(f.calls).toEqual(['c', 'c']);
    expect(v.container.querySelector('[data-rail-card]')).toHaveAttribute('data-card-picture', 'stock');
    expect(v.container.querySelector('[data-rail-media]')).toBeNull();
  });
  it('a fresh visit to the page picks again', async () => {
    f.auto = () => ok([photo('https://media/first.jpg')]);
    fixture();
    const client = newClient();
    const first = render(wrap(<WhoPlayingSection />, client));
    await waitFor(() => expect(first.container.querySelector('[data-rail-media] img')?.getAttribute('src')).toBe('https://media/first.jpg'));
    first.unmount();
    // The same cache now holds different rows: the pin did not outlive the visit.
    f.auto = () => ok([photo('https://media/second.jpg')]);
    await act(async () => { await client.refetchQueries({ type: 'all' }); });
    const second = render(wrap(<WhoPlayingSection />, client));
    await waitFor(() => expect(second.container.querySelector('[data-rail-media] img')?.getAttribute('src')).toBe('https://media/second.jpg'));
  });
});

describe('§4 first screen', () => {
  const gated = () => wrap(<PageLoadGate expect={['whoPlaying']} fallback={<i data-page-fallback="" />}><WhoPlayingSection /></PageLoadGate>);
  it("'whoPlaying' waits for the first two Picked cards' rows, and for no others", async () => {
    fixture();
    const { container } = render(gated());
    const [one, two] = railIds(container, '[data-whats-been-played]');
    expect(container.querySelector('[data-page-fallback]')).not.toBeNull();
    await answer(ok([]), one);
    expect(container.querySelector('[data-page-fallback]')).not.toBeNull();
    await answer(ok([]), two);
    await waitFor(() => expect(container.querySelector('[data-page-fallback]')).toBeNull());
    // Sixteen courses have still not answered.
    expect(f.open.length).toBeGreaterThan(0);
    expect(new Set(f.calls).size).toBeLessThan(18);
  });
  it('releases at 1,200ms when those rows hang, and the cards stay on the shimmer', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    fixture();
    const { container } = render(gated());
    expect(FIRST_PICTURES_CAP_MS).toBe(1200);
    await act(async () => { vi.advanceTimersByTime(FIRST_PICTURES_CAP_MS - 1); });
    expect(container.querySelector('[data-page-fallback]')).not.toBeNull();
    await act(async () => { vi.advanceTimersByTime(1); });
    expect(container.querySelector('[data-page-fallback]')).toBeNull();
    const first = container.querySelector('[data-whats-been-played] [data-rail-card]') as HTMLElement;
    expect(first).toHaveAttribute('data-card-picture', 'pending');
    expect(first.querySelector('img')).toBeNull();
    vi.useRealTimers();
  });
  it('the first two cards of each rail load eagerly, the very first card alone at high priority, the rest lazily', async () => {
    f.auto = () => ok([photo('https://media/member.jpg')]);
    fixture();
    const { container } = render(wrap(<WhoPlayingSection />));
    await waitFor(() => expect(container.querySelectorAll('[data-rail-media] img')).toHaveLength(18));
    for (const rail of ['[data-whats-been-played]', '[data-further-afield]']) {
      const imgs = [...container.querySelectorAll(`${rail} [data-rail-media] img`)];
      expect(imgs.map((img) => img.getAttribute('loading'))).toEqual(imgs.map((_, i) => (i < 2 ? 'eager' : 'lazy')));
      expect(imgs.every((img) => img.getAttribute('decoding') === 'async')).toBe(true);
    }
    const high = [...container.querySelectorAll('[data-rail-media] img[fetchpriority="high"]')];
    expect(high).toHaveLength(1);
    expect(high[0]).toBe(container.querySelector('[data-whats-been-played] [data-rail-media] img'));
  });
  it('a rail on its own marks no card high priority unless it is told it holds the first card', async () => {
    f.auto = () => ok([photo('https://media/member.jpg')]);
    const g = group();
    const rail = { key: 'abroad', kind: 'abroad', nations: ['Portugal'], kicker: 'FURTHER AFIELD', title: 'Abroad', courseIds: ['c'], playedTotal: 1, activity: 1 } as any;
    const { container } = render(wrap(<RegionRails rails={[rail]} groups={[g]} courseMap={new Map([['c', course]])} onOpen={() => {}} />));
    await waitFor(() => expect(container.querySelector('[data-rail-media] img')).not.toBeNull());
    expect(container.querySelector('[data-rail-media] img')).toHaveAttribute('loading', 'eager');
    expect(container.querySelector('img[fetchpriority]')).toBeNull();
  });
});

describe('§1.3 near-viewport no longer decides', () => {
  it('a card never watches the viewport to fetch: no IntersectionObserver is created', async () => {
    f.auto = () => ok([photo('https://media/member.jpg')]);
    const { container } = render(wrap(card()));
    await waitFor(() => expect(container.querySelector('[data-rail-media] img')).not.toBeNull());
    expect(f.observers).toBe(0);
  });
});
