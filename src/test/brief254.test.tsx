/**
 * BRIEF 254 — Clubhouse first load: nothing moves once the skeleton goes.
 * §4.3: (a) the skeleton waits for every §1.1 source and releases at
 * FIRST_PAINT_CAP_MS otherwise; (b) a pending round card and its resolved card
 * draw the same boxes; (c) a card scheduled for removal stays while in view and
 * goes once out of view; (d) the profile Posts tab keeps the 600ms cap.
 */
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const session = vi.hoisted(() => ({ user: null as { id: string } | null, invoke: vi.fn() }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: session.user, session: null, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: (...args: unknown[]) => session.invoke(...args) } } }));

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  FIRST_PAINT_CAP_MS, FIRST_PAINT_SOURCE_KEYS, firstPaintSettled, useAccumulatedMap, useFirstPaintGate, usePageRelease,
  type FirstPaintSources,
} from '@/hooks/feed/firstPaintGate';
import { ROUND_CHAIN_CAP_MS, useRoundChainGate } from '@/hooks/feed/useRoundChainGate';
import { applyStableDrops, cardShapeKey, isOutsideViewport, mayReshape, newStableDropState, releaseHeld } from '@/components/feed/stableDrops';
import { ScorePostBody } from '@/components/feed/ScorePostBody';
import { roundPlotReserve } from '@/components/feed/roundPostItem';
import { SettledSlot } from '@/components/feed/SettledSlot';
import { FOLLOW_RAIL_RESERVE_PX } from '@/features/find-people/WhoToFollowRail';
import { useClubMedia } from '@/hooks/useClubMedia';
import type { PostRound } from '@/hooks/feed/usePostRounds';

const src = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
const ALL: FirstPaintSources = { roundChain: true, consequence: true, courseMeta: true, weekPick: true, ownFeed: true, tenBlocks: true, golfContext: true, videoDetails: true };

beforeEach(() => { vi.useFakeTimers(); session.user = null; session.invoke.mockReset(); });
afterEach(() => { vi.useRealTimers(); });

describe('Brief 254 §1 — one first-paint gate', () => {
  it('names every §1.1 source and is settled only when each one is', () => {
    expect([...FIRST_PAINT_SOURCE_KEYS].sort()).toEqual(['consequence', 'courseMeta', 'golfContext', 'ownFeed', 'roundChain', 'tenBlocks', 'videoDetails', 'weekPick']);
    expect(firstPaintSettled(ALL)).toBe(true);
    for (const key of FIRST_PAINT_SOURCE_KEYS) expect(firstPaintSettled({ ...ALL, [key]: false })).toBe(false);
  });

  it.each(FIRST_PAINT_SOURCE_KEYS.map((k) => [k]))('the skeleton stays up while %s is outstanding and goes when it settles', (key) => {
    const { result, rerender } = renderHook(({ s }: { s: FirstPaintSources }) => useFirstPaintGate(firstPaintSettled(s), true), { initialProps: { s: { ...ALL, [key]: false } } });
    expect(result.current).toBe(false);
    act(() => { vi.advanceTimersByTime(FIRST_PAINT_CAP_MS - 1); });
    expect(result.current).toBe(false);
    rerender({ s: ALL });
    expect(result.current).toBe(true);
  });

  it('releases at FIRST_PAINT_CAP_MS when a source never settles, and not before', () => {
    expect(FIRST_PAINT_CAP_MS).toBe(1500);
    const { result } = renderHook(() => useFirstPaintGate(false, true));
    act(() => { vi.advanceTimersByTime(1499); });
    expect(result.current).toBe(false);
    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe(true);
  });

  it('the clock starts only once the feed has posts, and an open gate does not close again', () => {
    const { result, rerender } = renderHook(({ settled, armed }: { settled: boolean; armed: boolean }) => useFirstPaintGate(settled, armed), { initialProps: { settled: false, armed: false } });
    act(() => { vi.advanceTimersByTime(5000); });
    expect(result.current).toBe(false);
    rerender({ settled: true, armed: true });
    expect(result.current).toBe(true);
    rerender({ settled: false, armed: true });
    expect(result.current).toBe(true);
  });

  it('the Clubhouse feeds every source into the skeleton and reads the Top 10 blocks itself', () => {
    const club = src('src/pages/Clubhouse.tsx');
    const start = club.indexOf('useFirstPaintGate(firstPaintSettled({');
    // The eight sources only: the object handed to firstPaintSettled.
    const gate = club.slice(start, club.indexOf('}),', start));
    for (const key of FIRST_PAINT_SOURCE_KEYS) expect(gate).toContain(`${key}:`);
    expect(gate).toContain('ownFeed.isFetched');
    expect(gate).not.toContain('isLoading');
    expect(club).toContain('useClubhouseSkeletonTiming(!isLoading && posts.length > 0 && roundsReady)');
    expect(club).toContain('const tenRead = useTenPostBlocks(tenPostIds);');
    expect(club).toContain('tenPosts={tenPosts}');
    expect(club).not.toContain('useRoundChainGate');
  });

  it('CardFeed still reads the Top 10 blocks itself when the page passes none', () => {
    const feed = src('src/components/feed/CardFeed.tsx');
    expect(feed).toContain("useTenPostBlocks(tenPostsProp ? [] : incomingPosts.filter(p => p.postType === 'top_ten').map(p => p.id))");
    expect(feed).toContain('const tenPosts = tenPostsProp ?? ownTenPosts;');
    expect(src('src/components/posts-tab/LightCardFeed.tsx')).not.toContain('stableLayout');
  });

  it('§1.4 an own post is accepted after first paint only on a receipt arrival', () => {
    const club = src('src/pages/Clubhouse.tsx');
    expect(club).toContain('if (ownTarget || !feedPaintedRef.current) setAcceptedOwn(ownFeed.posts);');
    expect(club).not.toContain('activeIndex === 0) setAcceptedOwn');
  });

  it('MIN and MAX skeleton times are untouched', () => {
    const timing = src('src/hooks/useClubhouseSkeletonTiming.ts');
    expect(timing).toContain('const MIN_SKELETON_MS = 150;');
    expect(timing).toContain('const MAX_SKELETON_MS = 5000;');
  });
});

describe('Brief 254 §4.3(d) — the profile Posts tab keeps the 600ms cap', () => {
  it('useRoundChainGate still releases at 600ms and the Posts tab still uses it', () => {
    expect(ROUND_CHAIN_CAP_MS).toBe(600);
    const { result } = renderHook(() => useRoundChainGate(false, true));
    act(() => { vi.advanceTimersByTime(599); });
    expect(result.current).toBe(false);
    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe(true);
    const tab = src('src/components/posts-tab/PostsTabContent.tsx');
    expect(tab).toContain('useRoundChainGate(roundChainSettled && courseMetaFetched, !isLoading && posts.length > 0)');
    expect(tab).not.toContain('FIRST_PAINT_CAP_MS');
  });

  it('FIRST_PAINT_CAP_MS is used only by the Clubhouse', () => {
    const users: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) { if (entry.name !== 'test' && entry.name !== '__tests__') walk(full); continue; }
        if (/\.tsx?$/.test(entry.name) && fs.readFileSync(full, 'utf8').includes('FIRST_PAINT_CAP_MS')) users.push(full.replace(/\\/g, '/'));
      }
    };
    walk(path.resolve(process.cwd(), 'src'));
    expect(users.map((f) => f.slice(f.indexOf('src/'))).sort()).toEqual(['src/hooks/feed/firstPaintGate.ts', 'src/pages/Clubhouse.tsx']);
  });
});

describe('Brief 254 §2.1 — a pending round card draws the resolved card\'s boxes', () => {
  /** Every element that sets a height by style, top to bottom: [fontSize|height, lineHeight, marginTop, padding]. */
  const boxes = (root: Element) => [...root.querySelectorAll<HTMLElement>('*')]
    .filter((el) => el.style.fontSize || el.style.height || el.style.marginTop || el.style.padding)
    .map((el) => [el.style.fontSize, el.style.height, el.style.lineHeight, el.style.marginTop, el.style.padding, el.style.paddingBottom].join('/'));
  const body = (props: Partial<React.ComponentProps<typeof ScorePostBody>>) => render(
    <ScorePostBody net={null} gross={null} coursePar={null} courseHandicap={null} grossToPar={null} shape={undefined} received={null} scoreId={null} course="Sundridge Park" {...props} />,
  ).container;

  it('the figure row and course line set the same heights pending as resolved', () => {
    const pending = body({ pending: true, plotReserve: { holes: 18, feat: false } });
    const resolved = body({ net: 68, gross: 80, coursePar: 71, courseHandicap: 12, grossToPar: 9 });
    const block = (c: Element) => c.querySelector('[data-round-score-block]') as HTMLElement;
    expect(block(pending).style.padding).toBe(block(resolved).style.padding);
    const lead = (c: Element) => boxes(block(c).firstElementChild as Element);
    // The big figure and its label: 46px at line-height 1, then the 10px label 6px under it.
    expect(lead(pending)).toEqual(lead(resolved).filter((b) => !b.startsWith('17px')));
    expect(lead(pending)[0]).toContain('46px//1');
    expect((block(pending).lastElementChild as HTMLElement).style.paddingBottom).toBe((block(resolved).lastElementChild as HTMLElement).style.paddingBottom);
    expect(boxes(pending.querySelector('[data-feed-round-course]')!.parentElement!).filter((b) => b.startsWith('14px')))
      .toEqual(boxes(resolved.querySelector('[data-feed-round-course]')!.parentElement!).filter((b) => b.startsWith('14px')));
  });

  it('the held plot is the plot: 10px above, an 80px line, eighteen hole tiles 12px under it, the OUT/IN line', () => {
    const plot = src('src/components/feed/roundTilePlot.tsx');
    expect(plot).toContain("data-feed-round-plot=\"true\" style={{ position: 'relative', marginTop: 10 }}");
    expect(plot).toContain('height={80}');
    expect(plot).toContain('<div data-plot-marks style={{ marginTop: 12 }}>');
    expect(plot).toContain("padding: '6px 16px 0', fontSize: 10");
    const reserve = body({ pending: true, plotReserve: { holes: 18, feat: false } }).querySelector('[data-feed-round-plot-reserve]') as HTMLElement;
    expect(reserve.style.marginTop).toBe('10px');
    const [line, marks, foot] = [...reserve.children] as HTMLElement[];
    expect(line.style.height).toBe('80px');
    expect(marks.style.marginTop).toBe('12px');
    expect(marks.style.visibility).toBe('hidden');
    expect(marks.querySelectorAll('[data-hole-mark]')).toHaveLength(18);
    expect(foot.style.padding).toBe('6px 16px 0px');
    expect(foot.style.fontSize).toBe('10px');
    expect(reserve.children).toHaveLength(3);
  });

  it('nine holes hold nine tiles and no OUT/IN line; a rare-hole round holds the mark row; nothing is held without a plot to come', () => {
    const nine = body({ plotReserve: { holes: 9, feat: true } }).querySelector('[data-feed-round-plot-reserve]') as HTMLElement;
    expect(nine.querySelectorAll('[data-hole-mark]')).toHaveLength(9);
    expect((nine.firstElementChild as HTMLElement).style.height).toBe('12px');
    expect((nine.firstElementChild as HTMLElement).style.marginBottom).toBe('4px');
    expect(nine.children).toHaveLength(3);
    expect(body({ plotReserve: null }).querySelector('[data-feed-round-plot-reserve]')).toBeNull();
    expect(body({ pending: true, plotReserve: { holes: 18, feat: false }, showPlot: false }).querySelector('[data-feed-round-plot-reserve]')).toBeNull();
  });

  it('what is held follows the round: unknown round, shape on its way, or no plot at all', () => {
    const holes = (n: number) => Array.from({ length: n }, (_, i) => ({ holeNo: i + 1, par: 4, gross: 5 }));
    const round = (over: Partial<PostRound>) => ({ whsScoreId: 's', courseHandicap: 12, eagles: 0, albatrosses: 0, holesInOne: 0, holeShape: holes(18), ...over }) as unknown as PostRound;
    expect(roundPlotReserve(null, true, undefined)).toEqual({ holes: 18, feat: false });
    expect(roundPlotReserve(null, false, undefined)).toBeNull();
    expect(roundPlotReserve(round({}), false, undefined)).toEqual({ holes: 18, feat: false });
    expect(roundPlotReserve(round({ holeShape: holes(9) as never, eagles: 1 }), false, undefined)).toEqual({ holes: 9, feat: true });
    expect(roundPlotReserve(round({ courseHandicap: null }), false, undefined)).toBeNull();
    expect(roundPlotReserve(round({ holeShape: null }), false, undefined)).toBeNull();
    expect(roundPlotReserve(round({}), false, null)).toBeNull();
    expect(roundPlotReserve(round({}), false, {})).toBeNull();
  });
});

describe('Brief 254 §2.2 — a painted card is removed only out of view', () => {
  const posts = ['a', 'b', 'c'].map((id) => ({ id }));
  const VIEW = { top: 0, bottom: 800 };

  it('before first paint the removal is immediate, as now', () => {
    const state = newStableDropState();
    applyStableDrops(posts, new Set(), false, state);
    expect(applyStableDrops(posts, new Set(['b']), false, state).map((p) => p.id)).toEqual(['a', 'c']);
    expect(state.held.size).toBe(0);
  });

  it('after first paint a card marked in view stays, and goes once it is out of view', () => {
    const state = newStableDropState();
    applyStableDrops(posts, new Set(), true, state);
    expect(applyStableDrops(posts, new Set(['b']), true, state).map((p) => p.id)).toEqual(['a', 'b', 'c']);
    expect([...state.held]).toEqual(['b']);
    const rects: Record<string, { top: number; bottom: number }> = { b: { top: 300, bottom: 900 } };
    const inView = (id: string) => !isOutsideViewport(rects[id], VIEW);
    expect(releaseHeld(state, inView)).toEqual([]);
    expect(applyStableDrops(posts, new Set(['b']), true, state).map((p) => p.id)).toEqual(['a', 'b', 'c']);
    rects.b = { top: 799, bottom: 1400 };
    expect(releaseHeld(state, inView)).toEqual([]);
    rects.b = { top: 800, bottom: 1400 };
    expect(releaseHeld(state, inView)).toEqual(['b']);
    expect(applyStableDrops(posts, new Set(['b']), true, state).map((p) => p.id)).toEqual(['a', 'c']);
  });

  it('a card above the viewport is out of view too, and a removal is final', () => {
    const state = newStableDropState();
    applyStableDrops(posts, new Set(), true, state);
    applyStableDrops(posts, new Set(['a']), true, state);
    expect(releaseHeld(state, () => !isOutsideViewport({ top: -700, bottom: 0 }, VIEW))).toEqual(['a']);
    // The rules stop asking (a later page puts the round chain back in flight): the card does not come back.
    expect(applyStableDrops(posts, new Set(), true, state).map((p) => p.id)).toEqual(['b', 'c']);
  });

  it('a post that never rendered (a later page) is removed at once after first paint', () => {
    const state = newStableDropState();
    applyStableDrops(posts, new Set(), true, state);
    const more = [...posts, { id: 'd' }, { id: 'e' }];
    expect(applyStableDrops(more, new Set(['d']), true, state).map((p) => p.id)).toEqual(['a', 'b', 'c', 'e']);
    expect(state.held.size).toBe(0);
  });

  it('a late round row or detailed layout reshapes a painted card only out of sight', () => {
    const post = { caption: '', mediaItems: [{ type: 'image' }] } as never;
    const none = { golf: null, video: null };
    expect(cardShapeKey(post, none)).toBe(cardShapeKey(post, { golf: { roundScoreId: null } as never, video: null }));
    expect(cardShapeKey(post, none)).not.toBe(cardShapeKey(post, { golf: { roundScoreId: 's1' } as never, video: null }));
    expect(cardShapeKey(post, none)).not.toBe(cardShapeKey(post, { ...none, ten: true }));
    expect(mayReshape({ top: 100, bottom: 700 }, 500, VIEW)).toBe(false);
    expect(mayReshape({ top: 700, bottom: 1400 }, 800, VIEW)).toBe(true);
    expect(mayReshape({ top: 700, bottom: 1400 }, 799, VIEW)).toBe(false);
    expect(mayReshape({ top: 900, bottom: 1500 }, null, VIEW)).toBe(true);
    expect(mayReshape({ top: 100, bottom: 700 }, null, VIEW)).toBe(false);
  });
});

describe('Brief 254 §3 — later pages', () => {
  it('before first paint every post is released; after it a new page waits for its enrichment', () => {
    const { result, rerender } = renderHook(({ count, settled, painted }: { count: number; settled: boolean; painted: boolean }) => usePageRelease(count, settled, painted), { initialProps: { count: 60, settled: false, painted: false } });
    expect(result.current).toBe(60);
    rerender({ count: 60, settled: true, painted: true });
    expect(result.current).toBe(60);
    rerender({ count: 120, settled: false, painted: true });
    expect(result.current).toBe(60);
    rerender({ count: 120, settled: true, painted: true });
    expect(result.current).toBe(120);
  });

  it('a page whose enrichment never settles is released at the cap', () => {
    const { result, rerender } = renderHook(({ count, settled }: { count: number; settled: boolean }) => usePageRelease(count, settled, true), { initialProps: { count: 60, settled: true } });
    rerender({ count: 120, settled: false });
    act(() => { vi.advanceTimersByTime(FIRST_PAINT_CAP_MS - 1); });
    expect(result.current).toBe(60);
    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe(120);
  });

  it('what an earlier page\'s read returned stays while the next page\'s read runs', () => {
    const first = new Map([['p1', 'row']]);
    const { result, rerender } = renderHook(({ map, settled, ids }: { map: Map<string, string> | null; settled: boolean; ids: string[] }) => useAccumulatedMap(map, settled, ids, 'viewer'), { initialProps: { map: first as Map<string, string> | null, settled: true, ids: ['p1', 'p2'] } });
    expect(result.current.map.get('p1')).toBe('row');
    expect([...result.current.known].sort()).toEqual(['p1', 'p2']);
    rerender({ map: null, settled: false, ids: ['p1', 'p2', 'p3'] });
    expect(result.current.map.get('p1')).toBe('row');
    expect(result.current.known.has('p3')).toBe(false);
    rerender({ map: new Map([['p3', 'new']]), settled: true, ids: ['p1', 'p2', 'p3'] });
    expect(result.current.map.get('p3')).toBe('new');
    // A settled read that covered p1 and did not return it removes it.
    expect(result.current.map.has('p1')).toBe(false);
  });
});

describe('Brief 254 §2.6 — in-feed rails', () => {
  it('while loading a block of the rail\'s measured height stands in, and the rail replaces it', () => {
    expect(FOLLOW_RAIL_RESERVE_PX).toBe(400.25);
    const rail = <div data-rail>rail</div>;
    const view = render(<SettledSlot state="loading" reserve={FOLLOW_RAIL_RESERVE_PX}>{null}</SettledSlot>);
    const block = view.container.querySelector('[data-settled-slot-reserve]') as HTMLElement;
    expect(block.style.height).toBe('400.25px');
    view.rerender(<SettledSlot state="ready" reserve={FOLLOW_RAIL_RESERVE_PX}>{rail}</SettledSlot>);
    expect(view.container.querySelector('[data-settled-slot-reserve]')).toBeNull();
    expect((view.container.querySelector('[data-rail]')!.parentElement as HTMLElement).style.display).toBe('');
  });

  it('a rail mounted with its data draws at once, and one with no data draws nothing', () => {
    const ready = render(<SettledSlot state="ready" reserve={100}><div data-rail /></SettledSlot>);
    expect(ready.container.querySelector('[data-settled-slot]')!.getAttribute('data-settled-slot')).toBe('content');
    const empty = render(<SettledSlot state="empty" reserve={100}>{null}</SettledSlot>);
    expect(empty.container.querySelector('[data-settled-slot-reserve]')).toBeNull();
  });

  it('only the Clubhouse asks the rails to hold their space', () => {
    const club = src('src/pages/Clubhouse.tsx');
    expect(club).toContain('<WhoToFollowRail slot={slot} reserve />');
    expect(club).toContain('<KindRail kind={kind} reserve />');
    expect(club).toContain('<TourSlot settle visit={tourSlotVisit}');
  });
});

describe('Brief 254 §5 — housekeeping', () => {
  it('the Brief 253 screenshot extras are gone', () => {
    expect(fs.existsSync(path.resolve(process.cwd(), 'src/test/fixtures/brief253Shots.tsx'))).toBe(false);
    expect(fs.existsSync(path.resolve(process.cwd(), 'src/test/brief253Shots.browser.py'))).toBe(false);
  });

  it('club media is read only with a session, and the function itself is untouched by this hook', async () => {
    vi.useRealTimers();
    session.invoke.mockResolvedValue({ data: { edges: [{ id: 'm1' }] }, error: null });
    const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;
    const out = renderHook(() => useClubMedia('club-1'), { wrapper });
    await act(async () => { await Promise.resolve(); });
    expect(session.invoke).not.toHaveBeenCalled();
    expect(out.result.current.fetchStatus).toBe('idle');
    session.user = { id: 'member-1' };
    const signedIn = renderHook(() => useClubMedia('club-1'), { wrapper });
    await vi.waitFor(() => expect(signedIn.result.current.data).toEqual([{ id: 'm1' }]));
    expect(session.invoke).toHaveBeenCalledTimes(1);
    expect(session.invoke).toHaveBeenCalledWith('get-club-media', { body: { clubId: 'club-1', limit: 30 } });
    const hook = src('src/hooks/useClubMedia.ts');
    expect(hook).toContain("queryKey: ['club-media', clubId, userId]");
    expect(hook).toContain('enabled: !!clubId && !!userId');
  });
});
