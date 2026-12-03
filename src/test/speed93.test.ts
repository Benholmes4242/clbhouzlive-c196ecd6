// Brief 93 · App-wide speed pass part 1 — source guards and behaviour checks.
import { readFileSync } from 'node:fs';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: h.rpc, from: h.from } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' }, session: null, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));

import { useGlobalSearchV2 } from '@/features/search-v2/hooks/useGlobalSearchV2';
import { searchEmptyStateQueryFn } from '@/features/search-v2/hooks/useSearchEmptyStateV2';
import { useFollowState } from '@/hooks/useFollowState';
import { IMAGE_BUCKETS, imageBucket, sizedImageSrc } from '@/utils/imageSrc';
import { ReadyShotCover } from '@/components/course-media-tab/ReadyShotCover';
import { fetchPlayedPosts, fetchPlayedRounds } from '@/components/courses/browse/usePlayedRounds';

const src = (p: string) => readFileSync(p, 'utf8');
const staticImport = (code: string, name: string) => new RegExp(`^import[^;]*\\b${name}\\b[^;]*from`, 'm').test(code);
const wrapper = (qc: QueryClient) => ({ children }: { children: React.ReactNode }) => React.createElement(QueryClientProvider, { client: qc }, children);
const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
function deferred<T>() { let resolve!: (v: T) => void; const promise = new Promise<T>((r) => { resolve = r; }); return { promise, resolve }; }

afterEach(() => { cleanup(); h.rpc.mockReset(); h.from.mockReset(); });

describe('1-3, 7 · launch bundle and launch fetch source guards', () => {
  it('1 App.tsx and the chrome mounts hold no static import of the split modules', () => {
    const app = src('src/App.tsx');
    for (const name of ['CoursesWrapped', 'ProfileWrapped', 'AuthWrapped', 'AppDownloadGate', 'ErrorLogPage', 'GlobalPostComposer', 'FullscreenFeedOverlay', 'ReviewBottomSheetPortal']) {
      expect(staticImport(app, name), name).toBe(false);
    }
    for (const file of ['src/features/chrome-v2/ChromeIsland.tsx', 'src/components/chrome/AppHeader.tsx']) {
      expect(src(file)).not.toMatch(/^import[^;]*from ['"]@\/features\/search-v2\/SearchOverlayV2['"]/m);
    }
  });
  it('2 main.tsx, coldOpen.ts and App.tsx drop the dev harness, runtime hls.js and mapbox css', () => {
    expect(src('src/main.tsx')).not.toMatch(/^import ['"]\.\/video\/devLaneChurn['"]/m);
    expect(src('src/perf/coldOpen.ts')).not.toMatch(/^import (?!type)[^;]*from ['"]hls\.js['"]/m);
    expect(src('src/App.tsx')).not.toContain('mapbox-gl.css');
  });
  it('3 AppPrefetchProvider no longer names the unread launch keys', () => {
    const provider = src('src/providers/AppPrefetchProvider.tsx');
    expect(provider).not.toContain('clubhouse-explore-shorts');
    expect(provider).not.toContain('longform-videos-base');
  });
  it('7 index.html preconnects to Supabase once and to the Stream customer once', () => {
    const html = src('index.html');
    expect(html.split('<link rel="preconnect" href="https://ybxkehyomcakqjvuhnna.supabase.co" crossorigin>').length - 1).toBe(1);
    expect(html.split('<link rel="preconnect" href="https://customer-4ah4gni80ytefpck.cloudflarestream.com" crossorigin>').length - 1).toBe(1);
  });
});

describe('4 · search keeps previous results and serves repeats from cache', () => {
  it('first results stay until the second resolve; an earlier term costs no second call', async () => {
    const first = deferred<{ data: unknown; error: null }>();
    const second = deferred<{ data: unknown; error: null }>();
    h.rpc.mockImplementation((_n: string, args: { p_query: string }) => (args.p_query === 'park' ? first.promise : second.promise));
    const qc = newClient();
    const { result, rerender } = renderHook(({ q }) => useGlobalSearchV2({ query: q, scope: 'all', debounceMs: 0 }), { initialProps: { q: 'park' }, wrapper: wrapper(qc) });
    await waitFor(() => expect(h.rpc).toHaveBeenCalledTimes(1));
    expect(result.current.isLoading).toBe(true);
    await act(async () => { first.resolve({ data: { people: [{ id: 'p1' }] }, error: null }); });
    await waitFor(() => expect(result.current.data.people.map((p) => p.id)).toEqual(['p1']));
    rerender({ q: 'parkland' });
    await waitFor(() => expect(h.rpc).toHaveBeenCalledTimes(2));
    expect(result.current.data.people.map((p) => p.id)).toEqual(['p1']);
    expect(result.current.isLoading).toBe(false);
    await act(async () => { second.resolve({ data: { people: [{ id: 'p2' }] }, error: null }); });
    await waitFor(() => expect(result.current.data.people.map((p) => p.id)).toEqual(['p2']));
    rerender({ q: 'park' });
    await waitFor(() => expect(result.current.data.people.map((p) => p.id)).toEqual(['p1']));
    expect(h.rpc).toHaveBeenCalledTimes(2);
  });
});

describe('5 · suggested follow seeding', () => {
  it('one follows read for N suggestions, every row reads the seeded key', async () => {
    const ids = ['a', 'b', 'c', 'd'];
    h.rpc.mockResolvedValue({ data: { suggested_people: ids.map((id) => ({ id })), players: [], popular_courses: [] }, error: null });
    const chain: Record<string, unknown> = {};
    for (const m of ['select', 'eq']) chain[m] = vi.fn(() => chain);
    chain.in = vi.fn(() => Promise.resolve({ data: [{ following_actor_id: 'b' }, { following_actor_id: 'd' }], error: null }));
    chain.maybeSingle = vi.fn(() => Promise.resolve({ data: null, error: null }));
    h.from.mockReturnValue(chain);
    const qc = newClient();
    await qc.fetchQuery({ queryKey: ['search-empty-state-v2'], queryFn: searchEmptyStateQueryFn(qc, { type: 'personal', id: 'viewer' }) });
    expect(h.from).toHaveBeenCalledTimes(1);
    expect(h.from).toHaveBeenCalledWith('follows');
    const states = ids.map((id) => renderHook(() => useFollowState({ targetActorType: 'personal', targetActorId: id, viewerActorType: 'personal', viewerActorId: 'viewer' }), { wrapper: wrapper(qc) }).result);
    expect(states.map((s) => s.current.isFollowing)).toEqual([false, true, false, true]);
    expect(h.from).toHaveBeenCalledTimes(1);
  });
});

describe('6 · images at the size they are shown', () => {
  const media = 'https://media.clbhouz.co.uk/u/shot.jpg';
  it('bucket choice at DPR 1, 2 and 3', () => {
    expect(imageBucket(118, 1)).toBe(120);
    expect(imageBucket(118, 2)).toBe(240);
    expect(imageBucket(118, 3)).toBe(360);
    expect(imageBucket(390, 3)).toBe(1440);
    expect(imageBucket(2000, 1)).toBe(IMAGE_BUCKETS[IMAGE_BUCKETS.length - 1]);
  });
  it('cdn-cgi form for media URLs and passthrough for others', () => {
    vi.stubGlobal('devicePixelRatio', 2);
    expect(sizedImageSrc(media, 200)).toBe('https://media.clbhouz.co.uk/cdn-cgi/image/width=480,format=auto,quality=80,onerror=redirect/u/shot.jpg');
    expect(sizedImageSrc('https://courses.clbhouz.co.uk/c/old-course.jpg?v=2', 200)).toBe('https://courses.clbhouz.co.uk/cdn-cgi/image/width=480,format=auto,quality=80,onerror=redirect/c/old-course.jpg?v=2');
    expect(sizedImageSrc('https://images.example.com/c/old-course.jpg', 200)).toBe('https://images.example.com/c/old-course.jpg');
    expect(sizedImageSrc('https://customer-x.cloudflarestream.com/abc/thumbnails/thumbnail.jpg', 200)).toBe('https://customer-x.cloudflarestream.com/abc/thumbnails/thumbnail.jpg');
    vi.unstubAllGlobals();
  });
  it('a ReadyShotCover render requests a cdn-cgi URL, never the raw media URL', () => {
    const { container } = render(React.createElement(ReadyShotCover, { shots: [{ id: 's1', media_url: media, media_type: 'image' }] }));
    const img = container.querySelector('img')!;
    expect(img.getAttribute('src')).toContain('/cdn-cgi/image/width=');
    expect(img.getAttribute('src')).not.toBe(media);
    expect(img.getAttribute('loading')).toBe('lazy');
  });
});

describe('8 · What\u2019s been played reads in waves', () => {
  beforeEach(() => { vi.useRealTimers(); });
  it('rounds: page 1, then pages 2-3 together; output equals the sequential order', async () => {
    const pages = [0, 100, 200].map(() => deferred<{ data: unknown; error: null }>());
    const offsets: number[] = [];
    h.rpc.mockImplementation((_n: string, args: { p_offset: number }) => { offsets.push(args.p_offset); return pages[args.p_offset / 100].promise; });
    const row = (i: number) => ({ whs_score_id: `r${i}`, total_count: 230 });
    const done = fetchPlayedRounds();
    await Promise.resolve();
    expect(offsets).toEqual([0]);
    pages[0].resolve({ data: Array.from({ length: 100 }, (_, i) => row(i)), error: null });
    await waitFor(() => expect(offsets).toEqual([0, 100, 200]));
    pages[1].resolve({ data: Array.from({ length: 100 }, (_, i) => row(100 + i)), error: null });
    pages[2].resolve({ data: Array.from({ length: 30 }, (_, i) => row(200 + i)), error: null });
    const out = await done;
    expect(out.map((r) => r.whs_score_id)).toEqual(Array.from({ length: 230 }, (_, i) => `r${i}`));
  });
  it('posts: five ranges in one wave; output equals the sequential order', async () => {
    const ranges: Array<[number, number]> = [];
    const gates: Array<ReturnType<typeof deferred<{ data: unknown; error: null }>>> = [];
    const chain: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'or', 'gte', 'order']) chain[m] = vi.fn(() => chain);
    chain.range = vi.fn((from: number, to: number) => { ranges.push([from, to]); const d = deferred<{ data: unknown; error: null }>(); gates.push(d); return d.promise; });
    h.from.mockReturnValue(chain);
    const post = (i: number) => ({ id: `p${i}`, user_id: 'u', actor_type: 'personal', created_at: '2026-12-01', course_id: 'c', tagged_course_ids: null, post_type: 'normal', post_media: [{ id: `m${i}` }] });
    const done = fetchPlayedPosts('2026-11-01');
    expect(ranges).toEqual([[0, 99], [100, 199], [200, 299], [300, 399], [400, 499]]);
    gates[0].resolve({ data: Array.from({ length: 100 }, (_, i) => post(i)), error: null });
    gates[1].resolve({ data: Array.from({ length: 40 }, (_, i) => post(100 + i)), error: null });
    for (const g of gates.slice(2)) g.resolve({ data: [], error: null });
    const out = await done;
    expect(out.map((p) => p.id)).toEqual(Array.from({ length: 140 }, (_, i) => `p${i}`));
  });
});
