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
import type React from 'react';
import { HoleInlineVideo } from '@/components/course-media-tab/HoleInlineVideo';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useNearViewport, useNewestCourseMedia } from './useNewestCourseMedia';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { useCourseMediaCounts } from '@/hooks/useCourseMediaCounts';
import { shortCoursePart } from '@/lib/courseMedia/memberShotPosts';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { ALL_COURSES_ANCHOR } from './ByRegionSection';
import { fmtCount } from './format';
import { bestLately, railShowsSeeAll, type RailPlan } from './playedRings';
import type { PlayedCourse } from './usePlayedRounds';
import { GLASS, MemberFace, PLAYED_SCRIM, PlayedHead } from './playedParts';
import type { CourseGroup } from './WhoPlayingSection';
import { railTileWidth } from './railTileHeights';

export const RAIL_CARD_W = 156;
export const RAIL_CARD_H = 216;
export const RAILS_TOP = 30;
export const RAIL_GAP_Y = 30;

const LAYER: React.CSSProperties = { transform: 'translateZ(0)' };
const glassTop: React.CSSProperties = { ...GLASS, ...LAYER, position: 'absolute', top: 8, right: 8, padding: '3px 7px', borderRadius: 7, lineHeight: '12px' };
const cardStyle: React.CSSProperties = { flex: 'none', width: RAIL_CARD_W, height: RAIL_CARD_H, borderRadius: 16, overflow: 'hidden', position: 'relative', padding: 0, border: 0, cursor: 'pointer', textAlign: 'left', color: '#FFFFFF', background: 'none' };
const bottom: React.CSSProperties = { ...LAYER, position: 'absolute', left: 10, right: 10, bottom: 10 };
const nameStyle: React.CSSProperties = { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', fontSize: 14, fontWeight: 700, lineHeight: 1.15 };
const countyStyle: React.CSSProperties = { display: 'block', marginTop: 2, fontSize: 10.5, color: 'rgba(255,255,255,.75)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

function PlayedCard({ group, course, onOpen, autoplayGroup }: { group: CourseGroup; course: PlayedCourse; onOpen: () => void; autoplayGroup: string }) {
  const best = bestLately(group.rows, 1)[0] ?? null;
  const { user } = useSupabaseSession();
  const [ref, near] = useNearViewport<HTMLButtonElement>();
  // §1: newest member media over the course image; the fallback stays drawn beneath while pending or absent.
  const media = useNewestCourseMedia(course.id, user?.id ?? null, near).data ?? null;
  return (
    <button ref={ref} type="button" data-rail-card="played" onClick={onOpen} style={{ ...cardStyle, width: media ? railTileWidth(media.width, media.height) : RAIL_CARD_W }}>
      <CourseImageFallback flatWhenEmpty courseId={course.id} courseName={course.name} imageUrl={course.imageUrl} style={{ position: 'absolute', inset: 0 }}>
        {media ? (
          <span data-rail-media={media.media_type} style={{ position: 'absolute', inset: 0 }}>
            {media.media_type === 'video'
              ? <HoleInlineVideo media={media} alt="" fit="cover" autoplayGroup={autoplayGroup} maxPlaying={2} active />
              : <img src={media.media_url} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.hidden = true; }} />}
          </span>
        ) : null}
        <span style={{ ...LAYER, position: 'absolute', inset: 0, background: PLAYED_SCRIM }} />
        <span data-rail-count="" style={{ ...glassTop, fontSize: 10, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#FFFFFF' }}>{fmtCount(group.activity)}</span>
        <span style={bottom}>
          <b style={nameStyle}>{shortCoursePart(course.name)}</b>
          {course.region ? <span style={countyStyle}>{course.region}</span> : null}
          {best ? (
            <>
              <span data-best-golfer="" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 7, fontSize: 11, fontWeight: 600, lineHeight: '16px', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                <MemberFace face={{ userId: best.user_id, photo: best.profile_photo_url, name: best.display_name }} size={16} />
                <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}><InlineProMemberName userId={best.user_id}>{best.display_name ?? ''}</InlineProMemberName></span>
              </span>
              <span data-played-stat="" style={{ display: 'block', marginTop: 3, fontSize: 10.5, color: 'rgba(255,255,255,.85)', whiteSpace: 'nowrap' }}>
                Best round <b data-best-gross="" style={{ color: '#FFFFFF', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{best.gross_score}</b>
              </span>
            </>
          ) : group.rows.length === 0 ? <ActivityStat courseId={course.id} /> : null}
        </span>
      </CourseImageFallback>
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
  return text ? <span data-activity-stat="" style={{ display: 'block', marginTop: 7, fontSize: 10.5, color: 'rgba(255,255,255,.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text}</span> : null;
}

export function RegionRails({ rails, groups, courseMap, onOpen }: {
  rails: RailPlan[]; groups: CourseGroup[]; courseMap: Map<string, PlayedCourse> | undefined; onOpen: (courseId: string) => void;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  if (!rails.length || !courseMap) return null;
  const byGroup = new Map(groups.map((g) => [g.courseId, g]));
  const seeAll = (nation: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('country', nation);
    params.delete('region');
    params.set('lens', 'played');
    setSearchParams(params, { replace: true });
    requestAnimationFrame(() => document.getElementById(ALL_COURSES_ANCHOR)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  return (
    <div data-region-rails="" style={{ marginTop: RAILS_TOP, display: 'flex', flexDirection: 'column', gap: RAIL_GAP_Y }}>
      {rails.map((rail) => (
        <div key={rail.key} data-region-rail={rail.kind}>
          <PlayedHead kicker={rail.kicker} title={rail.title} right={railShowsSeeAll(rail) ? (
            <button type="button" data-rail-see-all="" onClick={() => seeAll(rail.nations[0])}
              style={{ flex: 'none', background: 'none', border: 0, padding: 0, fontSize: 12, fontWeight: 600, lineHeight: '25px', color: A.MUTE, cursor: 'pointer' }}>See all {'\u203A'}</button>
          ) : null} />
          <div className="scrollbar-hide" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', marginTop: 12, padding: '0 16px' }}>
            {rail.courseIds.map((id) => {
              const g = byGroup.get(id); const c = courseMap.get(id);
              return g && c ? <PlayedCard key={id} group={g} course={c} onOpen={() => onOpen(id)} autoplayGroup={`courses-region-${rail.key}`} /> : null;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
