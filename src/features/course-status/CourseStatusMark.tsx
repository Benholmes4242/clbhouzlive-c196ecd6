/** Brief 247 §2 — the status plate beside a course name in lists: the small
 *  plate only, no words. Like StatusMark it is a span with role=button (it
 *  sits inside rows that are already buttons or links) that stops the event,
 *  so the row behind it never opens; it opens the course card. The plate is
 *  the honours StatusPlate, unchanged.
 *  CourseNameStatus wraps a name: with no status it returns the name exactly
 *  as given; with one, the name truncates first and the plate keeps its size. */
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { StatusPlate } from '@/features/honours/StatusPlate';
import type { StatusTier } from '@/features/honours/statusTypes';
import { courseMarkLabel } from './courseStatusRules';
import { useCourseStatuses } from './useCourseStatuses';
import './courseStatus.css';

const CourseStatusCard = lazy(() => import('./CourseStatusCard'));

export function CourseStatusMark({ tier, courseId, name }: { tier: StatusTier; courseId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const stopOnly = (event: { stopPropagation(): void }) => { event.stopPropagation(); };
  const show = (event: { preventDefault(): void; stopPropagation(): void }) => {
    event.preventDefault();
    event.stopPropagation();
    if (!open) setOpen(true);
  };
  return <>
    <span className="cs-mark" data-course-status-mark={tier} data-open={open ? '' : undefined}
      role="button" tabIndex={0} aria-label={courseMarkLabel(tier, name)} aria-haspopup="dialog" aria-expanded={open}
      onPointerDown={stopOnly} onPointerUp={stopOnly} onTouchStart={stopOnly} onTouchEnd={stopOnly} onMouseDown={stopOnly} onMouseUp={stopOnly}
      onClick={show}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') show(event); }}>
      <StatusPlate tier={tier} size="small" />
    </span>
    {/* The sheet portals to <body>, but React still bubbles its events through
        this tree into the row around the plate; this wrapper is the wall. */}
    {open && <span style={{ display: 'contents' }} onClick={stopOnly} onPointerDown={stopOnly} onPointerUp={stopOnly} onTouchStart={stopOnly} onTouchEnd={stopOnly} onMouseDown={stopOnly} onMouseUp={stopOnly} onKeyDown={stopOnly}>
      <Suspense fallback={null}><CourseStatusCard courseId={courseId} name={name} onClose={() => setOpen(false)} /></Suspense>
    </span>}
  </>;
}

/** The name with its plate after it, or the name untouched when the course
 *  holds no status, the read is still out, or the read failed. */
export function CourseNameStatus({ courseId, name, children, as: Tag = 'span', inline = false }: {
  courseId?: string | null; name?: string | null; children: ReactNode; as?: 'span' | 'div'; inline?: boolean;
}) {
  const { courses } = useCourseStatuses([courseId]);
  const tier = courseId ? courses.get(courseId) : undefined;
  if (!courseId || !tier) return <>{children}</>;
  return <Tag className="cs-name" data-course-name-status={tier} data-flow={inline ? 'inline' : undefined}>
    {children}<CourseStatusMark tier={tier} courseId={courseId} name={name ?? ''} />
  </Tag>;
}
