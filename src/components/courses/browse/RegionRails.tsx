import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * Region rails under the tile (BRIEF_WHATS_BEEN_PLAYED §4, signed-off
 * region-rails mock, revised by BRIEF_WHATS_BEEN_PLAYED_V3: home nation, one
 * rest-of-grouping rail, Abroad; no top-ups). Rail plans come from playedRings.buildRails. Since BRIEF_WHATS_BEEN_PLAYED_V2 rails hold every active
 * course outside the first tab, so a course may sit in a tab and a rail. Since
 * BRIEF_WHATS_BEEN_PLAYED_V4 §4 a card opens that course's tile in a sheet
 * (onOpen, owned by WhoPlayingSection) and never navigates itself; "See all ›" opens section 08 on the Played board scoped to the
 * nation, the way ByRegionSection's tiles write the country param.
 */
import { useSearchParams } from 'react-router-dom';
import { useMemo } from 'react';
import type React from 'react';
import { HoleInlineVideo } from '@/components/course-media-tab/HoleInlineVideo';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useCardMediaRows, useNearViewport } from './useNewestCourseMedia';
import { windowStartIso } from './usePlayedRounds';
import { formatRatingValue } from '@/utils/formatters';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { useCourseMediaCounts } from '@/hooks/useCourseMediaCounts';
import { shortCoursePart } from '@/lib/courseMedia/memberShotPosts';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { ALL_COURSES_ANCHOR } from './ByRegionSection';
import { fmtCount } from './format';
import { cardSummary, isNewRing, pickCardBackground, playedCardLocation, railShowsSeeAll, roundsLately, toParText, type RailPlan, type SeenMap } from './playedRings';
import type { PlayedCourse } from './usePlayedRounds';
import { GLASS, MemberFace, PLAYED_SCRIM, PlayedHead } from './playedParts';
import type { CourseGroup } from './WhoPlayingSection';
import { railTileWidth, RAIL_TILE_W_WIDE } from './railTileHeights';
import { sizedImageSrc } from '@/utils/imageSrc';

export const RAIL_CARD_W = 156;
export const RAIL_CARD_H = 216;
/** Brief 78: rail heads sit 26px apart; each rail scrolls 14px below its head. */
export const RAIL_HEAD_TOP = 26;
export const RAIL_ROW_TOP = 14;
/** Brief 78 §3 NEW tag: dark glass, amber letters (the HARDEST tag's look); never solid amber. */
export const NEW_TAG_STYLE: React.CSSProperties = { position: 'absolute', top: 10, left: 8, padding: '3px 6px', borderRadius: 6, background: 'rgba(10,10,12,.6)', color: A.AMBER, fontSize: 8, fontWeight: 700, letterSpacing: '.1em', lineHeight: '10px' };
/** §4 step 4: the course's own image is drawn muted. */
export const STOCK_FILTER = 'saturate(.75) brightness(.85)';

const LAYER: React.CSSProperties = { transform: 'translateZ(0)' };
const glassTop: React.CSSProperties = { ...GLASS, ...LAYER, position: 'absolute', top: 8, right: 8, padding: '3px 7px', borderRadius: 7, lineHeight: '12px' };
const cardStyle: React.CSSProperties = { flex: 'none', width: RAIL_CARD_W, height: RAIL_CARD_H, borderRadius: 16, overflow: 'hidden', position: 'relative', padding: 0, border: 0, cursor: 'pointer', textAlign: 'left', color: '#FFFFFF', background: 'none' };
const bottom: React.CSSProperties = { ...LAYER, position: 'absolute', left: 10, right: 10, bottom: 10, display: 'block' };
/** Brief 79A: ONE latest golfer owns each card's row and preferred media. */
export function namedOnCard(group: CourseGroup): string[] {
  const lead = cardSummary(group).lead;
  if (lead === 'rounds') return roundsLately(group.rows, 1).map((r) => r.user_id);
  if (lead === 'review') return group.reviews[0]?.user_id ? [group.reviews[0].user_id] : [];
  return group.faces.slice(0, 1).map((f) => f.userId);
}

/** Stage 5: only the displayed activity/owner refreshes this course's cached
 * media rows. Undisplayed activity, counts, pill changes and seen writes do
 * not invalidate selection; pickCardBackground remains the source-order owner. */
export function cardActivityIdentity(group: CourseGroup): string {
  const lead = cardSummary(group).lead;
  if (lead === 'rounds') {
    const r = roundsLately(group.rows, 1)[0];
    return JSON.stringify([lead, r?.whs_score_id, r?.user_id, r?.play_date]);
  }
  if (lead === 'review') {
    const r = group.reviews[0];
    return JSON.stringify([lead, r?.id, r?.user_id, r?.created_at]);
  }
  return JSON.stringify([lead, group.latestKey, group.faces[0]?.userId, group.latestDate]);
}

export function PlayedCard({ group, course, onOpen, autoplayGroup, isNew, homeCountry }: { group: CourseGroup; course: PlayedCourse; onOpen: () => void; autoplayGroup: string; isNew: boolean; homeCountry?: string | null }) {
  const { user } = useSupabaseSession();
  const [ref, near] = useNearViewport<HTMLButtonElement>();
  const summary = cardSummary(group);
  const named = namedOnCard(group);
  const rows = useCardMediaRows(course.id, user?.id ?? null, near, cardActivityIdentity(group)).data;
  const media = useMemo(() => (rows ? pickCardBackground(rows, new Set(named), windowStartIso()) : null), [rows, named.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const review = summary.lead === 'review' ? group.reviews[0] : null;
  const reviewer = review ? group.faces.find((f) => f.userId === review.user_id) ?? null : null;
  const round = summary.lead === 'rounds' ? roundsLately(group.rows, 1)[0] : null;
  const golfer = round ? { userId: round.user_id, photo: round.profile_photo_url, name: round.display_name }
    : review ? reviewer ?? { userId: review.user_id ?? '', photo: null, name: null } : group.faces[0];
  const cardWidth = media ? railTileWidth(media.width, media.height) : RAIL_CARD_W;
  /** Brief 80A: portrait (non-wide) review cards move the rating to its own line. */
  const wide = cardWidth === RAIL_TILE_W_WIDE;
  const par = round?.gross_score != null ? toParText(round.gross_score, round.course_par) : null;
  return (
    <button ref={ref} type="button" data-rail-card="played" data-rail-course={course.id} data-card-lead={summary.lead} onClick={onOpen} style={{ ...cardStyle, width: cardWidth }}>
      <CourseImageFallback flatWhenEmpty courseId={course.id} courseName={course.name} imageUrl={course.imageUrl} cssWidth={cardWidth} style={{ position: 'absolute', inset: 0, ...(media ? null : { filter: STOCK_FILTER }) }} />
        {media ? (
          <span data-rail-media={media.media_type} style={{ position: 'absolute', inset: 0 }}>
            {media.media_type === 'video'
              ? <HoleInlineVideo media={media} alt="" fit="cover" autoplayGroup={autoplayGroup} maxPlaying={2} active />
              : <img src={sizedImageSrc(media.media_url, cardWidth)} alt="" loading="lazy" decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.hidden = true; }} />}
          </span>
        ) : null}
        <span style={{ ...LAYER, position: 'absolute', inset: 0, background: PLAYED_SCRIM }} />
        {isNew ? <span data-rail-new="" style={{ ...LAYER, ...NEW_TAG_STYLE }}>NEW</span> : null}
        <span data-rail-count="" style={{ ...glassTop, fontSize: 10, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#FFFFFF' }}>{summary.chip}</span>
        <span style={bottom}>
          <b data-card-name="" className="played79-name">{shortCoursePart(course.name)?.trim() || course.name.trim() || 'Course'}</b>
          <span data-card-location="" className="played79-location">{playedCardLocation(course, homeCountry)}</span>
          {golfer ? <span data-card-golfer="" className="played79-who">
            <MemberFace face={golfer} size={16} />
            <span className="played79-member"><InlineProMemberName userId={golfer.userId}>{golfer.name ?? ''}</InlineProMemberName></span>
            {review?.rating != null && wide ? <span data-card-rating="" className="played79-rating"><b>{formatRatingValue(Number(review.rating))}</b>/10</span> : null}
          </span> : null}
          {review?.rating != null && !wide ? <span data-card-rating="" data-card-rated-line="" className="played80-rated">Rated<b>{formatRatingValue(Number(review.rating))}</b><i>/10</i></span> : null}
          {round ? <span data-card-round="" className="played79-latest">Latest round{round.gross_score != null ? <b>{round.gross_score}</b> : null}{par ? <em data-to-par="">{par}</em> : null}</span> : null}
          {summary.lead === 'posts' ? <ActivityStat courseId={course.id} /> : null}
        </span>
    </button>
  );
}

/** §3 "{v} video(s) & {p} photo(s)"; either part drops at 0, both 0 → nothing. */
export function mediaLine(videos: number, photos: number): string | null {
  const v = videos > 0 ? `${fmtCount(videos)} ${videos === 1 ? 'video' : 'videos'}` : null;
  const p = photos > 0 ? `${fmtCount(photos)} ${photos === 1 ? 'photo' : 'photos'}` : null;
  return v && p ? `${v} & ${p}` : v ?? p;
}

/** Posts or reviews, no round: the course's media counts (get_course_media_counts). */
function ActivityStat({ courseId }: { courseId: string }) {
  const counts = useCourseMediaCounts(courseId);
  const text = mediaLine(counts.data?.videos ?? 0, counts.data?.photos ?? 0);
  return text ? <span data-activity-stat="" className="played79-latest">{text}</span> : null;
}

export function RegionRails({ rails, groups, courseMap, onOpen, seen, homeCountry, hideFeaturedHeading = false }: {
  rails: RailPlan[]; groups: CourseGroup[]; courseMap: Map<string, PlayedCourse> | undefined; onOpen: (courseId: string) => void;
  homeCountry?: string | null;
  /** Brief 79A: the section's own head already labels its top rail. */
  hideFeaturedHeading?: boolean;
  /** Live seen map: NEW drops the moment a sheet opens (order comes from the load snapshot). */
  seen?: SeenMap | null;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  if (!rails.length || !courseMap) return null;
  const byGroup = new Map(groups.map((g) => [g.courseId, g]));
  const seeAll = (rail: RailPlan) => {
    const params = new URLSearchParams(searchParams);
    if (rail.kind === 'county' && rail.region) {
      // As ByRegionSection: country when known, then the region.
      if (rail.nations[0]) params.set('country', rail.nations[0]); else params.delete('country');
      params.set('region', rail.region);
    } else {
      params.set('country', rail.nations[0]);
      params.delete('region');
    }
    params.set('lens', 'played');
    setSearchParams(params, { replace: true });
    requestAnimationFrame(() => document.getElementById(ALL_COURSES_ANCHOR)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  return (
    <div data-region-rails="">
      {rails.map((rail) => (
        <div key={rail.key} data-region-rail={rail.kind} style={{ paddingTop: hideFeaturedHeading && rail.kind === 'featured' ? 0 : RAIL_HEAD_TOP }}>
          {hideFeaturedHeading && rail.kind === 'featured' ? null : <PlayedHead kicker={rail.kicker} title={rail.title} right={railShowsSeeAll(rail) ? (
            <button type="button" data-rail-see-all="" onClick={() => seeAll(rail)}
              style={{ flex: 'none', background: 'none', border: 0, padding: 0, fontSize: 12, fontWeight: 600, lineHeight: '25px', color: A.MUTE, cursor: 'pointer' }}>See all {'\u203A'}</button>
          ) : null} />}
          <div className="scrollbar-hide" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', marginTop: RAIL_ROW_TOP, padding: '0 16px' }}>
            {rail.courseIds.map((id) => {
              const g = byGroup.get(id); const c = courseMap.get(id);
              return g && c ? <PlayedCard key={id} group={g} course={c} homeCountry={homeCountry} isNew={seen !== undefined && isNewRing(g, seen)} onOpen={() => onOpen(id)} autoplayGroup={`courses-region-${rail.key}`} /> : null;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
