import React, { useState, useEffect, useMemo, useRef, useCallback, lazy, Suspense } from 'react';
import { beginRailVisit } from '@/features/find-people/railOrder';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSetChromeLeftSlot } from '@/features/chrome-v2/leftOverride';
import { PageRoot } from '@/components/layout/PageRoot';
import { useHeaderVariant } from '@/hooks/useHeaderVisibility';
import { useIsGuest } from '@/features/guest/useIsGuest';
import { guestFeedCardAt } from '@/features/guest/guestGateStore';
import { GuestFeedJoinCard } from '@/features/guest/GuestFeedJoinCard';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useFeaturedRound } from '@/features/explore-magazine/useFeaturedRound';
import { useViewerScoreScope } from '@/features/explore-magazine/useViewerScoreScope';



import { motion, AnimatePresence } from 'framer-motion';
// Chrome owned solely by AppRoutes; no local status-bar imports.

import { logRouteClubhouse } from '@/utils/bootTimeline';
import { ClubhouseSkeletonShimmer } from '@/components/clubhouse/ClubhouseSkeletonShimmer';
import { useClubhouseSkeletonTiming } from '@/hooks/useClubhouseSkeletonTiming';
import { useRehydrationSafe } from '@/contexts/RehydrationContext';
import { usePageReady } from '@/perf/usePageReady';
import { ClubhouseTabProvider } from '@/contexts/ClubhouseTabContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';



// ── New feed components ──
import { CardFeed } from '@/components/feed/CardFeed';
import { KindRail, WhoToFollowRail } from '@/features/find-people/WhoToFollowRail';
import { kindRailForPostIndex, railSlotForPostIndex } from '@/features/find-people/railRules';
import { FeedErrorBoundary } from '@/components/feed/FeedErrorBoundary';
import { safeInitialState } from '@/components/feed/feedSnapshot';
import type { StateSnapshot } from 'react-virtuoso';

// FullscreenCarouselOverlay is referenced by legacy consumers (see comment below).
import { useClubhouseStore } from '@/store/clubhouseStore';

// ── Data hooks ──
import type { FeaturedTrigger } from '@/components/feed/featuredRoundTrigger';
import { useSuggestedFeed } from '@/components/media-system/hooks/useSuggestedFeed';
import { useOwnFeedPosts, mergeOwnFeedPosts, markOwnFeedPostSeen, rankedIndexFor, useOwnFeedArrival } from '@/components/media-system/hooks/useOwnFeedPosts';
import { CardSkeleton } from '@/components/clubhouse/ClubhouseSkeletonShimmer';
import type { FeedPost } from '@/components/media-system/types/media';
import { CLUBHOUSE_WIRE_STORIES } from '@/config/featureFlags';
import { useTourStories } from '@/features/tourhub/news/useTourStories';
import { useAmateurStories } from '@/features/amateur/news/useAmateurStories';
import { injectWireStories } from '@/components/feed/injectWireStories';
import { filterWeekPickRoundPost } from '@/components/feed/weekPickFilter';
// buildSuggestedFeed/buildFriendsFeed are called inside the feed hooks — not here

// ── Clubhouse UI overlays ──
// Brief 95 §3a: the comments sheet (react-mentions) loads on first open; the
// loader is shared with idlePreload so Vite emits one chunk.
import { CHUNK_LOADERS, warmChunkOnce } from '@/lib/idlePreload';
const CommentsSheetV2 = lazy(CHUNK_LOADERS.comments);


import { useReviewSheetStore } from '@/stores/reviewSheetStore';
import { useReviewerStats } from '@/hooks/useReviewerStats';

import { useActiveActor } from '@/context/ActiveActorContext';
import { getActorRouteByType } from '@/types/actor';
import { useManageableBusinessIds, useTeamBusinessIds } from '@/hooks/useManageableBusinessIds';
import { canManagePost } from '@/lib/canManagePost';

import { useBottomNavigation } from '@/contexts/BottomNavigationContext';

// ── Decomposed hooks ──
import { useClubhouseLifecycle } from '@/components/clubhouse/hooks/useClubhouseLifecycle';
import { usePostCourseContext, resolvePostCourseId } from '@/hooks/feed/usePostCourseContext';
import { usePostScoreIds, usePostRounds } from '@/hooks/feed/usePostRounds';
import { FIRST_PAINT_CAP_MS, firstPaintSettled, useAccumulatedMap, useFirstPaintGate, usePageRelease } from '@/hooks/feed/firstPaintGate';
import { useTenPostBlocks } from '@/components/topTen/useTenBlocks';
import { useRoundHoleShapes } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import { usePostGolfContextState, usePostGolfHoleMeta } from '@/hooks/feed/usePostGolfContext';
import { usePostVideoDetailsState } from '@/hooks/feed/usePostVideoDetails';
import { singleVideoPostIds } from '@/features/video-details/videoDetailsModel';
import { useBatchRoundMedals } from '@/features/explore-magazine/useBatchRoundMedals';
import { useBatchRoundCompetition } from '@/features/explore-magazine/useBatchRoundCompetition';
import { useViewerStanding, type StandingRow } from '@/features/explore-magazine/useViewerStanding';
import { useViewerCourseBests } from '@/features/explore-magazine/useViewerCourseBests';
import { useCourseRecordSignal } from '@/features/explore-magazine/useCourseRecordSignal';
import { useViewerCourseContext } from '@/features/explore-magazine/useViewerCourseContext';
import type { ConsequenceSources } from '@/features/explore-magazine/consequences';
import { roundCourseIdsFor } from '@/components/feed/roundCourseIds';
import { useCourseCardMeta } from '@/components/explore-tab-new/courseled/hooks/useCourseCardMeta';
import type { RoundCourseMeta } from '@/components/feed/roundPostItem';
import { RoundDetailSheet } from '@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet';
import {
  readSkeletonShapeHint,
  writeSkeletonShapeHint,
  ratioFromDimensions,
  COLD_START_SHAPE,
  type SkeletonShape,
} from '@/lib/clubhouse/skeletonShapeHint';
import { useActivePostDerived } from '@/components/clubhouse/hooks/useActivePostDerived';
import { useClubhouseLikes } from '@/components/clubhouse/hooks/useClubhouseLikes';
import { useViewerEngagement, reviewEngagementPost } from '@/components/fullscreen-feed/useViewerEngagement';
import { engagementTargetFor } from '@/lib/engagement/engagementTarget';
import { useClubhouseFollows } from '@/components/clubhouse/hooks/useClubhouseFollows';
import { useClubhouseComments } from '@/components/clubhouse/hooks/useClubhouseComments';
import { useClubhouseShare } from '@/components/clubhouse/hooks/useClubhouseShare';
import { useClubhouseFeedNav } from '@/components/clubhouse/hooks/useClubhouseFeedNav';
import { useClubhousePostArrival } from '@/components/clubhouse/hooks/useClubhousePostArrival';

import { MoreOptionsDrawer } from '@/components/clubhouse/MoreOptionsDrawer';
import { ClubhouseEmptyState } from '@/components/clubhouse/ClubhouseEmptyState';
import { PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { TourSlot } from '@/features/clubhouse-tour/TourSlot';
import { useTourSlotVisit } from '@/features/clubhouse-tour/useTourSlotData';
import { tourSlotPlacement } from '@/features/clubhouse-tour/tourSlotRules';



// Stage 4 of the feed merge: one feed, no toggle. get_suggested_feed_v3 now
// carries the merged candidate set and ranking. This constant remains the
// per-tab key for store slots and Virtuoso snapshots, which are keyed by
// string and still need a stable owner.
const FEED_TAB = 'foryou';

const ClubhouseContent = () => {
  // Brief 153: initialise before any rail child mounts; retain through re-renders.
  useState(() => { beginRailVisit(); return true; });
  const { isRehydrating } = useRehydrationSafe();
  // Brief 286: guests get the join card in the feed after every 15th post.
  const isGuest = useIsGuest();
  const isGuestRef = useRef(isGuest);
  isGuestRef.current = isGuest;



  // Note: do NOT invalidate the suggested feed on every mount — it caused a
  // cold refetch + full video/HLS teardown each time the user returned to
  // Clubhouse, tipping the WebView over its renderer/video-element budget and
  // producing a black/white screen. React Query's staleTime handles freshness.
  const { pathname } = useLocation();
  
  useEffect(() => {
    logRouteClubhouse();
  }, []);

  useHeaderVariant('solid-light');
  // NOTE: useHeaderVariant('solid-light') targets the legacy GlobalHeader
  // (CompactHeader) variant + status-bar coordination. Left in place —
  // ChromeIsland ignores it, but other consumers still read the variant.
  // Chrome (shield + status bar) owned solely by AppRoutes. Do not write here.

  
  // route-clubhouse class is now applied by ClubhouseWrapped (eagerly loaded)
  // to prevent white flash during lazy chunk loading
  
  const navigate = useNavigate();
  const clubhouseRootRef = useRef<HTMLDivElement>(null);
  
  // Auth + actor context
  const { user, loading: authLoading } = useSupabaseSession();
  const { activeActor } = useActiveActor();
  
  // ── Network status ──
  const { isOnline } = useNetworkStatus();
  
  // ── Store wiring ──
  const activeIndex = useClubhouseStore(s => s.activeIndex);
  const isTournamentCardActive = useClubhouseStore(s => s.isTournamentCardActive);
  const setStoreActiveTab = useClubhouseStore(s => s.setActiveTab);

  // Keep the store's active-tab mirror in sync so legacy consumers
  // (FeedOverlayLayer, top-bar carousel chip, FullscreenCarouselOverlay)
  // read the correct tab's slot after a switch.
  useEffect(() => {
    setStoreActiveTab(FEED_TAB);
  }, [setStoreActiveTab]);

  // H4b — ChromeIsland integration.
  // The page is keep-alive-mounted, so slot + suppress registrations are
  // gated by pathname to avoid leaking Clubhouse chrome onto other routes
  // when the user navigates away.
  const isClubhouseRoute = pathname === '/' || pathname === '/clubhouse';
  // Feed reach instrumentation. One feed, so this fires once per session as a
  // "a session reached the feed" signal.
  const feedViewedRef = useRef(false);
  // Guarded on user?.id: Clubhouse now mounts during the session resolve.
  useEffect(() => {
    if (!user?.id) return;
    if (feedViewedRef.current) return;
    feedViewedRef.current = true;
    analyticsEvents.track('feed_tab_viewed', { tab: 'merged' });
  }, [user?.id]);

  // Clear any previously registered Clubhouse island slot (the Suggested /
  // Friends toggle was the only occupant).
  useSetChromeLeftSlot(null);
  // The islands STAY on the feed. The PGA "This Week" card used to suppress
  // them while it was the card in view, which meant the feed opened with no
  // top chrome at all whenever a tournament was running. The card keeps its
  // bottom-bar takeover; the top islands are permanent here.



  // Virtuoso snapshot store — retained for remount-after-error-recovery and
  // pull-to-refresh eviction. Keyed by FEED_TAB now that there is one feed.
  const virtuosoSnapshots = useRef<Record<string, StateSnapshot | undefined>>({});
  // Per-tab last-known posts length. When a feed shrinks (PTR trims, cache
  // eviction, refetch resets) below the snapshot's referenced ranges,
  // restoring the snapshot crashes Virtuoso. Evict the snapshot in that
  // case so the tab remounts fresh.
  const lastPostsLenRef = useRef<Record<string, number>>({});
  // Bumped on error-boundary recovery to force a fresh CardFeed remount.
  const [feedResetKey, setFeedResetKey] = useState(0);





  // ── Hide chrome when PGA card is active ──
   const { setVisible: setBottomNavVisible } = useBottomNavigation();
  // Effect 1: Hide nav on mount, show only when skeleton resolves
  useEffect(() => {
    setBottomNavVisible(false);
    return () => { setBottomNavVisible(true); };
  }, [setBottomNavVisible]);


  // ── Feed hooks ──
  // Ranked posts remain social-only; Wire stories are injected client-side
  // below and never enter the RPC or ranking pipeline.
  const activeFeed = useSuggestedFeed(user?.id);
  const wireQuery = useTourStories(null, CLUBHOUSE_WIRE_STORIES);
  // Same hook and query key ('amateur-stories','list') the news surfaces use, so
  // the feed shares their cache and costs no extra fetch.
  const amateurQuery = useAmateurStories(null, CLUBHOUSE_WIRE_STORIES);

  /**
   * Batch-idiom scope for this surface (src/lib/queryKeys.ts). What the list
   * IS — one merged suggested feed. The loaded id set is NEVER part of a key.
   */
  const FEED_SCOPE = 'clubhouse:suggested';

  const postArrival = useClubhousePostArrival({
    posts: activeFeed.posts,
    isFetched: activeFeed.isFetched,
    ready: !authLoading,
    viewer: { userId: user?.id, actorId: activeActor?.id ?? null, actorType: activeActor?.type === 'business' ? 'business' : 'personal' },
  });
  const posts = postArrival.posts;
  const ownTarget = useOwnFeedArrival(isClubhouseRoute);
  const ownFeed = useOwnFeedPosts(user?.id, ownTarget, isClubhouseRoute);
  const [acceptedOwn, setAcceptedOwn] = useState<FeedPost[]>([]);
  /* Brief 254 §1.4 — own posts are part of the first-paint gate, so they are
     in the first paint. Once the feed HAS painted a newly accepted own post is
     never inserted above the first card (it would push every card down); only
     a receipt arrival may, because it scrolls to the top on purpose. */
  const feedPaintedRef = useRef(false);
  const [ownApplied, setOwnApplied] = useState(false);
  useEffect(() => {
    if (!ownFeed.isFetched) return;
    if (ownTarget || !feedPaintedRef.current) setAcceptedOwn(ownFeed.posts);
    setOwnApplied(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownFeed.posts, ownFeed.isFetched]);
  /* Brief 131 — own cards render exactly as for anyone else: the enrichment
     reads run over ranked PLUS own ids. feedPostIds, the gate's postScoreIdMap
     and the week-pick filter inputs stay ranked-only. */
  const ownPostIds = useMemo(() => acceptedOwn.map((p) => p.id), [acceptedOwn]);
  const enrichPosts = useMemo(() => mergeOwnFeedPosts(acceptedOwn, posts), [acceptedOwn, posts]);
  const tourSlotVisit = useTourSlotVisit();
  const tourSlotComment = useRef<(post: FeedPost, source: import('@/types/commentOpenSource').CommentOpenSource) => void>(() => {});
  const videoDetailsRead = usePostVideoDetailsState(useMemo(() => singleVideoPostIds(posts), [posts]));
  /* Brief 254 — page reads are keyed by their id list, so an appended page
     starts a new read; what earlier reads returned stays (useAccumulatedMap). */
  const videoDetailsMap = useAccumulatedMap(videoDetailsRead.map, videoDetailsRead.settled, videoDetailsRead.ids, user?.id).map;
  // WF2 — Who to follow rail above posts 3 and 15. The callback must stay
  // identity-stable (CardFeed's itemContent depends on it), so the post count
  // reaches it through a ref and the rail fetches its own data.
  const postsLenRef = useRef(0);
  // Brief 131 — own posts sit above the first ranked card; cadence counts ranked only.
  const ownCountRef = useRef(0);
  const ownPendingRef = useRef(false);
  const renderBeforePost = useCallback((displayIndex: number) => {
    if (displayIndex === 0 && ownPendingRef.current) return <CardSkeleton variant="review" />;
    const postIndex = rankedIndexFor(displayIndex, ownCountRef.current);
    if (postIndex === null) return null;
    const slotFor = (): React.ReactNode => {
      if (tourSlotPlacement(postIndex, postsLenRef.current)) return <TourSlot settle visit={tourSlotVisit} onComment={(post, source) => tourSlotComment.current(post, source)} />;
      const slot = railSlotForPostIndex(postIndex, postsLenRef.current);
      if (slot) return <WhoToFollowRail slot={slot} reserve />;
      // Pros to follow above post 9, Creators to follow above post 21.
      const kind = kindRailForPostIndex(postIndex, postsLenRef.current);
      return kind ? <KindRail kind={kind} reserve /> : null;
    };
    // Brief 286: the guest join card goes first, then whatever rail shares the index.
    if (!guestFeedCardAt(postIndex, postsLenRef.current, isGuestRef.current)) return slotFor();
    return <><GuestFeedJoinCard postIndex={postIndex} />{slotFor()}</>;
  }, []);
  // C1 — batched course data for the whole visible page. ONE rpc call for all
  // posts; never one per card. Passed down into CardFeed -> FeedCard.
  const feedCourseIds = useMemo(
    () => enrichPosts.map((p) => resolvePostCourseId(p)).filter((id): id is string => !!id),
    [enrichPosts],
  );
  const courseContextMap = usePostCourseContext(feedCourseIds, FEED_SCOPE);

  // C3 — THE ROUND CHAIN, wired exactly as the profile Posts tab wires it:
  // post ids -> score ids -> rounds, two batched reads per page, then the
  // capped gate. Shapes and medals are one batched read each for the page's
  // score ids, the same reads Explore's round cards use. A card never fetches.
  const feedPostIds = useMemo(() => posts.map((p) => p.id), [posts]);
  const postScoreIdMap = usePostScoreIds(feedPostIds, FEED_SCOPE);
  const feedScoreIds = useMemo(() => Array.from(postScoreIdMap.values()), [postScoreIdMap]);
  const postRoundMap = usePostRounds(feedScoreIds, FEED_SCOPE);
  const roundChainSettled = postScoreIdMap.settled && postRoundMap.settled;
  const roundChainFetching = postScoreIdMap.fetching || postRoundMap.fetching;
  const enrichIds = useMemo(() => ownPostIds.length === 0 ? feedPostIds : Array.from(new Set([...ownPostIds, ...feedPostIds])), [ownPostIds, feedPostIds]);
  const enrichScoreIdMap = usePostScoreIds(enrichIds, FEED_SCOPE);
  const enrichScoreIds = useMemo(() => Array.from(enrichScoreIdMap.values()), [enrichScoreIdMap]);
  const enrichRoundMap = usePostRounds(enrichScoreIds, FEED_SCOPE);
  const enrichSettled = enrichScoreIdMap.settled && enrichRoundMap.settled && !enrichScoreIdMap.fetching && !enrichRoundMap.fetching;
  const roundShapeRead = useRoundHoleShapes(enrichScoreIds);
  const roundMedals = useBatchRoundMedals(enrichScoreIds);
  const roundCompetition = useBatchRoundCompetition(enrichScoreIds);
  /* Brief 254 — the plot under a round's score is drawn from its hole shape,
     so the shapes are part of the round chain's readiness, and what an earlier
     page's read returned stays on screen while the next page's read runs. */
  const roundShapesSettled = enrichScoreIds.length === 0 || roundShapeRead !== null;
  const roundShapeAcc = useAccumulatedMap(roundShapeRead, roundShapesSettled, enrichScoreIds, user?.id);
  const roundShapeMap = roundShapesSettled || roundShapeAcc.known.size > 0 ? roundShapeAcc.map : null;
  const roundMedalAcc = useAccumulatedMap(roundMedals.medals, roundMedals.isSuccess, enrichScoreIds, user?.id);
  const roundCompetitionAcc = useAccumulatedMap(roundCompetition.competition, roundCompetition.isSuccess, enrichScoreIds, user?.id);
  /* PF1B — the page's golf context (hole chip + attached round), ONE batched
     rpc per page, passed down like the round chain above. Round posts are the
     round already: once the score-id map settles their ids never reach the
     RPC. Hole par/yards come from the same tee-set source the composer uses,
     one read per DISTINCT course; strip shapes are the shared batched read. */
  const golfPostIds = useMemo(
    () => (enrichScoreIdMap.settled ? enrichIds.filter((id) => !enrichScoreIdMap.has(id)) : []),
    [enrichIds, enrichScoreIdMap],
  );
  const golfContextRead = usePostGolfContextState(golfPostIds);
  const golfContextMap = useAccumulatedMap(golfContextRead.map, enrichScoreIdMap.settled && golfContextRead.settled, golfContextRead.ids, user?.id).map;
  const golfCourseIds = useMemo(() => {
    if (!golfContextMap) return [];
    const seen = new Set<string>();
    for (const ctx of golfContextMap.values()) if (ctx.courseId) seen.add(ctx.courseId);
    return [...seen];
  }, [golfContextMap]);
  const golfHoleMap = usePostGolfHoleMeta(golfCourseIds);
  const golfScoreIds = useMemo(() => {
    if (!golfContextMap) return [];
    const seen = new Set<string>();
    for (const ctx of golfContextMap.values()) if (ctx.roundScoreId) seen.add(ctx.roundScoreId);
    return [...seen];
  }, [golfContextMap]);
  const golfShapeRead = useRoundHoleShapes(golfScoreIds);
  const golfShapesSettled = golfScoreIds.length === 0 || golfShapeRead !== null;
  const golfShapeMap = useAccumulatedMap(golfShapeRead, golfShapesSettled, golfScoreIds, user?.id).map;
  const golfSettled = enrichScoreIdMap.settled && golfContextRead.settled && golfShapesSettled;
  /* Brief 254 §1.2 — the Top 10 blocks are read HERE and passed down, the way
     the round chain is, so the first-paint gate can wait for them. */
  const tenPostIds = useMemo(() => enrichPosts.filter((p) => p.postType === 'top_ten').map((p) => p.id), [enrichPosts]);
  const tenRead = useTenPostBlocks(tenPostIds);
  const tenAcc = useAccumulatedMap(tenRead.map, tenRead.settled, tenPostIds, user?.id);
  const tenPosts = useMemo(() => ({ map: tenAcc.map, settled: tenRead.settled, known: tenAcc.known }), [tenAcc, tenRead.settled]);
  /* Everything that decides a card's shape, for the first page and for every
     later one. */
  const enrichmentSettled = roundChainSettled && !roundChainFetching && enrichSettled && roundShapesSettled
    && tenRead.settled && golfSettled && videoDetailsRead.settled;
  const [feedPainted, setFeedPainted] = useState(false);
  /* §3 — a later page joins the list only once its enrichment has settled. */
  const releasedCount = usePageRelease(posts.length, enrichmentSettled, feedPainted, FIRST_PAINT_CAP_MS);
  const shownPosts = useMemo(() => (releasedCount >= posts.length ? posts : posts.slice(0, releasedCount)), [posts, releasedCount]);
  const pageHeld = releasedCount < posts.length;
  /* PHASE 2 — THE CONSEQUENCE SOURCES, assembled exactly as
     useExploreStreamClient does, ONE read each per page, never per card.
     Standing is the one-argument get_viewer_standing — the same read the
     "Where you stand" shelf uses, so n / of agree. Shortlist is the same
     useViewerCourseContext Explore passes as context.shortlist. */
  const standing = useViewerStanding(user?.id);
  const standingMap = useMemo(() => {
    const map = new Map<string, StandingRow>();
    for (const row of standing.rows) map.set(row.course_id, row);
    return map;
  }, [standing.rows]);
  const bests = useViewerCourseBests(user?.id);
  const roundCourseIds = useMemo(() => roundCourseIdsFor(enrichPosts, enrichScoreIdMap), [enrichPosts, enrichScoreIdMap]);
  const records = useCourseRecordSignal(user?.id, roundCourseIds);
  /* Course image/region for round cards — the same read Explore uses. isFetched,
     never isLoading; an empty id list is ready (the query is disabled then). */
  const courseMetaQuery = useCourseCardMeta(roundCourseIds);
  const courseMetaFetched = roundCourseIds.length === 0 || courseMetaQuery.isFetched;
  const roundCourseMeta = useMemo<RoundCourseMeta>(
    () => ({ map: courseMetaQuery.data, isFetched: courseMetaFetched }),
    [courseMetaQuery.data, courseMetaFetched],
  );
  const { context: viewerCourseContext, isFetched: viewerContextFetched } = useViewerCourseContext(user?.id);
  /* READINESS IS isFetched, NEVER isLoading (see useExploreStreamClient). An
     UNRESOLVED source still counts as fetched and yields no line rather than a
     wrong one. Until every source has fetched, sources are null: no line. */
  const consequenceFetched =
    standing.isFetched && bests.isFetched && records.isFetched && viewerContextFetched;
  const consequenceSources = useMemo<ConsequenceSources | null>(
    () => consequenceFetched
      ? { standing: standingMap, records, bests: bests.bests, shortlist: viewerCourseContext.shortlist }
      : null,
    [consequenceFetched, standingMap, records, bests.bests, viewerCourseContext.shortlist],
  );
  /* The week's pick — the same cached reads HomeRail's slab makes, so no new
     request. Its pill (ROUND OF THE WEEK) wins over FEATURED in the feed. */
  const weekGeo = useViewerScoreScope(user?.id).scope;
  const weekPick = useFeaturedRound(user?.id, 'world', {
    clubId: weekGeo.primaryClubId, county: weekGeo.county, country: weekGeo.country,
  });
  /* undefined until fetched: an unknown pick decides ordinary at first paint. */
  const weekPickScoreId = weekPick.isFetched ? weekPick.data?.whs_score_id ?? null : undefined;
  /* First-paint hero decisions, per feed. Cleared on pull-to-refresh and on
     a new viewer (a new feed query key). */
  const featuredDecisions = useRef(new Map<string, FeaturedTrigger | null>());
  const featuredDecisionsUser = useRef(user?.id);
  if (featuredDecisionsUser.current !== user?.id) {
    featuredDecisionsUser.current = user?.id;
    featuredDecisions.current = new Map();
  }
  const [roundSheet, setRoundSheet] = useState<{ scoreId: string; userId: string } | null>(null);
  /* Brief 127 — while a round is the week's pick its own round post is left
     out of Home (the slab shows it). Batched reads above stay on `posts` so
     the score-id map deciding the filter is never derived from its output.
     Painted-latch: round posts painted as ordinary cards stay this session. */
  const paintedRoundPosts = useRef(new Set<string>());
  const paintedUser = useRef(user?.id);
  if (paintedUser.current !== user?.id) {
    paintedUser.current = user?.id;
    paintedRoundPosts.current = new Set();
  }
  const feedHasNextPage = activeFeed.hasNextPage ?? false;
  const displayPosts = useMemo(
    () => filterWeekPickRoundPost(shownPosts, {
      signedIn: !!user?.id,
      weekPickScoreId,
      hasNextPage: feedHasNextPage,
      postScoreIdMap,
      painted: paintedRoundPosts.current,
    }),
    [shownPosts, user?.id, weekPickScoreId, feedHasNextPage, postScoreIdMap],
  );
  postsLenRef.current = displayPosts.length;
  /* BRIEF 131 — OWN NEW POSTS. Server-owned eligibility (useOwnFeedPosts). The
     receipt's "See it in the Clubhouse" arrives with state { ownFeed: { reviewId } }:
     scroll to top, request that review first, then clear the state by replace. */
  const feedList = useMemo(() => mergeOwnFeedPosts(acceptedOwn, displayPosts), [acceptedOwn, displayPosts]);
  ownCountRef.current = acceptedOwn.length;
  ownPendingRef.current = !!ownTarget && !ownFeed.isFetched;
  const ownIdsRef = useRef(new Set<string>());
  ownIdsRef.current = new Set(acceptedOwn.map(p => p.id));
  const onFeedImpression = useCallback((id: string) => { if (ownIdsRef.current.has(id)) markOwnFeedPostSeen(id); }, []);
  // Reversible editorial injection: remove this one call and pass `posts`
  // directly to CardFeed to restore a social-only Clubhouse feed.
  // CLUBHOUSE_WIRE_STORIES off: feedItems is undefined and CardFeed takes its
  // posts-only path; the injection machinery stays intact for a flip back.
  const feedItems = useMemo(
    () =>
      !CLUBHOUSE_WIRE_STORIES ? undefined : injectWireStories(
        feedList,
        wireQuery.isError ? [] : wireQuery.stories,
        amateurQuery.isError ? [] : amateurQuery.stories,
      ),
    [feedList, wireQuery.isError, wireQuery.stories, amateurQuery.isError, amateurQuery.stories],
  );


  /* SKELETON SHAPE — reserve the shape of the card that is actually coming.
     Cold start has nothing to derive from, so it falls back to the SHORTEST
     plausible card (see skeletonShapeHint): content then expands the layout
     downward instead of collapsing upward. On a warm start the localStorage
     hint (written below, synchronous and readable before first paint) supplies
     the previous first card's variant and exact media ratio. The persisted
     react-query cache hydrates too late to size the first frame, but once it
     lands posts[0] re-derives the shape here and rewrites the hint. */
  const hintRef = useRef<SkeletonShape | null>(null);
  if (hintRef.current === null) hintRef.current = readSkeletonShapeHint() ?? COLD_START_SHAPE;

  const derivedShape = useMemo<SkeletonShape | null>(() => {
    const first = displayPosts[0];
    if (!first) return null;
    const m = first.mediaItems?.[0];
    return {
      variant: first.isReview ? 'review' : 'regular',
      mediaRatio: ratioFromDimensions(m?.width, m?.height) ?? COLD_START_SHAPE.mediaRatio,
      isVideo: m?.type === 'video',
    };
  }, [displayPosts]);

  useEffect(() => {
    if (derivedShape) writeSkeletonShapeHint(derivedShape);
  }, [derivedShape]);

  const skeletonShape: SkeletonShape = derivedShape ?? hintRef.current!;

  // SETTLED IS NOT "NOT LOADING": useSuggestedFeed is gated on user?.id, so the
  // terminal-empty branches below must not fire before the query has run.
  const isLoading =
    !activeFeed.isFetched || activeFeed.isLoading;
  const hasNextPage = activeFeed.hasNextPage ?? false;
  // The skeleton and the round chain agree: the skeleton holds until the
  // chain settles, capped by the first-paint gate so a slow network never
  // turns a fast feed into a blank screen.
  /* Brief 254 §1 — ONE first-paint gate: every read that decides a first-page
     card's shape, capped at FIRST_PAINT_CAP_MS (see firstPaintGate.ts). */
  const roundsReady = useFirstPaintGate(firstPaintSettled({
    roundChain: roundChainSettled && roundShapesSettled,
    consequence: consequenceFetched,
    courseMeta: courseMetaFetched,
    weekPick: (!user?.id || weekPickScoreId !== undefined),
    ownFeed: !user?.id || (ownFeed.isFetched && ownApplied),
    tenBlocks: tenRead.settled,
    golfContext: golfSettled,
    videoDetails: videoDetailsRead.settled,
  }), !isLoading && posts.length > 0, FIRST_PAINT_CAP_MS);

  // Skeleton timing — first-content-ready contract
  const {
    skeletonVisible,
    skeletonMode,
    signalFirstContentReady,
    resetSkeleton,
  } = useClubhouseSkeletonTiming(!isLoading && posts.length > 0 && roundsReady);

  // Perf: signal content-painted when skeleton resolves (posts loaded +
  // first video canplaythrough + min-hold). This is the LCP-equivalent for
  // the feed and drives the `content` settle number in nav summaries.
  usePageReady(skeletonMode === 'hidden');
  feedPaintedRef.current = skeletonMode === 'hidden';
  useEffect(() => { setFeedPainted(skeletonMode === 'hidden'); }, [skeletonMode]);
  /* Brief 127 latch: while the pick is still unknown, every round post that
     paints as an ordinary card is remembered, so a late pick cannot remove it. */
  useEffect(() => {
    if (skeletonMode !== 'hidden' || typeof weekPickScoreId === 'string') return;
    for (const p of displayPosts) if (postScoreIdMap.get(p.id)) paintedRoundPosts.current.add(p.id);
  }, [skeletonMode, weekPickScoreId, displayPosts, postScoreIdMap]);


  // Apple 2.1 safety net: never let the skeleton be the terminal state.
  // If the feed has not produced posts within 12s, stop blocking on
  // skeletons so the empty/error surface can render and the reviewer
  // (or any user behind a VPN / restrictive webview) sees a usable screen.
  const [skeletonTimedOut, setSkeletonTimedOut] = useState(false);
  useEffect(() => {
    if (!isLoading && posts.length > 0) {
      setSkeletonTimedOut(false);
      return;
    }
    const id = window.setTimeout(() => {
      setSkeletonTimedOut(true);
    }, 12000);
    return () => window.clearTimeout(id);
  }, [isLoading, posts.length, user, authLoading]);

  // Effect 2: Once feed is ready, gate on tournament card state.
  // Also restore nav on terminal empty/error states and skeleton timeout so
  // the user is never trapped when the feed produces zero posts.
  // eslint-disable-next-line settled/no-not-loading-empty-check -- isLoading is derived with !activeFeed.isFetched above.
  const isTerminalEmpty = !isLoading && posts.length === 0;
  useEffect(() => {
    if (!skeletonVisible || isTerminalEmpty || skeletonTimedOut) {
      setBottomNavVisible(!isTournamentCardActive);
    }
  }, [skeletonVisible, isTerminalEmpty, skeletonTimedOut, isTournamentCardActive, setBottomNavVisible]);

  // ── Lifecycle ──
  useClubhouseLifecycle();

  // ── Snapshot integrity ──
  // If the active tab's posts array shrinks materially between renders,
  // the previously captured Virtuoso snapshot may reference indices that
  // no longer exist. Restoring it would iterate an undefined item and
  // crash on `.index`. Evict on shrink so the next mount is fresh.
  useEffect(() => {
    const last = lastPostsLenRef.current[FEED_TAB] ?? 0;
    const curr = posts.length;
    if (curr < last) {
      virtuosoSnapshots.current[FEED_TAB] = undefined;
    }
    lastPostsLenRef.current[FEED_TAB] = curr;
  }, [posts.length]);
  
  // ── Active post derivation ──
  const { activePost } = useActivePostDerived(posts, activeIndex);

  // ── Optimistic like state ──
  const { handleLike, getActiveLikeState } = useClubhouseLikes({ userId: user?.id, activeActor });

  // Editorial like-count query removed in C4 — CommentsSheetV2 owns its own
  // counts and the editorial mount no longer needs likesCount plumbing.



  // ── Optimistic follow state ──
  const { handleFollow, getFollowState, resetFollows } = useClubhouseFollows({ userId: user?.id });

  // ── Comments state ──
  const { commentsOpen, commentsPost, openComments, closeComments, getCommentCount, resetComments, clearCommentsPost } = useClubhouseComments(activeActor);
  tourSlotComment.current = openComments;

  // Conditionally mount CommentsSheet so its hooks/subtrees don't exist while closed.
  // Keep it mounted through the exit animation (~500ms spring) so close still animates.
  const [commentsMounted, setCommentsMounted] = useState(false);
  useEffect(() => {
    if (commentsOpen) {
      setCommentsMounted(true);
      return;
    }
    const t = setTimeout(() => {
      setCommentsMounted(false);
      // Only after the exit animation: the closing sheet keeps its content.
      clearCommentsPost();
    }, 500);
    return () => clearTimeout(t);
  }, [commentsOpen, clearCommentsPost]);
  // Brief 95 §3a: warm the comments chunk on pointerdown of any comment button.
  useEffect(() => {
    const root = clubhouseRootRef.current;
    if (!root) return;
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element | null;
      if (el?.closest?.('[aria-label="Comments"]')) warmChunkOnce('comments');
    };
    root.addEventListener('pointerdown', onDown, true);
    return () => root.removeEventListener('pointerdown', onDown, true);
  }, []);
  const activeCommentCount = getCommentCount(activePost);
  
  // ── Share / Report / Not Interested ──
  const { moreOptionsOpen, setMoreOptionsOpen, handleShare, handleReport, handleNotInterested } = useClubhouseShare(user?.id);
  // BRIEF 20 A3: review cards like, count and share on the REVIEW (engagementTargetFor), never the post.
  const cardEngagement = useViewerEngagement({
    posts,
    handleLike: (post) => handleLike(post),
    getActiveLikeState: (post) => { const st = getActiveLikeState(post); return { isLiked: !!st?.isLiked, count: st?.count ?? post.likeCount ?? 0 }; },
    getCommentCount: (post) => getCommentCount(post),
    handleShare: (post) => handleShare(post),
    resolve: reviewEngagementPost,
  });
  
  // ── Feed navigation ──
  // Skeleton single owner: onTabSwitch (post-commit). Re-show only when the
  // now-active feed has never loaded (uncached). Cached -> instant, like IG/TikTok.
  const { handleNearEnd, handleRefresh } = useClubhouseFeedNav({
    activeTab: FEED_TAB,
    activeFeed,
    onTabSwitch: () => {
      resetFollows();
      resetComments();
      if (!(activeFeed as { hasEverLoaded?: boolean }).hasEverLoaded) {
        resetSkeleton();
      }
    },
  });
  



  const openReviewSheet = useReviewSheetStore((s) => s.open);
  const { data: reviewerStats } = useReviewerStats(activePost?.userId);

  
  const manageableBusinessIds = useManageableBusinessIds(user?.id);
  const teamBusinessIds = useTeamBusinessIds(user?.id);
  const isOwnPost = canManagePost(
    activePost
      ? {
          userId: activePost.userId,
          actorType: activePost.actorType === 'business' ? 'business' : 'personal',
          actorId: activePost.actorId,
        }
      : null,
    user?.id,
    manageableBusinessIds,
    teamBusinessIds,
  );

  // ── Review tap handler ──
  const handleReviewTap = useCallback((post: FeedPost) => {
    const review = post.review;
    if (!review) return;
    const isActiveTapped = activePost?.id === post.id;
    openReviewSheet({
      user: {
        id: post.userId ?? '',
        name: post.displayName ?? '',
        username: post.username,
        avatar: post.avatarUrl,
      },
      courseId: review.courseId ?? '',
      courseName: review.courseName ?? '',
      rating: review.rating ?? 0,
      reviewId: review.reviewId,
      courseCountry: review.courseCountry,
      courseRegion: review.courseRegion,
      courseSubCountry: review.courseSubCountry,
      reviewText: review.reviewText,
      breakdown: review.breakdown ?? null,
      // Only pass reviewerStats when the tapped post matches the active post
      // (stats are fetched for the active reviewer only).
      reviewerStats: isActiveTapped ? (reviewerStats ?? null) : null,
    });
  }, [activePost, openReviewSheet, reviewerStats]);

  // Only show rehydration skeleton while content is actually loading or present.
  // Without this guard it could re-cover the terminal empty-state.
  const showRehydrationSkeleton = isRehydrating && (isLoading || posts.length > 0);




  // Guard: wait for auth to resolve before evaluating feed state — but
  // bounded by useSupabaseSession's own 8s safety timeout, so this can
  // never hang indefinitely.
  if (authLoading) {
    return (
      <PageRoot>
        <ClubhouseSkeletonShimmer isVisible={true} isStatic={false} variant={skeletonShape.variant} mediaRatio={skeletonShape.mediaRatio} isVideo={skeletonShape.isVideo} surface="card" />
      </PageRoot>
    );
  }


  // ── Terminal early return: feed finished loading with no content ──
  // Covers logged-out, empty, and error cases. We render the visible
  // sign-in/empty/error surface directly so no skeleton layer can cover it.
  // This fixes the Apple 2.1 cold-load symptom where skeletons never
  // resolved because hasPosts (posts.length > 0) was never true.
  // eslint-disable-next-line settled/no-not-loading-empty-check -- isLoading is derived with !activeFeed.isFetched above.
  if (!isLoading && posts.length === 0) {
    return (
      <ClubhouseEmptyState
        activeTab={FEED_TAB}
        user={user}
        isError={activeFeed.isError}
        onSignIn={() => navigate('/auth')}
        onRetry={() => activeFeed.refetch?.()}
        userId={user?.id}
        onSeeYourFeed={() => activeFeed.refetch?.()}
      />
    );
  }




  return (
    <PageRoot 
      immersiveStatusBar
      ref={clubhouseRootRef} 
      className="clubhouse-root" 
      fixedHeight
      hasBottomNav={false}
      style={{ 
        "--bg-page": PAGE_CANVAS, 
        position: 'relative', 
        isolation: 'isolate', 
        zIndex: 0
      } as React.CSSProperties}
    >
      {/* Skeleton Shimmer */}
      <ClubhouseSkeletonShimmer 
        isVisible={skeletonVisible} 
        isStatic={skeletonMode === 'static'} 
        variant={skeletonShape.variant}
        mediaRatio={skeletonShape.mediaRatio}
        isVideo={skeletonShape.isVideo}
        surface="card"
      />

      {/* Chrome island slot + suppression — replaces ClubhouseTopBar (H4b).
       * Slot registered only while this route is active so keep-alive
       * doesn't leak the Clubhouse tabs onto other pages. */}



      {/* Offline indicator — hidden on editorial cards */}
      {!isOnline && !isTournamentCardActive && (
        <div style={{
          position: 'fixed',
          top: CHROME_CLEARANCE,
          left: 16,
          right: 16,
          zIndex: 200,
          background: 'rgba(239, 68, 68, 0.9)',
          backdropFilter: 'blur(12px)',
          borderRadius: 12,
          padding: '10px 16px',
          textAlign: 'center',
          color: 'white',
          fontSize: 14,
          fontWeight: 600,
        }}>
          No internet connection
        </div>
       )}


      {/* Rehydration skeleton */}
      <ClubhouseSkeletonShimmer isVisible={showRehydrationSkeleton} isStatic={false} variant={skeletonShape.variant} mediaRatio={skeletonShape.mediaRatio} isVideo={skeletonShape.isVideo} surface="card" />

      {/* ═══ MAIN FEED AREA ═══ */}
      {(skeletonTimedOut && posts.length === 0) ? (
        <ClubhouseEmptyState
          activeTab={FEED_TAB}
          user={user}
          isError={activeFeed.isError}
          onSignIn={() => navigate('/auth')}
          onRetry={() => activeFeed.refetch?.()}
          userId={user?.id}
          onSeeYourFeed={() => activeFeed.refetch?.()}
        />
      ) : posts.length > 0 ? (
        <>
          <FeedErrorBoundary
            resetKey={`${FEED_TAB}:${feedResetKey}`}
            onRecover={() => {
              // Evict the offending snapshot and force a fresh remount.
              virtuosoSnapshots.current[FEED_TAB] = undefined;
              setFeedResetKey((k) => k + 1);
            }}
          >
            <CardFeed
              key={`${FEED_TAB}:${feedResetKey}`}
              tab={FEED_TAB}
               initialState={postArrival.hasTarget ? undefined : safeInitialState(virtuosoSnapshots.current[FEED_TAB], feedItems?.length ?? feedList.length)}
              postArrival={postArrival.arrival}
              onPostArrivalPlaced={postArrival.onPlaced}
              onSnapshot={(s) => { virtuosoSnapshots.current[FEED_TAB] = s; }}
              posts={feedList}
              onImpression={onFeedImpression}
               feedItems={feedItems}
              homeRails
               homeRoundPlot
              renderBeforePost={renderBeforePost}
              courseContextMap={courseContextMap}
              resolveCourseId={resolvePostCourseId}
              postScoreIdMap={enrichScoreIdMap}
              postRoundMap={enrichRoundMap}
              postRoundsSettled={roundChainSettled && !roundChainFetching && enrichSettled}
              leadCount={acceptedOwn.length}
              roundShapeMap={roundShapeMap}
              roundMedalMap={roundMedals.isSuccess || roundMedalAcc.known.size > 0 ? roundMedalAcc.map : undefined}
              roundCompetitionMap={roundCompetition.isSuccess || roundCompetitionAcc.known.size > 0 ? roundCompetitionAcc.map : undefined}
              tenPosts={tenPosts}
              stableLayout
              firstPainted={feedPainted}
              consequenceSources={consequenceSources}
              roundCourseMeta={roundCourseMeta}
              weekPickScoreId={weekPickScoreId}
              featuredDecisions={featuredDecisions.current}
              onRoundTap={(post, round) => setRoundSheet({ scoreId: round.whsScoreId, userId: post.userId })}
              golfContextMap={golfContextMap}
              videoDetailsMap={videoDetailsMap}
              golfHoleMap={golfHoleMap}
              golfShapeMap={golfShapeMap}
              onGolfRoundTap={(post, scoreId) => setRoundSheet({ scoreId, userId: post.userId })}
              topPadding={CHROME_CLEARANCE}
              onNearEnd={handleNearEnd}
              hasNextPage={hasNextPage}
              fetchNextPage={activeFeed.fetchNextPage}
              isFetchingNextPage={(activeFeed.isFetchingNextPage ?? false) || pageHeld}
              onLike={(post) => cardEngagement.handleViewerLike(post)}
              onComment={(post, _actor, source) => openComments(post, source)}
              onShare={(post) => cardEngagement.handleViewerShare(post)}
              onProfile={(post) => navigate(getActorRouteByType(post.actorType, post.actorId), { state: post.actorType === 'business' ? { source: 'feed' } : undefined })}
              onCourse={(post) => post.courseId && navigate(`/courses/${post.courseId}`)}
              onReviewTap={(post) => handleReviewTap(post)}
              getLikeState={(post) => {
                if (reviewEngagementPost(post)) { const r = cardEngagement.getViewerLikeState(post); return { liked: r.isLiked, count: r.count }; }
                const s = getActiveLikeState(post);
                if (!s) return null;
                return { liked: s.isLiked, count: s.count ?? post.likeCount ?? 0 };
              }}
              getCommentCount={(post) => cardEngagement.getViewerCommentCount(post)}
              onFollow={handleFollow}
              currentUserId={user?.id}
              onRefresh={() => {
                // PTR — the list may be trimmed/rebuilt. Drop the active
                // tab's snapshot so we don't restore stale ranges after
                // the refetch resolves.
                virtuosoSnapshots.current[FEED_TAB] = undefined;
                featuredDecisions.current.clear();
                paintedRoundPosts.current.clear();
                // PTR also rotates the Tour slot, but only while it is still
                // below the fold (the hook owns that guard).
                tourSlotVisit.refresh?.();
                return handleRefresh();
              }}
              isRefreshing={activeFeed.isRefetching}
              onFirstContentReady={signalFirstContentReady}
            />
          </FeedErrorBoundary>
        </>
      ) : (
        // Guard: only render skeleton while feed is actually loading.
        // The terminal early return above handles !isLoading && posts.length === 0.
        <ClubhouseSkeletonShimmer isVisible={isLoading} isStatic={false} variant={skeletonShape.variant} mediaRatio={skeletonShape.mediaRatio} isVideo={skeletonShape.isVideo} surface="card" />
      )}


      {roundSheet && (
        <RoundDetailSheet
          open
          onClose={() => setRoundSheet(null)}
          scoreId={roundSheet.scoreId}
          profileUserId={roundSheet.userId}
        />
      )}

      {/* ═══ COMMENTS + MORE OPTIONS ═══ */}
      {/* Gated on postScoreIdMap.settled: opening against the post while the score
          id resolves would write a comment to the post and orphan it. */}
      {/* The sheet targets the TAPPED post (commentsPost), never the
          scroll-derived activePost: scrolling behind an open sheet must not
          change its target. */}
      {commentsPost && commentsMounted && postScoreIdMap.settled && (() => {
        const isEditorial = commentsPost.postType === 'course_of_week_card';
        const editorialId = isEditorial
          ? (commentsPost as { cardData?: { cardId?: string } }).cardData?.cardId ?? null
          : null;
        // Precedence: editorial, then round (score id), then review, then post.
        const scoreId = postScoreIdMap.get(commentsPost.id) ?? null;
        const target = engagementTargetFor(commentsPost as Parameters<typeof engagementTargetFor>[0], { scoreId });
        const commentTargetType = isEditorial ? 'editorial' : target.type;
        const commentTargetId = isEditorial ? (editorialId ?? '') : target.id;
        return (
          <Suspense fallback={null}>
            <CommentsSheetV2
              isOpen={commentsOpen}
              onClose={closeComments}
              targetType={commentTargetType}
              targetId={commentTargetId}
            />
          </Suspense>
        );
      })()}

      {activePost && posts.length > 0 && commentsMounted && postScoreIdMap.settled && (
        <>
          <MoreOptionsDrawer
            open={moreOptionsOpen}
            onOpenChange={setMoreOptionsOpen}
            post={activePost}
            currentUserId={user?.id}
            onReport={() => handleReport(activePost)}
            onNotInterested={() => handleNotInterested(activePost)}
            onCopyLink={() => {
              navigator.clipboard
                .writeText(`${window.location.origin}/post/${activePost.id}`)
                .then(() => toast.success('Link copied'))
                .catch(() => toast.error('Could not copy link'));
              setMoreOptionsOpen(false);
            }}
          />
        </>
      )}

      {/* Review Bottom Sheet now renders via root-level ReviewBottomSheetPortal */}
    </PageRoot>
  );
};

// Wrap with tab provider
const Clubhouse = () => (
  <ClubhouseTabProvider>
    <ClubhouseContent />
  </ClubhouseTabProvider>
);

export default Clubhouse;
