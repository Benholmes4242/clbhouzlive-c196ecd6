/**
 * BRIEF_REVIEWS_TAB_REBUILD — the Reviews tab, flat.
 *
 * Same treatment as Course, You and Champions: NO Panel, sections separated by
 * space and hairlines, content to the 20px gutter, and controls that only
 * render when they can change what you see.
 *
 * WHAT THE NUMBERS DECIDED (measured across course_ratings):
 *   185 ratings across 101 rated courses; 9 on the busiest, 24 courses at 5+,
 *   none at 10+. Prose is the content — so sort gates at 8,
 *   and search and the rating-filter chips are retired outright: they operated
 *   on a list the member can already see whole.
 *   99 helpful votes, ALL of them 'helpful', not one unhelpful ever — so the
 *   thumbs-down goes and the like is a single affirmative.
 *
 * REVIEWS_SAMPLE_1: all community figures use the complete non-mock rating
 *   sample, excluding the viewer through the shared youDerivations arithmetic.
 *   The prose list remains independently sorted and blocked. New sample-led
 *   screen forms are deferred to the subsequent signed-off state briefs.
 *
 * RETIRED FROM THIS TAB (files untouched, other importers unaffected):
 *   RatingFilterChips      — nothing left to filter from.
 *   the inline search field, and the control row's "Edit yours" button (the
 *   edit action now lives inside Your review, beside the thing being edited).
 *   the "Your tees" chip — it lived in that same control row, which is gone.
 *
 * Panel, tokens.tsx and DiscoverSectionHeading are NOT modified.
 * COURSE exits use highlight-only links; shared/notification review links still
 * open the sheet. Highlight-only timing is independent of the sheet lifecycle.
 * CB110: at=reviews waits for both review reads and the rendered tab content,
 * then lands below the measured sticky tab band on the canonical page scroller.
 * CB110.2: the landing target is the TOP of the tab's content (the summary
 * block, marked data-reviews-tab-top), never the first review row — with no
 * ratings it lands on whatever the tab shows first.
 * Explicit review/highlight targets take precedence; URL consumption replaces history.
 *
 * Brief 91: four branches, in order — (1) the loading shell until both reads
 * resolve; (2) the error card; (3) nobody (NobodyHasRated); (4) one rating
 * (SingleReview); otherwise FewReviews, the one rated page for every total
 * from two up. The old 10+ branch is now FewReviews ("ten-plus"). Every review
 * renders as FlatReviewRow with its club reply inside the card.
 *
 * Brief 181: the tab owns the cards' comments — one batched review engagement
 * read, one comments sheet, provided through ReviewCommentsContext. A link
 * carrying review AND comment lands on the card by the highlight path and
 * opens that sheet on the comment; it never opens the review sheet. A review
 * link without a comment still opens the review sheet.
 */
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';

import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { toast } from '@/lib/toast';
import { openWithOrigin } from '@/lib/openWithOrigin';
import { scrollElementIntoView } from '@/lib/getScrollParent';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { getProfilePathById } from '@/lib/profileRoutes';
import { A, SANS } from '@/features/courses/components/holes/analytical/tokens';
import { Head86, Section86, Shell87 } from './about/lower86Bits';
import './you/you89.css';
import './reviews/reviews91.css';


import { useCourseReviewSample } from '@/hooks/useCourseReviewSample';
import { reviewsCommunitySample } from '@/lib/reviews/communitySample';
import { reviewListFilter } from '@/lib/reviews/reviewListCache';
import { reviewsCourseState } from '@/lib/reviews/sampleRules';
import { useContentReactions } from '@/components/explore-tab-new/courseled/hooks/useContentReactions';
import { useCourseReviews, type ReviewsSortBy, type CourseReview } from '@/hooks/useCourseReviews';
import { useReviewResponses, useSubmitReviewResponse } from '@/hooks/useReviewResponses';
import { useBusinessClaimForCourse } from '@/hooks/useBusinessClaimForCourse';
import { useReviewSheetStore } from '@/stores/reviewSheetStore';
import { SHOW_MOCK_REVIEWS } from '@/features/courses/config';

import { NobodyHasRated } from './reviews/NobodyHasRated';
import { SingleReview } from './reviews/SingleReview';
import { FewReviews } from './reviews/FewReviews';
import { isSingleReview } from '@/lib/reviews/singleReview';
import { FlatReviewRow } from './reviews/reviewFlatBits';
import { ReviewCommentsContext, type ReviewCommentsValue } from './reviews/reviewComments';
import { useStoryEngagement } from '@/features/stories/useStoryEngagement';
import { LazyCommentsSheetV2 } from '@/features/comments-v2/LazyCommentsSheetV2';
import { engagementKeys } from '@/lib/queryKeys';
import { ResponseDisplay, ReplyForm, VerifyToRespondPrompt } from '../review/ReviewResponseBlock';
import { ReportSheet } from '@/components/moderation/ReportSheet';
import { PullToRefreshContainer } from '@/components/ui/pull-to-refresh';
import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';
import { useCourseRatingAggregates } from '@/hooks/useCourseRatingAggregates';
import type { FeedPost } from '@/components/media-system/types/media';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';
import { reviewFeedPost } from '@/lib/reviews/reviewFeedPost';

export type SortOption = ReviewsSortBy;

interface CourseReviewsTabProps {
  courseId: string;
  courseName: string;
  highlightReviewId?: string | null;
}

/** §5 — sort renders only at 8 or more reviews. */
const SORT_GATE = 8;

const SORT_LABELS: Record<ReviewsSortBy, string> = {
  recent: 'Most recent',
  highest: 'Highest first',
  lowest: 'Lowest first',
  helpful: 'Most liked',
};

const SORT_ORDER: ReviewsSortBy[] = ['recent', 'highest', 'helpful'];

const CourseReviewsTab: React.FC<CourseReviewsTabProps> = ({
  courseId,
  courseName,
  highlightReviewId: externalHighlightReviewId,
}) => {
  const { t } = useTranslation('courses');
  const { user } = useSupabaseSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const { data: businessClaim } = useBusinessClaimForCourse(courseId);
  const { data: reviewResponses } = useReviewResponses(courseId);
  const submitResponseMutation = useSubmitReviewResponse(courseId);
  const { data: sampleRows, isSuccess: sampleResolved, isError: sampleError } = useCourseReviewSample(courseId, user?.id);

  const [sortBy, setSortBy] = useState<ReviewsSortBy>('recent');
  const [sortOpen, setSortOpen] = useState(false);
  const [reportingReview, setReportingReview] = useState<CourseReview | null>(null);
  const [highlightedReviewId, setHighlightedReviewId] = useState<string | null>(externalHighlightReviewId || null);
  const [pendingSheetReviewId, setPendingSheetReviewId] = useState<string | null>(null);
  /* Brief 181 — the comment a notification named, held with the pending
     highlight. A ref: it only rides along with that review's one landing. */
  const pendingCommentId = useRef<string | null>(null);
  /* Brief 181 — the tab's one comments sheet: which review, and which comment. */
  const [commentsFor, setCommentsFor] = useState<{ reviewId: string; commentId: string | null } | null>(null);
  const [pendingHighlightReviewId, setPendingHighlightReviewId] = useState<string | null>(null);
  const highlightOnlyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reviewRoot = useRef<HTMLDivElement>(null);

  const { data: reviewsData, isLoading, isError, refetch, isSuccess: reviewsResolved } = useCourseReviews(
    courseId,
    sortBy,
    'all',
    { showMock: SHOW_MOCK_REVIEWS },
    user?.id
  );

  const reviews = reviewsData || [];
  const myReview = reviews.find((r) => r.user_id === user?.id);
  // REVIEWS_FIRST_RATING_1 RF3R: the Course tab's aggregate, never the viewer-excluding sample.
  const { data: courseAggregate } = useCourseRatingAggregates(courseId);
  const otherReviews = reviews.filter((r) => r.user_id !== user?.id);

  /* Review links open the sheet; highlight links only land on the row. */
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const reviewIdFromUrl = searchParams.get('review') || searchParams.get('reviewId');
    const highlightIdFromUrl = searchParams.get('highlight');
    const reviewIdToHighlight = reviewIdFromUrl || highlightIdFromUrl || externalHighlightReviewId;
    if (!reviewIdToHighlight) return;

    if (highlightOnlyTimeout.current) clearTimeout(highlightOnlyTimeout.current);
    setHighlightedReviewId(reviewIdToHighlight);
    const commentIdFromUrl = reviewIdFromUrl ? (searchParams.get('comment') || null) : null;
    if (reviewIdFromUrl && commentIdFromUrl) {
      // Brief 181: land by the highlight path, then open the tab's comments.
      setPendingSheetReviewId(null);
      pendingCommentId.current = commentIdFromUrl;
      setPendingHighlightReviewId(reviewIdFromUrl);
      setSearchParams((prev) => {
        const p = new URLSearchParams(prev);
        p.delete('review');
        p.delete('reviewId');
        p.delete('comment');
        return p;
      }, { replace: true });
      return;
    }
    if (reviewIdFromUrl) {
      pendingCommentId.current = null;
      setPendingHighlightReviewId(null);
      setPendingSheetReviewId(reviewIdFromUrl);
      // Reset the phase so a second deep link into the same mounted page works.
      deepLinkPhase.current = 'idle';
      setSearchParams((prev) => {
        const p = new URLSearchParams(prev);
        p.delete('review');
        p.delete('reviewId');
        p.delete('comment');
        return p;
      }, { replace: true });
      // The highlight clock starts when the sheet is DISMISSED (see below), not
      // now — under the sheet nobody can see it expire.
      return;
    }
    if (highlightIdFromUrl) {
      pendingCommentId.current = null;
      setPendingHighlightReviewId(highlightIdFromUrl);
      setSearchParams((prev) => {
        const p = new URLSearchParams(prev);
        p.delete('highlight');
        return p;
      }, { replace: true });
      return;
    }
    const timeout = setTimeout(() => setHighlightedReviewId(null), 3000);
    return () => clearTimeout(timeout);
  }, [location.search, location.pathname]);

  const openReviewSheet = useReviewSheetStore((s) => s.open);
  const sheetIsOpen = useReviewSheetStore((s) => s.isOpen);
  /* Deep-link phase. A ref, not state: nothing here should re-render, and the
     settle effect must not write to its own dependency — doing so is what
     destroyed the re-assert frame and the highlight timer. */
  const deepLinkPhase  = useRef<'idle' | 'opening' | 'open' | 'settled'>('idle');
  const landedReviewId = useRef<string | null>(null);

  useEffect(() => {
    if (!pendingHighlightReviewId || isLoading || !reviewsResolved) return;
    const target = reviews.find((r) => r.id === pendingHighlightReviewId);
    const commentId = pendingCommentId.current;
    pendingCommentId.current = null;
    setPendingHighlightReviewId(null);
    if (!target) {
      setHighlightedReviewId(null);
      return;
    }
    document
      .querySelector(`[data-review-id="${target.id}"]`)
      ?.scrollIntoView({ behavior: 'auto', block: 'center' });
    // Clearing pending state must not cancel this visible three-second clock.
    highlightOnlyTimeout.current = setTimeout(() => setHighlightedReviewId(null), 3000);
    if (commentId) setCommentsFor({ reviewId: target.id, commentId });
  }, [pendingHighlightReviewId, isLoading, reviewsResolved, reviews]);

  useEffect(() => () => {
    if (highlightOnlyTimeout.current) clearTimeout(highlightOnlyTimeout.current);
  }, [courseId]);

  useEffect(() => {
    if (!pendingSheetReviewId || isLoading) return;
    const target = reviews.find((r) => r.id === pendingSheetReviewId);
    setPendingSheetReviewId(null);
    if (!target) {
      // Unknown review id (deleted, or a stale notification). Stay on the tab,
      // no sheet, and drop the highlight rather than leaving it stuck on.
      setHighlightedReviewId(null);
      return;
    }

    // scrollIntoView with behavior:'auto' sets scroll offsets synchronously, and
    // ScorecardGlassOverlay applies its overflow lock in its own effect a render
    // later — so the page is already in position before the lock lands. No frame
    // needed, and no frame means nothing for this effect's cleanup to cancel when
    // setPendingSheetReviewId(null) changes its own dependency.
    document
      .querySelector(`[data-review-id="${target.id}"]`)
      ?.scrollIntoView({ behavior: 'auto', block: 'center' });

    const profile = target.user_profiles;
    landedReviewId.current = target.id;
    deepLinkPhase.current = 'opening';
    openReviewSheet({
      user: {
        id: target.user_id ?? '',
        name: profile?.display_name || profile?.username || 'Anonymous',
        username: profile?.username ?? undefined,
        avatar: profile?.profile_photo_url ?? null,
      },
      courseId,
      courseName: courseName ?? '',
      rating: target.rating ?? 0,
      reviewId: target.id,
      reviewText: target.review ?? null,
      breakdown: {
        design:     target.design_score ?? null,
        conditions: target.condition_score ?? null,
        clubhouse:  target.clubhouse_score ?? null,
        facilities: target.facilities_score ?? null,
      },
    });
    // no cleanup — nothing pending
  }, [pendingSheetReviewId, isLoading, reviews, courseId, courseName, openReviewSheet]);

  useEffect(() => {
    // The sheet is genuinely up. Not set at open() time — isOpen is still false
    // on that frame, and the dismissal branch below would fire against a sheet
    // that had not opened yet.
    if (sheetIsOpen && deepLinkPhase.current === 'opening') {
      deepLinkPhase.current = 'open';
      return;
    }

    if (!sheetIsOpen && deepLinkPhase.current === 'open') {
      deepLinkPhase.current = 'settled';
      const id = landedReviewId.current;
      // Re-assert, not a jump: the overlay's overflow lock preserves scrollTop,
      // so this only does work if the row moved while the sheet was up (a photo
      // finishing, a reflow). One frame after unmount, when overflow is restored.
      const frame = requestAnimationFrame(() => {
        if (!id) return;
        document
          .querySelector(`[data-review-id="${id}"]`)
          ?.scrollIntoView({ behavior: 'auto', block: 'center' });
      });
      // NOW the highlight clock starts — this is the first moment it is visible.
      const timeout = setTimeout(() => setHighlightedReviewId(null), 3000);
      return () => { cancelAnimationFrame(frame); clearTimeout(timeout); };
    }
  }, [sheetIsOpen]);

  const [isJustSubmittedOrUpdated, setIsJustSubmittedOrUpdated] = useState(() => {
    const fromLocationState = Boolean(location.state?.highlightMyReview);
    const fromSessionStorage = sessionStorage.getItem(`highlight-review-${courseId}`) === 'true';
    if (fromSessionStorage) sessionStorage.removeItem(`highlight-review-${courseId}`);
    return fromLocationState || fromSessionStorage;
  });
  useEffect(() => {
    if (!isJustSubmittedOrUpdated) return;
    const timeout = setTimeout(() => setIsJustSubmittedOrUpdated(false), 2500);
    return () => clearTimeout(timeout);
  }, [isJustSubmittedOrUpdated]);

  /* ── review like: the SAME content_reactions toggle the Explore tile and the
     review sheet use (target_type 'review', target_id = review id). The
     optimistic helpful_count move stays: that column counts likes now (kept
     by trg_sync_review_like_count) and is what the server sort reads. ───── */
  /* BRIEF 208 §2.1: a review landed on from a notification is a target even
     when it is not in the loaded page, so its like always has a state. */
  const reactionTargets = useMemo(() => {
    const ids = new Set(reviews.map((r) => r.id));
    for (const id of [highlightedReviewId, pendingHighlightReviewId, pendingSheetReviewId, externalHighlightReviewId]) if (id) ids.add(id);
    return [...ids].map((id) => ({ type: 'review' as const, id }));
  }, [reviews, highlightedReviewId, pendingHighlightReviewId, pendingSheetReviewId, externalHighlightReviewId]);
  const reactions = useContentReactions(reactionTargets);

  /* Brief 181 — ONE batched comment-count read for every card on the tab. */
  const reviewIds = useMemo(() => reviews.map((r) => r.id), [reviews]);
  const { engagementFor } = useStoryEngagement('review', reviewIds);
  const reviewComments = useMemo<ReviewCommentsValue>(() => ({
    countFor: (reviewId) => engagementFor(reviewId).commentCount,
    open: (reviewId, commentId) => setCommentsFor({ reviewId, commentId: commentId ?? null }),
  }), [engagementFor]);
  const closeComments = useCallback(() => {
    setCommentsFor(null);
    // The card's count is current the moment the sheet is gone.
    queryClient.invalidateQueries({ queryKey: engagementKeys.type('review') });
  }, [queryClient]);

  /* BRIEF 208 §2 — a review's like is live only once its reaction state has
     settled (2), with one toggle in flight per review (3). */
  const likeLive = (reviewId: string) =>
    !reactions.unavailable && reactions.isSettled !== false
    && !reactions.isPending?.('review', reviewId);

  const toggleReviewLike = (reviewId: string) => {
    // Brief 287: a guest's tap opens the join card before anything moves.
    if (gateGuestActionNow('like', { postKind: 'review' })) return null;
    if (!likeLive(reviewId)) return null;
    /* (4) The direction is the hook's own state before the toggle, never the
       card's guess: the count can move by one, in the direction the write goes. */
    const before = reactions.stateFor('review', reviewId).mine;
    const action: 'helpful' | 'clear' = before ? 'clear' : 'helpful';
    /* BRIEF 221: only the review LIST entries. The same prefix also holds the
       single-rater context (an object) and the community sample (score rows);
       mapping those threw on every one-review course before the like was sent. */
    const prevReviews = queryClient.getQueriesData<CourseReview[]>(reviewListFilter(courseId));
    // The count moves under the finger, then reconciles on settle.
    queryClient.setQueriesData<CourseReview[]>(reviewListFilter(courseId), (old) => {
      if (!Array.isArray(old)) return old;
      return old.map((r) =>
        r.id === reviewId
          ? { ...r, helpful_count: Math.max(0, (r.helpful_count ?? 0) + (action === 'helpful' ? 1 : -1)) }
          : r
      );
    });
    reactions.toggle('review', reviewId, (outcome) => {
      /* On failure the hook rolls back its own cache; restore ours too.
         BRIEF 208 §2.7: the same when the server was already in that state (a
         like that was already stored, an unlike that removed nothing): the
         count moved for a write that changed nothing, so it goes back and the
         refetch below brings the real helpful_count. No error is shown. */
      const undo = outcome ? outcome.failed || outcome.already : reactions.stateFor('review', reviewId).mine === before;
      if (undo) {
        prevReviews.forEach(([key, data]) => queryClient.setQueryData<CourseReview[]>(key, data as CourseReview[]));
      }
      queryClient.invalidateQueries({ queryKey: ['course-reviews-full', courseId] });
    });
    return action;
  };

  const handleToggleHelpful = (reviewId: string, _cardAction?: 'helpful' | 'clear') => {
    if (!user) {
      toast(t('review.toast.signInRequired'), { description: t('review.toast.voteBody') });
      navigate('/auth');
      return;
    }
    const action = toggleReviewLike(reviewId);
    if (!action) return;
    analyticsEvents.track('review_helpful_voted', {
      course_id: courseId,
      review_id: reviewId,
      direction: action === 'helpful' ? 'helpful' : 'cleared',
    });
  };

  const handleWriteReview = (source: 'write' | 'first' | 'edit') => {
    if (!user) {
      toast(t('review.toast.signInRequired'), { description: t('review.toast.rateBody') });
      navigate('/auth');
      return;
    }
    analyticsEvents.track(source === 'edit' ? 'review_edit_yours' : 'review_write_started', {
      course_id: courseId,
      source,
    });
    navigate(`/courses/${courseId}/rate`);
  };

  /* ── fullscreen viewer (unchanged contract) ─────────────────────────────── */
  const buildReviewFeedPost = useCallback((review: CourseReview): FeedPost => {
    const userProfile = review.user_profiles;
    const num = (v: unknown) => (v != null ? Number(v) : null);
    return reviewFeedPost({
      reviewId: review.id,
      userId: review.user_id,
      username: userProfile?.username,
      displayName: userProfile?.display_name,
      avatarUrl: userProfile?.profile_photo_url,
      text: review.review,
      createdAt: review.review_date,
      media: (review.media ?? []).map((item) => {
        const raw = item as typeof item & { stream_id?: string | null; duration_seconds?: number | null };
        return {
          id: item.id, type: item.media_type === 'video' ? 'video' as const : 'image' as const,
          url: item.media_url, posterUrl: item.poster_url ?? null, streamId: raw.stream_id ?? null,
          width: item.width ?? null, height: item.height ?? null, durationSeconds: raw.duration_seconds ?? null,
        };
      }),
      courseId: review.course_id,
      courseName: review.course?.name ?? courseName ?? '',
      courseImageUrl: review.course?.thumbnail_image ?? null,
      rating: review.rating ?? 0,
      courseCountry: review.course?.country ?? null,
      courseRegion: review.course?.region ?? null,
      courseSubCountry: review.course?.sub_country ?? null,
      breakdown: {
        design: num(review.design_score),
        conditions: num(review.condition_score),
        clubhouse: num(review.clubhouse_score),
        facilities: num(review.facilities_score),
      },
    });
  }, [courseName]);

  const handleReviewMediaClick = useCallback((
    review: CourseReview,
    mediaId: string,
    originEl: HTMLElement | null,
  ) => {
    const listed: CourseReview[] = [];
    if (myReview && (myReview.media?.length ?? 0) > 0) listed.push(myReview);
    for (const r of otherReviews) {
      if ((r.media?.length ?? 0) > 0) listed.push(r);
    }
    const posts = listed.map(buildReviewFeedPost);
    const parentIndex = Math.max(0, posts.findIndex((p) => p.id === review.id));
    const parent = posts[parentIndex];
    const posterUrl = parent?.mediaItems?.find((m) => m.id === mediaId)?.thumbnailUrl
      || parent?.mediaItems?.[0]?.thumbnailUrl
      || null;
    analyticsEvents.track('review_photo_opened', { course_id: courseId, review_id: review.id });
    openWithOrigin({
      posts,
      index: parentIndex,
      originEl,
      posterUrl,
      mediaId,
      openedFrom: 'course-reviews',
      options: { hasNextPage: false },
    });
  }, [myReview, otherReviews, buildReviewFeedPost, courseId]);

  const mediaClickHandler = useCallback((review: CourseReview) => (index: number, el: HTMLElement | null) => {
    const m = review.media?.[index];
    if (m) handleReviewMediaClick(review, m.id, el);
  }, [handleReviewMediaClick]);

  const handleOverflow = (review: CourseReview) => {
    analyticsEvents.track('review_overflow_opened', { course_id: courseId, review_id: review.id });
    analyticsEvents.track('review_report_opened', { course_id: courseId, review_id: review.id });
    setReportingReview(review);
  };

  const handlePullToRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['course-reviews-full', courseId] });
  };

  const community = useMemo(() => reviewsCommunitySample(sampleRows ?? [], user?.id), [sampleRows, user?.id]);
  const communityScore = community.score;
  const ratingCount = community.ratingCount;
  const distribution = community.distribution;
  const headerResolved = reviewsResolved && sampleResolved;
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('tab') !== 'reviews' || params.get('at') !== 'reviews'
      || !headerResolved || isLoading || isError || sampleError) return;
    // Preserve notification-sheet and quoted-review targets carried by old links.
    const explicitTarget = params.has('review') || params.has('reviewId') || params.has('highlight')
      || pendingSheetReviewId || pendingHighlightReviewId || highlightedReviewId;
    const frame = requestAnimationFrame(() => {
      // The tab-top marker sits ON reviewRoot itself (querySelector would miss it).
      const tabTop = reviewRoot.current?.hasAttribute('data-reviews-tab-top') ? reviewRoot.current : null;
      if (!explicitTarget && !tabTop) return;
      if (!explicitTarget && tabTop) {
        const tabs = reviewRoot.current?.closest('[data-course-detail]')
          ?.querySelector<HTMLElement>('[data-course-review-tabs]');
        const stickyTop = tabs ? Number.parseFloat(getComputedStyle(tabs).top) || 0 : 0;
        const inset = stickyTop + (tabs?.getBoundingClientRect().height ?? 0);
        scrollElementIntoView(tabTop, { offset: inset, behavior: 'auto' });
      }
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('at');
        return next;
      }, { replace: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.search, headerResolved, isLoading, isError, sampleError, reviews.length,
    pendingSheetReviewId, pendingHighlightReviewId, highlightedReviewId, setSearchParams]);
  const viewerScore = community.viewerScore;
  const singleReview = reviews.find(review => review.id === sampleRows?.[0]?.id);

  const showSort = reviews.length >= SORT_GATE;

  const voteFor = (reviewId: string) => reactions.stateFor('review', reviewId).mine;

  /* The club reply, as today, placed inside the card. Own card: the response only. */
  const replyFor = (review: CourseReview, isMine: boolean): React.ReactNode => {
    const response = reviewResponses?.find((r) => r.review_id === review.id);
    if (response) return <ResponseDisplay response={response} courseId={courseId} viewerClaim={businessClaim} />;
    if (isMine) return null;
    const isClaimAdmin = !!businessClaim && (businessClaim.role === 'owner' || businessClaim.role === 'admin');
    if (isClaimAdmin && businessClaim?.isVerified) {
      return (
        <ReplyForm
          businessClaim={businessClaim}
          reviewId={review.id}
          onSubmit={(reviewId, businessId, text) =>
            submitResponseMutation.mutate({ reviewId, businessId, responseText: text })
          }
          isSubmitting={submitResponseMutation.isPending}
        />
      );
    }
    if (isClaimAdmin && businessClaim) return <VerifyToRespondPrompt businessClaim={businessClaim} />;
    return null;
  };

  const renderRow = (review: CourseReview, isMine: boolean) => {
    const profile = review.user_profiles;
    const displayName = profile?.display_name || profile?.username || 'Anonymous';
    return (
      <FlatReviewRow
        review={review}
        isMine={isMine}
        displayName={displayName}
        avatarUrl={profile?.profile_photo_url || null}
        isHelpful={voteFor(review.id)}
        votingDisabled={review.is_mock}
        /* (5) After settle the figure is the reactions count for this review. */
        likeCount={!reactions.unavailable && reactions.isSettled === true ? reactions.stateFor('review', review.id).count : undefined}
        likeInert={!!user && !review.is_mock && !likeLive(review.id) && !reactions.isPending?.('review', review.id)}
        onToggleHelpful={handleToggleHelpful}
        onMediaClick={mediaClickHandler(review)}
        onUserClick={() => navigate(getProfilePathById(review.user_id))}
        onOverflow={isMine ? undefined : () => handleOverflow(review)}
        onReadMore={(expanded) =>
          analyticsEvents.track('review_read_more', { course_id: courseId, review_id: review.id, expanded })
        }
        isHighlighted={
          isMine
            ? (isJustSubmittedOrUpdated || review.id === highlightedReviewId)
            : review.id === highlightedReviewId
        }
        reply={replyFor(review, isMine)}
      />
    );
  };

  if (isLoading || (!headerResolved && !isError && !sampleError)) {
    return (
      <div className="rv91-page" aria-busy="true" style={{ background: A.CANVAS, minHeight: '100%', fontFamily: SANS }}>
        <Shell87 testId="reviews-score" card={110} />
        <Shell87 testId="reviews-cats" card={120} />
        <div className="rv91-bone" aria-hidden="true" />
      </div>
    );
  }

  if (isError || sampleError) {
    return (
      <div className="rv91-page" style={{ background: A.CANVAS, minHeight: '100%', fontFamily: SANS }}>
        <div className="yt89-cta">
          <h3>{t('review.error.title')}</h3>
          <p>{t('review.error.body')}</p>
          <div className="yt89-btns">
            <button type="button" className="yt89-btn yt89-dark" onClick={() => refetch()}>{t('review.error.retry')}</button>
          </div>
        </div>
      </div>
    );
  }

  const sortMeta = showSort ? (
    <button type="button" className="rv91-sortbtn" aria-expanded={sortOpen} onClick={() => setSortOpen((o) => !o)}>
      {SORT_LABELS[sortBy]} ⌄
    </button>
  ) : undefined;
  const sortTop = showSort && sortOpen ? (
    <div className="rv91-sort">
      {SORT_ORDER.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === sortBy}
          onClick={() => {
            setSortBy(option);
            setSortOpen(false);
            analyticsEvents.track('review_sort_changed', { course_id: courseId, sort: option });
          }}
        >
          {SORT_LABELS[option]}
        </button>
      ))}
    </div>
  ) : undefined;

  return (
    <ReviewCommentsContext.Provider value={reviewComments}>
    <PullToRefreshContainer onRefresh={handlePullToRefresh}>
      <div ref={reviewRoot} data-reviews-tab-top style={{ background: A.CANVAS, minHeight: '100%', paddingBottom: 8, fontFamily: SANS }}>
        {/* REVIEWS_STATE_1: total sample, not viewer-excluding count. */}
        {reviewsCourseState(community.totalRatingCount) === 'none' ? (
          <NobodyHasRated totalRatings={community.totalRatingCount} courseName={courseName} onWriteFirst={() => handleWriteReview('first')} />
        ) : isSingleReview(community.totalRatingCount) ? (
          <SingleReview
            totalRatings={community.totalRatingCount}
            review={singleReview}
            isHighlighted={singleReview?.id === highlightedReviewId}
            communityScore={courseAggregate?.avg_overall_score ?? null}
            communityCount={courseAggregate?.review_count ?? null}
            isViewerOwn={!!myReview}
            courseName={courseName}
            onMediaClick={(index, el) => {
              if (singleReview) mediaClickHandler(singleReview)(index, el);
            }}
            onAddYours={() => handleWriteReview(myReview ? 'edit' : 'write')}
            renderReview={(r) => renderRow(r, !!myReview)}
          />
        ) : (
          <FewReviews community={community} reviews={reviews} viewerId={user?.id} courseId={courseId} courseName={courseName}
            highlightedReviewId={highlightedReviewId}
            onMediaClick={(review, index, el) => mediaClickHandler(review)(index, el)}
            onWrite={() => handleWriteReview('write')}
            renderReview={(r) => renderRow(r, false)}
            listMeta={sortMeta}
            listTop={sortTop}
            ownReview={myReview && (
              <Section86 testId="reviews-own">
                <Head86 kicker="Your review" title={`You rated it ${(myReview.rating ?? 0).toFixed(1)}`} />
                {renderRow(myReview, true)}
                <button type="button" className="cp86-link" onClick={() => handleWriteReview('edit')}>Edit your review ›</button>
              </Section86>
            )}
          />
        )}

        <ScrollToTopGlass />
        <ReportSheet
          open={!!reportingReview}
          onOpenChange={(open) => !open && setReportingReview(null)}
          reportType="review"
          reportedUserId={reportingReview?.user_id}
          reportedReviewId={reportingReview?.id}
        />
        {commentsFor && (
          <LazyCommentsSheetV2
            isOpen
            onClose={closeComments}
            targetType="review"
            targetId={commentsFor.reviewId}
            initialCommentId={commentsFor.commentId}
          />
        )}
      </div>
    </PullToRefreshContainer>
    </ReviewCommentsContext.Provider>
  );
};

export default CourseReviewsTab;
