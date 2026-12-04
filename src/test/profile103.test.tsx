/** Brief 103 — profile Feed view review cards match the Clubhouse review card from the media down. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import type { FeedPost } from '@/components/media-system/types/media';

const h = vi.hoisted(() => ({ posts: [] as unknown[], feedProps: null as null | Record<string, unknown>, hasNextPage: false }));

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
vi.mock('@/i18n/format', async (orig) => ({ ...(await orig<object>()), formatDayMonthYearShortGB: (d: Date) => d.toISOString().slice(0, 10) }));
vi.mock('@/lib/courses/listRank', async (orig) => ({ ...(await orig<object>()), useCourseListRanks: () => ({ data: new Map() }) }));
vi.mock('@/hooks/useProTourCourses', () => ({ useProTourCourses: () => ({ data: new Map() }) }));
vi.mock('@/hooks/played/useSetCoursePlayed', () => ({ useSetCoursePlayed: () => ({ toggle: () => {} }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => {} } }));
import { FeedCard } from '@/components/feed/FeedCard';
import { ReviewPostCard } from '@/components/feed/ReviewPostCard';
import DossierCard from '@/components/profile/courses/DossierCard';
import type { RatedCourseData } from '@/components/profile/courses/my-ratings/myRatingsTiers';

const wrap = (ui: React.ReactElement) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider>);
const img = (u: string) => ({ id: u, type: 'image', imageUrl: u, width: 1600, height: 1000 });
const review = (id: string, media: unknown[]) => ({ id, userId: 'owner', actorId: 'owner', actorType: 'personal', displayName: 'Ben Holmes', avatarUrl: '', createdAt: '2026-12-03T12:00:00Z', caption: '', mediaItems: media, isReview: true, likeCount: 0, review: { reviewId: `r-${id}`, courseId: 'c', courseName: 'Monte Rei Golf & Country Club', courseImageUrl: null, rating: 8.6, breakdown: { design: 9, conditions: 8.5, clubhouse: 8, facilities: 7.5 } } }) as unknown as FeedPost;
const people = [{ userId: 'u2', name: 'Thomas Ray' }];
const reviewCard = (profileCard: boolean) => wrap(
  <ReviewPostCard post={review('a', [img('https://x/a.jpg')])} articleRef={() => {}} onProfile={vi.fn()} onReadReview={vi.fn()} onPrefetch={vi.fn()} footer={null}
    layout="mediaFirst" media={<div data-media />} ownerMenu={<button type="button" data-owner-menu />} profileCard={profileCard}
    playedWith={people} onPlayedWithProfile={vi.fn()} mediaFirstFooter={(block) => <div data-footer>{block}</div>} />,
).container;
const course = (over: Partial<RatedCourseData> = {}): RatedCourseData => ({ id: 'c1', name: 'Centurion Club', country: 'England', sub_country: 'England', thumbnail_image: null, is_top100: false, global_rank: null, last_played_at: '2026-09-03T00:00:00Z', rating_value: 8.4, rating_id: 'r1', design_score: 8, condition_score: 8, clubhouse_score: 7, facilities_score: 7, review: 'Lovely', review_date: '2026-09-03', ...over });

afterEach(cleanup);

describe('Brief 103 — profile review card', () => {
  it('(a) no band or fade; grid scores tile after the media', () => {
    const c = reviewCard(true);
    expect(c.querySelector('[data-pp99-band]')).toBeNull();
    expect(c.querySelector('[data-pp99-fade]')).toBeNull();
    const grid = c.querySelector('[data-review-grid-scores]')!;
    expect(grid.querySelector('[data-review-score-row][data-variant="tile"]')).not.toBeNull();
    const media = c.querySelector('[data-media]')!;
    expect(media.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('(b) shows the played-with media chip', () => {
    expect(reviewCard(true).querySelector('[data-played-with-anchor]')).not.toBeNull();
  });
  it('(c) four-image mosaic renders the grid, then the same block', () => {
    const p = review('m', ['1', '2', '3', '4'].map((n) => img(`https://x/${n}.jpg`)));
    const c = wrap(<FeedCard post={p} liked={false} likeCount={0} commentCount={0} onLike={vi.fn()} onComment={vi.fn()} onShare={vi.fn()} onProfile={vi.fn()} onOpenMedia={vi.fn()} isActive={false} currentUserId="owner" layout="mediaFirst" profileCard profileOwnerId="owner" />).container;
    const grid = c.querySelector('[data-feed-photo-grid]')!;
    expect(grid).not.toBeNull();
    const block = c.querySelector('[data-review-grid-scores]')!;
    expect(block.querySelector('[data-variant="tile"]')).not.toBeNull();
    expect(grid.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(c.querySelector('[data-pp99-band]')).toBeNull();
  });
  it('(d) block markup matches the Clubhouse card for the same post', () => {
    const own = reviewCard(true).querySelector('[data-review-grid-scores]')!.outerHTML;
    cleanup();
    const club = reviewCard(false).querySelector('[data-review-grid-scores]')!.outerHTML;
    expect(own).toBe(club);
  });
  it('(e) DossierCard100 still renders the band variant', () => {
    const c = render(<DossierCard variant="pf100" expanded course={course()} onCourseClick={() => {}} onFullReview={() => {}} />).container;
    expect(c.querySelector('[data-review-score-row][data-variant="band"]')).not.toBeNull();
  });
});
