import type React from 'react';
import { CourseNameStatus } from '@/features/course-status/CourseStatusMark';
import type { CourseHit } from '../lib/searchNavigation';
import { Highlight } from './Highlight';
import { CourseCommunityRating } from '@/components/courses/CourseCommunityRating';
import { useUserStatsRoundsForCourse } from '@/contexts/UserStatsCoursesContext';
import { CourseTile } from './CourseTile';
import { ROW_BASE, ROW_SUB, ROW_TITLE, S } from '../lib/tokens';
import { roundsWord } from '../lib/rowLines';

interface Props {
  course: CourseHit;
  query: string;
  onSelect: () => void;
  /** Brief 151 §5: the list's thumbnail (parent reads them once per list). */
  thumbUrl?: string | null;
  /** Brief 151 §6: Your courses replaces the subline with the member's figures. */
  figures?: React.ReactNode;
  /** Brief 151 §6: Your courses rows carry no rating column. */
  hideRating?: boolean;
}

/** Brief 151 §5 — photo tile, name up to two lines, one-line subline,
 *  rating as its own right column. Amber in search marks only matched letters. */
export function CourseRow({ course, query, onSelect, thumbUrl, figures, hideRating }: Props) {
  const location = [course.sub_country, course.country].filter(Boolean).join(', ');
  const rounds = useUserStatsRoundsForCourse(course.id);
  const sub: React.ReactNode = figures !== undefined
    ? figures
    : rounds != null
      ? (<><strong style={{ color: S.INK, fontWeight: 600 }}>{roundsWord(rounds)}</strong>{location ? ` · ${location}` : ''}</>)
      : (location || null);
  return (
    <button type="button" onClick={onSelect} className={ROW_BASE}>
      <CourseTile url={thumbUrl} />
      <div className="flex-1 min-w-0">
        <CourseNameStatus as="div" courseId={course.id} name={course.name}>
          <p className="text-[15px] font-medium line-clamp-2" data-course-name style={ROW_TITLE}>
            <Highlight text={course.name} query={query} />
          </p>
        </CourseNameStatus>
        {sub && (
          <p className="text-[13px] truncate tabular-nums" data-course-sub style={ROW_SUB}>
            {sub}
          </p>
        )}
      </div>
      {!hideRating && course.avg_rating != null && (
        <CourseCommunityRating rating={course.avg_rating} size="row" />
      )}
    </button>
  );
}
