/** Brief 155 — Explore (the video page). Structure only; reads are mocked in full (no live requests). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const page = () => ({ data: { pages: [[]] as unknown[][] }, isFetched: true, isError: false, hasNextPage: false, isFetchingNextPage: false, refetch: vi.fn(), fetchNextPage: () => {} });
const f = vi.hoisted(() => ({
  videos: null as any, clips: null as any,
  moments: [] as unknown[], momentsError: false, momentsRefetch: (() => {}) as any,
  progress: new Map<string, { position: number; duration: number }>(),
  spotlight: [] as unknown[], pros: new Map<string, { pro_kind: string }>(), featured: [] as unknown[],
  watchPros: { data: [] as unknown[] | null, error: null as unknown },
  creatorVideos: {} as Record<string, unknown[]>,
  scroll: vi.fn(), openWithOrigin: vi.fn(), rpc: vi.fn(),
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string } | string) => (typeof o === 'string' ? o : o?.defaultValue ?? '') }) }));
vi.mock('@/features/explore-magazine/watch/useWatchVideos', () => ({ useWatchVideos: () => f.videos }));
vi.mock('@/features/explore-magazine/watch/useWatchClips', () => ({ useWatchClips: () => f.clips }));
vi.mock('@/features/explore-magazine/watch/useWatchSignals', () => ({ useWatchProgress: () => ({ data: f.progress }) }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useMomentsOfTheWeek', () => ({ useMomentsOfTheWeek: () => ({ data: f.moments, isFetched: true, isError: f.momentsError, refetch: f.momentsRefetch }) }));
vi.mock('@/hooks/gam/useUserAnalyticsCourses', () => ({ useUserAnalyticsCourses: () => ({ data: [] }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseLikes', () => ({ useClubhouseLikes: () => ({ handleLike: vi.fn(), getActiveLikeState: () => ({ isLiked: false, count: 0 }) }) }));
vi.mock('@/components/explore-tab-new/courseled/MomentTile', () => ({ MomentTile: () => <div /> }));
vi.mock('@/features/explore-magazine/watch/WatchLead', () => ({ WatchLead: () => <div data-stub="lead" /> }));
vi.mock('@/features/explore-magazine/watch/CourseVideosShelf', async (orig) => ({ ...(await orig<typeof import('@/features/explore-magazine/watch/CourseVideosShelf')>()), CourseVideosShelf: () => <div data-stub="filmed-at" /> }));
vi.mock('@/features/explore-magazine/watch/useWatchBottom', () => ({ useWatchSpotlights: () => ({ data: f.spotlight, isError: false }), useCreatorVideos: () => ({ data: [] }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: f.pros, isLoading: false }) }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}<span data-pro-label>PRO</span></> }));
vi.mock('@/features/pro-verification/ProOrVerifiedMark', () => ({ ProOrVerifiedMark: () => null }));
vi.mock('@/hooks/useFollowState', () => ({ useFollowState: () => ({ isFollowing: false }) }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutateAsync: vi.fn() }) }));
vi.mock('@/features/find-people/useRecentActivity', () => ({ useRecentActivity: () => new Map() }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' }, loading: false }) }));
vi.mock('@/hooks/feed/usePostVideoDetails', () => ({ usePostVideoDetails: () => new Map() }));
vi.mock('@/lib/openWithOrigin', () => ({ openWithOrigin: f.openWithOrigin }));
vi.mock('@/lib/getScrollParent', async (orig) => ({ ...(await orig<typeof import('@/lib/getScrollParent')>()), scrollPageToTop: f.scroll }));
vi.mock('@/components/explore-tab-new/courseled/mediaRailAutoplay', () => ({ registerRailVideo: () => () => {}, IN_VIEW_THRESHOLD: 0.6, MAX_PLAYING: 1 }));
vi.mock('@/components/explore-tab-new/courseled/tileHlsPlayer', () => ({ attachTileHls: () => ({ detach: vi.fn() }) }));
vi.mock('@/components/explore-tab-new/courseled/reviewVideoAutoplay', () => ({ autoplayBlocked: () => false, deliverVerdict: vi.fn() }));
vi.mock('@/hooks/usePrefersReducedMotion', () => ({ usePrefersReducedMotion: () => false }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => { const chain: any = { select: () => chain, in: () => Promise.resolve({ data: [], error: null }), eq: () => chain, order: () => chain, limit: () => Promise.resolve({ data: [], error: null }) }; return { SUPABASE_URL: 'https://ybxkehyomcakqjvuhnna.supabase.co', supabase: { rpc: f.rpc, from: () => chain } }; });


import { WatchFeed } from '@/features/explore-magazine/watch/WatchFeed';
import { __resetSpotlight } from '@/features/explore-magazine/watch/CreatorSpotlight';
import { IslandDock } from '@/features/chrome-v2/IslandDock';
import { DockBlur } from '@/features/tourhub/_shared/DockBlur';
import { ExploreTopControls } from '@/features/explore-magazine/watch/ExploreTopControls';
import { WatchDurationBadge } from '@/features/explore-magazine/watch/WatchDurationBadge';
import { COACH_VIDEO_LIMIT, cardLatest, cardLikes } from '@/features/explore-magazine/watch/forYouRules';
import { CoachCards } from '@/features/explore-magazine/watch/forYouParts';
import { BusinessCards } from '@/features/explore-magazine/watch/forYouBusiness';
import { videoTitle } from '@/features/explore-magazine/watch/videoUnit';
import { spotlightLine } from '@/features/explore-magazine/watch/watchBottom';
import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';
import type { HubRpcRow } from '@/features/watch-v2/utils/toFeedPost';

const src = (p: string) => readFileSync(`src/${p}`, 'utf8');
const NOW = Date.now();
const ago = (days: number) => new Date(NOW - days * 86_400_000).toISOString();
const hub = (id: string, extra: Record<string, unknown> = {}) => ({ post_id: id, duration_seconds: 900, media_type: 'video', media_url: `https://x/${id}.mp4`, poster_url: null, creator_display_name: 'A', actor_id: 'a', post_created_at: ago(4), like_count: 0, ...extra });
const cvid = (id: string, actor: string, days: number, likes = 0) => ({ post_id: id, actor_type: 'personal', actor_id: actor, display_name: `Coach ${actor}`, handle: actor, avatar_url: null, is_verified: true, caption: `Lesson ${id}`, media_url: null, hls_url: null, poster_url: null, stream_id: null, duration_seconds: 43, width: 1, height: 1, like_count: likes, created_at: ago(days), course_id: null, course_name: null, region: null });
const coach = (id: string) => ({ user_id: id, display_name: `Coach ${id}`, username: id, avatar_url: null, pro_body: 'PGA', pro_club: null, pro_verified_at: ago(100) });
const shorts = (n: number) => Array.from({ length: n }, (_, i) => hub(`s${i}`, { duration_seconds: 40 }));
const longs = (n: number) => Array.from({ length: n }, (_, i) => hub(`l${i}`));

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
function wrap(filter?: string) {
  return render(<MemoryRouter><QueryClientProvider client={client()}><WatchFeed userId="me" onDepart={() => {}} initialFilter={filter} /></QueryClientProvider></MemoryRouter>);
}
const q = (sel: string) => document.querySelector(sel);
const count = () => q('[data-fy-count]')?.textContent;
const title = () => q('[data-fy-title]')?.textContent;
async function search(text: string) {
  fireEvent.click(screen.getAllByRole('button', { name: 'Search videos and creators' })[0]);
  const input = screen.getAllByRole('searchbox')[0];
  fireEvent.change(input, { target: { value: text } });
  return input;
}

beforeEach(() => {
  __resetSpotlight();
  f.videos = page(); f.clips = page();
  f.moments = []; f.momentsError = false; f.momentsRefetch = vi.fn();
  f.progress = new Map(); f.spotlight = []; f.pros = new Map(); f.featured = [];
  f.watchPros = { data: [], error: null }; f.creatorVideos = {};
  f.rpc.mockReset();
  f.rpc.mockImplementation(async (name: string, args: { p_actor_id?: string }) => {
    if (name === 'get_watch_pros') return f.watchPros;
    if (name === 'get_creator_videos') return { data: f.creatorVideos[args.p_actor_id ?? ''] ?? [], error: null };
    return { data: [], error: null };
  });
  Element.prototype.scrollTo = vi.fn() as never;
});
afterEach(cleanup);

describe('(a) docked chips on the frosted band', () => {
  it('IslandDock reports shown changes', () => {
    const seen: boolean[] = [];
    const ref = { current: null };
    const { rerender } = render(<IslandDock anchorRef={ref} onShownChange={s => seen.push(s)}>{() => <span />}</IslandDock>);
    expect(seen).toEqual([false]);
    rerender(<IslandDock anchorRef={ref} suppressed onShownChange={s => seen.push(s)}>{() => <span />}</IslandDock>);
    expect(seen).toEqual([false]);
    expect(src('features/chrome-v2/IslandDock.tsx')).toMatch(/useEffect\(\(\) => \{ shownChangeRef\.current\?\.\(shown\); \}, \[shown\]\)/);
  });
  it('DockBlur keeps zIndex 1 by default and takes the prop', () => {
    const { container, rerender } = render(<DockBlur visible rowHeight={34} />);
    expect((container.firstChild as HTMLElement).style.zIndex).toBe('1');
    rerender(<DockBlur visible rowHeight={34} zIndex={998} />);
    expect((container.firstChild as HTMLElement).style.zIndex).toBe('998');
  });
  it('ExploreTopControls renders DockBlur outside the dock, hidden until docked', () => {
    render(<ExploreTopControls query="" onQuery={() => {}} options={[{ id: 'all', label: 'For you' }]} value="all" onChange={() => {}} ariaLabel="Watch filters" placeholder="Search" />);
    const blur = q('[data-dock-blur]') as HTMLElement;
    expect(blur).not.toBeNull();
    expect(blur.closest('[data-island-dock]')).toBeNull();
    expect(blur.style.opacity).toBe('0');
    expect(blur.style.zIndex).toBe('998');
  });
});

describe('(b) featured card layers', () => {
  it('isolates the card and lifts fade, rank, bottom and duration', () => {
    const css = src('features/explore-magazine/watch/watch-for-you.css');
    expect(css).toContain('.watch-fy-ten .clb-ten-card{isolation:isolate}');
    expect(css).toContain('.watch-fy-ten .clb-ten-fade,.watch-fy-ten .clb-ten-rank,.watch-fy-ten .clb-ten-bottom,.watch-fy-ten .watch-fy-duration{transform:translateZ(0)}');
  });
});

describe('(c) chip headings', () => {
  it('Shorts: Under three minutes, Showing n while paging, n videos once exhausted', async () => {
    f.clips.data = { pages: [shorts(13)] }; f.clips.hasNextPage = true;
    const { unmount } = wrap('quick');
    expect(title()).toBe('Under three minutes');
    expect(q('[data-fy-eyebrow]')?.textContent).toBe('Shorts');
    expect(count()).toBe('Showing 13');
    unmount();
    f.clips.hasNextPage = false; f.clips.data = { pages: [shorts(1)] };
    wrap('quick');
    expect(count()).toBe('1 video');
    expect(document.body.textContent).not.toMatch(/Quick hits|UNDER 3 MIN/i);
  });
  it('Long form count', () => {
    f.videos.data = { pages: [longs(9)] }; f.videos.hasNextPage = true;
    const { unmount } = wrap('long');
    expect(title()).toBe('Three minutes and over');
    expect(count()).toBe('Showing 9');
    unmount(); f.videos.hasNextPage = false;
    wrap('long');
    expect(count()).toBe('9 videos');
  });
  it('Coaching chip: coaches and videos count, Their videos, no The coaches; For you keeps it', async () => {
    f.watchPros = { data: [coach('c1'), coach('c2')], error: null };
    f.creatorVideos = { c1: [cvid('a', 'c1', 2), cvid('b', 'c1', 3)], c2: [cvid('c', 'c2', 1)] };
    const { unmount } = wrap('coaching');
    await waitFor(() => expect(q('[data-fy-chip="coaching"]')).not.toBeNull());
    expect(count()).toBe('2 coaches \u00b7 3 videos');
    expect(screen.getByText('Their videos')).toBeTruthy();
    expect(screen.queryByText('The coaches')).toBeNull();
    unmount();
    wrap();
    await waitFor(() => expect(q('[data-fy-section="coaching"]')).not.toBeNull());
    expect(screen.getByText('The coaches')).toBeTruthy();
  });
  it('Community count and no grey line', () => {
    f.moments = ['a', 'b'].map(k => ({ key: k, post: { userId: `m-${k}`, displayName: k, createdAt: ago(1) }, courseName: 'X' }));
    const { unmount } = wrap('community');
    expect(count()).toBe('Showing 2 photos and clips');
    expect(q('.explore-community-sub')).toBeNull();
    unmount();
    f.moments = f.moments.slice(0, 1);
    wrap('community');
    expect(count()).toBe('Showing 1 photo or clip');
  });
  it('search heading with count', async () => {
    f.videos.data = { pages: [longs(2)] }; f.clips.data = { pages: [shorts(1)] };
    wrap();
    await search('pivot');
    await waitFor(() => expect(title()).toBe('Results for \u201cpivot\u201d'));
    expect(q('[data-fy-eyebrow]')?.textContent).toBe('Search');
    expect(count()).toBe('3 videos');
  });
});

describe('(d) empty, no results and error', () => {
  it.each([
    ['quick', 'No shorts yet', 'Videos under three minutes will show here.'],
    ['long', 'No long form yet', 'Videos of three minutes and over will show here.'],
    ['community', 'No moments yet', 'Photos and clips from members will show here.'],
  ])('%s empty', (filter, t, line) => {
    wrap(filter);
    expect(q('[data-watch-empty-title]')?.textContent).toBe(t);
    expect(q('[data-watch-empty-line]')?.textContent).toBe(line);
    expect(document.body.textContent).not.toContain('Nothing here yet');
  });
  it('coaching empty', async () => {
    wrap('coaching');
    await waitFor(() => expect(q('[data-watch-empty-title]')?.textContent).toBe('No coaching yet'));
    expect(q('[data-watch-empty-line]')?.textContent).toBe('Videos from verified PGA coaches will show here.');
  });
  it('a failed Shorts read refetches clips only', () => {
    f.clips.isError = true;
    wrap('quick');
    expect(q('[data-watch-empty-title]')?.textContent).toBe('This did not load');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(f.clips.refetch).toHaveBeenCalledTimes(1);
    expect(f.videos.refetch).not.toHaveBeenCalled();
  });
  it('a failed Long form read refetches videos only', () => {
    f.videos.isError = true;
    wrap('long');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(f.videos.refetch).toHaveBeenCalledTimes(1);
    expect(f.clips.refetch).not.toHaveBeenCalled();
  });
  it('a failed Community read refetches community', () => {
    f.momentsError = true;
    wrap('community');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(f.momentsRefetch).toHaveBeenCalledTimes(1);
    expect(f.videos.refetch).not.toHaveBeenCalled();
  });
  it('no results: Clear search empties the query and keeps the field open', async () => {
    wrap('long');
    await search('hogan');
    await waitFor(() => expect(q('[data-watch-empty-title]')?.textContent).toBe('No videos match \u201chogan\u201d'));
    expect(q('[data-watch-empty-line]')?.textContent).toBe('Try a creator\u2019s name, a course or a word from the title.');
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    const inputs = screen.getAllByRole('searchbox') as HTMLInputElement[];
    expect(inputs[0].value).toBe('');
    expect(q('[data-watch-empty]')?.textContent ?? '').not.toContain('hogan');
  });
});

describe('(e) one duration badge', () => {
  it('values and null cases', () => {
    const { container, rerender } = render(<WatchDurationBadge seconds={0} />);
    expect(container.firstChild).toBeNull();
    rerender(<WatchDurationBadge seconds={null} />);
    expect(container.firstChild).toBeNull();
    rerender(<WatchDurationBadge seconds={83} />);
    const el = container.querySelector('[data-watch-duration]') as HTMLElement;
    expect(el.textContent).toBe('1:23');
    expect(el.style.top).toBe('7px'); expect(el.style.right).toBe('7px'); expect(el.style.zIndex).toBe('3');
    expect(el.style.padding).toBe('3px 7px'); expect(el.style.borderRadius).toBe('999px');
    expect(el.style.background).toBe('rgba(10, 10, 12, 0.62)');
    expect(el.style.fontSize).toBe('11px'); expect(el.style.fontWeight).toBe('700');
  });
  it.each(['WatchFeed.tsx', 'forYouParts.tsx', 'videoUnit.tsx', 'CourseVideosShelf.tsx', 'CreatorSpotlight.tsx'])('%s uses only WatchDurationBadge', (file) => {
    const s = src(`features/explore-magazine/watch/${file}`);
    expect(s).toContain('<WatchDurationBadge');
    expect(s).not.toMatch(/GlassDurationBadge|SolidDurationBadge/);
  });
});

describe('(f) coach and club cards', () => {
  it('cardLikes sums, treats missing as 0 and marks the cap', () => {
    expect(cardLikes([{ like_count: 3 }, { like_count: null }, {} as HubRpcRow, { like_count: 4 }])).toBe('7');
    expect(cardLikes(Array.from({ length: COACH_VIDEO_LIMIT }, () => ({ like_count: 1 })))).toBe(`${COACH_VIDEO_LIMIT}+`);
    expect(cardLikes([])).toBe('0');
  });
  it('cardLatest uses the newest, a preferred time, or a dash', () => {
    const now = new Date(NOW);
    expect(cardLatest([{ post_created_at: ago(5) }, { post_created_at: ago(2) }], null, now)).toBe('2d');
    expect(cardLatest([{ post_created_at: ago(5) }], new Date(NOW - 9 * 3_600_000).toISOString(), now)).toBe('9h');
    expect(cardLatest([], null, now)).toBe('\u2014');
  });
  it('cards are 300 wide with Videos, Likes, Latest; a single card runs full width', () => {
    const css = src('features/explore-magazine/watch/watch-for-you.css');
    expect(css).toContain('.watch-fy-coach{flex:none;width:300px;');
    expect(css).toContain('.watch-fy-rail[data-single="true"]>.watch-fy-coach{width:100%}');
    const one = [{ coach: coach('c1'), videos: [hub('v', { like_count: 2 }) as HubRpcRow] }];
    const { unmount } = render(<MemoryRouter><QueryClientProvider client={client()}><CoachCards coaches={one} /></QueryClientProvider></MemoryRouter>);
    const labels = Array.from(document.querySelectorAll('.watch-fy-coach-foot i')).map(i => i.textContent);
    expect(labels).toEqual(['Videos', 'Likes', 'Latest']);
    expect(q('[data-coach-likes]')?.textContent).toBe('2');
    expect(q('[data-watch-rail="coaches"]')?.getAttribute('data-single')).toBe('true');
    unmount();
    const biz = (id: string) => ({ business: { business_id: id, name: id, logo_url: null, category: null, city: null, region: null, country: null, video_count: 1, latest_video_at: null }, videos: [hub(id) as HubRpcRow] });
    render(<MemoryRouter><QueryClientProvider client={client()}><BusinessCards businesses={[biz('b1'), biz('b2')]} /></QueryClientProvider></MemoryRouter>);
    expect(q('[data-watch-rail="businesses"]')?.hasAttribute('data-single')).toBe(false);
    expect(Array.from(document.querySelectorAll('[data-business-card="b1"] .watch-fy-coach-foot i')).map(i => i.textContent)).toEqual(['Videos', 'Likes', 'Latest']);
  });
});

describe('(g) creator lines', () => {
  it('the mark is a flex-none sibling of an ellipsised name', () => {
    const css = src('features/explore-magazine/watch/watch-for-you.css');
    expect(css).toMatch(/\.pro-inline-text\.pro-inline-text\{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap\}/);
    expect(css).toMatch(/\.pro-inline-name>:not\(\.pro-inline-text\)[^{]*\{flex:none\}/);
    expect(css).toMatch(/\.watch-fy-tile-who\{[^}]*display:flex;align-items:center;gap:4px;min-width:0;white-space:nowrap/);
    const feed = src('features/explore-magazine/watch/WatchFeed.tsx');
    expect(feed).not.toMatch(/data-watch-sub="creator" style=\{\{ \.\.\.oneLine/);
    expect(feed).toMatch(/const creatorLine: React\.CSSProperties = \{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0/);
  });
});

describe('(h) titles and the creators line', () => {
  it('untitled, courseless rows name their date', () => {
    const y = new Date().getFullYear();
    expect(videoTitle({ post_id: 'x', post_created_at: new Date(y, 11, 2, 12).toISOString() } as HubRpcRow, 'Untitled video')).toBe('Video from 2 Dec');
    expect(videoTitle({ post_id: 'x', post_created_at: new Date(y - 1, 11, 2, 12).toISOString() } as HubRpcRow, 'Untitled video')).toBe(`Video from 2 Dec ${y - 1}`);
    expect(videoTitle({ post_id: 'x', post_created_at: null } as HubRpcRow, 'Untitled video')).toBe('Untitled video');
  });
  it('spotlightLine reads n videos · latest …', () => {
    const now = new Date(2026, 11, 11, 12);
    expect(spotlightLine({ videos: 15 }, new Date(2026, 10, 13, 12).toISOString(), now)).toBe('15 videos \u00b7 latest 4 weeks ago');
    expect(spotlightLine({ videos: 15 }, now.toISOString(), now)).toBe('15 videos \u00b7 latest today');
    expect(src('features/explore-magazine/watch/spotlight.css')).toMatch(/\.spotlight-line \{[^}]*-webkit-line-clamp:2;[^}]*white-space:normal/);
  });
});

describe('(i) back to top on the island glass', () => {
  it('46 squircle, island glass, 12px in and above the nav', async () => {
    render(<ScrollToTopGlass />);
    const button = screen.getByRole('button', { name: 'Back to top' });
    expect(button.style.width).toBe('46px'); expect(button.style.height).toBe('46px');
    expect(button.style.borderRadius).toBe('16px');
    expect(button.style.background).toBe('rgba(14, 14, 16, 0.84)');
    expect(button.style.border).toBe('1px solid rgba(255, 255, 255, 0.10)');
    expect(button.style.boxShadow).toBe('0 10px 30px rgba(0, 0, 0, 0.35)');
    const s = src('components/common/ScrollToTopGlass.tsx');
    expect(s).toContain("blur(22px) saturate(150%)");
    expect(s).toContain("style={{ right: 12, bottom: 'calc(var(--nav-pill-h, 60px) + 32px)' }}");
    expect(s).not.toMatch(/bottom-24|right-4|h-10|w-10|rounded-full/);
  });
});
