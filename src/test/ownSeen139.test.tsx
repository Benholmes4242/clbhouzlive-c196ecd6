import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: h.rpc, from: vi.fn(() => ({ insert: vi.fn(), select: vi.fn() })) } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'u1' } }) }));
// CardFeed plumbing (as wf2FeedRail): Virtuoso renders every item; FeedCard and HomeRail are stubs exposing what they receive.
vi.mock('react-virtuoso', () => ({
  Virtuoso: ({ data, itemContent, computeItemKey }: any) => (
    <div>{(data ?? []).map((d: any, i: number) => <div key={computeItemKey(i, d)}>{itemContent(i, d)}</div>)}</div>
  ),
}));
vi.mock('@/components/feed/FeedCard', () => ({
  FeedCard: ({ post, courseContext, postRound }: any) => (
    <div data-testid={`feed-card-${post.id}`}>
      {courseContext ? <span data-testid={`course-band-${post.id}`} /> : null}
      {postRound ? <span data-testid={`round-card-${post.id}`} /> : null}
    </div>
  ),
}));
vi.mock('@/components/feed/HomeRail', () => ({ HomeRail: ({ kind }: any) => <div data-testid={`home-rail-${kind}`} /> }));
vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map(), isSettled: () => true }) }));
vi.mock('@/hooks/feed/usePostGolfTags', () => ({ usePostGolfTags: () => ({ withByPost: new Map(), slideTags: new Map() }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'u1' } }) }));
vi.mock('@/components/media-system/utils/feedMapper', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  mapRowToFeedPost: (r: { id: string }) => ({ id: r.id }),
  groupMultiMedia: (ps: { id: string }[]) => ps,
}));
vi.mock('@/lib/errorTracking', () => ({ trackError: vi.fn(), installErrorTracking: vi.fn() }));

import { markOwnFeedPostSeen, __resetOwnFeedSeen } from '@/components/media-system/hooks/useOwnFeedPosts';
import type { FeedPost } from '@/components/media-system/types/media';
import { CardFeed } from '@/components/feed/CardFeed';

/** Fake IntersectionObserver: records live observers and what each observes. */
type FakeObs = { cb: IntersectionObserverCallback; els: Set<Element>; dead: boolean };
const observers: FakeObs[] = [];
class FakeIO {
  o: FakeObs;
  constructor(cb: IntersectionObserverCallback) { this.o = { cb, els: new Set(), dead: false }; observers.push(this.o); }
  observe(el: Element) { this.o.els.add(el); }
  unobserve(el: Element) { this.o.els.delete(el); }
  disconnect() { this.o.els.clear(); this.o.dead = true; }
  takeRecords() { return []; }
}
/** Dwell (half on screen, 1s) on el through every live observer watching it. */
function dwell(el: Element) {
  for (const o of observers) {
    if (o.dead || !o.els.has(el)) continue;
    o.cb([{ target: el, isIntersecting: true, intersectionRatio: 1 } as unknown as IntersectionObserverEntry], {} as IntersectionObserver);
  }
  act(() => { vi.advanceTimersByTime(1100); });
}
const P = (id: string) => ({ id }) as unknown as FeedPost;
function tree(posts: FeedPost[], extra: Record<string, unknown>) {
  return (
    <QueryClientProvider client={new QueryClient()}><MemoryRouter>
      <CardFeed posts={posts} onLike={() => {}} onComment={() => {}} onShare={() => {}} onProfile={() => {}} getLikeState={() => null} getCommentCount={() => 0} {...extra as any} />
    </MemoryRouter></QueryClientProvider>
  );
}
const card = (c: HTMLElement, id: string) => c.querySelector(`[data-post-id="${id}"]`)!;

beforeEach(() => {
  observers.length = 0; h.rpc.mockReset(); __resetOwnFeedSeen();
  (window as any).IntersectionObserver = FakeIO; vi.useFakeTimers();
});
const RealIO = window.IntersectionObserver;
afterEach(() => { vi.useRealTimers(); (window as any).IntersectionObserver = RealIO; });

describe('Brief 139 own posts are marked seen by the card on screen', () => {
  it('with a rail before the own posts, the dwell reports the observed card id', () => {
    const onImpression = vi.fn();
    const posts = [P('own1'), P('own2'), P('r1')];
    const items = [
      { kind: 'post', key: 'post:own2', post: posts[1], postIndex: 0 }, // index deliberately not own2's posts[] slot
      { kind: 'post', key: 'post:own1', post: posts[0], postIndex: 1 },
      { kind: 'post', key: 'post:r1', post: posts[2], postIndex: 2 },
    ];
    const { container } = render(tree(posts, { onImpression, feedItems: items, renderBeforePost: (i: number) => (i === 0 ? <div data-testid="rail" /> : null) }));
    dwell(card(container, 'own2'));
    expect(onImpression).toHaveBeenCalledWith('own2');
    expect(onImpression).not.toHaveBeenCalledWith('own1');
  });

  it('a non-post element never fires', () => {
    const onImpression = vi.fn();
    const { container } = render(tree([P('a')], { onImpression }));
    const stray = document.createElement('div');
    stray.dataset.cardIndex = '0';
    container.appendChild(stray);
    for (const o of observers) if (!o.dead) o.els.add(stray);
    dwell(stray);
    expect(onImpression).not.toHaveBeenCalled();
  });

  it('cards present before a posts change still fire after it', () => {
    const onImpression = vi.fn();
    const first = [P('a'), P('b')];
    const { container, rerender } = render(tree(first, { onImpression }));
    rerender(tree([P('own'), ...first], { onImpression }));
    const live = observers.filter(o => !o.dead);
    expect(live.length).toBe(1);
    expect(live[0].els.has(card(container, 'a'))).toBe(true);
    dwell(card(container, 'a'));
    expect(onImpression).toHaveBeenCalledWith('a');
  });

  it('markOwnFeedPostSeen actually sends the request (the builder is lazy until then)', async () => {
    const then = vi.fn((res: (v: unknown) => unknown) => Promise.resolve(res({ data: 1, error: null })));
    h.rpc.mockReturnValue({ then });
    markOwnFeedPostSeen('x');
    await vi.runAllTimersAsync();
    expect(h.rpc).toHaveBeenCalledWith('mark_own_feed_posts_seen', { p_post_ids: ['x'] });
    expect(then).toHaveBeenCalled();
  });

  it('an RPC error is logged in development, not swallowed', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    h.rpc.mockReturnValue(Promise.resolve({ data: null, error: { message: 'boom' } }));
    markOwnFeedPostSeen('y');
    await vi.runAllTimersAsync();
    expect(spy.mock.calls.some(c => String(c[1]).includes('boom'))).toBe(true);
    spy.mockRestore();
  });
});
