/**
 * CourseMediaCanonGrid — canonical FeedCard + packColumns grid, mounted
 * inside the course detail Media tab. Data still comes from
 * useCourseMedia (get_course_media RPC + posts/postsForFullscreen
 * dual-shape). The old CourseMediaGrid/Tile/LandscapeCard/Skeleton
 * family is retired.
 *
 * Card attribution: hideCourseAttribution — the page IS the course.
 * Orientation frames: FeedCard's canonical rule (w > h → 16/9, else
 * 9/14) via packColumns.
 *
 * Tap wiring uses the canonical interactive viewer or the gallery override.
 * Source-post engagement is hydrated centrally; pagination stays shared.
 */

import { forwardRef, useCallback, useEffect, useMemo, useRef } from 'react';
import { SECTION_TITLE } from '@/lib/tokens/type';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import type { FeedPost } from '@/components/media-system/types/media';
import { FeedCard, type FeedCardRow } from '@/components/feed-cards/FeedCard';
import { packColumns } from '@/components/feed-cards/packColumns';
import { useFullscreenFeedStore, useIsViewerOwnedBy } from '@/store/fullscreenFeedStore';
import { useWatchAutoplay } from '@/video/useWatchAutoplay';
import { AMBER } from '@/features/courses/_shared/tokens';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { MEMBER_CELL } from '@/lib/tokens/surfaces';
import { HolePhotoTagButton } from './HolePhotoTagButton';
import { PreparingVideoTile, isOwnPreparingTile } from './ReadyShotCover';
import '@/components/courses/course-detail/you/you89.css';
import './media-v2.css';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { spellPhotoCount, holeMediaKey } from '@/lib/courseMedia/holePhotoData';
import { HoleChip } from '@/components/feed/PostGolfContext';
import { SlideTagChip } from '@/components/feed/PostGolfTags';
import type { CourseShotTag } from '@/lib/courseMedia/shotTags';

const FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

interface CourseMediaCanonGridProps {
  posts: FeedPost[];
  onOpenGallery?: (post: FeedPost, origin: HTMLElement | null) => void;
  postsForFullscreen?: FeedPost[];
  isLoading: boolean;
  isError: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  refetch: () => void;
  courseName?: string;
  courseId?: string;
  /** State A alone previews four square tiles, retaining canonical viewer taps. */
  noHolePreviewCount?: number;
  tagging?: { memberId: string; holeCount: number; taggedUrls: ReadonlySet<string>; taggedHoles?: ReadonlyMap<string, number>; onTag: (post: FeedPost) => void };
  /** Approved public hole/place chips, independent of viewer-owned tagging controls. */
  shotTags?: ReadonlyMap<string, CourseShotTag>;
}

function ShotTagOverlay({ post, shotTags }: { post: FeedPost; shotTags?: ReadonlyMap<string, CourseShotTag> }) {
  const item = post.mediaItems[0];
  const tag = item ? shotTags?.get(holeMediaKey(item)) : undefined;
  if (!tag) return null;
  const style = { position: 'absolute', left: 8, top: 8, zIndex: 10, pointerEvents: 'none' } as const;
  return 'holeNo' in tag
    ? <HoleChip compact holeNo={tag.holeNo} hole={tag.hole} style={style} />
    : <SlideTagChip compact tag={{ place: tag.place }} style={style} />;
}

// Same FeedPost → FeedCardRow projection ExploreGrid uses (Brief U3R).
function toFeedCardRow(post: FeedPost): FeedCardRow {
  const media = post.mediaItems[0] as (typeof post.mediaItems[0] & {
    format?: 'clip' | 'video';
    width?: number | null;
    height?: number | null;
  }) | undefined;
  const explicit = media?.format;
  const duration = media?.duration ?? null;
  const derived: 'clip' | 'video' =
    explicit ??
    (media?.type === 'video'
      ? (duration != null && duration <= 90 ? 'clip' : 'video')
      : 'clip');
  const width = Number(media?.width) || null;
  const height = Number(media?.height) || null;
  return {
    post_id: post.id,
    post_content: post.caption ?? null,
    derived_format: derived,
    poster_url: media?.thumbnailUrl ?? media?.imageUrl ?? null,
    duration_seconds: duration,
    creator_username: post.username ?? null,
    creator_display_name: post.displayName ?? null,

    like_count: Number(post.likeCount ?? 0),
    course_name: post.courseName ?? post.review?.courseName ?? null,
    width,
    height,
  };
}

function SkeletonTile() {
  return (
    <div style={{ marginBottom: 12 }}>
      <div
        className="clb-shimmer-dark"
        style={{
          width: '100%',
          aspectRatio: '9 / 14',
          borderRadius: 4,
          backgroundColor: MEMBER_CELL,
        }}
      />
    </div>
  );
}

export const CourseMediaCanonGrid = forwardRef<HTMLDivElement, CourseMediaCanonGridProps>(({
  posts,
  onOpenGallery,
  postsForFullscreen: _postsForFullscreen,
  isLoading,
  isError,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  refetch,
  courseName,
  courseId,
  tagging,
  shotTags,
  noHolePreviewCount,
}, ref) => {
  const { t } = useTranslation(['courses', 'common']);
  const navigate = useNavigate();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [showAll, setShowAll] = useState(false);

  const { activeIndices, railRef: autoplayRef } = useWatchAutoplay({
    railId: 'course-media',
    posts,
    maxActive: 3,
  });
  const setGridRef = useCallback((el: HTMLDivElement | null) => {
    autoplayRef(el);
    if (typeof ref === 'function') ref(el);
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [autoplayRef, ref]);

  // Infinite scroll — same IntersectionObserver rootMargin the other canon
  // consumers use.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage || (noHolePreviewCount != null && !showAll)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '400px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, noHolePreviewCount, showAll]);

  // Mirror pagination + append grouped posts into the fullscreen store when
  // this surface owns it (preserves infinite scroll inside the viewer).
  const isViewerOwnedHere = useIsViewerOwnedBy('course-media');
  const setPaginationState = useFullscreenFeedStore((s) => s.setPaginationState);

  useEffect(() => {
    if (!isViewerOwnedHere || useFullscreenFeedStore.getState().courseGallery) return;
    setPaginationState({
      hasNextPage: hasNextPage ?? false,
      isFetchingNextPage: isFetchingNextPage ?? false,
    });
  }, [isViewerOwnedHere, hasNextPage, isFetchingNextPage, setPaginationState]);

  // CB70: the viewer opens on the FLAT tile list (one slide per tile, grid
  // order), so later pages append flat too — a grouped append would mix
  // carousels into a per-photo swipe and skip or repeat photos.
  useEffect(() => {
    if (!isViewerOwnedHere || useFullscreenFeedStore.getState().courseGallery) return;
    useFullscreenFeedStore.getState().appendPosts(posts);
  }, [isViewerOwnedHere, posts]);

  const cardRows = useMemo(() => posts.map(toFeedCardRow), [posts]);

  if (isLoading) {
    return (
      <div style={{ padding: '12px 4px 0', fontFamily: FONT_FAMILY }}>
        <div style={{ display: 'flex', gap: 4 }}>
          <div style={{ flex: 1 }}>
            <SkeletonTile />
            <SkeletonTile />
          </div>
          <div style={{ flex: 1 }}>
            <SkeletonTile />
            <SkeletonTile />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="yt89-cta">
        <h3>{t('courses:media.errorTitle')}</h3>
        <p>{t('courses:media.errorBody')}</p>
        <div className="yt89-btns">
          <button type="button" className="yt89-btn yt89-dark" onClick={() => refetch()}>{t('courses:media.errorRetry', { defaultValue: 'Try again' })}</button>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    /* §2 — a heading, one sentence, one action. The four "WHAT TO SHARE" rows
       were a tutorial on photography attached to a page with no photographs;
       they survive as the tail of the sentence. */
    const courseLabel = courseName || t('courses:media.emptyCourseFallback');
    return (
      <div style={{ padding: '24px 20px 40px' }}>
        <h3 style={{ ...SECTION_TITLE, margin: 0, overflowWrap: 'anywhere', color: A.INK }}>
          {t('courses:media.emptyFlatTitle')}
        </h3>
        <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.5, color: A.MUTE }}>
          {t('courses:media.emptyFlatBody', { courseName: courseLabel })}
        </p>
        <button
          type="button"
          onClick={() => courseId && navigate(`/courses/${courseId}/rate`)}
          style={{
            marginTop: 20,
            height: 44,
            padding: '0 18px',
            borderRadius: 14,
            border: 'none',
            background: A.INK,
            color: A.CANVAS,
            fontSize: 13.5,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {t('courses:media.emptyFlatAction')}
        </button>
      </div>
    );
  }

  if (noHolePreviewCount != null && !showAll) {
    return <div ref={setGridRef}>
      <div className="media-empty-mosaic">{cardRows.slice(0, 4).map((item, i) => <div key={posts[i]?.mediaItems[0]?.id ?? `${item.post_id}-${i}`} className="media-empty-mosaic-tile">
        {isOwnPreparingTile(posts[i]) ? <PreparingVideoTile /> : <FeedCard row={item} feedPost={posts[i]} posts={posts} flatIndex={i} isAutoplayActive={activeIndices.has(i)} openedFrom="course-media" hideCourseAttribution hideFormatBadge bareTile onOpenMedia={onOpenGallery} hideLikeCount />}
        <ShotTagOverlay post={posts[i]} shotTags={shotTags} />
      </div>)}</div>
      <Button variant="ghost" className="media-empty-see-all" onClick={() => { setShowAll(true); if (hasNextPage && !isFetchingNextPage) fetchNextPage(); }}>See all {spellPhotoCount(noHolePreviewCount)}</Button>
    </div>;
  }

  const packed = packColumns(cardRows, (r) => {
    const w = Number(r?.width) || 0;
    const h = Number(r?.height) || 0;
    return w > 0 && h > 0 && w > h ? 16 / 9 : 9 / 14;
  });

  return (
    <div ref={setGridRef} style={{ fontFamily: FONT_FAMILY, padding: '12px 0 0' }}>
      <div style={{ display: 'flex', gap: 4, padding: '0 4px' }}>
        <div style={{ flex: 1 }}>
          {packed.left.map(({ item, flatIndex: i }) => {
            // KEY MUST BE PER-TILE, NOT PER-POST. Course media is one row per
            // media item, so a single post can contribute multiple tiles that
            // all share post_id. Keying by post_id causes React to reconcile
            // sibling tiles by position under a duplicate key — swapping a
            // video's poster/duration onto an image tile after a filter change
            // ("photo tile with a 0:10 badge" symptom).
            const tileKey = posts[i]?.mediaItems[0]?.id ?? `${item.post_id}-${i}`;
            return (
              <div key={tileKey} className="relative">
              {isOwnPreparingTile(posts[i]) ? <PreparingVideoTile /> : <FeedCard
                row={item}
                feedPost={posts[i]}
                posts={posts}
                flatIndex={i}
                isAutoplayActive={activeIndices.has(i)}
                openedFrom="course-media"
                hideCourseAttribution
                hideFormatBadge
              bareTile
                onOpenMedia={onOpenGallery}
                hideLikeCount
              />}
              <ShotTagOverlay post={posts[i]} shotTags={shotTags} />
              {tagging && !isOwnPreparingTile(posts[i]) && <HolePhotoTagButton post={posts[i]} {...tagging} />}
              </div>
            );
          })}
        </div>
        <div style={{ flex: 1 }}>
          {packed.right.map(({ item, flatIndex: i }) => {
            const tileKey = posts[i]?.mediaItems[0]?.id ?? `${item.post_id}-${i}`;
            return (
              <div key={tileKey} className="relative">
              {isOwnPreparingTile(posts[i]) ? <PreparingVideoTile /> : <FeedCard
                row={item}
                feedPost={posts[i]}
                posts={posts}
                flatIndex={i}
                isAutoplayActive={activeIndices.has(i)}
                openedFrom="course-media"
                hideCourseAttribution
                hideFormatBadge
              bareTile
                onOpenMedia={onOpenGallery}
                hideLikeCount
              />}
              <ShotTagOverlay post={posts[i]} shotTags={shotTags} />
              {tagging && !isOwnPreparingTile(posts[i]) && <HolePhotoTagButton post={posts[i]} {...tagging} />}
              </div>
            );
          })}
        </div>
      </div>

      <div ref={sentinelRef} style={{ height: 1, width: '100%' }} />

      {isFetchingNextPage && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
          <Loader2 className="w-5 h-5 animate-spin" style={{ color: AMBER }} />
        </div>
      )}
    </div>
  );
});

CourseMediaCanonGrid.displayName = 'CourseMediaCanonGrid';

export default CourseMediaCanonGrid;
