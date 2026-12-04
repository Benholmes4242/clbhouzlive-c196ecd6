/** Brief 99 — golfer profile Posts tab: rules, head, grid, feed opt-ins, photo band. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import type { FeedPost } from '@/components/media-system/types/media';

const h = vi.hoisted(() => ({
  posts: [] as unknown[],
  feedProps: null as null | Record<string, unknown>,
  hasNextPage: false,
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn().mockResolvedValue({ data: [], error: null }), from: () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'eq', 'in', 'order', 'limit', 'maybeSingle']) q[m] = () => q; return q; } } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'owner', is_anonymous: false }, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null, availableActors: [], setActiveActor: vi.fn() }) }));
vi.mock('@/components/posts-tab/hooks/useProfilePosts', () => ({ useProfilePosts: () => ({ posts: h.posts, isLoading: false, isError: false, hasNextPage: h.hasNextPage, isFetchingNextPage: false, fetchNextPage: vi.fn(), refetch: vi.fn() }) }));
vi.mock('@/features/review-v2/hooks/usePendingReviews', () => ({ usePendingReviews: () => ({ data: [] }) }));
vi.mock('@/uploads/usePendingPostsForActor', () => ({ usePendingPostsForActor: () => [] }));
vi.mock('@/hooks/feed/usePostCourseContext', () => ({ usePostCourseContext: () => new Map(), resolvePostCourseId: () => null }));
vi.mock('@/hooks/feed/usePostRounds', () => ({
  usePostScoreIds: () => Object.assign(new Map(), { settled: true, fetching: false }),
  usePostRounds: () => Object.assign(new Map(), { settled: true, fetching: false }),
}));
vi.mock('@/hooks/feed/useRoundChainGate', () => ({ useRoundChainGate: () => true }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useCourseCardMeta', () => ({ useCourseCardMeta: () => ({ data: new Map(), isFetched: true }) }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes', () => ({ useRoundHoleShapes: () => null }));
vi.mock('@/features/explore-magazine/useBatchRoundMedals', () => ({ useBatchRoundMedals: () => ({ isSuccess: false }) }));
vi.mock('@/features/explore-magazine/useBatchRoundCompetition', () => ({ useBatchRoundCompetition: () => ({ isSuccess: false }) }));
vi.mock('@/components/topTen/useTenBlocks', () => ({ useTenPostBlocks: () => ({ map: new Map(), settled: true, fetching: false }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseLikes', () => ({ useClubhouseLikes: () => ({ handleLike: vi.fn(), getActiveLikeState: () => null }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseFollows', () => ({ useClubhouseFollows: () => ({ handleFollow: vi.fn(), getFollowState: () => null }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseComments', () => ({ useClubhouseComments: () => ({ commentsOpen: false, openComments: vi.fn(), closeComments: vi.fn(), getCommentCount: () => 0 }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseShare', () => ({ useClubhouseShare: () => ({ moreOptionsOpen: false, setMoreOptionsOpen: vi.fn(), handleShare: vi.fn(), handleReport: vi.fn(), handleNotInterested: vi.fn() }) }));
vi.mock('@/components/clubhouse/hooks/useActivePostDerived', () => ({ useActivePostDerived: () => ({ activePost: null }) }));
vi.mock('@/components/fullscreen-feed/useViewerEngagement', () => ({ reviewEngagementPost: () => null, useViewerEngagement: () => ({ handleViewerLike: vi.fn(), handleViewerShare: vi.fn(), getViewerLikeState: () => ({ isLiked: false, count: 0 }), getViewerCommentCount: () => 0 }) }));
vi.mock('@/features/comments-v2/LazyCommentsSheetV2', () => ({ LazyCommentsSheetV2: () => null }));
vi.mock('@/components/clubhouse/MoreOptionsDrawer', () => ({ MoreOptionsDrawer: () => null }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
vi.mock('@/components/posts-tab/LightCardFeed', () => ({ LightCardFeed: (props: Record<string, unknown>) => { h.feedProps = props; return <div data-light-feed />; } }));
vi.mock('@/lib/openWithOrigin', () => ({ openWithOrigin: vi.fn() }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ gateGuestActionNow: () => false, useGuestActionGate: () => () => false }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: () => vi.fn() }));
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: null }) }));
vi.mock('@/hooks/useManageableBusinessIds', () => ({ useManageableBusinessIds: () => new Set(), useTeamBusinessIds: () => new Set() }));
vi.mock('@/lib/impressions/useImpressionObserver', () => ({ useImpressionObserver: () => {} }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-avatar /> }));
vi.mock('@/components/feed/FeedActorPicker', () => ({ FeedActorPicker: () => null }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: () => null }));
vi.mock('@/components/feed/MediaCarousel', () => ({ MediaCarousel: () => null }));
vi.mock('@/components/feed/InlineVideo', () => ({ InlineVideo: () => null }));
vi.mock('@/components/feed/CourseStatsSheet', () => ({ CourseStatsSheet: () => null }));
vi.mock('@/components/feed/PostCourseBand', () => ({ PostCourseBand: () => null }));
vi.mock('@/components/feed/FeedCommentPreview', () => ({ FeedCommentPreview: () => null }));
vi.mock('@/components/feed/FeedFollowPill', () => ({ FeedFollowPill: () => <span data-follow-pill /> }));
vi.mock('@/components/feed/HeartBurst', () => ({ HeartBurst: () => null }));
vi.mock('@/components/posts/PostOwnerMenu', () => ({ PostOwnerMenu: () => <button type="button" data-owner-menu /> }));
vi.mock('@/features/explore-magazine/ExploreCard', () => ({ ExploreCard: () => null }));
vi.mock('@/features/explore-magazine/FeaturedRoundCard', () => ({ FeaturedRoundCard: () => null }));

import { kindOf, chipsFor, titleFor, monthLabel, monthComplete, dateLabel } from '@/components/posts-tab/golfer/postsTabRules';
import PostsTabContent from '@/components/posts-tab/PostsTabContent';
import { ProfilePostsGrid } from '@/components/posts-tab/golfer/ProfilePostsGrid';
import { FeedCard } from '@/components/feed/FeedCard';
import { ReviewPostCard } from '@/components/feed/ReviewPostCard';
import { ReviewScoreRow } from '@/components/shared/ReviewScoreRow';
import { VIEW_KEY } from '@/components/posts-tab/golfer/ProfilePostsHead';

const TODAY = new Date(2026, 11, 4, 12);
const daysAgo = (n: number) => new Date(TODAY.getTime() - n * 86_400_000).toISOString();
const img = (u = 'https://x/a.jpg') => ({ id: u, type: 'image', imageUrl: u });
const vid = () => ({ id: 'v', type: 'video', thumbnailUrl: 'https://x/v.jpg', hlsUrl: 'h', duration: 30 });
function mk(id: string, over: Record<string, unknown> = {}): FeedPost {
  return { id, userId: 'owner', actorId: 'owner', actorType: 'personal', displayName: 'Ben Holmes', avatarUrl: '', createdAt: daysAgo(1), caption: 'Hello', mediaItems: [], review: null, isReview: false, likeCount: 0, ...over } as unknown as FeedPost;
}
const review = (id: string, rating: number, courseName: string, at: string, media = [img()]) => mk(id, { isReview: true, createdAt: at, mediaItems: media, review: { reviewId: `r-${id}`, courseId: 'c', courseName, courseImageUrl: null, rating, breakdown: { design: 8.2, conditions: 8.2, clubhouse: 4, facilities: 8 } } });
const none = new Map<string, string>();
const k = (p: FeedPost) => kindOf(p, none);

describe('postsTabRules — kindOf', () => {
  it('review with a video is a review; a round post with media is a round; no media is text', () => {
    expect(kindOf(review('a', 8, 'X', daysAgo(1), [vid()] as never), none)).toBe('review');
    expect(kindOf(mk('r', { mediaItems: [img()] }), new Map([['r', 's1']]))).toBe('round');
    expect(kindOf(mk('t'), none)).toBe('text');
    expect(kindOf(mk('ten', { postType: 'top_ten', mediaItems: [img()] }), none)).toBe('top10');
    expect(kindOf(mk('v', { mediaItems: [vid(), img()] }), none)).toBe('video');
    expect(kindOf(mk('p', { mediaItems: [img()] }), none)).toBe('photo');
  });
});

describe('postsTabRules — chipsFor', () => {
  it('All first, then present kinds in Rounds, Photos, Videos, Reviews, Top 10 order; text has no chip', () => {
    const posts = [mk('ten', { postType: 'top_ten' }), review('a', 8, 'X', daysAgo(1)), mk('t'), mk('p', { mediaItems: [img()] }), mk('r')];
    expect(chipsFor(posts, new Map([['r', 's']]))).toEqual(['all', 'round', 'photo', 'review', 'top10']);
    expect(chipsFor([mk('t')], none)).toEqual(['all']);
  });
});

describe('postsTabRules — titleFor', () => {
  const base = { kindOf: k, today: TODAY };
  it('complete window with the most common kind clause', () => {
    const posts = [review('a', 8.1, 'Rochester & Cobham Park Golf Club', daysAgo(1)), mk('p1', { mediaItems: [img()], createdAt: daysAgo(3) }), review('b', 8.7, 'Woking Golf Club', daysAgo(5)), mk('p2', { mediaItems: [img()], createdAt: daysAgo(6) }), mk('p3', { mediaItems: [img()], createdAt: daysAgo(8) })];
    expect(titleFor({ ...base, chip: 'all', posts, hasNextPage: false })).toBe('5 posts in the last 30 days, 2 of them reviews');
  });
  it('m equals n gives "all"', () => {
    const posts = [review('a', 8, 'A', daysAgo(1)), review('b', 7, 'B', daysAgo(2)), review('c', 6, 'C', daysAgo(3))];
    expect(titleFor({ ...base, chip: 'all', posts, hasNextPage: false })).toBe('3 posts in the last 30 days, all reviews');
  });
  it('singular photo has no clause', () => {
    expect(titleFor({ ...base, chip: 'all', posts: [mk('p', { mediaItems: [img()] })], hasNextPage: false })).toBe('1 post in the last 30 days');
  });
  it('ruling 2: one review names its kind', () => {
    expect(titleFor({ ...base, chip: 'all', posts: [review('a', 8, 'A', daysAgo(1))], hasNextPage: false })).toBe('1 post in the last 30 days, a review');
  });
  it('ruling 2: one photo adds nothing', () => {
    expect(titleFor({ ...base, chip: 'all', posts: [mk('p', { mediaItems: [img()], createdAt: daysAgo(1) })], hasNextPage: false })).toBe('1 post in the last 30 days');
  });
  it('ruling 2: two reviews say both', () => {
    const posts = [review('a', 8, 'A', daysAgo(1)), review('b', 7, 'B', daysAgo(2))];
    expect(titleFor({ ...base, chip: 'all', posts, hasNextPage: false })).toBe('2 posts in the last 30 days, both reviews');
  });
  it('ruling 2: three reviews say all', () => {
    const posts = [review('a', 8, 'A', daysAgo(1)), review('b', 7, 'B', daysAgo(2)), review('c', 6, 'C', daysAgo(3))];
    expect(titleFor({ ...base, chip: 'all', posts, hasNextPage: false })).toBe('3 posts in the last 30 days, all reviews');
  });
  it('incomplete window prints n+', () => {
    const posts = [mk('p', { mediaItems: [img()] }), mk('q', { mediaItems: [img()], createdAt: daysAgo(2) })];
    expect(titleFor({ ...base, chip: 'all', posts, hasNextPage: true })).toBe('2+ posts in the last 30 days');
  });
  it('last posted, same year and previous year', () => {
    expect(titleFor({ ...base, chip: 'all', posts: [mk('p', { createdAt: new Date(2026, 7, 10).toISOString() })], hasNextPage: false })).toBe('Last posted in August');
    expect(titleFor({ ...base, chip: 'all', posts: [mk('p', { createdAt: new Date(2025, 5, 10).toISOString() })], hasNextPage: false })).toBe('Last posted in June 2025');
  });
  it('filter titles, with the Reviews highest and Rounds best suffixes', () => {
    const reviews = [review('a', 8.1, 'Rochester & Cobham Park Golf Club', daysAgo(1)), review('b', 8.7, 'Woking Golf Club', daysAgo(20)), review('c', 7.6, 'Royal Blackheath Golf Club', new Date(2026, 9, 3).toISOString())];
    expect(titleFor({ ...base, chip: 'review', posts: reviews, hasNextPage: false })).toBe('3 reviews since October. Woking scored highest, 8.7');
    const photos = [mk('p', { mediaItems: [img()], createdAt: new Date(2026, 9, 3).toISOString() })];
    expect(titleFor({ ...base, chip: 'photo', posts: photos, hasNextPage: false })).toBe('1 photo since October');
    const rounds = [mk('r1', { createdAt: daysAgo(2) }), mk('r2', { createdAt: new Date(2025, 10, 2).toISOString() })];
    const map = new Map([['r1', 's1'], ['r2', 's2']]);
    const gross: Record<string, number> = { r1: 82, r2: 79 };
    expect(titleFor({ ...base, kindOf: (p) => kindOf(p, map), chip: 'round', posts: rounds, hasNextPage: false, roundGross: (p) => gross[p.id] })).toBe('2 rounds since November 2025, best 79');
  });
});

describe('postsTabRules — months and dates', () => {
  it('monthLabel adds the year only outside the current year', () => {
    expect(monthLabel(new Date(2026, 11, 1), TODAY)).toBe('December');
    expect(monthLabel(new Date(2025, 5, 1), TODAY)).toBe('June 2025');
  });
  it('monthComplete once an older post is loaded or no next page', () => {
    const dec = [{ createdAt: new Date(2026, 11, 2).toISOString() }];
    expect(monthComplete(new Date(2026, 11, 1), dec, true)).toBe(false);
    expect(monthComplete(new Date(2026, 11, 1), [...dec, { createdAt: new Date(2026, 10, 28).toISOString() }], true)).toBe(true);
    expect(monthComplete(new Date(2026, 11, 1), dec, false)).toBe(true);
  });
  it('dateLabel: Today, Yesterday, this year, previous year', () => {
    expect(dateLabel(new Date(2026, 11, 4, 8), TODAY)).toBe('Today');
    expect(dateLabel(new Date(2026, 11, 3, 8), TODAY)).toBe('Yesterday');
    expect(dateLabel(new Date(2026, 10, 27), TODAY)).toBe('Fri 27 Nov');
    expect(dateLabel(new Date(2025, 5, 14), TODAY)).toBe('Sat 14 Jun 2025');
  });
});

const wrap = (ui: React.ReactNode) => render(<MemoryRouter><QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider></MemoryRouter>);

describe('PostsTabContent — golfer variant', () => {
  beforeEach(() => { h.posts = [review('a', 8.1, 'Rochester', daysAgo(1)), mk('p', { mediaItems: [img()] })]; h.feedProps = null; h.hasNextPage = false; window.localStorage.clear(); });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it('renders Head86, the chips, the view switch and the grid by default', () => {
    const { container } = wrap(<PostsTabContent actorType="personal" variant="golfer" actorId="owner" isOwnProfile />);
    expect(container.querySelector('[data-ov48-head]')).not.toBeNull();
    expect([...container.querySelectorAll('[data-pp99-chip]')].map((n) => n.getAttribute('data-pp99-chip'))).toEqual(['all', 'photo', 'review']);
    expect(container.querySelector('[data-pp99-chip="all"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Grid' }).getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('[data-pp99-grid]')).not.toBeNull();
    expect(container.querySelector('[data-light-feed]')).toBeNull();
  });
  it('switching to Feed renders LightCardFeed with profileCards and monthLabels, and persists', () => {
    const { container } = wrap(<PostsTabContent actorType="personal" variant="golfer" actorId="owner" isOwnProfile />);
    fireEvent.click(screen.getByRole('button', { name: 'Feed' }));
    expect(container.querySelector('[data-light-feed]')).not.toBeNull();
    expect(h.feedProps?.profileCards).toBe(true);
    expect(h.feedProps?.monthLabels).toBe(true);
    expect(h.feedProps?.profileOwnerId).toBe('owner');
    expect(window.localStorage.getItem(VIEW_KEY)).toBe('feed');
  });
  it('a throwing localStorage falls back to grid', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied'); });
    const { container } = wrap(<PostsTabContent actorType="personal" variant="golfer" actorId="owner" isOwnProfile />);
    expect(container.querySelector('[data-pp99-grid]')).not.toBeNull();
  });
  it('business with no variant renders today’s tab: drop-down, no Head86, no grid', () => {
    const { container } = wrap(<PostsTabContent actorType="business" actorId="biz" />);
    expect(container.querySelector('[data-ov48-head]')).toBeNull();
    expect(container.querySelector('[data-pp99-grid]')).toBeNull();
    expect(container.querySelector('[aria-haspopup="menu"]')).not.toBeNull();
    expect(container.querySelector('[data-light-feed]')).not.toBeNull();
  });
});

describe('ProfilePostsGrid — tile structure', () => {
  afterEach(cleanup);
  const grid = (posts: FeedPost[], map = none, rounds: Record<string, { gross: number; toPar: number }> = {}) => render(
    <ProfilePostsGrid posts={posts} kindOf={(p) => kindOf(p, map)} roundOf={(p) => rounds[p.id] ? { ...rounds[p.id], courseName: 'Woking Golf Club', imageUrl: null } : null}
      loadingMore={false} onNearEnd={vi.fn()} onOpenMedia={vi.fn()} onRound={vi.fn()} onShowInFeed={vi.fn()} />,
  ).container;
  it('review tile: REVIEW chip, figure and short course name', () => {
    const c = grid([review('a', 8.1, 'Rochester & Cobham Park Golf Club', daysAgo(1))]);
    const t = c.querySelector('[data-pp99-tile="review"]')!;
    expect(t.querySelector('[data-pp99-kchip]')!.textContent).toBe('REVIEW');
    expect(t.querySelector('[data-pp99-fig]')!.textContent).toBe('8.1');
    expect(t.querySelector('[data-pp99-course]')!.textContent).toBe('Rochester & Cobham Park');
  });
  it('round tile: ROUND chip and to-par colour', () => {
    const c = grid([mk('r1'), mk('r2', { createdAt: daysAgo(2) })], new Map([['r1', 's1'], ['r2', 's2']]), { r1: { gross: 70, toPar: -2 }, r2: { gross: 72, toPar: 0 } });
    const [under, level] = [...c.querySelectorAll('[data-pp99-tile="round"]')];
    expect(under.querySelector('[data-pp99-kchip]')!.textContent).toBe('ROUND');
    expect(under.querySelector('[data-pp99-topar]')!.hasAttribute('data-under')).toBe(true);
    expect(level.querySelector('[data-pp99-topar]')!.textContent).toBe('E');
    expect(level.querySelector('[data-pp99-topar]')!.hasAttribute('data-under')).toBe(false);
  });
  it('stack icon on albums; the play glyph wins over the stack', () => {
    const c = grid([mk('al', { mediaItems: [img('a'), img('b')] }), mk('vv', { mediaItems: [vid(), img('c')] })]);
    expect(c.querySelector('[data-pp99-tile="photo"] [data-pp99-stack]')).not.toBeNull();
    const v = c.querySelector('[data-pp99-tile="video"]')!;
    expect(v.querySelector('[data-pp99-play]')).not.toBeNull();
    expect(v.querySelector('[data-pp99-stack]')).toBeNull();
  });
});

describe('FeedCard / ReviewPostCard — profileCard', () => {
  afterEach(cleanup);
  const feedCard = (post: FeedPost) => wrap(
    <FeedCard post={post} liked={false} likeCount={0} commentCount={0} onLike={vi.fn()} onComment={vi.fn()} onShare={vi.fn()} onProfile={vi.fn()} onOpenMedia={vi.fn()} isActive={false} currentUserId="owner" layout="mediaFirst" profileCard profileOwnerId="owner" />,
  ).container;
  it('owner post: no avatar or name, date present, owner menu last', () => {
    const c = feedCard(mk('t'));
    const row = c.querySelector('[data-profile-card-row]')!;
    expect(row).not.toBeNull();
    expect(row.querySelector('[data-avatar]')).toBeNull();
    expect(c.textContent).not.toContain('Ben Holmes');
    expect(row.querySelector('[data-profile-card-date]')!.textContent!.length).toBeGreaterThan(0);
    expect(row.lastElementChild!.hasAttribute('data-profile-card-menu')).toBe(true);
  });
  it('a post whose actor is not the owner keeps the full row', () => {
    const c = feedCard(mk('b', { actorType: 'business', actorId: 'biz', userId: 'other' }));
    expect(c.querySelector('[data-profile-card-row]')).toBeNull();
    expect(c.querySelector('[data-avatar]')).not.toBeNull();
  });
  const reviewCard = (profileCard: boolean) => wrap(
    <ReviewPostCard post={review('a', 8.1, 'Rochester', daysAgo(1))} articleRef={() => {}} onProfile={vi.fn()} onReadReview={vi.fn()} onPrefetch={vi.fn()} footer={null}
      layout="mediaFirst" media={<div data-media />} ownerMenu={<button type="button" data-owner-menu />} profileCard={profileCard}
      playedWith={[{ userId: 'u2', name: 'Thomas Ray' }]} onPlayedWithProfile={vi.fn()} mediaFirstFooter={() => null} />,
  ).container;
  it('review row: chips present, owner menu last, no avatar', () => {
    const c = reviewCard(true);
    const row = c.querySelector('[data-profile-card-row]')!;
    expect(row.querySelector('[data-review-pill="review"]')).not.toBeNull();
    expect(row.lastElementChild!.hasAttribute('data-profile-card-menu')).toBe(true);
    expect(c.querySelector('[data-avatar]')).toBeNull();
  });
  it('photo band: bandOverall and band render, grid scores and media pill absent', () => {
    const c = reviewCard(true);
    expect(c.querySelector('[data-pp99-band] [data-variant="bandOverall"]')).not.toBeNull();
    const band = c.querySelector('[data-variant="band"]') as HTMLElement;
    expect(band.style.gridTemplateColumns).toBe('repeat(4, minmax(0, 1fr))');
    const cells = [...band.querySelectorAll('[data-score-cell]')];
    expect(cells).toHaveLength(4);
    for (const cell of cells) expect(cell.firstElementChild!.hasAttribute('data-score-figure') && cell.lastElementChild!.hasAttribute('data-score-label')).toBe(true);
    expect(c.querySelector('[data-review-grid-scores]')).toBeNull();
    expect(c.querySelector('[data-played-with-anchor]')).toBeNull();
    expect(c.querySelector('[data-pp99-band-with]')).not.toBeNull();
  });
  it('without profileCard the review card keeps its reviewer row and grid scores', () => {
    const c = reviewCard(false);
    expect(c.querySelector('[data-profile-card-row]')).toBeNull();
    expect(c.querySelector('[data-review-grid-scores]')).not.toBeNull();
  });
  it('band drops absent breakdown cells and renders nothing when all are absent', () => {
    const { container } = render(<ReviewScoreRow variant="band" overall={8} breakdown={{ design: 8, condition: null, clubhouse: 7, facilities: null }} />);
    expect((container.querySelector('[data-variant="band"]') as HTMLElement).style.gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))');
    cleanup();
    const empty = render(<ReviewScoreRow variant="band" overall={8} breakdown={{ design: null, condition: null, clubhouse: null, facilities: null }} />);
    expect(empty.container.querySelector('[data-variant="band"]')).toBeNull();
  });
});

describe('profilePosts99.css — key numbers', () => {
  const css = readFileSync('src/components/posts-tab/golfer/profilePosts99.css', 'utf8');
  it('grid 2px gap and 4/5 tiles, chips 32 tall radius 11, band 44px, breakdown 14px over 7.5px', () => {
    expect(css).toMatch(/\.pp99-grid \{[^}]*gap: 2px/);
    expect(css).toMatch(/\.pp99-tile \{[^}]*aspect-ratio: 4\/5/);
    expect(css).toMatch(/\.pp99-chip \{[^}]*height: 32px[^}]*border-radius: 11px/);
    expect(css).toMatch(/\.pp99-band-overall-figure \{[^}]*font-size: 44px/);
    expect(css).toMatch(/\.pp99-band-figure \{[^}]*font-size: 14px/);
    expect(css).toMatch(/\.pp99-band-label \{[^}]*font-size: 7\.5px/);
  });
});
