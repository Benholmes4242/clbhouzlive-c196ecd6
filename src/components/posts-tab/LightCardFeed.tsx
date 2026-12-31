import { usePostGolfContextState, usePostGolfHoleMeta, type PostGolfContext } from '@/hooks/feed/usePostGolfContext';
/**
 * LightCardFeed — the WINDOW-SCROLLED, virtualized profile feed. Dark, like
 * everything else: "Light" in the name is a fossil of the light era and says
 * nothing about this component's reason to exist.
 *
 * It exists because it window-scrolls, so the profile hero scrolls away
 * naturally, while Clubhouse's `CardFeed` owns its own scroller. That
 * scrolling architecture is the decision; the theme was incidental to it.
 *
 * Built ground-up for the profile Activity / Posts tab (personal + business).
 * Uses `react-virtuoso` with `useWindowScroll` so the page hero scrolls away
 * naturally while DOM footprint stays bounded — iOS WebView <video> /
 * compositor budgets stay safe on power-user profiles with hundreds of posts.
 *
 * Active-card tracking (center-proximity IntersectionObserver + settle-gated
 * playingIdx) is ported verbatim from the dark Clubhouse `CardFeed`; it's
 * theme-neutral and must survive so inline video autoplay still promotes the
 * centred card and respects the neighbour decoder budget.
 *
 * Clubhouse `CardFeed`/`FeedCard` are untouched.
 */
import { onLentLaneReturned } from '@/video/fullscreenVerticalWarm';
import { useVisibleFeedPosts } from './visibleFeedPosts';
import { monthComplete, monthLabel } from './golfer/postsTabRules';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFeedCommentPreview } from '@/hooks/feed/useFeedCommentPreview';
import { usePostGolfTags } from '@/hooks/feed/usePostGolfTags';
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso';
import type { CommentOpenSource } from '@/types/commentOpenSource';
import type { FeedPost } from '@/components/media-system/types/media';
import type { ActiveActor } from '@/types/actor';
import type { PostCourseContext } from '@/hooks/feed/usePostCourseContext';
import type { PostRound } from '@/hooks/feed/usePostRounds';
import type { RoundCourseMeta } from '@/components/feed/roundPostItem';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import type { RoundMedalCounts } from '@/features/explore-magazine/useBatchRoundMedals';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import { openWithOrigin } from '@/lib/openWithOrigin';
import { isPerfEnabled } from '@/perf/navTiming';
import { useClubhouseStore } from '@/store/clubhouseStore';
import { getPrimaryScrollElement } from '@/lib/getScrollParent';
import { VideoEngine } from '@/video/VideoEngine';
import { feedLaneRoles } from '@/video/feedLaneRoles';
import { isPerfEnabled as _isPerfEnabledForRotate } from '@/perf/navTiming';
import { vperfFeedActivateStart, vperfFeedActivateEnd, vperfConsumeEarlyStarted, vperfFeedActivateVideo, vperfSupersede, vperfFeedScrollTick } from '@/perf/vperf';
import { FeedCard } from '@/components/feed/FeedCard';
import { reviewEngagementPost } from '@/components/fullscreen-feed/useViewerEngagement';
import { FeedReviewTop100Provider, useTop100CourseIdsRead } from '@/hooks/feed/useTop100CourseIds';
import { FeedPostStampsProvider, useFeedPostStampsRead } from '@/hooks/feed/useFeedPostStamps';
import { usePageRelease } from '@/hooks/feed/firstPaintGate';
import { LATE_READ_CAP_MS, commentShapeKey, golfShapeKey, peopleShapeKey, stampShapeKey, useCardHold } from '@/components/feed/feedShapeHold';
import type { FeedPostStamp } from '@/components/feed/feedPostStampRules';
import type { FeedCommentPreview as FeedCommentPreviewRow } from '@/hooks/feed/useFeedCommentPreview';
import type { PlayedWithPerson } from '@/components/feed/PostGolfTags';
import { A } from '@/features/courses/components/holes/analytical/tokens';

const PAGE_BG = A.CANVAS;
/* Inter-card band. Same value and same 5px height as CARD_BAND in StatBrowse
   and VirtualizedCourseList — three local declarations, deliberately not
   extracted. */
const DIVIDER = 'rgba(255,255,255,0.06)';

/** How many neighbours on each side of the active card may mount a <video>. */
const VIDEO_NEIGHBOUR_RADIUS = 1;

/** See CardFeed.FeedItemGate — same rationale (decouple viewer-open from
 *  `itemContent` identity so react-virtuoso doesn't remount the borrowed card). */
const LightItemGate: React.FC<{
  post: FeedPost;
  index: number;
  playingIdx: number;
  activeIdx: number;
  earlyIdx: number;
  children: (v: { isActive: boolean; mountVideo: boolean; earlyMotion: boolean }) => React.ReactNode;
}> = ({ post, index, playingIdx, activeIdx, earlyIdx, children }) => {
  const fsOpen = useFullscreenFeedStore((s) => s.isOpen);
  const borrowedOwnerKey = useFullscreenFeedStore((s) => s.borrow?.ownerKey ?? null);
  const isBorrowedCard =
    fsOpen && !!borrowedOwnerKey &&
    (borrowedOwnerKey === post.id || borrowedOwnerKey.startsWith(`${post.id}:`));
  const isActive = !fsOpen && index === playingIdx;
  const isNear =
    isBorrowedCard || (!fsOpen && Math.abs(index - activeIdx) <= VIDEO_NEIGHBOUR_RADIUS);
  const earlyMotion = !fsOpen && index === earlyIdx && index !== playingIdx;
  return <>{children({ isActive, mountVideo: isNear, earlyMotion })}</>;
};

export interface LightCardFeedProps {
  posts: FeedPost[];
  onLike: (post: FeedPost, actor?: ActiveActor | null) => void;
  onComment: (post: FeedPost, actor?: ActiveActor | null, source?: CommentOpenSource) => void;
  onShare: (post: FeedPost) => void;
  onProfile: (post: FeedPost) => void;
  onReviewTap?: (post: FeedPost) => void;
  onCourse?: (post: FeedPost) => void;
  getLikeState: (post: FeedPost) => { liked: boolean; count: number } | null | undefined;
  getCommentCount: (post: FeedPost) => number;
  onNearEnd?: () => void;
  hasNextPage?: boolean;
  fetchNextPage?: () => void;
  isFetchingNextPage?: boolean;
  topPadding?: number | string;
  bottomPadding?: number;
  onFollow?: (post: FeedPost) => void;
  currentUserId?: string;
  /** Batched course enrichment, resolved once in PostsTabContent. */
  courseContextMap?: Map<string, PostCourseContext>;
  resolveCourseId?: (post: FeedPost) => string | null;
  /** post.id -> whs score id, and score id -> round (both batched at page level). */
  postScoreIdMap?: Map<string, string>;
  postRoundMap?: Map<string, PostRound>;
  /** False while the batched round chain is still in flight (shell state). */
  postRoundsSettled?: boolean;
  onRoundTap?: (post: FeedPost, round: PostRound) => void;
  /** Batched hole shapes keyed by whs_score_id; null = not resolved yet. */
  roundShapeMap?: Map<string, HoleShape> | null;
  /** Batched medal counts keyed by whs_score_id (resolved queries only). */
  roundMedalMap?: Map<string, RoundMedalCounts>;
  /** Batched competition flags (useBatchRoundCompetition, page level). */
  roundCompetitionMap?: Map<string, boolean>;
  /** Course image/region for round cards (useCourseCardMeta), same as Home. */
  roundCourseMeta?: RoundCourseMeta | null;
  /** CB108: FeedCard layout; club profiles pass 'mediaFirst'. */
  layout?: 'standard' | 'mediaFirst';
  /** Brief 99 golfer variant: owner cards drop the author row (see FeedCard). */
  profileCards?: boolean;
  /** Brief 99: the profile owner; only their personal posts take the profile card. */
  profileOwnerId?: string;
  /** Brief 99: a month label inside the first post item of each month. */
  monthLabels?: boolean;
  /** Brief 99: scroll this post's card into view once (grid text-tile tap). */
  scrollToPostId?: string | null;
}

export const LightCardFeed: React.FC<LightCardFeedProps> = ({
  posts: incomingPosts,
  onLike,
  onComment,
  onShare,
  onProfile,
  onReviewTap,
  onCourse,
  getLikeState,
  getCommentCount,
  onNearEnd,
  hasNextPage,
  fetchNextPage,
  isFetchingNextPage,
  topPadding = 0,
  bottomPadding = 32,
  onFollow,
  currentUserId,
  courseContextMap,
  resolveCourseId,
  postScoreIdMap,
  postRoundMap,
  postRoundsSettled = true,
  layout = 'standard',
  onRoundTap,
  roundShapeMap,
  roundMedalMap,
  roundCompetitionMap,
  roundCourseMeta = null,
  profileCards = false,
  profileOwnerId,
  monthLabels = false,
  scrollToPostId = null,
}) => {
  /* A round post renders the round card or nothing — see dropUnresolvedRounds.
     Dropped before indices are assigned, so feedIndex stays contiguous. */
  const { posts: allPosts, tenPosts } = useVisibleFeedPosts(incomingPosts, postScoreIdMap, postRoundMap, postRoundsSettled);
  /* Brief 283 — THE LATE READS: comment previews, Played with tags, the attached round row (golf context), the Top 100
     set and the stamps decide a card's height, so they read the whole loaded list and a later page joins the rendered
     list only once they have settled for it (capped at LATE_READ_CAP_MS). Until now a profile appended pages at once
     and every one of these landed after the card had painted, wherever the member was. */
  const allPostIds = useMemo(() => allPosts.map((p) => p.id), [allPosts]);
  // BRIEF 20 A: review-targeted items preview the REVIEW's thread, as CardFeed does.
  const reviewTargetByPost = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of allPosts) { const r = reviewEngagementPost(p); if (r?.engagementTarget) m.set(p.id, r.engagementTarget.id); }
    return m;
  }, [allPosts]);
  const postPreviewIds = useMemo(() => allPostIds.filter((id) => !reviewTargetByPost.has(id)), [allPostIds, reviewTargetByPost]);
  const reviewPreviewIds = useMemo(() => [...new Set(reviewTargetByPost.values())], [reviewTargetByPost]);
  const postCommentPreview = useFeedCommentPreview(postPreviewIds, 'posts:cards');
  const reviewCommentPreview = useFeedCommentPreview(reviewPreviewIds, 'posts:cards:review', 'review');
  const commentPreview = useMemo(() => {
    const map = new Map(postCommentPreview.map);
    for (const [postId, reviewId] of reviewTargetByPost) { const v = reviewCommentPreview.map.get(reviewId); if (v) map.set(postId, v); }
    return { ...postCommentPreview, map };
  }, [postCommentPreview, reviewCommentPreview, reviewTargetByPost]);
  // ONE batch for Played with + per-slide course tags.
  const golfTags = usePostGolfTags(allPosts, 'posts:cards');
  const golfContextRead = usePostGolfContextState(allPostIds, useMemo(() => new Set(allPosts.filter(p => p.postType === 'round').map(p => p.id)), [allPosts]));
  const golfContextMap = golfContextRead.map;
  const golfHoleMap = usePostGolfHoleMeta(useMemo(() => [...new Set([...(golfContextMap?.values() ?? [])].flatMap(c => c.courseId ? [c.courseId] : []))], [golfContextMap]));
  const top100Read = useTop100CourseIdsRead(allPosts);
  const stampsRead = useFeedPostStampsRead(allPosts, currentUserId, top100Read.ids);
  const lateSettled = postPreviewIds.every((id) => postCommentPreview.isSettled(id))
    && reviewPreviewIds.every((id) => reviewCommentPreview.isSettled(id))
    && golfTags.settled !== false && golfContextRead.settled && top100Read.settled && stampsRead.settled;
  /* Painted once the first page has rendered: from then on a page waits for its reads and a painted card keeps its shape. */
  const [painted, setPainted] = useState(false);
  useEffect(() => { if (allPosts.length > 0) setPainted(true); }, [allPosts.length]);
  const releasedLate = usePageRelease(allPosts.length, lateSettled, painted, LATE_READ_CAP_MS);
  const posts = useMemo(() => (releasedLate >= allPosts.length ? allPosts : allPosts.slice(0, releasedLate)), [allPosts, releasedLate]);
  /* Brief 99: month label rows live INSIDE the first post item of a month, so
     every Virtuoso index stays a post index for autoplay and the viewer. */
  const monthHeads = useMemo(() => {
    if (!monthLabels) return null;
    const heads = new Map<number, { label: string; count: number | null }>();
    const today = new Date();
    const key = (p: FeedPost) => { const d = new Date(p.createdAt); return d.getFullYear() * 12 + d.getMonth(); };
    posts.forEach((p, i) => {
      if (i > 0 && key(posts[i - 1]) === key(p)) return;
      const count = posts.filter((q) => key(q) === key(p)).length;
      heads.set(i, { label: monthLabel(p.createdAt, today), count: monthComplete(p.createdAt, posts, !!hasNextPage) ? count : null });
    });
    return heads;
  }, [monthLabels, posts, hasNextPage]);
  const virtuosoRef = useRef<VirtuosoHandle | null>(null);
  useEffect(() => {
    if (!scrollToPostId) return;
    const idx = posts.findIndex((p) => p.id === scrollToPostId);
    if (idx < 0) return;
    const raf = requestAnimationFrame(() => virtuosoRef.current?.scrollToIndex({ index: idx, align: 'start' }));
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollToPostId]);
  // ── Active-card tracking (ported from CardFeed) ──
  /**
   * ONE comments_v2 read per loaded page for the inline comment preview — the
   * SAME hook CardFeed calls, keyed on the post ids this feed has loaded. A
   * second hook would be a second copy of the target_type/parent_id rules.
   */

  const [activeIdx, setActiveIdx] = useState(0);
  const [playingIdx, setPlayingIdx] = useState(0);
  const [earlyIdx, setEarlyIdx] = useState<number>(-1);
  /* IN-VIEW GATE. On a profile the feed sits BELOW the hero, so at load no card
     is on screen, and scrolling back to the hero takes every card off it.
     CardFeed (which this tracking was ported from) owns a full-screen
     scroller, so it never meets either state and its picker deliberately
     keeps the previous card when nothing qualifies. Here that meant post 0
     played (with sound, if the session is unmuted) from load, and the last
     card kept playing with the hero on screen. Nothing plays until some card
     is at least PLAY_IN visible; everything stops once none is PLAY_OUT. */
  const [feedInView, setFeedInView] = useState(false);
  const [scrollParent, setScrollParent] = useState<HTMLElement | undefined>(undefined);
  /* Brief 283 — a painted card keeps the comment preview, Played with people, round row and stamp it painted with until
     the change can land without moving anything the member sees or is scrolling past (see feedShapeHold). */
  const postIds = useMemo(() => posts.map((p) => p.id), [posts]);
  const postById = useMemo(() => new Map(posts.map((p) => [p.id, p])), [posts]);
  const holdScroller = scrollParent ?? null;
  const commentHold = useCardHold<FeedCommentPreviewRow | null>({ ids: postIds, want: (id) => commentPreview.map.get(id) ?? null, keyOf: commentShapeKey, scroller: holdScroller, painted });
  const withHold = useCardHold<readonly PlayedWithPerson[] | null>({
    ids: postIds,
    want: (id) => {
      const p = postById.get(id);
      return (p ? (p.isReview && p.review?.reviewId ? golfTags.withByReview?.get(p.review.reviewId) : golfTags.withByPost.get(p.id)) : null) ?? null;
    },
    keyOf: peopleShapeKey, scroller: holdScroller, painted,
  });
  const golfHold = useCardHold<PostGolfContext | null>({ ids: postIds, want: (id) => golfContextMap?.get(id) ?? null, keyOf: golfShapeKey, scroller: holdScroller, painted });
  const stampHold = useCardHold<FeedPostStamp | null>({ ids: postIds, want: (id) => stampsRead.stamps.get(id) ?? null, keyOf: stampShapeKey, scroller: holdScroller, painted });
  const heldStamps = useMemo(() => {
    const m = new Map<string, FeedPostStamp>();
    for (const id of postIds) { const st = stampHold.get(id); if (st) m.set(id, st); }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stampHold.version moves whenever a held stamp changes
  }, [postIds, stampHold.version]);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const SETTLE_MS = 80;
  // IG-style early activation: cheap now that feed-next preload + PREDICT cache
  // warming + bandwidth seeding are in place. Playing by ~1/3 up feels native.
  const PLAY_IN = 0.30;
  const PLAY_OUT = 0.20;
  const HYSTERESIS = 0.1;
  // Early-motion handover (mirrors CardFeed) — see CardFeed.EARLY_MOTION_*
  const EARLY_MOTION_FRACTION = 0.12;
  const EARLY_MOTION_CLEAR = 0.08;
  const EARLY_VELOCITY_MAX = 3; // px/ms
  const visibilityRef = useRef<Map<number, number>>(new Map());
  const scrollDirRef = useRef<number>(0); // +1 down, -1 up, 0 idle
  const lastScrollTopRef = useRef<number>(0);
  const lastScrollTsRef = useRef<number>(0);
  const scrollVelocityRef = useRef<number>(0); // px/ms
  const observerRef = useRef<IntersectionObserver | null>(null);
  const cardEls = useRef<Map<number, HTMLElement>>(new Map());
  const playingIdxRef = useRef(0);
  const postsRef = useRef(posts);
  useEffect(() => { playingIdxRef.current = playingIdx; }, [playingIdx]);
  useEffect(() => { postsRef.current = posts; }, [posts]);

  useEffect(() => {
    setScrollParent(getPrimaryScrollElement());
  }, []);



  // Promotion → rotate roles first, then flip playingIdx. See CardFeed for the
  // full rationale (seamless-promotion invariant).
  const lastPromotedRef = useRef<number>(0);
  useEffect(() => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const prev = lastPromotedRef.current;
      const next = activeIdx;
      if (next !== prev && next >= 0 && prev >= 0) {
        const dir: 'down' | 'up' = next > prev ? 'down' : 'up';
        const recycled = feedLaneRoles.rotate(dir);
        if (_isPerfEnabledForRotate()) {
          const snap = feedLaneRoles.snapshot();
          // eslint-disable-next-line no-console
          console.info('[DECIDE]', 'rotation.promote', {
            direction: dir, fromIdx: prev, toIdx: next,
            recycledLane: recycled, borrowedFrozen: snap.frozen,
            map: { active: snap.active, next: snap.next, prev: snap.prev },
            surface: 'posts-tab',
          });
        }
      }
      lastPromotedRef.current = next;
      setPlayingIdx(next);
    }, SETTLE_MS);
    return () => {
      if (settleTimer.current) clearTimeout(settleTimer.current);
    };
  }, [activeIdx]);

  const recheckActive = useCallback(() => {
    let bestIdx = -1;
    let bestRatio = 0;
    const eligible: number[] = [];
    visibilityRef.current.forEach((ratio, idx) => {
      if (ratio > bestRatio) { bestRatio = ratio; bestIdx = idx; }
      if (ratio >= PLAY_IN) eligible.push(idx);
    });

    // Directional tie-break: prefer the card entering in the scroll direction.
    let dirWinner = -1;
    if (eligible.length > 1 && scrollDirRef.current !== 0) {
      dirWinner = scrollDirRef.current > 0
        ? Math.max(...eligible)
        : Math.min(...eligible);
    }

    setFeedInView((was) => (was ? bestRatio >= PLAY_OUT : bestRatio >= PLAY_IN));

    setActiveIdx((prev) => {
      const prevRatio = prev >= 0 ? (visibilityRef.current.get(prev) ?? 0) : 0;
      if (prev >= 0 && prevRatio >= PLAY_OUT && (bestRatio - prevRatio) < HYSTERESIS) return prev;
      if (dirWinner >= 0) return dirWinner;
      if (bestIdx >= 0 && bestRatio >= PLAY_IN) return bestIdx;
      if (prev >= 0 && prevRatio >= PLAY_OUT) return prev;
      return bestIdx >= 0 && bestRatio >= PLAY_OUT ? bestIdx : prev;
    });

    // Early-motion candidate — mirrors CardFeed. See there for the rationale.
    setEarlyIdx((prevEarly) => {
      const dir = scrollDirRef.current;
      const vel = scrollVelocityRef.current;
      const currentPlay = playingIdxRef.current;
      if (dir === 0 || vel > EARLY_VELOCITY_MAX || currentPlay < 0) return -1;
      const cand = currentPlay + dir;
      if (cand < 0 || cand >= postsRef.current.length) return -1;
      const ratio = visibilityRef.current.get(cand) ?? 0;
      if (prevEarly === cand && ratio >= EARLY_MOTION_CLEAR) return cand;
      if (prevEarly !== cand && ratio < EARLY_MOTION_FRACTION) return -1;
      if (ratio < EARLY_MOTION_CLEAR) return -1;
      // Warm-only guard via role lookup — see CardFeed for rationale.
      const cardPost = postsRef.current[cand];
      if (!cardPost) return -1;
      try {
        const laneId = feedLaneRoles.laneForRole(dir > 0 ? 'next' : 'prev');
        const snap = VideoEngine.snapshot(laneId);
        const warm = snap.postId != null &&
          (snap.postId === cardPost.id || snap.postId === `${cardPost.id}:0`) &&
          (snap.state === 'ready' || snap.state === 'playing' || snap.state === 'loading');
        if (!warm) return -1;
      } catch { return -1; }
      return cand;
    });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const idx = Number((e.target as HTMLElement).dataset.cardIndex);
          if (Number.isNaN(idx)) continue;
          if (e.isIntersecting) visibilityRef.current.set(idx, e.intersectionRatio);
          else visibilityRef.current.delete(idx);
        }
        recheckActive();
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0] },
    );
    observerRef.current = observer;
    return () => {
      observer.disconnect();
      observerRef.current = null;
      visibilityRef.current.clear();
      cardEls.current.clear();
    };
  }, [recheckActive]);

  const fsOpenForScroll = useFullscreenFeedStore((s) => s.isOpen);
  const fsOpenScrollRef = useRef(fsOpenForScroll);
  fsOpenScrollRef.current = fsOpenForScroll;
  useEffect(() => {
    let raf = 0;
    const scroller: HTMLElement | Window = document.getElementById('root') ?? window;
    const readScrollTop = () =>
      scroller instanceof Window ? scroller.scrollY : (scroller as HTMLElement).scrollTop;
    const onScroll = (e: Event) => {
      // CB53 — no work while the fullscreen viewer is open.
      if (fsOpenScrollRef.current) return;
      // [VPERF] CB52 — inline frame-time sampling, page scroller only.
      if (e.target === scroller || (scroller instanceof Window && e.target === document)) vperfFeedScrollTick('posts-tab', 'inline');
      const st = readScrollTop();
      const now = performance.now();
      const dy = st - lastScrollTopRef.current;
      const dt = Math.max(1, now - (lastScrollTsRef.current || now));
      const inst = Math.abs(dy) / dt;
      scrollVelocityRef.current = scrollVelocityRef.current * 0.5 + inst * 0.5;
      if (Math.abs(dy) > 0.5) scrollDirRef.current = dy > 0 ? 1 : -1;
      lastScrollTopRef.current = st;
      lastScrollTsRef.current = now;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        recheckActive();
      });
    };
    scroller.addEventListener('scroll', onScroll, { passive: true, capture: true } as AddEventListenerOptions);
    return () => {
      scroller.removeEventListener('scroll', onScroll, { capture: true } as EventListenerOptions);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [recheckActive]);

  // Symmetric neighbour warm-up via role lookup — see CardFeed.
  const warmNeighbourRoles = useCallback((roles: Array<'next' | 'prev'>) => {
    const warm = (role: 'next' | 'prev', post: FeedPost | undefined) => {
      const m = post?.mediaItems?.[0];
      if (!post || !m || m.type !== 'video' || !m.hlsUrl) return;
      try {
        const laneId = feedLaneRoles.laneForRole(role);
        VideoEngine.preload(laneId, {
          hlsUrl: m.hlsUrl,
          posterUrl: m.thumbnailUrl ?? null,
          postId: `${post.id}:0`,
        });
      } catch { /* engine may not be booted yet — safe to ignore */ }
    };
    for (const role of roles) warm(role, role === 'next' ? posts[playingIdx + 1] : posts[playingIdx - 1]);
  }, [playingIdx, posts]);
  useEffect(() => {
    warmNeighbourRoles(['next', 'prev']);
  }, [warmNeighbourRoles]);
  // CB53 — re-warm the neighbour role a returned lent lane now holds.
  const warmNeighbourRolesRef = useRef(warmNeighbourRoles);
  warmNeighbourRolesRef.current = warmNeighbourRoles;
  useEffect(() => onLentLaneReturned((laneId) => {
    const role = feedLaneRoles.roleForLane(laneId);
    if (role === 'next' || role === 'prev') warmNeighbourRolesRef.current([role]);
  }), []);

  // Promotion + fullscreen clears — see CardFeed for rationale.
  useEffect(() => {
    if (earlyIdx === playingIdx && earlyIdx !== -1) setEarlyIdx(-1);
  }, [earlyIdx, playingIdx]);
  const fsIsOpen = useFullscreenFeedStore((s) => s.isOpen);
  useEffect(() => {
    if (fsIsOpen && earlyIdx !== -1) setEarlyIdx(-1);
  }, [fsIsOpen, earlyIdx]);

  // ── Resume after a borrow returns (profile feed only) ──
  // The viewer borrows the 'active' physical lane and, on close, returns it at
  // role 'prev' (the shared default, correct for the Clubhouse feed). On a
  // profile the member comes back to the very card they tapped — it is still
  // the on-screen card — so we re-assert active for whichever physical lane
  // holds the CURRENTLY VISIBLE card's media. Pure role bookkeeping: the
  // element is already parented and paused at its true position, so it
  // resumes rather than reloads. If the member scrolled while the viewer was
  // open, no lane matches the visible card and we leave the roles alone.
  const wasFsOpenRef = useRef(false);
  useEffect(() => {
    const closed = wasFsOpenRef.current && !fsIsOpen;
    wasFsOpenRef.current = fsIsOpen;
    if (!closed) return;
    const post = postsRef.current[playingIdxRef.current];
    const m = post?.mediaItems?.[0];
    if (!post || !m || m.type !== 'video') return;
    const target = `${post.id}:0`;
    try {
      for (const r of ['prev', 'next'] as const) {
        const lane = feedLaneRoles.laneForRole(r);
        const snap = VideoEngine.snapshot(lane);
        const key = snap.postId == null
          ? null
          : (snap.postId.includes(':') ? snap.postId : `${snap.postId}:0`);
        if (key === target) {
          feedLaneRoles.promoteToActive(lane);
          break;
        }
      }
      // Resume + speak explicitly. Role bookkeeping alone is not enough: when
      // the promoted lane's id is unchanged for the card's InlineVideo, its
      // play-effect deps don't change and no play() is issued, so the returned
      // element stays paused. Issuing play + claiming audio focus here is the
      // Clubhouse-equivalent end state (playing, unmuted if the session is).
      const activeLane = feedLaneRoles.laneForRole('active');
      VideoEngine.setAudioFocus('active', 'feed');
      void VideoEngine.play(activeLane, { callerPostId: target });
    } catch { /* engine not booted */ }
  }, [fsIsOpen]);

  // v11 audio-focus — the profile feed must register its active lane exactly
  // as the Clubhouse CardFeed does. Without this the reconciler resolves
  // `whyNone: 'no-audio-focus'` and force-mutes every lane, so unmuting via
  // the MuteButton produced no audio on personal or business profiles.
  useEffect(() => {
    if (fsIsOpen) return; // overlay branch owns the speaker while open
    if (!feedInView) {
      try { VideoEngine.setAudioFocus(null, 'feed'); } catch { /* engine may not be booted yet */ }
      return;
    }
    const post = posts[playingIdx];
    if (!post) return;
    const hasVideo = post.mediaItems?.some?.((m) => m?.type === 'video');
    try {
      if (hasVideo) {
        VideoEngine.setAudioFocus('active', 'feed');
      } else {
        VideoEngine.setAudioFocus(null, 'feed');
      }
    } catch { /* engine may not be booted yet — safe to ignore */ }
  }, [fsIsOpen, playingIdx, posts, feedInView]);

  useEffect(() => {
    return () => {
      try { VideoEngine.setAudioFocus(null, 'feed'); } catch { /* noop */ }
    };
  }, []);




  // Activation scorecard — one feed.activate emit per promotion.
  const activateT0Ref = useRef<number>(0);
  useEffect(() => {
    if (!feedInView) return; // no promotion happens while no card is on screen
    const post = posts[playingIdx];
    if (!post) return;
    const ownerKey = `${post.id}:0`;
    const hasVideo = post.mediaItems?.some?.((m) => m?.type === 'video');
    const mediaType: 'image' | 'video' = hasVideo ? 'video' : 'image';
    activateT0Ref.current = vperfFeedActivateStart('posts-tab');
    // CB52 Part 2 — one span per promotion. Video: ends on the first MOVING
    // frame on the active-role lane; warm = that lane already shows this
    // owner's decoded frame. Superseded on the next promotion. Images keep
    // their existing next-frame measurement.
    const earlyStarted = vperfConsumeEarlyStarted(ownerKey);
    if (mediaType === 'video') {
      let laneId: string | null = null;
      let snap: ReturnType<typeof VideoEngine.snapshot> | null = null;
      try {
        const l = feedLaneRoles.laneForRole('active');
        laneId = l;
        snap = VideoEngine.snapshot(l);
      } catch { /* engine not booted */ }
      if (!laneId) return;
      const { spanId } = vperfFeedActivateVideo({ laneId, ownerKey, idx: playingIdx, snap, earlyStarted });
      return () => vperfSupersede(spanId, { supersededBy: 'nextPromotion' });
    }
    const raf = requestAnimationFrame(() => {
      vperfFeedActivateEnd({
        t0: activateT0Ref.current,
        idx: playingIdx,
        mediaType,
        earlyStarted,
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [playingIdx, posts, feedInView]);

  const setActiveIndex = useClubhouseStore((s) => s.setActiveIndex);
  const setCarouselPosition = useClubhouseStore((s) => s.setCarouselPosition);
  const openFullscreen = useFullscreenFeedStore((s) => s.open);
  // fsOpen / borrow.ownerKey consumed inside `LightItemGate` — see CardFeed.

  useEffect(() => {
    setActiveIndex(activeIdx);
  }, [activeIdx, setActiveIndex]);

  const handleOpenMedia = useCallback(
    (
      post: FeedPost,
      mediaIndex: number,
      origin?: { el: HTMLElement | null; posterUrl?: string | null },
      mediaId?: string | null,
      ownerKey?: string | null,
    ) => {
      const idx = posts.findIndex((p) => p.id === post.id);
      if (idx < 0) return;
      setActiveIndex(idx);
      if (mediaIndex > 0) setCarouselPosition(idx, mediaIndex);
      if (isPerfEnabled()) {
        // eslint-disable-next-line no-console
        console.info('[DECIDE]', 'tap.context', {
          postId: post.id,
          mediaId: mediaId ?? null,
          ownerKey: ownerKey ?? null,
          hasOrigin: !!origin?.el,
          isActiveCard: idx === playingIdx,
          playingIdx,
          tappedIdx: idx,
          surface: 'posts-tab',
        });
      }
      if (origin?.el) {
        openWithOrigin({
          openedFrom: 'posts-tab',
          posts,
          index: idx,
          originEl: origin.el,
          posterUrl: origin.posterUrl ?? null,
          mediaId: mediaId ?? null,
          mediaIndex,
          railOwnerKey: ownerKey ?? null,
          options: {
            hasNextPage: hasNextPage ?? false,
            fetchNextPage: hasNextPage ? fetchNextPage : undefined,
            isFetchingNextPage: isFetchingNextPage ?? false,
          },
        });
      } else {
        openFullscreen(posts, idx, {
          mediaId: mediaId ?? null,
          openedFrom: 'posts-tab',
          hasNextPage: hasNextPage ?? false,
          fetchNextPage: hasNextPage ? fetchNextPage : undefined,
          isFetchingNextPage: isFetchingNextPage ?? false,
        });

      }
    },
    [posts, setActiveIndex, setCarouselPosition, openFullscreen, hasNextPage, fetchNextPage, isFetchingNextPage, playingIdx],
  );

  const carouselChangeCacheRef = useRef(new Map<string, (post: FeedPost, slide: number) => void>());
  const getCarouselChangeHandler = useCallback(
    (postId: string) => {
      const cache = carouselChangeCacheRef.current;
      let fn = cache.get(postId);
      if (!fn) {
        fn = (post: FeedPost, slide: number) => {
          const idx = posts.findIndex((p) => p.id === post.id);
          if (idx >= 0) setCarouselPosition(idx, slide);
        };
        cache.set(postId, fn);
      }
      return fn;
    },
    [posts, setCarouselPosition],
  );

  useEffect(() => {
    const live = new Set(posts.map((p) => p.id));
    const cache = carouselChangeCacheRef.current;
    cache.forEach((_, id) => { if (!live.has(id)) cache.delete(id); });
  }, [posts]);

  const itemContent = useCallback(
    (index: number, post: FeedPost) => {
      const likeState = getLikeState(post);
      const monthHead = monthHeads?.get(index);
      return (
        <div
          data-card-index={index}
          data-post-id={post.id}
          ref={(el) => {
            const obs = observerRef.current;
            if (el) {
              cardEls.current.set(index, el);
              if (obs) obs.observe(el);
            } else {
              cardEls.current.delete(index);
            }
          }}
        >
          {monthHead ? (
            <div className="pp99-month" data-pp99-month>
              <span className="pp99-month-name">{monthHead.label}</span>
              {monthHead.count != null ? <span className="pp99-month-count" data-pp99-month-count>{monthHead.count === 1 ? '1 post' : `${monthHead.count} posts`}</span> : null}
            </div>
          ) : null}
          <LightItemGate
            post={post}
            index={index}
            playingIdx={feedInView ? playingIdx : -1}
            activeIdx={activeIdx}
            earlyIdx={feedInView ? earlyIdx : -1}
          >
            {({ isActive, mountVideo, earlyMotion }) => (
              <FeedCard
                post={post}
                tenPostBlock={tenPosts.map.get(post.id)}
                tenPostPending={!tenPosts.settled && post.postType === 'top_ten'}
                liked={!!likeState?.liked}
                likeCount={likeState?.count ?? post.likeCount ?? 0}
                commentCount={getCommentCount(post)}
                onLike={onLike}
                onComment={onComment}
                onShare={onShare}
                onProfile={onProfile}
                onReviewTap={onReviewTap}
                onCourse={onCourse}
                onOpenMedia={handleOpenMedia}
                isActive={isActive}
                mountVideo={mountVideo}
                earlyMotion={earlyMotion}
                carouselRestoreTab=""
                onCarouselIndexChange={getCarouselChangeHandler(post.id)}
                onFollow={onFollow}
                currentUserId={currentUserId}
                feedIndex={index}
                courseContext={(() => {
                  const cid = resolveCourseId?.(post) ?? post.courseId ?? null;
                  return cid ? courseContextMap?.get(cid) ?? null : null;
                })()}
                postRound={(() => {
                  const sid = postScoreIdMap?.get(post.id) ?? null;
                  return sid ? postRoundMap?.get(sid) ?? null : null;
                })()}
                postRoundPending={(() => {
                  if (postRoundsSettled) return false;
                  const sid = postScoreIdMap?.get(post.id) ?? null;
                  return !!sid && !postRoundMap?.get(sid);
                })()}
                onRoundTap={onRoundTap}
                roundShape={(() => {
                  const sid = postScoreIdMap?.get(post.id) ?? null;
                  if (!sid || roundShapeMap == null) return undefined;
                  return roundShapeMap.get(sid) ?? null;
                })()}
                roundMedals={(() => {
                  const sid = postScoreIdMap?.get(post.id) ?? null;
                  return sid ? roundMedalMap?.get(sid) : undefined;
                })()}
                roundCompetition={(() => {
                  const sid = postScoreIdMap?.get(post.id) ?? null;
                  return sid ? roundCompetitionMap?.get(sid) : undefined;
                })()}
                roundCourseMeta={roundCourseMeta}
                layout={layout}
                commentPreviewEnabled
                commentPreview={commentHold.get(post.id) ?? null}
                playedWith={withHold.get(post.id) ?? undefined}
                mentionEntities={golfTags.mentionEntities}
                slideTags={golfTags.slideTags}
                golfContext={golfHold.get(post.id) ? { ...golfHold.get(post.id), roundScoreId: null } as PostGolfContext : null}
                golfHoles={golfHoleMap.get(golfHold.get(post.id)?.courseId ?? '')}
                {...(profileCards ? { profileCard: true, profileOwnerId } : {})}
              />
            )}
          </LightItemGate>
          {/* Inter-card divider — a hairline lift off the dark canvas */}
          <div aria-hidden style={{ height: 5, background: DIVIDER }} />
        </div>
      );
    },
    [
      activeIdx,
      playingIdx,
      earlyIdx,
      feedInView,
      getCarouselChangeHandler,
      getCommentCount,
      getLikeState,
      tenPosts.map,
      tenPosts.settled,
      handleOpenMedia,
      onComment,
      onCourse,
      onLike,
      onProfile,
      onReviewTap,
      onShare,
      onFollow,
      currentUserId,
      courseContextMap,
      resolveCourseId,
      postScoreIdMap,
      postRoundMap,
      postRoundsSettled,
      onRoundTap,
      roundShapeMap,
      roundMedalMap,
      roundCompetitionMap,
      roundCourseMeta,
      commentHold.get,
      commentHold.version,
      withHold.get,
      withHold.version,
      golfTags,
      golfHold.get,
      golfHold.version,
      golfHoleMap,
      monthHeads,
      profileCards,
      profileOwnerId,
    ],
  );

  const components = useMemo(
    () => ({
      Header: () => <div style={{ height: 0, paddingTop: topPadding }} />,
      Footer: () => <div style={{ height: bottomPadding }} />,
    }),
    [topPadding, bottomPadding],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && onNearEnd) onNearEnd();
  }, [hasNextPage, onNearEnd]);

  return (
    <FeedReviewTop100Provider posts={posts} ids={top100Read.ids}>
    <FeedPostStampsProvider posts={posts} viewerId={currentUserId} stamps={heldStamps}>
    <div style={{ width: '100%', background: PAGE_BG }} data-card-feed="light">
      {scrollParent && (
        <Virtuoso
          ref={virtuosoRef}
          customScrollParent={scrollParent}
          data={posts}
          itemContent={itemContent}
          computeItemKey={(_, post) => post.id}
          endReached={handleEndReached}
          // HAND-SET ESTIMATE, not a measurement. Raised 950 -> 1000 when the
          // type scale grew card heights. The safe direction is HIGH: an
          // under-estimate makes the list jump as rows measure, an
          // over-estimate settles downward silently. Do not guess it downward
          // and do not drop it — without it Virtuoso falls back to its own
          // heuristic, which is no better and harder to reason about.
          defaultItemHeight={1000}
          // Symmetric viewport-anchored keep window — see CardFeed for the
          // full rationale. Top was previously 600 (half of bottom), which
          // unmounted playingIdx-1 under sustained down-scroll and starved
          // up-scroll early motion. Matching bottom keeps playingIdx-1 and
          // playingIdx-2 mounted with their paused first frames.
          increaseViewportBy={{ top: 1200, bottom: 1200 }}
          overscan={{ main: 600, reverse: 600 }}
          components={components}
        />
      )}
    </div>
    </FeedPostStampsProvider>
    </FeedReviewTop100Provider>
  );

};

LightCardFeed.displayName = 'LightCardFeed';
