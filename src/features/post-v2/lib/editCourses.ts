/** Brief 219: the courses of a post being edited.
 *
 * The composer stores a post's course on the post itself (course_id and
 * tagged_course_ids); post_courses is only written by an edit save and by
 * older posts. Reading post_courses alone opened Edit with no course, and the
 * save then cleared it. These three rules are the whole contract:
 *  - order: tagged_course_ids, then course_id, then older post_courses rows;
 *  - a save writes courses ONLY when they differ from what was loaded;
 *  - courses that failed to load (null) are never written. */
import type { EditablePostCourse } from '@/hooks/useEditablePost';
import type { StageCourse } from '../hooks/useStageComposer';

export function orderEditCourseIds(
  tagged: readonly (string | null)[] | null | undefined,
  courseId: string | null | undefined,
  junction: readonly (string | null)[] | null | undefined,
): string[] {
  const out: string[] = [];
  for (const id of [...(tagged ?? []), courseId, ...(junction ?? [])]) {
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}

export function editCoursesToStage(courses: readonly EditablePostCourse[] | null | undefined): StageCourse[] {
  return (courses ?? []).map((c) => ({
    id: c.courseId,
    name: c.courseName,
    country: c.country,
    sub_country: c.subCountry,
    thumbnail: c.thumbnail,
  }));
}

export interface EditCourseWrite {
  course_id: string | null;
  tagged_course_ids: string[];
  /** The full ordered post_courses list (display_order 0, 1, 2…). */
  rows: { course_id: string; display_order: number }[];
}

/** null = leave course_id, tagged_course_ids and post_courses untouched. */
export function editCourseWrite(
  loaded: readonly string[] | null,
  current: readonly string[],
): EditCourseWrite | null {
  if (loaded === null) return null;
  if (loaded.length === current.length && loaded.every((id, i) => id === current[i])) return null;
  return {
    course_id: current[0] ?? null,
    tagged_course_ids: [...current],
    rows: current.map((course_id, display_order) => ({ course_id, display_order })),
  };
}
