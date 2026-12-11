import { SECTION_EYEBROW, SECTION_TITLE } from '@/lib/tokens/type';
import { postAuthor } from '@/lib/postAuthor';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getInitialsFromName } from '@/lib/avatarFallback';
import './explore-top.css';
import type React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { MomentTile } from '@/components/explore-tab-new/courseled/MomentTile';
import { useMomentsOfTheWeek, type Moment } from '@/components/explore-tab-new/courseled/hooks/useMomentsOfTheWeek';
import { momentViewerPosts } from '../momentViewerPosts';
import { RailChips } from '@/components/ui/RailChips';
import { ExploreTopControls } from './ExploreTopControls';
import { PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { WatchDurationBadge } from './WatchDurationBadge';
import { A, SANS } from '@/features/courses/components/holes/analytical/tokens';
import { useUserAnalyticsCourses } from '@/hooks/gam/useUserAnalyticsCourses';

import { toFeedPosts, type HubRpcRow } from '@/features/watch-v2/utils/toFeedPost';
import { usePostVideoDetails } from '@/hooks/feed/usePostVideoDetails';
import { singleVideoPostIds } from '@/features/video-details/videoDetailsModel';
import { openWithOrigin } from '@/lib/openWithOrigin';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useClubhouseLikes } from '@/components/clubhouse/hooks/useClubhouseLikes';

import { GridShell, ShelfRetry, ShelfShell } from '../ExploreShells';
import {
  WATCH_CHIPS,
  allOnly,
  clipParams,
  mapWatchFilter,
  showsLongForm,
  showsQuickHits,
  videoParams,
  type WatchFilter,
} from './watchFilters';
import { WatchFeaturedRailSlot } from './WatchFeaturedRail';
import { useWatchFeatured } from './useWatchFeatured';
import { useWatchCoaching } from './useWatchCoaching';
import { useWatchBusinesses } from './useWatchBusinesses';
import { forYouCuts } from './forYouRules';
import { BusinessCards, BusinessesSkeleton } from './forYouBusiness';
import { CoachCards, CoachingSkeleton, ForYouHeading, FyRail, FyTile, FyWide, LongFormSkeleton, WatchEmpty } from './forYouParts';
import {
  AutoplayLayer,
  PosterFallback,
  VideoCard,
  WatchProgressBar,
  creatorName,
  hlsFor,
  posterFor,
  videoTitle,
} from './videoUnit';
import { useWatchClips } from './useWatchClips';
import { useWatchVideos } from './useWatchVideos';
import { useWatchProgress } from './useWatchSignals';
import { CourseVideosShelf, ShelfHeading } from './CourseVideosShelf';
import { scrollPageToTop } from '@/lib/getScrollParent';
import { CreatorSpotlight } from './CreatorSpotlight';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import {
  SHORTS_SHELF_COUNT,
  WOVEN_RAIL_MIN,
  groupByMember,
  isPartWatched,
  isQuickHit,
  photosCaption,
  progressFraction,
  reasonLine,
  remainingLabel,
  spreadByCreator,
} from './watchRules';

/**
 * THE WATCH PAGE (BRIEF_WATCH_PAGE; the signed-off prototype is the spec).
 *
 * ORDER (K.8): chips, then Continue watching (All only, only when populated)
 * -> Quick hits -> long-form, with ER3 community after 3 then alternating
 * Shorts/community every ten cards. This page owns unseen allocation and
 * one extra clips-page attempt per Shorts slot; original coordinators stay shared.
 *
 * THE SHAPE IS THE TYPE. A video under QUICK_HIT_MAX is a portrait Quick Hit in
 * a rail; three minutes or more is full-width 16:9 long-form. Both reads are
 * fetched and split on duration alone, whichever RPC a row came from. No
 * "Quick hit" badge: the shape and the rail title already say it.
 *
 * K.7: every rail card is a top-aligned flex column with a fixed-height poster
 * (flex: none), because a <button> vertically centres its own contents.
 * ER1: own-item exclusion belongs here, before grouping/counts, never in shared
 * read hooks. Search preserves own items. Community owns a separate all-time
 * pool and opens the existing moment viewer in its displayed order.
 */

const INSET = 16;
const CW_W = 184;
const CW_H = 104;
export const QH_W = 156;
export const QH_H = 248;
/** WS5: the Shorts shelf glass badge props, shared with Filmed at your courses. */
export const SHELF_BADGE = { placement: 'top-right', top: 6, right: 6 } as const;
const CT_W = 124;

/* BRIEF_WATCH_SEE_ALL_IN_PLACE values with no shared token yet. */
const COUNT_INK = 'rgba(248,250,252,0.46)';

const cardButton: React.CSSProperties = {
  flex: 'none',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  justifyContent: 'flex-start',
  padding: 0,
  border: 0,
  background: 'transparent',
  textAlign: 'left',
  cursor: 'pointer',
  fontFamily: SANS,
  color: A.INK,
};

const clamp2: React.CSSProperties = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

const oneLine: React.CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
/* Brief 155 §7: creator lines are flex rows; the name shortens, the tick / PRO mark stays. */
const creatorLine: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden' };
/* Brief 155 §3: chip-view counts ("Showing {n}" while a read can page, else the total). */
const videosTotal = (n: number) => (n === 1 ? '1 video' : `${n} videos`);
const pagedCount = (n: number, more: boolean) => (more ? `Showing ${n}` : videosTotal(n));
const FAILED = { title: 'This did not load', line: 'Check your connection and try again.' } as const;

function Section({ title, kicker, onSeeAll, seeAll }: { title: string; kicker?: string; onSeeAll?: () => void; seeAll?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: `18px ${INSET}px 9px` }}>
      <h2 style={{ margin: 0, ...SECTION_TITLE, color: A.INK }}>
        {title}
        {kicker ? (
          <span style={{ marginLeft: 8, ...SECTION_EYEBROW, color: A.DIM }}>
            {kicker}
          </span>
        ) : null}
      </h2>
      {onSeeAll ? (
        <button
          type="button"
          onClick={onSeeAll}
          style={{ padding: 0, border: 0, background: 'transparent', cursor: 'pointer', fontFamily: SANS, fontSize: 13, fontWeight: 600, color: A.MUTE }}
        >
          {seeAll}
        </button>
      ) : null}
    </div>
  );
}

function Rail({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div
      data-watch-rail={label}
      style={{ display: 'flex', gap: 10, padding: `0 ${INSET}px 2px`, scrollPaddingLeft: INSET, overflowX: 'auto', maxWidth: '100%', scrollbarWidth: 'none', willChange: 'transform' }}
    >
      {children}
    </div>
  );
}

/** M.1 — Quick hits chip lays the same tile out as a 3-column grid; All keeps the rail. */
function QuickLayout({ grid, children }: { grid: boolean; children: React.ReactNode }) {
  if (!grid) return <Rail label="quick">{children}</Rail>;
  return (
    <div data-watch-grid="quick" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, alignItems: 'start', padding: `0 ${INSET}px 2px` }}>
      {children}
    </div>
  );
}

function Poster({ row, height, posterH, radius, autoplay, progress, aspect = '9 / 16', badge = 'glass', badgeTopRight = false, children }: { row: HubRpcRow; height: number | null; posterH: number; radius: number; autoplay: boolean; progress: number | null; aspect?: string; badge?: 'glass' | 'solid'; badgeTopRight?: boolean; children?: React.ReactNode }) {
  const poster = posterFor(row, posterH);
  const [failed, setFailed] = useState(false);
  const initial = getInitialsFromName(creatorName(row)) || '?';
  return (
    <span data-watch-frame style={{ display: 'block', position: 'relative', ...(height == null ? { aspectRatio: aspect } : { height }), flex: 'none', borderRadius: radius, overflow: 'hidden', background: A.PANEL }}>
      {poster && !failed ? (
        <img src={poster} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <PosterFallback initial={initial} size={20} />
      )}
      {autoplay ? <AutoplayLayer hlsUrl={hlsFor(row)} poster={poster} /> : null}
      <span style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
        {/* Brief 155 §5: one badge on every Explore poster; badge/badgeTopRight are retained call-site hints. */}
        <WatchDurationBadge seconds={row.duration_seconds ?? null} />
      </span>
      {children}
      {progress != null ? <WatchProgressBar fraction={progress} /> : null}
    </span>
  );
}

export function WatchFeed({
  userId,
  onDepart,
  initialFilter = 'all',
  onOpenComments,
}: {
  userId: string | undefined;
  onDepart: () => void;
  /** ER1 entry selection maps community to Community; unknown values to For you. */
  initialFilter?: string;
  /** Opens ExploreMagazine's one mounted CommentsSheetV2 — never a second sheet here. */
  onOpenComments?: (postId: string, source?: { sourceReviewId?: string | null; whsScoreId?: string | null }) => void;
}) {
  const { t } = useTranslation('courses');
  const navigate = useNavigate();
  const [filter, setFilter] = useState<WatchFilter>(() => mapWatchFilter(initialFilter));
  const [query, setQuery] = useState('');
  /* WS3 — one spotlight pick per Explore visit: minted on mount, held across chips. */
  const [visitKey] = useState(() => `${Date.now()}:${Math.random().toString(36).slice(2)}`);

  /* THE SEARCH IS SERVER-SIDE: both RPCs take p_search_query. */
  const search = query.trim().length >= 2 ? query.trim() : null;
  const searching = !!search;
  const communityView = filter === 'community' && !searching;
  const coachingView = filter === 'coaching' && !searching;
  const contentFilter = searching && (filter === 'community' || filter === 'coaching') ? 'all' : filter;

  const vParams = videoParams(filter);
  const cParams = clipParams(filter);
  const videos = useWatchVideos({ userId, mode: vParams.mode, search });
  const clips = useWatchClips({ userId, mode: cParams.mode, filter: cParams.filter, search });
  const onAll = allOnly(filter, searching);
  const moments = useMomentsOfTheWeek(30, { enabled: onAll && !!userId, candidateLimit: 72 });
  /* Brief 42: Featured and Coaching are read here so the page-wide one-appearance rule sees them. */
  const featured = useWatchFeatured(onAll ? userId : undefined);
  const coaching = useWatchCoaching((onAll || coachingView) && !!userId);
  const businessRead = useWatchBusinesses(onAll);
  const community = useMomentsOfTheWeek(null, { enabled: filter === 'community' && !!userId, candidateLimit: 120 });
  const communityItems = useMemo(() => (community.data ?? [])
    .filter((m) => !userId || searching || m.post?.userId !== userId)
    .slice().sort((a, b) => new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime()),
  [community.data, userId, searching]);
  const progress = useWatchProgress(userId);
  const { data: myCourses } = useUserAnalyticsCourses({ enabled: !!userId });
  const playedIds = useMemo(
    () => new Set((myCourses ?? []).filter((c) => c.rounds_count > 0).map((c) => c.course_id)),
    [myCourses],
  );
  const onYourCourse = useCallback((row: HubRpcRow) => !!row.course_id && playedIds.has(row.course_id), [playedIds]);

  /* ONE POOL, SPLIT ON DURATION. A row is the same video whichever read it came from. */
  const rawRows = useMemo(() => {
    const seen = new Set<string>();
    const out: HubRpcRow[] = [];
    for (const row of [...(videos.data?.pages ?? []).flat(), ...(clips.data?.pages ?? []).flat()] as HubRpcRow[]) {
      if (!row?.post_id || seen.has(row.post_id)) continue;
      if (userId && !searching && (row.post_actor_type ?? row.actor_type ?? 'personal') === 'personal'
        && (row.post_user_id ?? row.actor_id) === userId) continue;
      seen.add(row.post_id);
      out.push(row);
    }
    return out;
  }, [videos.data, clips.data, userId, searching]);
  const details = usePostVideoDetails(useMemo(() => singleVideoPostIds(toFeedPosts(rawRows)), [rawRows]));
  const rows = useMemo(() => rawRows.map(row => ({ ...row, video_details_title: details.get(row.post_id)?.title ?? null })), [rawRows, details]);

  const saved = progress.data;
  /* M.1 — one tile, two layouts: grid on the Quick hits chip, rail everywhere else. */
  const quickGrid = filter === 'quick';
  const quickRows = useMemo(() => (showsQuickHits(contentFilter) ? rows.filter((r) => isQuickHit(r.duration_seconds)) : []), [rows, contentFilter]);
  const topQuickRows = onAll ? quickRows.slice(0, SHORTS_SHELF_COUNT) : quickRows;
  const longRows = useMemo(
    () =>
      showsLongForm(contentFilter)
        ? spreadByCreator(
            rows.filter((r) => !isQuickHit(r.duration_seconds)),
            (r) => String(r.post_user_id ?? r.actor_id ?? creatorName(r)),
          )
        : [],
    [rows, contentFilter],
  );
  const continueRows = useMemo(
    () => (onAll && saved ? rows.filter((r) => isPartWatched(r, saved.get(r.post_id))) : []),
    [onAll, rows, saved],
  );

  const barFor = (row: HubRpcRow) => {
    const p = saved?.get(row.post_id);
    return isPartWatched(row, p) ? progressFraction(row, p) : null;
  };

  const quickPosts = useMemo(() => toFeedPosts(quickRows), [quickRows]);
  const longPosts = useMemo(() => toFeedPosts(longRows), [longRows]);
  /* L.2 — the like control lives on the long-form card (BRIEF_WATCH_VIDEO_ROW_REACTIONS). */
  const { activeActor } = useActiveActor();
  const { handleLike, getActiveLikeState } = useClubhouseLikes({ userId, activeActor });
  const likeAvailable = !!userId && !!activeActor;
  const continuePosts = useMemo(() => toFeedPosts(continueRows), [continueRows]);

  useEffect(() => {
    analyticsEvents.track('amateur_watch_filter_changed', { filter, searching });
  }, [filter, searching]);

  const open = useCallback(
    (kind: 'video' | 'clip' | 'continue', posts: ReturnType<typeof toFeedPosts>, list: HubRpcRow[], index: number) => {
      analyticsEvents.track('amateur_watch_tapped', { kind, filter });
      onDepart();
      const row = list[index];
      const resume = saved?.get(row?.post_id ?? '');
      openWithOrigin({
        posts,
        index,
        originEl: null,
        posterUrl: row?.poster_url ?? null,
        openedFrom: kind === 'clip' ? 'amateur-clips' : 'amateur-watch',
        forceStartAtZero: true,
        /* K.1: a part-watched video resumes where the member left it. */
        resumeAtSeconds: row && isPartWatched(row, resume) ? resume?.position ?? null : null,
      });
    },
    [filter, onDepart, saved],
  );

  /* PAGINATION: one sentinel, one page per trigger, from one read. Every view except Quick hits
     pages the long-form read. BF.0 — Quick hits pages the clip read until it is exhausted, THEN
     the videos read, because sub-3-minute videos live throughout that feed, not only on page one.
     Clips first: they are the dense source; videos yield a handful per page. */
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const driver = filter === 'quick' ? (clips.hasNextPage ? clips : videos) : videos;
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || communityView || coachingView || onAll || !driver.hasNextPage || driver.isFetchingNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void driver.fetchNextPage();
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [driver, communityView, coachingView, onAll]);

  /* ER1 — For you / Shorts / Long form / Community, in that order. */
  const chipLabel = (key: (typeof WATCH_CHIPS)[number]) =>
    key === 'all'
      ? t('amateur.watch.chip.all', 'For you')
      : key === 'quick'
        ? t('amateur.watch.chip.quick', 'Shorts')
        : key === 'long' ? t('amateur.watch.chip.long', 'Long form')
          : key === 'coaching' ? t('amateur.watch.chip.coaching', 'Coaching')
            : t('amateur.watch.chip.community', 'Community');
  const chips = WATCH_CHIPS.map((key) => ({ id: key, label: chipLabel(key) }));

  const openMoment = (moment: Moment, list: Moment[]) => {
    analyticsEvents.track('amateur_watch_tapped', { kind: 'moment', filter });
    onDepart();
    const { posts, index } = momentViewerPosts(list, moment);
    openWithOrigin({
      posts,
      index,
      originEl: null,
      posterUrl: moment.thumbnail,
      mediaIndex: moment.mediaIndex ?? 0,
      mediaId: moment.mediaId ?? null,
      openedFrom: 'amateur-moments',
      forceStartAtZero: true,
    });
  };

  /* K.6 — ONE ENTRY PER MEMBER, labelled with who, then where. */
  const members = useMemo(() => groupByMember((moments.data ?? []).filter((m) => !userId || searching || m.post?.userId !== userId), (m) => m.post?.userId ?? null), [moments.data, userId, searching]);
  const communityRail = (items: typeof members) => {
    if (moments.isError) {
      return (
        <ShelfRetry
          heading={t('amateur.watch.rail.community', 'From the community')}
          label={t('amateur.stream.failed', 'This did not load.')}
          action={t('amateur.stream.retry', 'Try again')}
          onRetry={() => void moments.refetch()}
        />
      );
    }
    if (!moments.isFetched) return <ShelfShell tileW={CT_W} tileH={CT_W} />;
    if (items.length < WOVEN_RAIL_MIN) return null;
    return (
      <div data-fy-section="community" style={{ paddingBottom: 8 }}>
        {/* CM1 — Community shares the other shelves' in-place chip selection. Brief 42: canonical heading. */}
        <ForYouHeading
          eyebrow={t('amateur.watch.rail.community', 'From the community')}
          title="Moments from members"
          seeAll={t('amateur.watch.seeAll', 'See all')}
          onSeeAll={() => {
            analyticsEvents.track('amateur_shelf_see_all', { kind: 'community', surface: 'watch' });
            setFilter('community');
            scrollPageToTop();
          }}
        />
        <Rail label="community">
          {items.map(({ lead, count }) => (
            <div key={`member:${lead.key}`} data-watch-card="community" data-watch-member={lead.post.userId} style={{ ...cardButton, width: CT_W, cursor: 'default' }}>
              <div data-watch-frame style={{ width: CT_W, height: CT_W, flex: 'none', borderRadius: 11, overflow: 'hidden', position: 'relative' }}>
                <MomentTile
                  moment={lead}
                  radius={11}
                  initialsSize={14}
                  labelSize={11}
                  labelInset={8}
                  labelled={false}
                  autoplayGroup="amateur-watch-moments"
                  style={{ width: '100%', height: '100%', display: 'block' }}
                  onPress={() => openMoment(lead, items.map((x) => x.lead))}
                />
              </div>
              <span style={{ ...oneLine, marginTop: 7, fontSize: 12.5, fontWeight: 600 }}><InlineProMemberName businessId={lead.post?.actorType === 'business' ? lead.post.actorId : null} userId={lead.post?.actorType === 'personal' ? lead.post.userId : undefined}>{lead.post?.displayName || lead.post?.username}</InlineProMemberName></span>
              <span style={{ ...oneLine, marginTop: 2, fontSize: 11.5, color: A.DIM }}>{photosCaption(lead.courseName, count)}</span>
            </div>
          ))}
        </Rail>
      </div>
    );
  };

  const settled = videos.isFetched && clips.isFetched;
  const loading = !settled && rows.length === 0;
  const nothing = settled && quickRows.length === 0 && longRows.length === 0 && !videos.isError && !clips.isError;
  const selectShorts = () => {
    analyticsEvents.track('amateur_shelf_see_all', { kind: 'clips', surface: 'watch' });
    setFilter('quick');
    scrollPageToTop();
  };
  const shortTiles = (items: HubRpcRow[]) => items.map(row => {
    const index = quickRows.findIndex(item => item.post_id === row.post_id);
    const who = creatorName(row);
    return <button key={`qh:${row.post_id}`} type="button" data-watch-card="quick" data-watch-short={row.post_id} onClick={() => open('clip', quickPosts, quickRows, index)} style={{ ...cardButton, width: QH_W, minWidth: 0 }}>
      <Poster row={row} height={QH_H} posterH={480} radius={12} autoplay progress={barFor(row)} badgeTopRight />
      <span style={{ ...clamp2, marginTop: 7, fontSize: 12, fontWeight: 600, lineHeight: 1.3, minHeight: 'calc(12px * 1.3 * 2)' }}>{videoTitle(row, t('amateur.watch.untitled', 'Untitled video'))}</span>
      {who ? <span data-watch-sub="creator" style={{ ...creatorLine, marginTop: 3, fontSize: 11, color: A.DIM }}><InlineProMemberName businessId={postAuthor(row).kind === 'business' ? postAuthor(row).id : null} userId={postAuthor(row).kind === 'personal' ? postAuthor(row).id : undefined}>{who}</InlineProMemberName></span> : null}
      {onYourCourse(row) && row.course_name ? <span style={{ ...oneLine, marginTop: 3, fontSize: 11, color: A.AMBER }}>{row.course_name}</span> : null}
    </button>;
  });
  /* Q.1: the Quick hits heading has ONE home, rendered by both the loading and rows branches,
     so the heading seen while loading can never drift from the one seen once loaded. */
  const quickSection = (
    /* WS2 §2 — today's Quick hits rail, renamed Shorts, in the Rounds this week heading pattern. */
    <ShelfHeading
      eyebrow={t('amateur.watch.rail.shorts', 'Shorts')}
      title={t('amateur.watch.rail.shortsSub', 'Under three minutes')}
      /* BC.0: See all selects the Shorts chip in place; none once it is active. */
      seeAll={filter === 'quick' ? undefined : t('amateur.watch.seeAll', 'See all')}
      onSeeAll={filter === 'quick' ? undefined : selectShorts}
    />
  );

  /* BE.1 — the count is always true: while either read can still page it says how many are
     on screen; once both are exhausted the loaded length is the total. Brief 155 §3: the Shorts
     chip opens with the canonical heading, like every other chip. */
  const quickMorePending = clips.hasNextPage || videos.hasNextPage;
  const quickHeading = (
    <ForYouHeading eyebrow="Shorts" title="Under three minutes"
      count={quickRows.length > 0 ? pagedCount(quickRows.length, !!quickMorePending) : undefined} />
  );

  /* Brief 155 §3/§4 — Shorts, Long form and Search chip views: one heading, then rows, or an
     empty / no-results / failed block. For you keeps ShelfRetry and its own empty line. */
  const chipRows = searching ? quickRows.length + longRows.length : filter === 'quick' ? quickRows.length : longRows.length;
  const chipHead = searching
    ? <ForYouHeading eyebrow="Search" title={`Results for \u201c${search}\u201d`}
        count={chipRows > 0 ? pagedCount(chipRows, !!(clips.hasNextPage || videos.hasNextPage)) : undefined} />
    : filter === 'quick' ? quickHeading
    : filter === 'long' ? <ForYouHeading eyebrow={t('amateur.watch.rail.longForm', 'Long form')} title={t('amateur.watch.rail.longFormSub', 'Three minutes and over')}
        count={longRows.length > 0 ? pagedCount(longRows.length, !!videos.hasNextPage) : undefined} />
    : null;
  const chipFailed = chipRows === 0 && (searching ? (videos.isError || clips.isError) : filter === 'quick' ? clips.isError : videos.isError);
  const chipError = chipFailed ? <WatchEmpty {...FAILED} action={{ label: 'Try again', onPress: () => {
    if (searching || filter === 'quick') void clips.refetch();
    if (searching || filter !== 'quick') void videos.refetch();
  } }} /> : null;
  const chipEmpty = !settled || chipRows > 0 || chipFailed ? null
    : searching ? <WatchEmpty title={`No videos match \u201c${search}\u201d`} line={'Try a creator\u2019s name, a course or a word from the title.'} action={{ label: 'Clear search', onPress: () => setQuery('') }} />
    : filter === 'quick' ? <WatchEmpty title="No shorts yet" line="Videos under three minutes will show here." />
    : <WatchEmpty title="No long form yet" line="Videos of three minutes and over will show here." />;

  /* BRIEF 42 — FOR YOU. Order 1–10 then the end button; one appearance per video across
     Featured, Coaching, Long form, Following and Clubs and brands (earlier wins; Continue exempt). */
  const featuredIds = useMemo(() => (featured.data ?? []).slice(0, 5).map(r => r.post_id), [featured.data]);
  const coachingRows = coaching.data?.videos ?? [];
  const businessRows = businessRead.data?.videos ?? [];
  const cuts = useMemo(() => forYouCuts({ featuredIds, coaching: coachingRows, rows, viewerId: userId, businesses: businessRows }), [featuredIds, coachingRows, rows, userId, businessRows]);
  const cutPosts = useMemo(() => ({
    coaching: toFeedPosts(cuts.coaching), longForm: toFeedPosts(cuts.longForm), following: toFeedPosts(cuts.following), businesses: toFeedPosts(cuts.businesses),
  }), [cuts]);
  const coachingAll = useMemo(() => toFeedPosts(coachingRows), [coachingRows]);
  const businessAll = useMemo(() => toFeedPosts(businessRows), [businessRows]);
  const openCut = (key: keyof typeof cutPosts, index: number, kind: 'video' | 'clip' = 'video') => open(kind, cutPosts[key], cuts[key], index);
  const selectChip = (to: WatchFilter, kind: string) => {
    analyticsEvents.track('amateur_shelf_see_all', { kind, surface: 'watch' });
    setFilter(to);
    scrollPageToTop();
  };
  const coachingReady = !!coaching.data && coaching.data.coaches.length > 0;
  const coachingSection = coaching.isError ? null : !coaching.isFetched && !!userId ? <CoachingSkeleton /> : coachingReady ? (
    <div data-fy-section="coaching">
      <ForYouHeading eyebrow="Coaching" title="From the PGA pros" onSeeAll={() => selectChip('coaching', 'coaching')} />
      {cuts.coaching.length > 0 ? <FyRail label="coaching">{cuts.coaching.map((row, i) => <FyTile key={row.post_id} row={row} width={QH_W} height={QH_H} kind="coaching" onOpen={() => openCut('coaching', i, 'clip')} />)}</FyRail> : null}
      <CoachCards coaches={coaching.data!.coaches} />
    </div>
  ) : null;
  /* Brief 155 §3/§4: the Coaching chip opens like every chip; its error/empty blocks replace the old line. */
  const coachCount = coaching.data?.coaches.length ?? 0;
  const coachingHead = <ForYouHeading eyebrow="Coaching" title="From the PGA pros"
    count={coachingReady ? `${coachCount === 1 ? '1 coach' : `${coachCount} coaches`} \u00b7 ${videosTotal(coachingRows.length)}` : undefined} />;
  const coachingChip = coaching.isError ? <div data-fy-chip="coaching">{coachingHead}<WatchEmpty {...FAILED} action={{ label: 'Try again', onPress: () => void coaching.refetch() }} /></div>
    : !coaching.isFetched ? <><CoachingSkeleton /><GridShell inset={INSET} radius={12} /></>
    : coachingReady ? <div data-fy-chip="coaching">
      {coachingHead}
      <CoachCards coaches={coaching.data!.coaches} label={null} />
      {coachingRows.length > 0 ? <>
        <div className="watch-fy-sublabel">Their videos</div>
        <div className="watch-fy-grid" data-watch-grid="coaching">{coachingRows.map((row, i) => <FyTile key={row.post_id} row={row} width="100%" height={null} autoplay={false} kind="coaching" onOpen={() => open('clip', coachingAll, coachingRows, i)} />)}</div>
      </> : null}
    </div>
    : <div data-fy-chip="coaching">{coachingHead}<WatchEmpty title="No coaching yet" line="Videos from verified PGA coaches will show here." /></div>;
  const longFormSection = videos.isError && cuts.longForm.length === 0 ? null : cuts.longForm.length > 0 ? (
    <div data-fy-section="long">
      <ForYouHeading eyebrow={t('amateur.watch.rail.longForm', 'Long form')} title={t('amateur.watch.rail.longFormSub', 'Three minutes and over')} onSeeAll={() => selectChip('long', 'videos')} />
      <FyRail label="long">{cuts.longForm.map((row, i) => <FyWide key={row.post_id} row={row} width={286} kind="long" onOpen={() => openCut('longForm', i)} />)}</FyRail>
    </div>
  ) : loading ? <LongFormSkeleton /> : null;
  const shortsSection = quickRows.length > 0 ? <div data-fy-section="shorts">{quickSection}<QuickLayout grid={false}>{shortTiles(topQuickRows)}</QuickLayout></div>
    : clips.isError ? <ShelfRetry heading={t('amateur.watch.rail.shorts', 'Shorts')} label={t('amateur.stream.failed', 'This did not load.')} action={t('amateur.stream.retry', 'Try again')} onRetry={() => void clips.refetch()} />
    : loading ? <>{quickSection}<ShelfShell tileW={QH_W} tileH={QH_H} heading={false} /></> : null;
  const forYou = <div data-fy-page>
    <WatchFeaturedRailSlot userId={userId} onDepart={onDepart} featured={featured} />
    {continueRows.length > 0 ? <div data-fy-section="continue">
      <ForYouHeading eyebrow="Pick up where you left off" title={t('amateur.watch.rail.continue', 'Continue watching')} />
      <Rail label="continue">
        {continueRows.map((row, index) => (
          <button key={`cw:${row.post_id}`} type="button" data-watch-card="continue" onClick={() => open('continue', continuePosts, continueRows, index)} style={{ ...cardButton, width: CW_W }}>
            <Poster row={row} height={CW_H} posterH={360} radius={10} autoplay={false} progress={barFor(row)} />
            <span style={{ ...clamp2, marginTop: 7, fontSize: 12.5, fontWeight: 600, lineHeight: 1.32 }}>{videoTitle(row, t('amateur.watch.untitled', 'Untitled video'))}</span>
            <span style={{ marginTop: 4, fontSize: 11.5, fontWeight: 700, color: A.AMBER }}>{remainingLabel(row, saved?.get(row.post_id))}</span>
          </button>
        ))}
      </Rail>
    </div> : null}
    {coachingSection}
    {longFormSection}
    {shortsSection}
    {communityRail(members.slice(0, SHORTS_SHELF_COUNT))}
    {cuts.following.length > 0 ? <div data-fy-section="following">
      <ForYouHeading eyebrow="Your people" title="From golfers you follow" onSeeAll={() => open('clip', cutPosts.following, cuts.following, 0)} />
      <FyRail label="following">{cuts.following.map((row, i) => <FyTile key={row.post_id} row={row} width={124} height={200} kind="following" onOpen={() => openCut('following', i, 'clip')} />)}</FyRail>
    </div> : null}
    <CreatorSpotlight userId={userId} visitKey={visitKey} onDepart={onDepart} excludeIds={coaching.data?.coaches.map(c => c.coach.user_id)} />
    {businessRead.isError ? null : !businessRead.isFetched ? <BusinessesSkeleton /> : cuts.businesses.length > 0 ? <div data-fy-section="businesses">
      <ForYouHeading eyebrow="Clubs and brands" title="From clubs and brands" onSeeAll={() => open('clip', businessAll, businessRows, 0)} />
      <FyRail label="businesses">{cuts.businesses.map((row, i) => <FyTile key={row.post_id} row={row} width={QH_W} height={QH_H} kind="business" tick onOpen={() => openCut('businesses', i, 'clip')} />)}</FyRail>
      <BusinessCards businesses={businessRead.data!.businesses} />
    </div> : null}
    <CourseVideosShelf userId={userId} onDepart={onDepart} />
    {nothing ? <p style={{ margin: 0, padding: '30px 24px', textAlign: 'center', fontSize: 13.5, lineHeight: 1.5, color: A.MUTE }}>{t('amateur.watch.emptyFilter', 'Nothing here yet. Try another filter.')}</p> : null}
    <div className="watch-fy-end" data-fy-end>
      <button type="button" className="watch-fy-end-button" onClick={() => selectChip('long', 'videos_end')}>Browse all long form ›</button>
    </div>
  </div>;

  return (
    <div style={{ fontFamily: SANS }}>
      <ExploreTopControls
          query={query}
          onQuery={setQuery}
          placeholder={t('amateur.watch.searchPlaceholder', 'Search videos and creators')}
          options={chips}
          value={filter}
          onChange={(next) => {
            const to = next as WatchFilter;
            if (to !== filter) analyticsEvents.track('watch_chip_changed', { from: filter, to });
            setFilter(to);
          }}
          ariaLabel={t('amateur.watch.filters', 'Watch filters')}
      />

      {communityView ? <>
        <ForYouHeading eyebrow="Community" title="Moments from members"
          count={community.isFetched && !community.isError && communityItems.length > 0
            ? (communityItems.length === 1 ? 'Showing 1 photo or clip' : `Showing ${communityItems.length} photos and clips`) : undefined} />
        {community.isError ? <WatchEmpty {...FAILED} action={{ label: 'Try again', onPress: () => void community.refetch() }} />
          : !community.isFetched ? <div data-watch-grid-shell="community" className="explore-community-grid" aria-hidden>{Array.from({ length: 6 }, (_, i) => <div key={i} className="explore-community-square clb-shimmer-dark" />)}</div>
          : communityItems.length ? <div data-watch-grid="community" className="explore-community-grid">
            {communityItems.map((moment) => <div key={moment.key} data-community-item={moment.key} className="explore-community-item">
              <div className="explore-community-frame">
                <MomentTile moment={moment} radius={12} initialsSize={14} labelSize={11} labelInset={8} labelled={false} autoplay={false} onPress={() => openMoment(moment, communityItems)} />
                {moment.mediaType === 'video' ? <WatchDurationBadge seconds={moment.durationSeconds} /> : null}
              </div>
              <span className="explore-community-name"><InlineProMemberName businessId={moment.post?.actorType === 'business' ? moment.post.actorId : null} userId={moment.post?.actorType === 'personal' ? moment.post.userId : undefined}>{moment.post?.displayName || moment.post?.username}</InlineProMemberName></span>
              <span className="explore-community-course">{moment.courseName}</span>
            </div>)}
          </div> : <WatchEmpty title="No moments yet" line="Photos and clips from members will show here." />}
      </> : coachingView ? coachingChip : onAll ? forYou : chipError ? <>{chipHead}{chipError}</> : <>
          {chipHead}
          {/* K.2 — CONTINUE WATCHING: All only, only when something is part-watched. */}
          {continueRows.length > 0 ? (
            <>
              <Section title={t('amateur.watch.rail.continue', 'Continue watching')} />
              <Rail label="continue">
                {continueRows.map((row, index) => (
                  <button key={`cw:${row.post_id}`} type="button" data-watch-card="continue" onClick={() => open('continue', continuePosts, continueRows, index)} style={{ ...cardButton, width: CW_W }}>
                    <Poster row={row} height={CW_H} posterH={360} radius={10} autoplay={false} progress={barFor(row)} />
                    <span style={{ ...clamp2, marginTop: 7, fontSize: 12.5, fontWeight: 600, lineHeight: 1.32 }}>
                      {videoTitle(row, t('amateur.watch.untitled', 'Untitled video'))}
                    </span>
                    <span style={{ marginTop: 4, fontSize: 11.5, fontWeight: 700, color: A.AMBER }}>{remainingLabel(row, saved?.get(row.post_id))}</span>
                  </button>
                ))}
              </Rail>
            </>
          ) : null}

          {/* K.3 — QUICK HITS. The rail carries the GLASS duration badge, as every Poster always has. The grid carries the SOLID badge instead: at 3-column width a translucent badge over a bright poster is unreadable, and solid 62% black is legible whatever is behind it. An earlier version of this comment claimed the rail had no badge; it never matched the code. */}
          {quickRows.length > 0 && quickGrid ? (
            <>
              <div data-watch-grid="quick" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, alignItems: 'start', padding: '0 14px' }}>
                {quickRows.map((row, index) => {
                  const who = creatorName(row);
                  return (
                    <button key={`qh:${row.post_id}`} type="button" data-watch-card="quick" onClick={() => open('clip', quickPosts, quickRows, index)} style={{ ...cardButton, width: '100%', minWidth: 0 }}>
                      {/* N.2: no autoplay in a 3-across grid. */}
                      <Poster row={row} height={null} aspect="126 / 224" posterH={480} radius={12} autoplay={false} progress={barFor(row)} badge="solid" />
                      <span style={{ ...clamp2, marginTop: 7, fontSize: 12.5, fontWeight: 600, lineHeight: 1.32, minHeight: 'calc(12.5px * 1.32 * 2)' }}>
                        {videoTitle(row, t('amateur.watch.untitled', 'Untitled video'))}
                      </span>
                      {who ? <span data-watch-sub="creator" style={{ ...creatorLine, marginTop: 3, fontSize: 11.5, color: A.DIM }}><InlineProMemberName businessId={postAuthor(row).kind === 'business' ? postAuthor(row).id : null} userId={postAuthor(row).kind === 'personal' ? postAuthor(row).id : undefined}>{who}</InlineProMemberName></span> : null}
                      {onYourCourse(row) && row.course_name ? (
                        <span style={{ ...oneLine, marginTop: 3, fontSize: 11.5, color: A.AMBER }}>{row.course_name}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </>
          ) : quickRows.length > 0 ? (
            <>
              {quickSection}
              <QuickLayout grid={false}>
                {shortTiles(topQuickRows)}
              </QuickLayout>
            </>
          ) : loading && showsQuickHits(contentFilter) ? (
            /* P.1: the heading is static text, so it renders during loading exactly as it
               will once loaded — the skeleton then holds the tiles' place and nothing shifts.
               A settled chip with no rows renders no heading (falls to null below). */
            <>
              {quickGrid ? null : quickSection}
              {quickGrid ? <GridShell inset={INSET} radius={12} /> : <ShelfShell tileW={QH_W} tileH={QH_H} heading={false} />}
            </>
          ) : null}

          {/* K.4 — THE LONG-FORM COLUMN, with the community rail once after the third card. */}
          {longRows.length > 0 ? (
            <>
              {/* WS3 §4 — today's Watch column, renamed Long form, in Shorts' heading pattern. */}
              {/* WS3.1 — See all (mock wins): selects the Long form chip in place and scrolls
                  to the top of the feed; none once the chip is active, like Shorts. */}
              {/* Brief 155 §3: on the Long form chip the chip heading above names the section. */}
              {filter === 'long' && !searching ? null : <ShelfHeading
                eyebrow={t('amateur.watch.rail.longForm', 'Long form')}
                title={t('amateur.watch.rail.longFormSub', 'Three minutes and over')}
                seeAll={filter === 'long' ? undefined : t('amateur.watch.seeAll', 'See all')}
                onSeeAll={filter === 'long' ? undefined : () => {
                  analyticsEvents.track('amateur_shelf_see_all', { kind: 'videos', surface: 'watch' });
                  setFilter('long');
                  scrollPageToTop();
                }}
              />}
              {longRows.map((row, index) => {
                const p = saved?.get(row.post_id);
                const part = isPartWatched(row, p);
                return (
                  <div key={`lf:${row.post_id}`} style={{ marginBottom: 4 }}>
                    <VideoCard
                      row={row}
                      onPress={() => open('video', longPosts, longRows, index)}
                      courseChip={row.review_course_id && row.review_course_name
                        ? { name: shortCourseName(row.review_course_name), onPress: () => navigate(`/courses/${row.review_course_id}`) }
                        : null}
                      progress={barFor(row)}
                      reason={reasonLine({
                        partWatched: part,
                        remaining: remainingLabel(row, p),
                        courseName: row.course_name,
                        onYourCourse: onYourCourse(row),
                        fromFollowed: row.creator_relation === 'following' || row.creator_relation === 'friend',
                      })}
                      engagement={(() => {
                        /* longPosts[index] is 1:1 with longRows[index] (load-bearing). */
                        const post = longPosts[index] ?? null;
                        const like = getActiveLikeState(post);
                        return {
                          likeAvailable,
                          liked: like.isLiked,
                          likeCount: like.count,
                          own: !!userId && (row.post_user_id ?? row.actor_id) === userId,
                          onToggleLike: () => handleLike(post),
                          commentCount: Number(row.comment_count ?? 0),
                          onOpenComments: () => onOpenComments?.(row.post_id, { sourceReviewId: (row as { source_review_id?: string | null }).source_review_id ?? null }),
                        };
                      })()}
                    />
                  </div>
                );
              })}
            </>
          ) : null}

          {chipEmpty}
        </>}

      <div ref={sentinelRef} aria-hidden style={{ height: 1 }} />
    </div>
  );
}

export default WatchFeed;
