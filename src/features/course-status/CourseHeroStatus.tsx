/** Brief 247 §1 and §4 — the hero line with its read and its card. Nothing at
 *  all while the read is out, when it fails, or when no tier is held: no empty
 *  line and no space kept. Once a tier is held the line is added below. */
import React from 'react';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { CourseStatusLine } from './CourseStatusLine';
import { CourseStatusCard } from './CourseStatusCard';
import { useBusinessCourseStatus, useCourseStatus } from './useCourseStatus';
import { clubLineName, holdsCourseTier } from './courseStatusRules';

export const CourseHeroStatus: React.FC<{ courseId: string | null | undefined; name: string }> = ({ courseId, name }) => {
  const { data } = useCourseStatus(courseId);
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);
  if (!courseId || !holdsCourseTier(data)) return null;
  return <>
    <CourseStatusLine tier={data.tier} pct={data.pct}
      onOpen={() => { void analyticsEvents.track('course_status_line_tap', { course_id: courseId, tier: data.tier, surface: 'course' }); setOpen(true); }} />
    {open && <CourseStatusCard courseId={courseId} name={name} onClose={close} />}
  </>;
};

/** A club's hero: its best claimed course, named when the club has claimed
 *  more than one. Nothing for a business with no claimed course (enabled). */
export const ClubHeroStatus: React.FC<{ businessId: string | null | undefined; enabled?: boolean }> = ({ businessId, enabled = true }) => {
  const { data } = useBusinessCourseStatus(businessId, enabled);
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);
  if (!businessId || !enabled || !holdsCourseTier(data) || !data.course_id) return null;
  return <>
    <CourseStatusLine tier={data.tier} pct={data.pct} courseName={clubLineName(data)}
      onOpen={() => { void analyticsEvents.track('course_status_line_tap', { course_id: data.course_id, tier: data.tier, surface: 'club' }); setOpen(true); }} />
    {open && <CourseStatusCard courseId={data.course_id} name={data.course_name ?? ''} onClose={close} />}
  </>;
};
