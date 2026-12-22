import { useEffect, useMemo, useState } from 'react';
import type { StatusTier } from '@/features/honours/statusTypes';
import { cachedCourseStatus, readCourseStatuses, subscribeCourseStatuses } from './courseStatusesCache';

/** Brief 247 §2: same lifecycle as useStatusMembers; a failed read settles
 *  with no tiers rather than throwing into the course-name UI. */
export function useCourseStatuses(courseIds: readonly (string | null | undefined)[]) {
  const key = JSON.stringify([...new Set(courseIds.filter((id): id is string => !!id))].sort());
  const ids = useMemo(() => JSON.parse(key) as string[], [key]);
  const [revision, setRevision] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; courses: Map<string, StatusTier> } | null>(null);
  useEffect(() => subscribeCourseStatuses(() => { setLoaded(null); setRevision(value => value + 1); }), []);
  useEffect(() => {
    let active = true;
    if (ids.length) void readCourseStatuses(ids).then(courses => {
      if (active) setLoaded({ key, courses });
    }).catch(() => { if (active) setLoaded({ key, courses: new Map() }); });
    return () => { active = false; };
  }, [ids, key, revision]);
  const courses = new Map<string, StatusTier>();
  for (const id of ids) {
    const cached = cachedCourseStatus(id);
    const tier = cached ?? (cached === undefined && loaded?.key === key ? loaded.courses.get(id) : null);
    if (tier) courses.set(id, tier);
  }
  return { courses, isLoading: ids.some(id => cachedCourseStatus(id) === undefined) && loaded?.key !== key };
}
