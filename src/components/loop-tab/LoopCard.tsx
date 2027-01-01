import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { engagementTargetFor } from '@/lib/engagement/engagementTarget';
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNowAgo } from '@/i18n/format';
import { MessageCircle, Share2, MapPin, X } from 'lucide-react';
import { ReactionGlyph } from '@/lib/reactionKind';
import { getRatingTier, getRatingTierLabel } from '@/lib/ratingTier';
import { reviewTierColor } from '@/components/shared/ReviewGhostScore';
import { DISCOVER_SHELL_SURFACE, surfaceWithAlpha } from '@/lib/tokens/surfaces';

// Dark-surface tier label colour. Resolved from the app-wide score bands —
// no local hexes, no gold, no amber-for-quality.
const LOOP_LABEL_COLOR: Record<ReturnType<typeof getRatingTier>, string> = {
  EXCEPTIONAL: reviewTierColor('EXCEPTIONAL', 'dark'),
  EXCELLENT: reviewTierColor('EXCELLENT', 'dark'),
  GOOD: reviewTierColor('GOOD', 'dark'),
  FAIR: reviewTierColor('FAIR', 'dark'),
  POOR: reviewTierColor('POOR', 'dark'),
};

import clbhouzLogo from '@/assets/clbhouz-logo.png';
import type { FeedPost } from '@/components/media-system/types/media';
import PostFeedCarousel from '@/components/feed/PostFeedCarousel';
import { supabase } from '@/integrations/supabase/client';
import { removeGolfCourseFromContent, extractGolfCourseFromContent } from '@/utils/golfCourseExtractor';
import { toast } from '@/lib/toast';
import { LazyCommentsSheetV2 as CommentsSheetV2 } from '@/features/comments-v2/LazyCommentsSheetV2';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { postAuthor, postAuthorRoute } from '@/lib/postAuthor';
import { LoopCardMenu } from './LoopCardMenu';

import { ExpandableCaption } from '@/components/posts/ExpandableCaption';
import type { FriendCourseActivity } from '@/hooks/useFriendCourseActivity';
import { useQueryClient } from '@tanstack/react-query';
import { useLikeMutation } from '@/components/media-system/hooks/useLikeMutation';
import { useActiveActor } from '@/context/ActiveActorContext';
import { MentionText } from '@/components/mentions/MentionText';
import { formatCountUpperPadded as formatCompact } from '@/i18n/format';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';

/* Like glyph comes from reactionGlyph('like') — the one place that decides it. */

interface LoopCardProps {
  post: FeedPost;
  userId?: string;
  cardIndex?: number;
  allPosts?: FeedPost[];
  fetchNextPage?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  activity?: FriendCourseActivity;
  showNudge?: boolean;
  isOwnPost?: boolean;
  onDelete?: () => void;
  /** When false, suppress friend chips, network rating, played pill, review nudge (used on own profile feeds). */
  showActivitySignals?: boolean;
}

// formatCompact moved to @/i18n/format (Wave 1 drift-consolidation).


function formatVideoDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (v: number) => String(v).padStart(2, '0');
  if (h > 0) return `${h}:${pad(m)}:${pad(sec)}`;
  return `${m}:${pad(sec)}`;
}

function getMediaAspectClass(post: FeedPost): string {
  const first = post.mediaItems[0];
  if (!first || !first.width || !first.height) return 'aspect-video';
  if (first.width > first.height) return 'aspect-video';
  if (first.height > first.width) return 'aspect-[4/5]';
  return 'aspect-video';
}

export const LoopCard = React.memo(function LoopCard({
  post,
  userId,
  cardIndex = 0,
  allPosts,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  activity,
  showNudge = false,
  isOwnPost = false,
  onDelete,
  showActivitySignals = true,
}: LoopCardProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const firstMedia = post.mediaItems[0];
  const isVideo = firstMedia?.type === 'video';
  const thumbnailUrl = firstMedia?.thumbnailUrl || firstMedia?.imageUrl || '';
  const duration = firstMedia?.duration || 0;
  const hlsUrl = firstMedia?.hlsUrl;
  const timeAgo = formatDistanceToNowAgo(new Date(post.createdAt));
  const aspectClass = getMediaAspectClass(post);
  const tileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tileRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          // TODO Brief 3: onViewPreload
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hlsUrl]);

  // Engagement state is read DIRECTLY from the post prop (cache-driven via
  // patchEngagement). No frozen useState — every cache patch flows through to
  // the parent feed query and re-renders this card with fresh values.
  const isLiked = post.isLikedByMe;
  const likeCount = post.likeCount;
  const [showComments, setShowComments] = useState(false);
  const [nudgeDismissedLocal, setNudgeDismissedLocal] = useState(false);

  const cleanCaption = useMemo(() => removeGolfCourseFromContent(post.caption), [post.caption]);
  const extractedCourse = useMemo(() => extractGolfCourseFromContent(post.caption), [post.caption]);

  const courseName = post.review?.courseName || post.courseName || extractedCourse?.name;
  const courseId = post.review?.courseId;

  const likeMutation = useLikeMutation();
  const { activeActor } = useActiveActor();

  const toggleLike = useCallback(() => {
    if (!userId) return;
    if (gateGuestActionNow('like', { firstName: post.displayName?.trim().split(/\s+/)[0] || undefined })) return; // Brief 287
    navigator?.vibrate?.(10);
    likeMutation.mutate({
      postId: post.id,
      userId,
      actorId: activeActor?.id ?? userId,
      actorType: activeActor?.type === 'business' ? 'business' : 'personal',
      isLiked: post.isLikedByMe, // current state BEFORE toggle
    });
  }, [userId, post.id, post.displayName, post.isLikedByMe, activeActor, likeMutation]);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/post/${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.caption || 'Check out this post', url: shareUrl });
      } catch {
        /* user cancelled */
      }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied');
    }
  };

  // ===== Network-aware signals =====
  const friendPlayedCount = activity?.friend_played_count ?? 0;
  const topFriendNames = activity?.top_friend_names ?? [];
  const topFriendAvatars = activity?.top_friend_avatars ?? [];
  const networkRatingAvg = activity?.network_rating_avg;
  const networkRatingCount = activity?.network_rating_count ?? 0;
  const selfHasPlayed = !!activity?.self_has_played;
  const selfHasReviewed = !!activity?.self_has_reviewed;

  const friendChipText = useMemo(() => {
    if (!friendPlayedCount || topFriendNames.length === 0) return null;
    const firstName = (n: string) => (n || '').split(' ')[0] || n;
    if (friendPlayedCount === 1) return `${firstName(topFriendNames[0])} played here`;
    if (friendPlayedCount === 2) {
      return `${firstName(topFriendNames[0])} & ${firstName(topFriendNames[1])} played here`;
    }
    return `${firstName(topFriendNames[0])} + ${friendPlayedCount - 1} friends played here`;
  }, [friendPlayedCount, topFriendNames]);

  const showFriendChip = showActivitySignals && friendPlayedCount > 0;
  const showNetworkRating = showActivitySignals && networkRatingAvg != null && networkRatingCount >= 2;
  const showPlayedPill = showActivitySignals && selfHasPlayed && !!courseId;
  const showReviewNudge =
    showActivitySignals &&
    showNudge &&
    !nudgeDismissedLocal &&
    selfHasPlayed &&
    !selfHasReviewed &&
    !!courseId;

  const dismissNudge = async () => {
    if (!userId || !courseId) return;
    setNudgeDismissedLocal(true);
    try {
      const { error } = await supabase
        .from('user_content_preferences')
        .upsert(
          {
            user_id: userId,
            post_id: post.id,
            course_id: courseId,
            signal_type: 'nudge_dismissed',
            interaction_count: 1,
            last_interaction_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,post_id,signal_type' }
        );
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ['friend-course-activity', userId] });
    } catch (err) {
      if (import.meta.env.DEV) console.error('[LoopCard] Nudge dismiss failed:', err);
    }
  };

  return (
    <>
      <article ref={tileRef} className="bg-card border-b border-border/[0.05]">

        {/* 1. MEDIA — leads the card, full width, variable aspect ratio */}
        {post.mediaItems.length > 1 ? (
          <PostFeedCarousel
            mediaItems={post.mediaItems}
            aspectClass={aspectClass}
            ariaLabel={`Media from post by ${post.displayName}`}
            onSlideClick={() => {
              if (allPosts && cardIndex != null) {
                useFullscreenFeedStore.getState().open(allPosts, cardIndex);
              }
            }}
            bottomLeftOverlay={
              post.isReview && post.review?.rating ? (
                <div
                  className="flex items-baseline gap-1"
                  style={{
                    background: surfaceWithAlpha(DISCOVER_SHELL_SURFACE, 0.52),
                    backdropFilter: 'blur(14px) saturate(150%)',
                    WebkitBackdropFilter: 'blur(14px) saturate(150%)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: 9999,
                    padding: '4px 9px',
                  }}
                >
                  <span className="text-[13px] font-bold text-white leading-none" style={{ fontFeatureSettings: '"tnum" 1', textShadow: '0 1px 4px rgba(0,0,0,0.55)' }}>
                    {post.review.rating.toFixed(1)}
                  </span>
                  <span
                    className="text-[10px] font-semibold uppercase leading-none tracking-wide"
                    style={{ color: LOOP_LABEL_COLOR[getRatingTier(post.review.rating)], textShadow: '0 1px 4px rgba(0,0,0,0.55)' }}
                  >
                    {getRatingTierLabel(post.review.rating)}
                  </span>
                </div>
              ) : null
            }
            bottomRightOverlay={
              isVideo && duration > 0 ? (
                <span
                  className="text-[12px] font-semibold text-white liquid-glass"
                  style={{ borderRadius: 6, padding: '3px 7px' }}
                >
                  {formatVideoDuration(duration)}
                </span>
              ) : null
            }
          />
        ) : (
          <button
            type="button"
            data-media-wrapper
            aria-label={`Open post by ${post.displayName}`}
            className={`relative w-full ${aspectClass} bg-muted block`}
            onClick={() => {
              if (allPosts && cardIndex != null) {
                useFullscreenFeedStore.getState().open(allPosts, cardIndex);
              }
            }}
          >
            {thumbnailUrl && (
              <img
                src={thumbnailUrl}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />
            )}

            {/* Duration badge — bottom right, videos only */}
            {isVideo && duration > 0 && (
              <span
                className="absolute bottom-2 right-2 z-10 text-[12px] font-semibold text-white liquid-glass"
                style={{
                  borderRadius: 6,
                  padding: '3px 7px',
                }}
              >
                {formatVideoDuration(duration)}
              </span>
            )}

            {/* Review verdict pill — bottom left */}
            {post.isReview && post.review?.rating && (
              <div
                className="absolute bottom-2 left-2 z-10 flex items-baseline gap-1"
                style={{
                  background: surfaceWithAlpha(DISCOVER_SHELL_SURFACE, 0.52),
                  backdropFilter: 'blur(14px) saturate(150%)',
                  WebkitBackdropFilter: 'blur(14px) saturate(150%)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  borderRadius: 9999,
                  padding: '4px 9px',
                }}
              >
                <span className="text-[13px] font-bold text-white leading-none" style={{ fontFeatureSettings: '"tnum" 1', textShadow: '0 1px 4px rgba(0,0,0,0.55)' }}>
                  {post.review.rating.toFixed(1)}
                </span>
                <span
                  className="text-[10px] font-semibold uppercase leading-none tracking-wide"
                  style={{ color: LOOP_LABEL_COLOR[getRatingTier(post.review.rating)], textShadow: '0 1px 4px rgba(0,0,0,0.55)' }}
                >
                  {getRatingTierLabel(post.review.rating)}
                </span>
              </div>
            )}
          </button>
        )}

        {/* 2. CREATOR ROW — compact, sits directly below media */}
        <div className="flex items-center gap-2.5 px-4 pt-3 pb-0">
          <button
            onClick={() => {
              const author = postAuthor(post);
              const route = postAuthorRoute(author);
              if (author.kind === 'business') navigate(route, { state: { source: 'content' } });
              else navigate(route);
            }}
            className="shrink-0"
            aria-label={`View ${post.displayName}'s profile`}
          >
            <SquircleAvatar
              src={post.avatarUrl}
              alt={post.displayName}
              userId={post.actorId ?? post.userId}
              size="sm"
              hairlineRing
            />
          </button>
          <button
            onClick={() => {
              const author = postAuthor(post);
              const route = postAuthorRoute(author);
              if (author.kind === 'business') navigate(route, { state: { source: 'content' } });
              else navigate(route);
            }}
            className="flex-1 min-w-0 text-left"
          >
            <div className="flex items-center gap-1 min-w-0">
              <span className="text-[14px] font-semibold text-foreground truncate">
                <InlineProMemberName businessId={post.actorType === 'business' ? post.actorId : null} userId={post.actorType === 'business' || post.actorType === 'system' ? undefined : post.userId}>{post.displayName}</InlineProMemberName>
              </span>

              <span className="text-[13px] text-muted-foreground shrink-0">· {timeAgo}</span>
            </div>
            {/* Amber course attribution — inline below name row */}
            {courseName && (
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  if (courseId) {
                    navigate(`/courses/${courseId}`);
                  } else if (courseName) {
                    try {
                      const { data } = await supabase
                        .from('golf_courses')
                        .select('id')
                        .ilike('name', courseName.trim())
                        .limit(1)
                        .single();
                      if (data?.id) {
                        navigate(`/courses/${data.id}`);
                      } else {
                        navigate(`/courses?search=${encodeURIComponent(courseName)}`);
                      }
                    } catch {
                      navigate(`/courses?search=${encodeURIComponent(courseName)}`);
                    }
                  }
                }}
                className="flex items-center gap-0.5 mt-0.5"
              >
                <MapPin className="h-3 w-3 shrink-0" style={{ color: '#F7931E' }} />
                <span
                  className="text-[12px] font-medium truncate"
                  style={{ color: '#F7931E' }}
                >
                  at {courseName}
                </span>
              </button>
            )}
          </button>
          {/* 3-dot menu */}
          <LoopCardMenu
            postId={post.id}
            userId={userId}
            authorUserId={post.userId}
            authorUsername={post.username}
            onShare={handleShare}
            isOwnPost={isOwnPost}
            onDelete={onDelete}
          />
        </div>

        {/* 3. CAPTION — two lines by default, expandable inline when overflowing */}
        {!post.isReview && cleanCaption && (
          <div className="px-4 pt-2 pb-0">
            <ExpandableCaption lines={2} className="text-[14px] text-foreground">
              <MentionText as="span" text={cleanCaption} style={{ whiteSpace: 'pre-wrap' }} />
            </ExpandableCaption>
          </div>
        )}

        {/* 3.25 REVIEW BODY — snippet + read affordance (reviews only) */}
        {post.isReview && post.review?.reviewText && (
          <div className="px-4 pt-2 pb-0">
            <MentionText
              as="p"
              text={post.review.reviewText}
              className="line-clamp-2 text-[13px]"
              style={{ color: '#64748B', lineHeight: 1.5 }}
            />
            <button
              type="button"
              onClick={() => {
                if (allPosts && cardIndex != null) {
                  useFullscreenFeedStore.getState().open(allPosts, cardIndex);
                }
              }}
              className="mt-1.5 text-[14px] font-semibold text-foreground"
            >
              Read review →
            </button>
          </div>
        )}

        {/* 3.5 NETWORK SIGNALS — friend chip + network rating (only when activity present) */}
        {(showFriendChip || showNetworkRating) && (
          <div className="flex items-center gap-2 px-4 pt-2 flex-wrap">
            {showFriendChip && (
              <button
                onClick={() => courseId && navigate(`/courses/${courseId}`)}
                className="flex items-center gap-1.5 active:opacity-70 transition-transform"
                style={{
                  background: 'rgba(247,147,30,0.08)',
                  border: '1px solid rgba(247,147,30,0.22)',
                  borderRadius: 20,
                  padding: '4px 10px 4px 4px',
                }}
                aria-label={friendChipText || 'Friends played here'}
              >
                <div className="flex -space-x-1.5">
                  {topFriendAvatars.slice(0, 3).map((url, idx) => (
                    <SquircleAvatar
                      key={idx}
                      src={url || '/placeholder.svg'}
                      size={20}
                      ringColor="hsl(var(--card))"
                    />
                  ))}
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#c97a10' }}>
                  {friendChipText}
                </span>
              </button>
            )}
            {showNetworkRating && (
              <div
                className="flex items-center gap-1"
                style={{
                  background: 'rgba(247,147,30,0.06)',
                  border: '1px solid rgba(247,147,30,0.18)',
                  borderRadius: 20,
                  padding: '4px 10px',
                }}
                aria-label={`Network average rating ${networkRatingAvg} from ${networkRatingCount} friends`}
              >
                <img src={clbhouzLogo} alt="" className="h-3 w-3 object-contain" />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#c97a10' }}>
                  {networkRatingAvg?.toFixed(1)}
                </span>
                <span style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                  · {networkRatingCount} friends
                </span>
              </div>
            )}
          </div>
        )}

        {/* 4. ENGAGEMENT ROW — pill buttons */}
        <div
          className="flex items-center gap-2 px-4 py-2.5"
          style={{ borderTop: '1px solid hsl(var(--border) / 0.08)' }}
        >
          {/* Like */}
          <button
            onClick={toggleLike}
            aria-label={isLiked ? 'Unlike' : 'Like'}
            style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', padding: '2px 0' }}
          >
            <ReactionGlyph reacted={isLiked} size={17} />
            <span style={{
              fontSize: 13, fontWeight: 700,
              color: isLiked ? '#F7931E' : 'hsl(var(--muted-foreground))',
            }}>
              {formatCompact(likeCount)}
            </span>
          </button>

          {/* Divider */}
          <div style={{ width: 1, height: 18, background: 'hsl(var(--border))', margin: '0 8px' }} />

          {/* Comment */}
          <button
            onClick={() => setShowComments(true)}
            aria-label="Comments"
            style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <MessageCircle className="h-[19px] w-[19px]" style={{ color: 'hsl(var(--muted-foreground))' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'hsl(var(--muted-foreground))' }}>
              {formatCompact(post.commentCount)}
            </span>
          </button>

          <div style={{ flex: 1 }} />

          {/* "I've played here" — only when user has actually played this course */}
          {showPlayedPill && (
            <button
              onClick={() => navigate(`/courses/${courseId}`)}
              className="active:opacity-70 transition-transform"
              style={{
                fontSize: 12, fontWeight: 600, color: '#006747',
                background: 'rgba(0,103,71,0.09)',
                border: '1px solid rgba(0,103,71,0.25)',
                borderRadius: 20, padding: '5px 12px',
                display: 'flex', alignItems: 'center', gap: 5,
                letterSpacing: '0.01em',
              }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              I've played here
            </button>
          )}

          {/* Share — pill, rightmost when no played pill */}
          {!showPlayedPill && (
            <button
              onClick={handleShare}
              aria-label="Share"
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                minHeight: 34, padding: '0 14px', borderRadius: 20,
                fontSize: 13, fontWeight: 600,
                background: 'transparent',
                border: '1.5px solid hsl(var(--border))',
                color: 'hsl(var(--muted-foreground))',
                cursor: 'pointer',
              }}
            >
              <Share2 className="h-[14px] w-[14px]" />
              Share
            </button>
          )}
        </div>

        {/* 5. REVIEW NUDGE — ambient prompt for played-but-not-reviewed (max 1 per page) */}
        {showReviewNudge && (
          <div
            className="flex items-center gap-2 px-4 py-2.5"
            style={{
              background: 'rgba(247,147,30,0.06)',
              borderTop: '1px solid rgba(247,147,30,0.15)',
            }}
          >
            <span
              style={{
                fontSize: 12,
                color: 'hsl(var(--foreground))',
                flex: 1,
                lineHeight: 1.35,
              }}
            >
              You've played <strong>{courseName}</strong> too — share your review?
            </span>
            <button
              onClick={() => navigate(`/courses/${courseId}?review=1`)}
              style={{
                fontSize: 12, fontWeight: 700, color: '#fff',
                background: '#F7931E',
                border: 'none',
                borderRadius: 20,
                padding: '5px 11px',
                cursor: 'pointer',
              }}
            >
              Review
            </button>
            <button
              onClick={dismissNudge}
              aria-label="Dismiss"
              style={{
                background: 'none',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                color: 'hsl(var(--muted-foreground))',
              }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

      </article>

      {/* Comments bottom sheet */}
      <CommentsSheetV2
        isOpen={showComments}
        onClose={() => setShowComments(false)}
        targetType={engagementTargetFor(post).type}
        targetId={engagementTargetFor(post).id}
      />

    </>
  );
});
