import { HoleInlineVideo } from '@/components/course-media-tab/HoleInlineVideo';
import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { holeMediaPoster } from '@/lib/courseMedia/holePhotoData';
import { addedMonthLabel } from '@/lib/courseMedia/addedMonth';
import { latestHoleRowsToFeedPosts, shortCoursePart } from '@/lib/courseMedia/memberShotPosts';
import { openWithOrigin } from '@/lib/openWithOrigin';
import { settled, useSectionReady } from './PageLoadGate';
import { useIsGuest } from '@/features/guest/useIsGuest';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import './coursesTab118.css';
import { RAIL_BLEED } from './format';
import { LATEST_HOLE_GAP } from './railTileHeights';
import { LatestHolesShell, LatestHoleSkeletonCard } from './sectionShells';
import { dedupeRailRows, useRailPagination } from './useRailPagination';
import { LATEST_HOLE_W, LATEST_HOLE_H } from './railTileHeights';
import './latestHoles.css';
import { sizedImageSrc } from '@/utils/imageSrc';
import { COURSE_PLACES } from '@/lib/courseMedia/places';
import { placeShotLabel } from '@/lib/courseMedia/placeShotLabel';

const OTHER_PLACE = COURSE_PLACES[COURSE_PLACES.length - 1];

/** The RPC owns newest-first ordering, up to two shots per course and public eligibility.
 * Cursor pages have no total cap; created_at/id belong to the last raw row, not the deduped cards.
 * The gam_rpc/name prefix preserves AdminHoleTagging predicate invalidation.
 * First-page readiness/minimum are independent of later fetches; fullscreen freezes pagination
 * and receives a snapshot of every loaded row at the moment of the tap.
 * Credit shows the month the member added the shot to clbhouz (added_at), never its EXIF capture date; in-view video tiles play muted and looping through HoleInlineVideo in the rail-own "courses-latest-holes" autoplay group (up to two at a time).
 * Geometry is shared with the loading shell, not PhotoFigureCard.
 * BRIEF_CANONICAL_VIEWER_FOR_MEMBER_SHOTS §2: a tap opens the CANONICAL
 * full-screen viewer (FullscreenFeedOverlay via openWithOrigin, readOnly)
 * over EVERY ready card on the rail in RPC order, without another network read,
 * one full-screen page per shot, vertical like the Clubhouse feed, landing on the
 * tapped shot. The ?tab=media&hole=&shot= deep link in CourseMediaTabNew is
 * unchanged.
 * Brief 222 §3 (Latest shots): the rail reads get_latest_course_shots, which returns
 * get_latest_hole_media's columns plus kind and place, hole and place shots together under
 * the same cursor and the same two-per-course rule. A hole card is unchanged; a place card
 * holds a glass chip top-right (Brief 223: the place's own COURSE_PLACES icon at the text's
 * size, then its name), built like the video chip, and opens in the viewer as a place shot, never as hole 0. The gate id,
 * the three-card rule, autoplay and openedFrom keep their Latest holes values.
 */
export { LATEST_HOLE_W, LATEST_HOLE_H };
export const LATEST_HOLE_PAGE_SIZE = 20;
export const LATEST_SHOTS_RPC = 'get_latest_course_shots';
const holesViewerOpen = () => useFullscreenFeedStore.getState().isOpen;

export interface LatestHoleMedia {
  id: string;
  course_id: string;
  course_name: string;
  /** Null on a place shot. */
  hole_no: number | null;
  /** 'hole' | 'place'; absent reads as a hole. */
  kind?: string | null;
  /** The place id on a place shot; null for holes. */
  place?: string | null;
  media_type: 'image' | 'video';
  media_url: string;
  poster_url: string | null;
  stream_id: string | null;
  duration_seconds: number | null;
  exif_captured_at: string | null;
  added_at: string;
  created_at: string;
  member_id: string;
  member_name: string | null;
  member_avatar_url: string | null;
  par: number | null;
  yards: number | null;
}

/** H1 owns only the rail tile: corner figure, two local scrims and short name.
 * shortCoursePart is shared with the viewer; no duplicate shortening or reads. */
function LatestHoleCard({ row, onOpen }: {
  row: LatestHoleMedia;
  onOpen: (row: LatestHoleMedia) => void;
}) {
  const credit = [row.member_name, addedMonthLabel(row.added_at)].filter(Boolean).join(' · ');
  const seconds = Math.round(row.duration_seconds ?? 0);
  const duration = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const courseName = shortCoursePart(row.course_name);
  const isPlace = row.kind === 'place';
  const placeName = placeShotLabel(row.place);
  const PlaceIcon = (COURSE_PLACES.find(entry => entry.id === row.place) ?? OTHER_PLACE).icon;
  const aria = (isPlace ? [placeName, courseName, credit] : [`Hole ${row.hole_no}`, courseName,
    row.par != null ? `Par ${row.par}` : null,
    row.yards != null ? `${row.yards} yards` : null, credit]).filter(Boolean).join(', ');
  return (
    <button type="button" className="latest-hole-card" aria-label={aria}
      style={{ width: LATEST_HOLE_W, height: LATEST_HOLE_H, background: A.PANEL, opacity: 1, isolation: 'isolate' }}
      onClick={() => onOpen(row)}>
      <div className="latest-hole-media" style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
      {row.media_type === 'video'
        ? <HoleInlineVideo media={row} alt="" fit="cover" autoplayGroup="courses-latest-holes" maxPlaying={2} active />
        : <img src={sizedImageSrc(row.media_url, LATEST_HOLE_W)} alt="" loading="lazy" decoding="async" onError={event => { event.currentTarget.hidden = true; }} />}
      </div>
      <div className="latest-hole-scrim latest-hole-bottom" style={{ background: 'var(--latest-hole-bottom-scrim)', zIndex: 1 }} />
      <div className="latest-hole-scrim latest-hole-corner" style={{ background: 'var(--latest-hole-corner-scrim)', zIndex: 1 }} />
      {isPlace ? <span className="glass-chip latest-hole-place" data-shot-place={row.place ?? 'other'} data-with-video={row.media_type === 'video' ? '' : undefined} style={{ zIndex: 2 }}>
        <PlaceIcon size={12} strokeWidth={2.4} color="#FFFFFF" aria-hidden="true" />
        <span>{placeName.toUpperCase()}</span>
      </span> : <div className="latest-hole-figure" style={{ zIndex: 2 }}>
        <div className="latest-hole-number">{row.hole_no}</div>
        {row.par != null && <div className="latest-hole-label">PAR {row.par}{row.yards != null && <>{' \u00B7 '}{row.yards} YDS</>}</div>}
      </div>}
      <div className="latest-hole-name" style={{ zIndex: 2 }}>
        <div className="latest-hole-course">{courseName}</div>
        {credit && <div className="latest-hole-credit">{credit}</div>}
      </div>
      {row.media_type === 'video' && <span className="glass-chip latest-hole-video" style={{ zIndex: 2 }}>
        <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" /></svg>
        {duration}
      </span>}
    </button>
  );
}

export function LatestHolesSection() {
  const viewerOpen = useFullscreenFeedStore(state => state.isOpen);
  // Guests read this exactly as members do; the guest flag stays in the key.
  const isGuest = useIsGuest();
  const { user, loading: sessionLoading } = useSupabaseSession();
  const { data, isLoading, isFetched, isError, hasNextPage, isFetching, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ['gam_rpc', LATEST_SHOTS_RPC, 'infinite', user?.id, isGuest],
    initialPageParam: undefined as { at: string; id: string } | undefined,
    queryFn: async ({ pageParam }) => {
      const args = { p_limit: LATEST_HOLE_PAGE_SIZE, ...(pageParam ? { p_before_at: pageParam.at, p_before_id: pageParam.id } : {}) };
      // RPC cursor arguments are already deployed; generated client types may lag that contract.
      const { data, error } = await (supabase.rpc as unknown as (name: string, args: Record<string, unknown>) => Promise<{ data: LatestHoleMedia[] | null; error: unknown }>)(LATEST_SHOTS_RPC, args);
      if (error) throw error;
      return data ?? [];
    },
    getNextPageParam: page => {
      const last = page[page.length - 1];
      return page.length < LATEST_HOLE_PAGE_SIZE || !last ? undefined : { at: last.created_at, id: last.id };
    },
    staleTime: 60_000,
    enabled: !viewerOpen,
  });
  const rows = useMemo(() => dedupeRailRows(data?.pages ?? [], row => row.id), [data]);
  const ready = !sessionLoading && settled({ isFetched, isError });
  // BRIEF_LATEST_HOLES_OPTION_A §D: the tile no longer carries a Plays pill, so the
  // ranks read that fed it is gone. The gate settles on the rail's own read alone —
  // a clause left waiting on a read that never fires would hold the page open.
  useSectionReady('latestHoles', ready);
  const visible = ready && !isLoading && !isError && (data?.pages[0]?.length ?? 0) >= 3;
  const { railRef, sentinelRef } = useRailPagination({ hasNextPage, isFetching, fetchNextPage, cardWidth: LATEST_HOLE_W, pageCount: data?.pages.length ?? 0, visible, blocked: viewerOpen, isBlocked: holesViewerOpen });
  const posts = useMemo(() => latestHoleRowsToFeedPosts(rows), [rows]);
  const onOpen = (tapped: LatestHoleMedia) => {
    openWithOrigin({
      posts,
      index: Math.max(0, posts.findIndex(post => post.mediaItems[0]?.id === tapped.id)),
      originEl: null,
      posterUrl: tapped.media_type === 'video' ? holeMediaPoster(tapped) : tapped.media_url,
      mediaId: tapped.id,
      openedFrom: 'courses-latest-holes',
      options: { syntheticPosts: true },
    });
  };

  if (!ready || isLoading) return <LatestHolesShell />;
  if (!visible) return null;
  return <section className="ct118-section">
    <Head86 kicker="Through members’ eyes" title="Latest shots" />
    <div ref={railRef} className="scrollbar-hide" style={{ ...RAIL_BLEED, marginLeft: 0, marginRight: 0, gap: LATEST_HOLE_GAP, marginTop: 14, willChange: 'transform' }}>
      {rows.map(row => <LatestHoleCard key={row.id} row={row} onOpen={onOpen} />)}
      {isFetchingNextPage && <LatestHoleSkeletonCard />}
      {hasNextPage && <div ref={sentinelRef} aria-hidden style={{ width: 1, flex: 'none', alignSelf: 'stretch' }} />}
    </div>
  </section>;
}
