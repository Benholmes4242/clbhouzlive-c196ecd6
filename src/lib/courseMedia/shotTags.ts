import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import type { TeeHole } from '@/features/courses/hooks/useCourseTeeSets';
import type { CoursePlace } from './places';
import { holeMediaKey } from './holePhotoData';

export type CourseShotTag = { holeNo: number; hole: TeeHole | null } | { place: CoursePlace };
type TagRow = { status: string; media_url: string; media_type: string; stream_id: string | null };
type HoleTagRow = TagRow & { hole_no: number };
type PlaceTagRow = TagRow & { place: CoursePlace };

/** One public approved tag per media identity. Places are inserted first so a
 * hole wins when both exist; ownership only controls editing, never display. */
export function buildCourseShotTags(
  holeRows: readonly HoleTagRow[],
  placeRows: readonly PlaceTagRow[],
  walkHoles: readonly CourseHole[],
): ReadonlyMap<string, CourseShotTag> {
  const map = new Map<string, CourseShotTag>();
  for (const row of placeRows) {
    if (row.status !== 'approved') continue;
    map.set(holeMediaKey({ url: row.media_url, mediaType: row.media_type, streamId: row.stream_id }), { place: row.place });
  }
  for (const row of holeRows) {
    if (row.status !== 'approved') continue;
    const walkHole = walkHoles.find(candidate => candidate.hole_no === row.hole_no && candidate.par > 0) ?? null;
    const hole = walkHole ? { hole_no: walkHole.hole_no, par: walkHole.par, yards: walkHole.yards, si: walkHole.stroke_index } : null;
    map.set(holeMediaKey({ url: row.media_url, mediaType: row.media_type, streamId: row.stream_id }), { holeNo: row.hole_no, hole });
  }
  return map;
}
