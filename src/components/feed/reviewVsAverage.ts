/**
 * reviewVsAverage (Brief 143) — the golfer's overall against everyone else's.
 * get_post_course_context's community_rating is a plain avg over every rating
 * (this review included, one per member per course), so the review's own
 * rating is removed arithmetically. No minimum sample: one other rating is
 * enough (Ben's ruling); COURSE_RATING_FLOOR deliberately does not apply.
 */
import type { PostCourseContext } from '@/hooks/feed/usePostCourseContext';

export type ReviewVerdict =
  | { kind: 'above' | 'below'; diff: number }
  | { kind: 'level' }
  | { kind: 'first' }
  | { kind: 'overall' };

export function reviewVsAverage(
  mine: number | null,
  ctx: PostCourseContext | null | undefined,
  courseId: string | null,
): ReviewVerdict | null {
  if (mine == null || !Number.isFinite(Number(mine))) return null;
  const m = Number(mine);
  if (!ctx || ctx.course_id !== courseId || ctx.community_rating == null || ctx.rating_count == null) return { kind: 'overall' };
  const count = Number(ctx.rating_count);
  const avg = Number(ctx.community_rating);
  if (!Number.isFinite(count) || !Number.isFinite(avg)) return { kind: 'overall' };
  const others = count - 1;
  if (others <= 0) return { kind: 'first' };
  const othersAvg = (avg * count - m) / others;
  const diff = Math.round((m - othersAvg) * 10) / 10;
  if (diff === 0) return { kind: 'level' };
  return diff > 0 ? { kind: 'above', diff } : { kind: 'below', diff: Math.abs(diff) };
}
