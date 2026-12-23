/** Brief 247 — Honours Phase 6. Shapes returned by the course status reads.
 *  Every tier, place, line and figure is the server's; nothing here ranks a
 *  course for itself. The public reads never carry a score. */
import type { StatusTier } from '@/features/honours/statusTypes';

export interface CourseStatus {
  tier: StatusTier | null;
  pct?: string | null;
  place?: number | null;
  pool?: number | null;
  avg_rating?: number | null;
  golfers?: number | null;
  counts?: { top1?: number | null; top5?: number | null; top10?: number | null } | null;
  window_months?: number | null;
}

export interface BusinessCourseStatus {
  tier: StatusTier | null;
  pct?: string | null;
  course_id?: string | null;
  course_name?: string | null;
  named?: boolean | null;
  place?: number | null;
  pool?: number | null;
}

export interface TeamCourseStatus {
  course_id: string;
  course_name?: string | null;
  rated?: boolean | null;
  tier?: StatusTier | null;
  pct?: string | null;
  score?: number | null;
  place?: number | null;
  pool?: number | null;
  ratings?: number | null;
  avg_rating?: number | null;
  at_risk?: boolean | null;
  hold_line?: number | null;
  above_line?: number | null;
  scale_low?: number | null;
  next_tier?: StatusTier | null;
  next_pct?: string | null;
  next_line?: number | null;
  to_go?: number | null;
  one_rating?: number | null;
  tens_needed?: number | null;
  window_months?: number | null;
}

export interface CourseStatusTeam { visible: boolean; courses?: TeamCourseStatus[] | null }

export interface UnseenCourseStatus {
  event_id: string;
  course_id?: string | null;
  course_name?: string | null;
  business_id?: string | null;
  club_name?: string | null;
  tier: StatusTier;
  pct?: string | null;
  place?: number | null;
  pool?: number | null;
  window_months?: number | null;
  /** Brief 248: 'claimed' when the course already held the status as the club arrived. */
  reason?: 'moved' | 'claimed' | null;
}
