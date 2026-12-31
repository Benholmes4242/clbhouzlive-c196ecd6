/** Brief 283: smooth as silk. Nothing a member is scrolling past changes height mid-flick, in the Clubhouse or on a profile. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { FeedPost } from '@/components/media-system/types/media';

const s = vi.hoisted(() => ({ rpc: [] as string[][], top100: ['c1', 'c2'] as string[], hold: null as null | (() => void), release: [] as Array<() => void> }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ in: async (_c: string, ids: string[]) => ({ data: ids.filter(id => s.top100.includes(id)).map(id => ({ course_id: id, top100_lists: { slug: 'gb-i', is_active: true } })), error: null }) }) }) }),
    rpc: async (_fn: string, args: { p_post_ids: string[] }) => {
      s.rpc.push(args.p_post_ids);
      await new Promise<void>((r) => { s.release.push(r); });
      return { data: args.p_post_ids.map((post_id) => ({ post_id, course_id: 'c1', list_slug: 'gb-i', logo_url: null, ordinal: 1, date: '2026-12-01', rare: false })), error: null };
    },
  },
}));

import {
  LATE_READ_CAP_MS, SCROLL_IDLE_MS, canDropCard, canReshapeCard, commentShapeKey, golfShapeKey, peopleShapeKey, scrollIsIdle, stampShapeKey, useCardHold, watchScroll,
} from '@/components/feed/feedShapeHold';
import { useFeedPostStampsRead } from '@/hooks/feed/useFeedPostStamps';
import { useTop100CourseIdsRead } from '@/hooks/feed/useTop100CourseIds';

const VIEW = { top: 0, bottom: 800 };
const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');

let frames: FrameRequestCallback[] = [];
beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return frames.length; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  s.rpc = []; s.release = [];
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const flushFrames = () => { const f = frames; frames = []; f.forEach((cb) => cb(0)); };

describe('Brief 283 the rules', () => {
  it('T1 a card may change below the viewport at once, above it only when idle, on screen only below the fold', () => {
    expect(canReshapeCard({ top: 800, bottom: 1400 }, null, VIEW, false)).toBe(true);
    expect(canReshapeCard({ top: -700, bottom: 0 }, null, VIEW, false)).toBe(false);
    expect(canReshapeCard({ top: -700, bottom: 0 }, null, VIEW, true)).toBe(true);
    expect(canReshapeCard({ top: 100, bottom: 900 }, 800, VIEW, false)).toBe(true);
    expect(canReshapeCard({ top: 100, bottom: 900 }, 799, VIEW, true)).toBe(false);
    expect(canReshapeCard({ top: 100, bottom: 700 }, null, VIEW, true)).toBe(false);
  });
  it('T2 a held removal: below at once, above only when idle, never on screen', () => {
    expect(canDropCard({ top: 800, bottom: 1400 }, VIEW, false)).toBe(true);
    expect(canDropCard({ top: -700, bottom: 0 }, VIEW, false)).toBe(false);
    expect(canDropCard({ top: -700, bottom: 0 }, VIEW, true)).toBe(true);
    expect(canDropCard({ top: 100, bottom: 700 }, VIEW, true)).toBe(false);
  });
  it('T3 shape keys: only what changes height counts', () => {
    const line = (id: string, content: string) => ({ comment_id: id, content });
    expect(commentShapeKey(null)).toBe('');
    expect(commentShapeKey({ ...line('a', 'hi'), thread_count: 1 })).toBe(commentShapeKey({ ...line('a', 'hi'), thread_count: 1 }));
    expect(commentShapeKey({ ...line('a', 'hi'), thread_count: 1 })).not.toBe(commentShapeKey({ ...line('b', 'hi'), thread_count: 2, recent: [line('b', 'hi'), line('a', 'hi')] }));
    expect(commentShapeKey({ ...line('a', '  '), thread_count: 1 })).toBe(`#1`);
    expect(stampShapeKey(null)).toBe('');
    expect(stampShapeKey({ list_slug: 'gb-i' })).toBe(stampShapeKey({ list_slug: 'global' }));
    expect(peopleShapeKey([{ userId: 'u1' }])).not.toBe(peopleShapeKey([{ userId: 'u1' }, { userId: 'u2' }]));
    expect(peopleShapeKey([])).toBe('');
    expect(golfShapeKey(null)).toBe('');
    expect(golfShapeKey({})).toBe('golf');
    expect(SCROLL_IDLE_MS).toBe(250);
    expect(LATE_READ_CAP_MS).toBe(1500);
  });
});

describe('Brief 283 watching the scroller', () => {
  it('T4 checks at most once a frame while scrolling, then once idle; idle until the first scroll', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'] });
    const el = document.createElement('div');
    expect(scrollIsIdle(el)).toBe(true);
    const calls: boolean[] = [];
    const stop = watchScroll(el, (idle) => calls.push(idle));
    expect(calls).toEqual([true]);
    for (let i = 0; i < 5; i++) el.dispatchEvent(new Event('scroll'));
    expect(scrollIsIdle(el)).toBe(false);
    flushFrames();
    expect(calls).toEqual([true, false]);
    vi.advanceTimersByTime(SCROLL_IDLE_MS - 1);
    expect(calls).toEqual([true, false]);
    vi.advanceTimersByTime(1);
    expect(calls).toEqual([true, false, true]);
    stop();
    el.dispatchEvent(new Event('scroll'));
    flushFrames();
    vi.advanceTimersByTime(SCROLL_IDLE_MS);
    expect(calls).toEqual([true, false, true]);
  });
});

function scrollerWith(cards: Record<string, { top: number; bottom: number }>) {
  const scroller = document.createElement('div');
  scroller.getBoundingClientRect = () => ({ top: 0, bottom: 800, left: 0, right: 390, width: 390, height: 800, x: 0, y: 0, toJSON: () => ({}) });
  for (const [id, r] of Object.entries(cards)) {
    const el = document.createElement('div');
    el.dataset.postId = id;
    el.getBoundingClientRect = () => ({ ...r, left: 0, right: 390, width: 390, height: r.bottom - r.top, x: 0, y: r.top, toJSON: () => ({}) });
    scroller.appendChild(el);
  }
  document.body.appendChild(scroller);
  return scroller;
}

describe('Brief 283 holding a painted card', () => {
  it('T5 before first paint and for a new card the current value is taken; after it a shape change is held', () => {
    let data: Record<string, string> = { a: '', b: '' };
    const { result, rerender } = renderHook(({ painted, ids }: { painted: boolean; ids: string[] }) => useCardHold<string>({ ids, want: (id) => data[id] ?? '', keyOf: (v) => v, scroller: null, painted }), { initialProps: { painted: false, ids: ['a', 'b'] } });
    data = { a: 'one', b: '' };
    rerender({ painted: false, ids: ['a', 'b'] });
    expect(result.current.get('a')).toBe('one');
    const v = result.current.version;
    data = { a: 'two', b: '', c: 'new' };
    rerender({ painted: true, ids: ['a', 'b', 'c'] });
    expect(result.current.get('a')).toBe('one');
    expect(result.current.get('c')).toBe('new');
    expect(result.current.version).toBeGreaterThan(v);
  });

  it('T6 below the viewport it lands at once; above it waits for idle; on screen it waits; the getter is stable', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'] });
    const scroller = scrollerWith({ below: { top: 900, bottom: 1500 }, above: { top: -900, bottom: -100 }, onscreen: { top: 100, bottom: 700 } });
    let data: Record<string, string> = { below: 'x', above: 'x', onscreen: 'x' };
    const ids = ['above', 'onscreen', 'below'];
    const { result, rerender } = renderHook(() => useCardHold<string>({ ids, want: (id) => data[id], keyOf: (v) => v, scroller, painted: true }));
    const get = result.current.get;
    scroller.dispatchEvent(new Event('scroll'));
    data = { below: 'y', above: 'y', onscreen: 'y' };
    rerender();
    act(() => { flushFrames(); });
    expect(result.current.get('below')).toBe('y');
    expect(result.current.get('above')).toBe('x');
    expect(result.current.get('onscreen')).toBe('x');
    act(() => { vi.advanceTimersByTime(SCROLL_IDLE_MS); });
    expect(result.current.get('above')).toBe('y');
    expect(result.current.get('onscreen')).toBe('x');
    expect(result.current.get).toBe(get);
    scroller.remove();
  });

  it('T7 a card the list has not rendered lands at once after the last rendered card, and otherwise waits', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'] });
    const scroller = scrollerWith({ b: { top: 100, bottom: 700 } });
    let data: Record<string, string> = { a: 'x', b: 'x', c: 'x' };
    const { result, rerender } = renderHook(() => useCardHold<string>({ ids: ['a', 'b', 'c'], want: (id) => data[id], keyOf: (v) => v, scroller, painted: true }));
    scroller.dispatchEvent(new Event('scroll'));
    data = { a: 'y', b: 'x', c: 'y' };
    rerender();
    act(() => { flushFrames(); vi.advanceTimersByTime(SCROLL_IDLE_MS); });
    expect(result.current.get('c')).toBe('y');
    expect(result.current.get('a')).toBe('x');
    scroller.remove();
  });
});

const post = (id: string, courseId: string): FeedPost => ({ id, userId: 'u9', actorType: 'personal', isReview: true, review: { courseId }, mediaItems: [] } as unknown as FeedPost);
const wrap = (client: QueryClient) => ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;

describe('Brief 283 a later page never empties what is on screen', () => {
  it('T8 the stamps already read stay while the next page reads, and settled waits for it', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const top = new Set(['c1']);
    const { result, rerender } = renderHook(({ posts }: { posts: FeedPost[] }) => useFeedPostStampsRead(posts, 'viewer', top), { wrapper: wrap(client), initialProps: { posts: [post('p1', 'c1')] } });
    expect(result.current.settled).toBe(false);
    await waitFor(() => expect(s.release.length).toBe(1));
    await act(async () => { s.release.shift()!(); });
    await waitFor(() => expect(result.current.settled).toBe(true));
    expect([...result.current.stamps.keys()]).toEqual(['p1']);
    rerender({ posts: [post('p1', 'c1'), post('p2', 'c1')] });
    await waitFor(() => expect(s.release.length).toBe(1));
    expect(result.current.settled).toBe(false);
    expect([...result.current.stamps.keys()]).toEqual(['p1']);
    expect(s.rpc).toEqual([['p1'], ['p2']]);
    await act(async () => { s.release.shift()!(); });
    await waitFor(() => expect(result.current.settled).toBe(true));
    expect([...result.current.stamps.keys()]).toEqual(['p1', 'p2']);
  });

  it('T9 the Top 100 set keeps the courses already read while the next page reads', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result, rerender } = renderHook(({ posts }: { posts: FeedPost[] }) => useTop100CourseIdsRead(posts), { wrapper: wrap(client), initialProps: { posts: [post('p1', 'c1')] } });
    await waitFor(() => expect(result.current.settled).toBe(true));
    expect([...result.current.ids]).toEqual(['c1']);
    rerender({ posts: [post('p1', 'c1'), post('p2', 'c2'), post('p3', 'c3')] });
    expect([...result.current.ids]).toEqual(['c1']);
    await waitFor(() => expect(result.current.settled).toBe(true));
    expect([...result.current.ids].sort()).toEqual(['c1', 'c2']);
  });
  it('T10 with nothing to read, every read counts as settled', () => {
    const client = new QueryClient();
    const a = renderHook(() => useFeedPostStampsRead([], 'viewer', new Set()), { wrapper: wrap(client) });
    const b = renderHook(() => useTop100CourseIdsRead([]), { wrapper: wrap(client) });
    expect(a.result.current.settled).toBe(true);
    expect(b.result.current.settled).toBe(true);
  });
});

describe('Brief 283 wiring', () => {
  const card = read('components/feed/CardFeed.tsx');
  const light = read('components/posts-tab/LightCardFeed.tsx');
  it('T11 both feeds read the late data on the whole loaded list and release a later page only once it has settled', () => {
    expect(card).toContain('const releasedLate = usePageRelease(allPosts.length, lateSettled, stableLayout && firstPainted, LATE_READ_CAP_MS);');
    expect(light).toContain('const releasedLate = usePageRelease(allPosts.length, lateSettled, painted, LATE_READ_CAP_MS);');
    for (const src of [card, light]) {
      expect(src).toMatch(/const lateSettled = [\s\S]*isSettled\(id\)\)[\s\S]*golfTags\.settled !== false && [\s\S]*top100Read\.settled && stampsRead\.settled;/);
      expect(src).toContain('const stampsRead = useFeedPostStampsRead(allPosts, currentUserId, top100Read.ids);');
      expect(src).toContain("<FeedReviewTop100Provider posts={posts} ids={top100Read.ids}>");
      expect(src).toContain('commentPreview={commentHold.get(post.id) ?? null}');
      expect(src).toContain('playedWith={withHold.get(post.id) ?? undefined}');
    }
    expect(light).toContain('golfContextRead.settled');
    expect(light).toContain('golfContext={golfHold.get(post.id)');
  });
  it('T12 the Clubhouse removal and reshape checks run through watchScroll with the idle rule, never per scroll event', () => {
    expect(card).toContain('return el ? !canDropCard(el.getBoundingClientRect(), box, idle) : !idle;');
    expect(card).toContain("if (el ? !canReshapeCard(el.getBoundingClientRect(), media?.getBoundingClientRect().bottom ?? null, box, idle) : !idle) continue;");
    expect(card.match(/return watchScroll\(scroller, check\);/g)?.length).toBe(2);
    expect(card).not.toMatch(/addEventListener\('scroll', check/);
    expect(card).not.toMatch(/\bmayReshape\(|isOutsideViewport\(/);
  });
});
