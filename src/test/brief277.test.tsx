/** Brief 277: the Top 100 stamp on the review post that earned it (feed_stamp_options.html, option C). Real FeedCard → ReviewPostCard. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { FeedPost } from '@/components/media-system/types/media';

const s = vi.hoisted(() => ({ stamps: [] as Record<string, unknown>[], rpc: [] as string[][], top100: ['c1'] as string[], rpcError: false }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ in: async (_c: string, ids: string[]) => ({ data: ids.filter(id => s.top100.includes(id)).map(id => ({ course_id: id, top100_lists: { slug: 'gb-i', is_active: true } })), error: null }) }) }) }),
    rpc: async (fn: string, args: { p_post_ids: string[] }) => {
      if (fn !== 'get_top100_post_stamps') return { data: null, error: null };
      s.rpc.push(args.p_post_ids);
      if (s.rpcError) return { data: null, error: { message: 'boom' } };
      return { data: s.stamps.filter(r => args.p_post_ids.includes(r.post_id as string)), error: null };
    },
  },
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/store/clubhouseStore', () => ({ useClubhouseStore: (sel: (x: unknown) => unknown) => sel({ carouselPositions: new Map(), carouselPositionsByTab: {} }) }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: () => vi.fn() }));
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: null }) }));
vi.mock('@/hooks/useManageableBusinessIds', () => ({ useManageableBusinessIds: () => new Set(), useTeamBusinessIds: () => new Set() }));
vi.mock('@/lib/impressions/useImpressionObserver', () => ({ useImpressionObserver: () => {} }));
vi.mock('@/components/feed/FeedActorPicker', () => ({ FeedActorPicker: () => null }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: () => null }));
vi.mock('@/components/feed/MediaCarousel', () => ({ MediaCarousel: () => null }));
vi.mock('@/components/feed/InlineVideo', () => ({ InlineVideo: () => null }));
vi.mock('@/components/feed/CourseStatsSheet', () => ({ CourseStatsSheet: () => null }));
vi.mock('@/components/feed/PostCourseBand', () => ({ PostCourseBand: () => null }));
vi.mock('@/components/feed/FeedCommentPreview', () => ({ FeedCommentPreview: () => null }));
vi.mock('@/components/feed/FeedFollowPill', () => ({ FeedFollowPill: () => null }));
vi.mock('@/components/feed/HeartBurst', () => ({ HeartBurst: () => null }));
vi.mock('@/components/posts/PostOwnerMenu', () => ({ PostOwnerMenu: () => null }));
vi.mock('@/features/explore-magazine/ExploreCard', () => ({ ExploreCard: () => null }));
vi.mock('@/features/explore-magazine/FeaturedRoundCard', () => ({ FeaturedRoundCard: () => null }));

import { FeedCard } from '@/components/feed/FeedCard';
import { FeedReviewTop100Provider } from '@/hooks/feed/useTop100CourseIds';
import { FeedPostStampsProvider, stampCandidateIds } from '@/hooks/feed/useFeedPostStamps';
import { STAMP_LIST_LABEL, readPostStamps, resetStampPressedForTests, stampCaption, stampOrdinal, stampPassportHref, stampSub, stampTitle } from '@/components/feed/feedPostStampRules';

const LOGO = 'https://x.test/course-logos/c1.webp';
const stampRow = (post_id: string, over: Record<string, unknown> = {}) => ({ post_id, course_id: 'c1', list_slug: 'gb-i', logo_url: LOGO, ordinal: 23, date: '2026-12-04', rare: false, ...over });
const IMG = [{ id: 'm1', type: 'image', url: 'https://x.test/a.jpg', imageUrl: 'https://x.test/a.jpg', width: 1, height: 1 }];
const VID = [{ id: 'm2', type: 'video', url: 'https://x.test/a.m3u8', thumbnailUrl: 'https://x.test/a.jpg', width: 1, height: 1 }];
const review = (id: string, over: Record<string, unknown> = {}) => ({
  id, userId: 'u9', actorType: 'personal', actorId: 'u9', displayName: 'Max Ranson', avatarUrl: '',
  createdAt: '2026-12-11T00:00:00Z', caption: 'Lovely links', isReview: true, mediaItems: IMG,
  review: { reviewId: `r-${id}`, courseId: 'c1', courseName: 'Royal Cinque Ports Golf Club', rating: 9.2, reviewText: 'Lovely links', breakdown: { design: 9, conditions: 9, clubhouse: 9, facilities: 9 } },
  ...over,
}) as unknown as FeedPost;

let loc = '';
function Probe() { const l = useLocation(); loc = `${l.pathname}${l.search}`; return null; }
function feed(posts: FeedPost[], viewer: string | null = 'viewer', client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  const tree = (list: FeedPost[]) => <QueryClientProvider client={client}><MemoryRouter><Probe />
    <FeedReviewTop100Provider posts={list}><FeedPostStampsProvider posts={list} viewerId={viewer}>
      {list.map(p => <FeedCard key={p.id} post={p} liked={false} likeCount={0} commentCount={0} onLike={vi.fn()} onComment={vi.fn()} onShare={vi.fn()} onOpenMedia={vi.fn()} onProfile={vi.fn()} layout="mediaFirst" currentUserId={viewer ?? undefined} />)}
    </FeedPostStampsProvider></FeedReviewTop100Provider>
  </MemoryRouter></QueryClientProvider>;
  const r = render(tree(posts));
  return { ...r, again: (list: FeedPost[]) => r.rerender(tree(list)) };
}
const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };

class IO { static all: IO[] = []; cb: IntersectionObserverCallback; els: Element[] = []; constructor(cb: IntersectionObserverCallback) { this.cb = cb; IO.all.push(this); } observe(el: Element) { this.els.push(el); } disconnect() { this.els = []; } unobserve() {} takeRecords() { return []; }
  static fire() { for (const io of IO.all) if (io.els.length) io.cb(io.els.map(target => ({ target, isIntersecting: true, intersectionRatio: 1 })) as unknown as IntersectionObserverEntry[], io as unknown as IntersectionObserver); } }

const realIO = (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
beforeEach(() => { s.stamps = []; s.rpc = []; s.top100 = ['c1']; s.rpcError = false; loc = ''; resetStampPressedForTests(); IO.all = []; (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = IO; });
afterEach(() => { cleanup(); (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = realIO; });

describe('Brief 277 rules', () => {
  it('T1 ordinals, list names and the line', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 100, 101, 111, 112].map(stampOrdinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '100th', '101st', '111th', '112th']);
    expect(STAMP_LIST_LABEL).toEqual({ global: 'Global', 'gb-i': 'GB&I', europe: 'Europe', usa: 'USA' });
    expect(stampSub({ ordinal: 23, list_slug: 'gb-i', rare: false })).toBe('23rd on the GB&I Top 100');
    expect(stampSub({ ordinal: 1, list_slug: 'global', rare: true })).toBe('A rare one · 1st on the Global Top 100');
    expect(stampCaption('2026-12-04')).toBe('DEC 2026');
    expect(stampCaption(null)).toBeNull();
  });
  it('T2 whose stamp: first name, "You" on your own post, a plain fallback with no name', () => {
    expect(stampTitle('Max Ranson', false)).toBe('Max earned a stamp');
    expect(stampTitle('Max Ranson', true)).toBe('You earned a stamp');
    expect(stampTitle('  ', false)).toBe('A stamp earned');
  });
  it('T3 the passport opens on the author\'s profile, or yours', () => {
    expect(stampPassportHref('gb-i', 'u9', false)).toBe('/profile/u9?tab=overview&honour=top100:gb-i');
    expect(stampPassportHref('usa', 'me', true)).toBe('/profile?tab=overview&honour=top100:usa');
  });
  it('T4 only well-formed rows are read', () => {
    const rows = readPostStamps([stampRow('a'), stampRow('b', { list_slug: 'mars' }), stampRow('c', { ordinal: 0 }), { post_id: 'd' }, null, stampRow('e', { logo_url: '', rare: 'yes', date: 5 })]);
    expect(rows.map(r => r.post_id)).toEqual(['a', 'e']);
    expect(rows[1]).toMatchObject({ logo_url: null, rare: false, date: null });
    expect(readPostStamps(null)).toEqual([]);
  });
  it('T5 only members\' review posts on a Top 100 course are asked about, once each, in order', () => {
    const posts = [review('p2'), review('p1'), review('p1'), review('p3', { isReview: false }), review('p4', { actorType: 'business' }), review('p5', { review: { courseId: 'c9' } })];
    expect(stampCandidateIds(posts, new Set(['c1']))).toEqual(['p1', 'p2']);
  });
});

describe('Brief 277 on the card', () => {
  it('T6 option C: the tile on the photo and the line under the course name, before the words', async () => {
    s.stamps = [stampRow('p1')];
    const { container } = feed([review('p1')]);
    await waitFor(() => expect(container.querySelector('[data-feed-stamp-line]')).not.toBeNull());
    const tile = container.querySelector('[data-review-media] [data-feed-stamp-tile="gb-i"]')!;
    expect(tile).not.toBeNull();
    expect(tile.querySelector('img')!.getAttribute('src')).toBe(LOGO);
    expect(tile.textContent).toBe('DEC 2026');
    const line = container.querySelector('[data-feed-stamp-line]')!;
    expect(line.textContent).toBe('Max earned a stamp23rd on the GB&I Top 100Passport ›');
    const score = container.querySelector('[data-review-score-container]')!;
    const body = container.querySelector('[data-review-body]')!;
    expect(score.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(line.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect((container.querySelector('[data-feed-stamp-line-wrap]') as HTMLElement).dataset.feedStampLineWrap).toBe('media');
  });
  it('T7 your own post says "You"; a rare course carries the RARE band and says so', async () => {
    s.stamps = [stampRow('p1', { rare: true })];
    const { container } = feed([review('p1', { userId: 'viewer' })], 'viewer');
    await waitFor(() => expect(container.querySelector('[data-feed-stamp-line]')).not.toBeNull());
    expect(container.querySelector('[data-feed-stamp-line] b')!.textContent).toBe('You earned a stamp');
    expect(container.querySelector('[data-feed-stamp-line]')!.textContent).toContain('A rare one · 23rd on the GB&I Top 100');
    expect(container.querySelector('.fs277-rare')!.textContent).toBe('RARE');
  });
  it('T8 a post the read does not answer for carries nothing; neither does a failed read', async () => {
    s.stamps = [stampRow('p1')];
    const a = feed([review('p2')]);
    await waitFor(() => expect(s.rpc.length).toBe(1));
    expect(a.container.querySelector('[data-feed-stamp-line], [data-feed-stamp-tile]')).toBeNull();
    cleanup(); s.rpcError = true; s.rpc = [];
    const b = feed([review('p1')]);
    await waitFor(() => expect(s.rpc.length).toBe(1));
    expect(b.container.querySelector('[data-feed-stamp-line], [data-feed-stamp-tile]')).toBeNull();
  });
  it('T9 signed out, business posts and courses off every list are never asked about', async () => {
    s.stamps = [stampRow('p1')];
    const a = feed([review('p1')], null);
    await new Promise(r => setTimeout(r, 30));
    expect(s.rpc).toEqual([]);
    expect(a.container.querySelector('[data-feed-stamp-line]')).toBeNull();
    cleanup();
    feed([review('p4', { actorType: 'business' }), review('p5', { review: { courseId: 'c9', courseName: 'Elsewhere' } })]);
    await new Promise(r => setTimeout(r, 30));
    expect(s.rpc).toEqual([]);
  });
  it('T10 a words-only review shows the line alone; a video moves the tile below the length chip', async () => {
    s.stamps = [stampRow('p1'), stampRow('p2')];
    const { container } = feed([review('p1', { mediaItems: [] }), review('p2', { mediaItems: VID })]);
    await waitFor(() => expect(container.querySelectorAll('[data-feed-stamp-line]').length).toBe(2));
    const tiles = container.querySelectorAll('[data-feed-stamp-tile]');
    expect(tiles.length).toBe(1);
    expect(tiles[0].classList.contains('fs277-video')).toBe(true);
    expect((container.querySelector('[data-feed-stamp-line-wrap]') as HTMLElement).dataset.feedStampLineWrap).toBe('words');
  });
  it('T11 the line and the tile open the author\'s passport', async () => {
    s.stamps = [stampRow('p1')];
    const { supabase } = await import('@/integrations/supabase/client');
    const { UNSAFE_NavigationContext } = await import('react-router-dom');
    const rpcClient = supabase as unknown as { rpc: (fn: string, args: unknown) => Promise<{ data: unknown; error: unknown }> };
    const originalRpc = rpcClient.rpc;
    const rpc = vi.spyOn(rpcClient, 'rpc').mockImplementation(async (fn, args) => {
      if (fn === 'get_top100_collection') return { data: {
        visible: true, own: false, list: { slug: 'gb-i', name: 'GB&I Top 100' },
        holder: { name: 'Max Ranson', avatar_url: null }, total: 100, collected: 1,
        courses: [], nations: [], intro_seen: true, new_course_ids: [],
      }, error: null };
      return originalRpc(fn, args);
    });
    let navigator: React.ContextType<typeof UNSAFE_NavigationContext>['navigator'];
    function OriginProbe() { navigator = React.useContext(UNSAFE_NavigationContext).navigator; return <Probe />; }
    const scroller = document.createElement('div');
    scroller.id = 'root';
    document.body.appendChild(scroller);
    const posts = [review('p1')];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const view = render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/clubhouse']}><OriginProbe />
      <FeedReviewTop100Provider posts={posts}><FeedPostStampsProvider posts={posts} viewerId="viewer">
        <FeedCard post={posts[0]} liked={false} likeCount={0} commentCount={0} onLike={vi.fn()} onComment={vi.fn()} onShare={vi.fn()} onOpenMedia={vi.fn()} onProfile={vi.fn()} layout="mediaFirst" currentUserId="viewer" />
      </FeedPostStampsProvider></FeedReviewTop100Provider>
    </MemoryRouter></QueryClientProvider>, { container: scroller });
    const push = vi.spyOn(navigator!, 'push');
    try {
      await waitFor(() => expect(view.container.querySelector('[data-feed-stamp-line] button')).not.toBeNull());
      scroller.scrollTop = 480;
      for (const selector of ['[data-feed-stamp-line] button', '[data-feed-stamp-tile] button']) {
        press(view.container.querySelector(selector)!);
        await waitFor(() => expect(document.querySelector('[role="dialog"][aria-label="GB&I Top 100"]')).not.toBeNull());
        expect(loc).toBe('/clubhouse');
        expect(push).not.toHaveBeenCalled();
        expect(scroller.querySelector('[data-feed-stamp-line]')).not.toBeNull();
        const dialog = document.querySelector('[role="dialog"][aria-label="GB&I Top 100"]')!;
        press(dialog.querySelector('button[aria-label="Back"]')!);
        await waitFor(() => expect(document.querySelector('[data-top100-collection]')).toBeNull());
        expect(loc).toBe('/clubhouse');
        expect(scroller.scrollTop).toBe(480);
        expect(push).not.toHaveBeenCalled();
      }
    } finally {
      view.unmount(); scroller.remove(); push.mockRestore(); rpc.mockRestore();
    }
  });
  it('T12 one read per page of new posts; posts already read are not asked about again', async () => {
    s.stamps = [stampRow('p1')];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const r = feed([review('p2'), review('p1')], 'viewer', client);
    await waitFor(() => expect(s.rpc).toEqual([['p1', 'p2']]));
    r.again([review('p2'), review('p1'), review('p3')]);
    await waitFor(() => expect(s.rpc).toEqual([['p1', 'p2'], ['p3']]));
    expect(r.container.querySelectorAll('[data-feed-stamp-line]').length).toBe(1);
  });
});

describe('Brief 277 press once', () => {
  it('T13 waits out of view, presses when it comes into view, and stays still on a remount that session', async () => {
    s.stamps = [stampRow('p1')];
    const a = feed([review('p1')]);
    await waitFor(() => expect(a.container.querySelector('[data-feed-stamp-tile]')).not.toBeNull());
    const btn = () => a.container.querySelector('[data-feed-stamp-tile] button')!;
    expect(btn().classList.contains('fs277-wait')).toBe(true);
    expect(a.container.querySelector('[data-feed-stamp-line] button')!.classList.contains('fs277-wait')).toBe(true);
    act(() => IO.fire());
    expect(btn().classList.contains('fs277-go')).toBe(true);
    expect(a.container.querySelector('.fs277-ink')!.classList.contains('fs277-go')).toBe(true);
    expect(a.container.querySelector('[data-feed-stamp-line] button')!.classList.contains('fs277-go')).toBe(true);
    cleanup();
    const b = feed([review('p1')]);
    await waitFor(() => expect(b.container.querySelector('[data-feed-stamp-tile]')).not.toBeNull());
    expect(b.container.querySelector('[data-feed-stamp-tile] button')!.classList.contains('fs277-still')).toBe(true);
  });
  it('T14 without IntersectionObserver the stamp is simply there, still', async () => {
    (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = undefined;
    s.stamps = [stampRow('p1')];
    const { container } = feed([review('p1')]);
    await waitFor(() => expect(container.querySelector('[data-feed-stamp-tile]')).not.toBeNull());
    expect(container.querySelector('[data-feed-stamp-tile] button')!.classList.contains('fs277-still')).toBe(true);
  });
});

describe('Brief 277 source', () => {
  const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
  it('T15 reduced motion shows the stamp still; an open hole card hides the tile; nothing changes size when pressed', () => {
    const css = read('components/feed/feedPostStamp.css');
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none/);
    expect(css).toContain('[data-review-media]:has([data-feed-hole-open]) .fs277-tile-wrap { visibility: hidden; }');
    expect(css).not.toMatch(/:active/);
    expect(css).not.toMatch(/font-weight: (300|800|900)/);
  });
  it('T16 both feeds mount the stamps; a passport link opens on anyone\'s profile, other honour links stay the owner\'s', () => {
    for (const f of ['components/feed/CardFeed.tsx', 'components/posts-tab/LightCardFeed.tsx']) expect(read(f)).toContain('<FeedPostStampsProvider posts={posts} viewerId={currentUserId}>');
    const page = read('pages/ProfilePageV2.tsx');
    expect(page).toContain('const passportLink = !!honourIntent && isCollectionTop100Honour(honourIntent.kind, honourIntent.scope);');
    expect(page.match(/isSelf \|\| passportLink \? honourIntent : null/g)?.length).toBe(2);
    expect(read('features/honours/HonoursSection.tsx')).toContain('if (!intent || !(isSelf || isCollectionTop100Honour(intent.kind, intent.scope)) || !data?.visible) return;');
  });
});
