import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { StreamItem } from '@/features/explore-magazine/streamItem';
import type { FeaturedRound } from '@/features/explore-magazine/useFeaturedRound';
import type { FeedPost } from '@/components/media-system/types/media';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';

vi.mock('react-i18next', () => ({
  initReactI18next: { type: '3rdParty', init: () => {} },
  useTranslation: () => ({
    t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '',
    i18n: { language: 'en' },
  }),
}));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-avatar /> }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: () => null }));
vi.mock('@/components/feed/FeedFollowPill', () => ({ FeedFollowPill: () => null }));
vi.mock('@/components/posts/PostOwnerMenu', () => ({ PostOwnerMenu: () => null }));
vi.mock('@/features/explore-magazine/useFeaturedRound', () => ({ useFeaturedRoundNet: () => ({ data: null }) }));
vi.mock('@/features/explore-magazine/useTop100RankIndex', () => ({ useTop100RankIndex: () => ({ index: null }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/store/clubhouseStore', () => ({ useClubhouseStore: (selector: (state: unknown) => unknown) => selector({ carouselPositions: new Map(), carouselPositionsByTab: {} }) }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: () => vi.fn() }));
vi.mock('@/hooks/useManageableBusinessIds', () => ({ useManageableBusinessIds: () => new Set(), useTeamBusinessIds: () => new Set() }));
vi.mock('@/lib/impressions/useImpressionObserver', () => ({ useImpressionObserver: () => {} }));
vi.mock('@/components/feed/FeedActorPicker', () => ({ FeedActorPicker: () => null }));
vi.mock('@/components/feed/MediaCarousel', () => ({ MediaCarousel: () => null }));
vi.mock('@/components/feed/InlineVideo', () => ({ InlineVideo: () => null }));
vi.mock('@/components/feed/ReviewPostCard', () => ({ ReviewPostCard: () => null }));
vi.mock('@/components/feed/CourseStatsSheet', () => ({ CourseStatsSheet: () => null }));
vi.mock('@/components/feed/PostCourseBand', () => ({ PostCourseBand: () => null }));
vi.mock('@/components/feed/FeedCommentPreview', () => ({ FeedCommentPreview: () => null }));
vi.mock('@/components/feed/HeartBurst', () => ({ HeartBurst: () => null }));
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: { coursesRated: 5, averageRating: 7.6, memberSince: '2026' } }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: undefined }) }));
vi.mock('@/components/posts/useReviewMedia', () => ({ useReviewMedia: () => ({ data: [] }) }));
vi.mock('@/hooks/useReviewFallback', () => ({ useReviewFallback: () => ({ data: null }) }));
vi.mock('@/features/comments-v2/LazyCommentsSheetV2', () => ({ LazyCommentsSheetV2: () => null }));
vi.mock('@/features/comments-v2/CommentsSheetV2', () => ({ CommentsSheetV2: () => null }));
vi.mock('@/components/feed-cards/FeedCard', () => ({ FeedCard: () => <div data-course-media-card /> }));
vi.mock('@/video/useWatchAutoplay', () => ({ useWatchAutoplay: () => ({ activeIndices: new Set<number>(), railRef: vi.fn() }) }));
vi.mock('@/store/fullscreenFeedStore', () => ({
  useIsViewerOwnedBy: () => false,
  useFullscreenFeedStore: (selector: (state: { setPaginationState: () => void }) => unknown) => selector({ setPaginationState: vi.fn() }),
}));
vi.mock('@/components/explore-tab-new/courseled/tileHlsPlayer', () => ({ attachTileHls: () => ({ detach: vi.fn() }) }));
vi.mock('@/audio/MuteButton', () => ({ MuteButton: () => null, TapForSoundPill: () => null }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ eq: () => Promise.resolve({ data: [], error: null }) }) }) }),
    rpc: () => Promise.resolve({ data: [], error: null }),
  },
}));

import { ExploreCard } from '@/features/explore-magazine/ExploreCard';
import { FeaturedRoundCard } from '@/features/explore-magazine/FeaturedRoundCard';
import { FeedCard } from '@/components/feed/FeedCard';
import { HoleChip } from '@/components/feed/PostGolfContext';
import { ReviewBottomSheet } from '@/components/posts/ReviewBottomSheet';
import { CourseMediaCanonGrid } from '@/components/course-media-tab/CourseMediaCanonGrid';
import { HolePhotoTagButton } from '@/components/course-media-tab/HolePhotoTagButton';
import { buildCourseShotTags } from '@/lib/courseMedia/shotTags';
import { holeMediaKey } from '@/lib/courseMedia/holePhotoData';
import { MediaPreviewViewer } from '@/components/shared/media/MediaPreviewViewer';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function mount(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
}

const roundItem: StreamItem = {
  id: 'round:s1', kind: 'round', ring: 'own', lane: 'news', score: 1, consequence: null,
  subject: { course_id: null, course_name: 'Test Course', region: null, sub_country: null, image_url: null, pending: false },
  who: { user_id: 'author', display_name: 'Author', photo_url: null, is_viewer: false },
  facts: { score_id: 's1', gross: 80, to_par: 8, net: 76, course_par: 72, course_handicap: 4, play_date: '2026-09-15' },
  payload: {}, seen: false,
};
const featuredRound: FeaturedRound = {
  whs_score_id: 's1', user_id: 'author', display_name: 'Author', photo_url: null, course_id: 'c1',
  course_name: 'Test Course', image_url: null, play_date: '2026-09-15', gross: 70, course_par: 72, to_par: -2,
  stableford: null, birdies: null, eagles: null, albatrosses: null, holes_in_one: null, clean_card: null,
  net_score: 66, vs_hcp: -6, tier: 1, reason: 'x', joint_name: null, joint_count: null,
};
function post(id: string, userId = 'other'): FeedPost {
  return {
    id, userId, actorType: 'personal', actorId: userId, username: userId, displayName: userId,
    avatarUrl: null, isVerified: false, creatorRelation: 'none', caption: '', createdAt: '2026-12-01',
    likeCount: 0, commentCount: 0, shareCount: 0, review: null, isReview: false,
    isLikedByMe: false, isFollowedByMe: false,
    mediaItems: [{ id, type: 'image', imageUrl: `/${id}.jpg`, thumbnailUrl: `/${id}.jpg`, width: 800, height: 1000 }],
  };
}
const walkHole: CourseHole = {
  hole_no: 8, par: 3, yards: 166, stroke_index: 7, rounds: 4, avg_to_par: 0, avg_gross: 3,
  dist: { ace: 0, albatross: 0, eagle: 0, birdie: 1, par: 2, bogey: 1, double: 0 },
};

describe('Brief 164', () => {
  it('index.css carries exactly the two new shade values', () => {
    const css = readFileSync('src/index.css', 'utf8');
    expect(css).toContain('--fs-viewer-top-shade: linear-gradient(180deg, rgba(0,0,0,.42), rgba(0,0,0,.14) 55%, rgba(0,0,0,0));');
    expect(css).toContain('--fs-viewer-bottom-shade: linear-gradient(0deg, rgba(6,6,8,.82) 0%, rgba(6,6,8,.55) 22%, rgba(6,6,8,.16) 42%, rgba(6,6,8,0) 58%);');
  });

  it('round name and avatar call onWhoTap without opening the round; elsewhere opens it', () => {
    const onTap = vi.fn();
    const onWhoTap = vi.fn();
    const view = mount(<ExploreCard item={roundItem} size="std" onTap={onTap} onWhoTap={onWhoTap} />);
    const name = view.container.querySelector('[data-round-author-name]')!;
    fireEvent.click(name);
    expect(onWhoTap).toHaveBeenCalledTimes(1);
    expect(onTap).not.toHaveBeenCalled();
    fireEvent.click(view.container.querySelector('[data-round-author-avatar]')!);
    expect(onWhoTap).toHaveBeenCalledTimes(2);
    expect(onTap).not.toHaveBeenCalled();
    fireEvent.click(name.closest('button')!);
    expect(onTap).toHaveBeenCalledTimes(1);
  });

  it('featured round name calls onWhoTap and not onOpen', () => {
    const onOpen = vi.fn();
    const onWhoTap = vi.fn();
    const view = mount(<FeaturedRoundCard round={featuredRound} onOpen={onOpen} onWhoTap={onWhoTap} />);
    fireEvent.click(view.container.querySelector('[data-featured-name]')!);
    expect(onWhoTap).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('ExploreCard WhoLine and lead review header names call onWhoTap', () => {
    const onTap = vi.fn();
    const onWhoTap = vi.fn();
    const course = { ...roundItem, kind: 'course' as const };
    const first = mount(<ExploreCard item={course} size="std" onTap={onTap} onWhoTap={onWhoTap} />);
    fireEvent.click(first.container.querySelector('[data-who-name]')!);
    expect(onWhoTap).toHaveBeenCalledTimes(1);
    expect(onTap).not.toHaveBeenCalled();
    first.unmount();
    const review = { ...roundItem, kind: 'review' as const, facts: { rating: 8.8, play_date: '2026-09-15' } };
    const second = mount(<ExploreCard item={review} size="lead" onTap={onTap} onWhoTap={onWhoTap} />);
    fireEvent.click(second.container.querySelector('[data-review-member-name]')!);
    expect(onWhoTap).toHaveBeenCalledTimes(2);
    expect(onTap).not.toHaveBeenCalled();
  });

  it('HoleChip compact drops yards and uses 20px/8.5px while default stays unchanged', () => {
    const hole = { hole_no: 8, par: 3, yards: 166, si: 7 };
    const view = render(<><HoleChip holeNo={8} hole={hole} /><HoleChip compact holeNo={8} hole={hole} /></>);
    const [normal, compact] = view.getAllByTestId('post-hole-chip');
    expect(normal.style.height).toBe('28px');
    expect(normal.textContent).toContain('166 YDS');
    expect(compact.style.height).toBe('20px');
    expect(compact.style.fontSize).toBe('8.5px');
    expect(compact.textContent).toBe('8TH · PAR 3');
    expect(compact.textContent).not.toContain('YDS');
  });

  it('FeedPhotoGrid keeps the lead chip default and makes every small tile compact', () => {
    const gridPost = post('grid');
    gridPost.mediaItems = Array.from({ length: 5 }, (_, index) => ({
      id: `m${index}`, type: 'image' as const, imageUrl: `/m${index}.jpg`, thumbnailUrl: `/m${index}.jpg`, width: 800, height: 1000,
    }));
    const slideTags = new Map(gridPost.mediaItems.map(item => [holeMediaKey(item), { hole: 8, par: 3 }]));
    const view = mount(<FeedCard
      post={gridPost} liked={false} likeCount={0} commentCount={0}
      onLike={vi.fn()} onComment={vi.fn()} onShare={vi.fn()} onProfile={vi.fn()} onOpenMedia={vi.fn()}
      layout="mediaFirst" slideTags={slideTags}
      golfHoles={[{ hole_no: 8, par: 3, yards: 166, si: 7 }]}
    />);
    const lead = view.container.querySelector('[data-feed-photo-tile="0"] [data-testid="post-hole-chip"]') as HTMLElement;
    expect(lead.style.height).toBe('28px');
    expect(lead.textContent).toContain('166 YDS');
    for (const index of [1, 2, 3]) {
      const chip = view.container.querySelector(`[data-feed-photo-tile="${index}"] [data-testid="post-hole-chip"]`) as HTMLElement;
      expect(chip.dataset.compact).toBe('true');
      expect(chip.style.height).toBe('20px');
      expect(chip.textContent).not.toContain('YDS');
    }
  });

  it('review calibration has two block clauses, no separator and an inline triangle', () => {
    mount(<ReviewBottomSheet
      isOpen onClose={vi.fn()} user={{ id: 'member', name: 'mikem84' }} courseId="course" courseName="Course"
      rating={8.3} reviewId="review" resolvedReviewText="Text" resolvedMedia={[]}
      resolvedAggregate={{ avg_overall_score: 8.7, review_count: 3 }}
    />);
    const calibration = document.body.querySelector('[data-review-calibration]')!;
    const clauses = calibration.querySelectorAll('[data-review-clause]');
    expect(clauses).toHaveLength(2);
    expect([...clauses].map(node => (node as HTMLElement).style.display)).toEqual(['block', 'block']);
    expect(calibration.textContent).not.toContain('·');
    expect((calibration.querySelector('svg') as SVGElement).style.display).toBe('inline-block');
  });

  it('media tiles show approved place and hole tags from other members, without the old badge or lost own tagging', () => {
    const holePost = post('hole');
    const placePost = post('place');
    const ownPost = post('own', 'viewer');
    const shotTags = buildCourseShotTags(
      [{ status: 'approved', media_url: '/hole.jpg', media_type: 'image', stream_id: null, hole_no: 8 }],
      [{ status: 'approved', media_url: '/place.jpg', media_type: 'image', stream_id: null, place: 'clubhouse' }],
      [walkHole],
    );
    mount(<CourseMediaCanonGrid
      posts={[holePost, placePost, ownPost]} shotTags={shotTags}
      isLoading={false} isError={false} hasNextPage={false} isFetchingNextPage={false}
      fetchNextPage={vi.fn()} refetch={vi.fn()}
      tagging={{ memberId: 'viewer', holeCount: 18, taggedUrls: new Set(), taggedHoles: new Map(), onTag: vi.fn() }}
    />);
    expect(screen.getByTestId('slide-tag-chip').textContent).toBe('Clubhouse');
    expect(screen.getByTestId('slide-tag-chip').style.background).toBe('rgba(14, 14, 16, 0.55)');
    expect(screen.getByTestId('post-hole-chip').textContent).toBe('8TH · PAR 3');
    expect(screen.getByRole('button', { name: 'Tag photograph' }).textContent).toBe('Tag a hole');
    expect(screen.queryByText('Hole 8')).toBeNull();
    const assigned = render(<HolePhotoTagButton
      post={ownPost} memberId="viewer" holeCount={18} taggedUrls={new Set()}
      taggedHoles={new Map([['/own.jpg', 8]])} onTag={vi.fn()}
    />);
    expect(assigned.container).toBeEmptyDOMElement();
  });

  it('preview video uses local controls, a video-only scrubber and click toggles paused', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async function (this: HTMLMediaElement) {
      Object.defineProperty(this, 'paused', { value: false, configurable: true });
      this.dispatchEvent(new Event('play'));
    });
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
      Object.defineProperty(this, 'paused', { value: true, configurable: true });
      this.dispatchEvent(new Event('pause'));
    });
    const view = mount(<MediaPreviewViewer items={[{ id: 'video', type: 'video', previewUrl: '/video.mp4', order: 0 }]} initialIndex={0} onClose={vi.fn()} />);
    const video = view.container.ownerDocument.querySelector('video')!;
    expect(video.hasAttribute('controls')).toBe(false);
    expect(video.hasAttribute('disablepictureinpicture')).toBe(true);
    expect(document.querySelector('[data-preview-scrubber]')).not.toBeNull();
    fireEvent.click(video);
    expect(pause).toHaveBeenCalled();
    expect(document.querySelector('[data-preview-play]')).not.toBeNull();
    fireEvent.click(video);
    expect(play).toHaveBeenCalled();
    expect(document.querySelector('[data-preview-play]')).toBeNull();
    view.unmount();
    mount(<MediaPreviewViewer items={[{ id: 'image', type: 'image', previewUrl: '/image.jpg', order: 0 }]} initialIndex={0} onClose={vi.fn()} />);
    expect(document.querySelector('[data-preview-scrubber]')).toBeNull();
  });
});
