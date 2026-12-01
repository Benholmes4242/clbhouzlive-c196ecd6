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
import { cardSummary, isNewRing, pickCardBackground, railShowsSeeAll, roundsLately, toParText, type RailPlan, type SeenMap } from './playedRings';
import type { PlayedCourse } from './usePlayedRounds';
import { GLASS, MemberFace, PLAYED_SCRIM, PlayedHead } from './playedParts';
import type { CourseGroup } from './WhoPlayingSection';
import { railTileWidth } from './railTileHeights';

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
const nameStyle: React.CSSProperties = { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', fontSize: 14, fontWeight: 700, lineHeight: 1.15, marginBottom: 6 };
const ell: React.CSSProperties = { minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
const MUTED = 'rgba(255,255,255,.7)';

/** Golfers named on the card: shown round golfers, else the reviewer, else up to three posters. */
export function namedOnCard(group: CourseGroup): string[] {
  const lead = cardSummary(group).lead;
  if (lead === 'rounds') return roundsLately(group.rows, 2).map((r) => r.user_id);
  if (lead === 'review') return group.reviews[0]?.user_id ? [group.reviews[0].user_id] : [];
  return group.faces.slice(0, 3).map((f) => f.userId);
}

export function PlayedCard({ group, course, onOpen, autoplayGroup, isNew }: { group: CourseGroup; course: PlayedCourse; onOpen: () => void; autoplayGroup: string; isNew: boolean }) {
  const { user } = useSupabaseSession();
  const [ref, near] = useNearViewport<HTMLButtonElement>();
  const summary = cardSummary(group);
  const named = namedOnCard(group);
  const rows = useCardMediaRows(course.id, user?.id ?? null, near).data;
  const media = useMemo(() => (rows ? pickCardBackground(rows, new Set(named), windowStartIso()) : null), [rows, named.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const review = summary.lead === 'review' ? group.reviews[0] : null;
  const reviewer = review ? group.faces.find((f) => f.userId === review.user_id) ?? null : null;
  return (
    <button ref={ref} type="button" data-rail-card="played" data-rail-course={course.id} data-card-lead={summary.lead} onClick={onOpen} style={{ ...cardStyle, width: media ? railTileWidth(media.width, media.height) : RAIL_CARD_W }}>
      <CourseImageFallback flatWhenEmpty courseId={course.id} courseName={course.name} imageUrl={course.imageUrl} style={{ position: 'absolute', inset: 0, ...(media ? null : { filter: STOCK_FILTER }) }} />
        {media ? (
          <span data-rail-media={media.media_type} style={{ position: 'absolute', inset: 0 }}>
            {media.media_type === 'video'
              ? <HoleInlineVideo media={media} alt="" fit="cover" autoplayGroup={autoplayGroup} maxPlaying={2} active />
              : <img src={media.media_url} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.hidden = true; }} />}
          </span>
        ) : null}
        <span style={{ ...LAYER, position: 'absolute', inset: 0, background: PLAYED_SCRIM }} />
        {isNew ? <span data-rail-new="" style={{ ...LAYER, ...NEW_TAG_STYLE }}>NEW</span> : null}
        <span data-rail-count="" style={{ ...glassTop, fontSize: 10, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#FFFFFF' }}>{summary.chip}</span>
        <span style={bottom}>
          <b style={nameStyle}>{shortCoursePart(course.name)}</b>
          {summary.lead === 'rounds' ? roundsLately(group.rows, 2).map((r) => {
            const par = r.gross_score != null ? toParText(r.gross_score, r.course_par) : null;
            return (
              <span key={r.whs_score_id} data-card-round="" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontSize: 11, fontWeight: 600, lineHeight: '16px' }}>
                <MemberFace face={{ userId: r.user_id, photo: r.profile_photo_url, name: r.display_name }} size={16} />
                <span style={{ ...ell, flex: 1 }}><InlineProMemberName userId={r.user_id}>{r.display_name ?? ''}</InlineProMemberName></span>
                {r.gross_score != null ? <b style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{r.gross_score}</b> : null}
                <span data-to-par="" style={{ flex: 'none', width: 24, textAlign: 'right', fontSize: 10, fontWeight: 700, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{par ?? ''}</span>
              </span>
            );
          }) : null}
          {review ? (
            <>
              {review.rating != null ? (
                <span data-card-rating="" style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                  <b style={{ fontSize: 22, fontWeight: 700, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{formatRatingValue(Number(review.rating))}</b>
                  <span style={{ fontSize: 11, color: MUTED }}>/10</span>
                </span>
              ) : null}
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontSize: 11, fontWeight: 600, lineHeight: '16px' }}>
                <MemberFace face={reviewer ?? { userId: review.user_id ?? '', photo: null, name: null }} size={16} />
                <span style={{ ...ell, flex: 1 }}>{review.user_id ? <InlineProMemberName userId={review.user_id}>{reviewer?.name ?? ''}</InlineProMemberName> : null}</span>
              </span>
              {review.review ? <span data-card-quote="" style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', marginTop: 5, fontSize: 10.5, lineHeight: 1.35, color: 'rgba(255,255,255,.85)' }}>{review.review}</span> : null}
            </>
          ) : null}
          {summary.lead === 'posts' ? (
            <>
              <ActivityStat courseId={course.id} />
              {group.faces.length ? (
                <span data-card-posters="" style={{ display: 'flex', marginTop: 6 }}>
                  {group.faces.slice(0, 3).map((f, i) => <span key={f.userId} style={{ marginLeft: i ? -4 : 0, display: 'flex' }}><MemberFace face={f} size={16} /></span>)}
                </span>
              ) : null}
            </>
          ) : null}
          {summary.footer ? <span data-card-footer="" style={{ display: 'block', marginTop: 6, fontSize: 10, color: MUTED, ...ell }}>{summary.footer}</span> : null}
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
  return text ? <span data-activity-stat="" style={{ display: 'block', fontSize: 11, fontWeight: 600, lineHeight: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text}</span> : null;
}

export function RegionRails({ rails, groups, courseMap, onOpen, seen }: {
  rails: RailPlan[]; groups: CourseGroup[]; courseMap: Map<string, PlayedCourse> | undefined; onOpen: (courseId: string) => void;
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
        <div key={rail.key} data-region-rail={rail.kind} style={{ paddingTop: RAIL_HEAD_TOP }}>
          <PlayedHead kicker={rail.kicker} title={rail.title} right={railShowsSeeAll(rail) ? (
            <button type="button" data-rail-see-all="" onClick={() => seeAll(rail)}
              style={{ flex: 'none', background: 'none', border: 0, padding: 0, fontSize: 12, fontWeight: 600, lineHeight: '25px', color: A.MUTE, cursor: 'pointer' }}>See all {'\u203A'}</button>
          ) : null} />
          <div className="scrollbar-hide" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', marginTop: RAIL_ROW_TOP, padding: '0 16px' }}>
            {rail.courseIds.map((id) => {
              const g = byGroup.get(id); const c = courseMap.get(id);
              return g && c ? <PlayedCard key={id} group={g} course={c} isNew={seen !== undefined && isNewRing(g, seen)} onOpen={() => onOpen(id)} autoplayGroup={`courses-region-${rail.key}`} /> : null;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
