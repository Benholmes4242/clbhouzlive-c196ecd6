/** Brief 144 — wizard hero fade, played-with order, Courses gap, viewer above
 * sheets, static course maps, club tile chevrons, coloured comparison line. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

type Call = { table: string; ops: Array<[string, unknown[]]> };
const db = vi.hoisted(() => ({ calls: [] as Call[], rows: {} as Record<string, (c: Call) => unknown[]> }));
vi.mock('@/integrations/supabase/client', () => {
  const from = (table: string) => {
    const call: Call = { table, ops: [] };
    db.calls.push(call);
    const chain: Record<string, unknown> = {};
    for (const op of ['select', 'eq', 'in', 'or', 'limit', 'order']) chain[op] = (...a: unknown[]) => { call.ops.push([op, a]); return chain; };
    chain.then = (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => Promise.resolve({ data: (db.rows[table]?.(call) ?? []), error: null }).then(res, rej);
    return chain;
  };
  return { supabase: { from, rpc: vi.fn(async () => ({ data: null, error: null })) } };
});
vi.mock('@/lib/members/readMemberFaces', () => ({ fillMissingFaces: async (rows: unknown[] | null) => rows ?? [] }));
vi.mock('@/components/mentions/MentionsComposerInput', () => ({ searchMentionMembers: async () => ({ data: [] }) }));
vi.mock('@/lib/courseMedia/holePhotoExif', () => ({ readHolePhotoExif: async () => ({ captureDay: null }) }));

const openSpy = vi.hoisted(() => vi.fn());
vi.mock('@/lib/openWithOrigin', () => ({ openWithOrigin: openSpy }));

import { fetchPlayedWithSuggestions } from '@/features/post-v2/lib/golfPostReads';
import { MAX_PLAYED_WITH, MAX_PLAYED_WITH_SUGGESTIONS, rankPlayedWith, toggleWith, type WithCandidate } from '@/features/post-v2/lib/golfPostRules';
import { openTilePhotoSources } from '@/components/courses/browse/tilePhotoViewer';
import { VIEWER_ABOVE_SHEETS_Z } from '@/lib/zLayers';
import { StaticCourseMap, STATIC_MAP_RETRY_MS } from '@/components/map/StaticCourseMap';
import { staticMapUrl } from '@/components/map/staticMapUrl';
import { claimLayer, resetOverlayLayersForTests } from '@/lib/overlayLayers';

const src = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const SHEET_Z = 1400; // BottomSheet's zIndexBase default (PlayedTileSheet)

beforeEach(() => { db.calls.length = 0; db.rows = {}; openSpy.mockReset(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('1 — wizard hero fade', () => {
  it('uses the default fade token', () => {
    expect(src('features/review-v2/components/ReviewCourseHero.tsx')).toContain('<PhotoBandFade />');
  });
});

describe('2 — Played with: friends first', () => {
  const me = 'me';
  function seed() {
    db.rows.user_friends = () => [
      { user_id: me, friend_id: 'friend', status: 'accepted', created_at: '2026-01-01', updated_at: '2026-01-02' },
      { user_id: 'blocked', friend_id: me, status: 'blocked', created_at: '2026-01-01', updated_at: null },
    ];
    db.rows.follows = (c) => {
      const out = c.ops.some(([op, a]) => op === 'eq' && a[0] === 'follower_actor_id');
      return out
        ? [{ following_actor_id: 'mutual', created_at: '2026-03-01' }, { following_actor_id: 'iFollow', created_at: '2026-06-01' }, { following_actor_id: 'blocked', created_at: '2026-06-01' }]
        : [{ follower_actor_id: 'mutual', created_at: '2026-02-01' }, { follower_actor_id: 'followsMe', created_at: '2026-05-01' }, { follower_actor_id: 'sameDay', created_at: '2026-01-01' }];
    };
    db.rows.gam_round_stats = () => [{ user_id: 'sameDay' }, { user_id: 'stranger' }];
    db.rows.user_profiles = (c) => ((c.ops.find(([op]) => op === 'in')?.[1][1] as string[]) ?? []).map((id) => ({ id, display_name: id, username: id, profile_photo_url: null }));
  }

  it('friends before mutual follows before one-way follows; same round first within a tier; blocked excluded', async () => {
    seed();
    const rows = await fetchPlayedWithSuggestions(me, { courseId: 'c', day: '2026-07-01' });
    expect(rows.map((r) => r.id)).toEqual(['friend', 'mutual', 'sameDay', 'iFollow', 'followsMe']);
    expect(rows.map((r) => r.tier)).toEqual([0, 1, 2, 2, 2]);
    expect(rows.find((r) => r.id === 'mutual')!.lastInteraction).toBe('2026-03-01');
    expect(rows.some((r) => r.id === 'blocked' || r.id === me)).toBe(false);
  });

  it('the same-round read is one gam_round_stats query by course and day, without .in', async () => {
    seed();
    await fetchPlayedWithSuggestions(me, { courseId: 'c', day: '2026-07-01' });
    const rounds = db.calls.filter((c) => c.table === 'gam_round_stats');
    expect(rounds).toHaveLength(1);
    expect(rounds[0].ops.some(([op]) => op === 'in')).toBe(false);
    expect(rounds[0].ops).toContainEqual(['eq', ['course_id', 'c']]);
    expect(rounds[0].ops).toContainEqual(['eq', ['play_date', '2026-07-01']]);
  });

  it('suggestions cap at 30 and profiles are read only for them; tagging still caps at 8', async () => {
    db.rows.user_friends = () => Array.from({ length: 40 }, (_, i) => ({ user_id: me, friend_id: `f${i}`, status: 'accepted', created_at: `2026-01-${String(i % 28 + 1).padStart(2, '0')}`, updated_at: null }));
    db.rows.user_profiles = (c) => ((c.ops.find(([op]) => op === 'in')?.[1][1] as string[]) ?? []).map((id) => ({ id, display_name: id, username: id, profile_photo_url: null }));
    const rows = await fetchPlayedWithSuggestions(me, null);
    expect(MAX_PLAYED_WITH_SUGGESTIONS).toBe(30);
    expect(rows).toHaveLength(30);
    const profileIds = db.calls.find((c) => c.table === 'user_profiles')!.ops.find(([op]) => op === 'in')![1][1] as string[];
    expect(profileIds).toHaveLength(30);
    expect(MAX_PLAYED_WITH).toBe(8);
    let list: WithCandidate[] = [];
    for (const r of rows) list = toggleWith(list, r, me);
    expect(list).toHaveLength(8);
  });

  it('rankPlayedWith without tiers keeps sameRound then recency', () => {
    const c = (id: string, sameRound: boolean, at: string): WithCandidate => ({ id, name: id, avatarUrl: null, sameRound, lastInteraction: at });
    expect(rankPlayedWith([c('a', false, '2026-05'), c('b', true, '2026-01'), c('c', false, '2026-06')], null).map((r) => r.id)).toEqual(['b', 'c', 'a']);
  });
});

describe('3 — Courses page gap', () => {
  it('.ct118-list-head has margin-top 34px', () => {
    expect(src('components/courses/browse/coursesTab118.css')).toContain('.ct118-list-head { margin:34px -16px 0; }');
  });
});

describe('4 — viewer above Courses-page sheets', () => {
  const course = { id: 'c1', name: 'Test Golf Club' };
  const holeRow = { id: 'm1', media_url: 'https://x/1.jpg', media_type: 'image', hole_number: 3 };
  const photos = [{ kind: 'hole', key: 'k1', holeNo: 3, mediaId: 'm1', imageUrl: 'https://x/1.jpg', rows: [holeRow], postId: 'p1' }] as never[];
  const client = (cached: unknown, fetch: () => Promise<unknown>) => ({ getQueryData: () => cached, fetchQuery: fetch }) as never;
  const zOf = () => (openSpy.mock.calls.at(-1)?.[0] as { options?: { zIndex?: number }; zIndex?: number }) ;

  it('the cached path opens above the sheet', async () => {
    await openTilePhotoSources(client({ reviewOf: new Map(), reviews: new Map(), media: new Map() }, async () => ({})), photos, 0, course, [], true);
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(zOf().options?.zIndex).toBe(VIEWER_ABOVE_SHEETS_Z);
    expect(VIEWER_ABOVE_SHEETS_Z).toBeGreaterThan(SHEET_Z);
  });

  it('the uncached path (sources arrive, and the 800ms timeout) opens above the sheet', async () => {
    await openTilePhotoSources(client(undefined, async () => ({ reviewOf: new Map(), reviews: new Map(), media: new Map() })), photos, 0, course, [], true);
    expect(openSpy).toHaveBeenCalledTimes(1);
    for (const [args] of openSpy.mock.calls) expect((args as { options: { zIndex: number } }).options.zIndex).toBe(VIEWER_ABOVE_SHEETS_Z);
    openSpy.mockReset();
    vi.useFakeTimers();
    const p = openTilePhotoSources(client(undefined, () => new Promise(() => {})), photos, 0, course, [], true);
    await vi.advanceTimersByTimeAsync(800);
    await p;
    expect(openSpy).toHaveBeenCalledTimes(1);
    for (const [args] of openSpy.mock.calls) expect((args as { options: { zIndex: number } }).options.zIndex).toBe(VIEWER_ABOVE_SHEETS_Z);
  });

  it('a viewer replaced from the review sheet keeps the floor of the viewer it replaces', () => {
    const s = src('components/posts/ReviewBottomSheet.tsx');
    expect(s).toContain('const floorZ = viewer.zIndex;');
    expect(s).toContain("openWithOrigin({ ...openArgs, originEl: null, zIndex: floorZ })");
    // With every claim released (sheet closed, viewer closed), the floor alone ranks it.
    resetOverlayLayersForTests();
    const viewer = claimLayer(VIEWER_ABOVE_SHEETS_Z);
    expect(viewer.z).toBeGreaterThan(SHEET_Z);
    viewer.release();
  });

  it('opening media never closes the sheet', () => {
    const tile = src('components/courses/browse/PlayedTile.tsx');
    const photoTap = tile.slice(tile.indexOf('data-tile-photo={p.kind}'), tile.indexOf('data-tile-photo={p.kind}') + 220);
    expect(photoTap).not.toMatch(/onNavigate|beforeReview|onClose/);
  });
});

describe('5 — static course map', () => {
  it('URL shape, zoom parameter and default', () => {
    expect(staticMapUrl(51.5, -0.25, true, 390, 170, 13)).toContain('/outdoors-v12/static/-0.25,51.5,13/390x170@2x?access_token=');
    expect(staticMapUrl(51.5, -0.25, false, 5000, 0)).toContain('/dark-v11/static/-0.25,51.5,14/1280x1@2x');
  });

  it('pin is the glassy marker anchored at its bottom; retries once, then keeps base and pin', () => {
    vi.useFakeTimers();
    const { container } = render(<StaticCourseMap lat={51} lng={0} zoom={13} colorful markerSize="xs" height={170} />);
    const pin = container.querySelector('[data-static-map-pin]') as HTMLElement;
    expect(pin.style.transform).toBe('translate(-50%,-100%)');
    expect(pin.querySelector('#marker-gradient')).not.toBeNull();
    const img = () => container.querySelector('[data-static-map-image]') as HTMLImageElement | null;
    expect(img()!.src).not.toContain('retry=1');
    fireEvent.error(img()!);
    expect(img()).toBeNull();
    act(() => { vi.advanceTimersByTime(STATIC_MAP_RETRY_MS); });
    expect(img()!.src).toContain('&retry=1');
    fireEvent.error(img()!);
    act(() => { vi.advanceTimersByTime(STATIC_MAP_RETRY_MS * 2); });
    expect(img()).toBeNull();
    expect(container.querySelector('[data-static-map-pin]')).not.toBeNull();
    expect((container.firstElementChild as HTMLElement).style.background).toMatch(/#141418|rgb\(20, 20, 24\)/);
  });
});

describe('6 — club tile chevrons', () => {
  it('positions the arrow top-right', () => {
    const css = src('styles/business-profile-110.css');
    expect(css).toContain('[data-club115-tile] { position:relative; }');
    expect(css).toContain('[data-club115-tile] .coach108-tile-arrow { position:absolute; top:8px; right:9px; font-size:13px; line-height:1; color:var(--ov48-muted); }');
  });
});

describe('7 — review sheet comparison colours', () => {
  it('source carries the colours and triangles', () => {
    const s = src('components/posts/ReviewBottomSheet.tsx');
    expect(s).toContain("COMPARE_ABOVE = '#5EE9A6'");
    expect(s).toContain("COMPARE_BELOW = '#FF6B6B'");
    expect(s).toContain("'M12 5l8 13H4z'");
    expect(s).toContain("'M12 19L4 6h16z'");
    expect(s).toContain('Brief 144: above green, below red, with a triangle');
    expect(s).not.toContain('never coloured');
  });
});
