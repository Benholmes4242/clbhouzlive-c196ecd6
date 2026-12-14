/**
 * Brief 191 — the Reviews page's figures, worked out from the reviews the page
 * already reads. "Counted" reviews are those not written by the business's own
 * team; the server leaves team reviews out of its summary and these rules leave
 * them out of everything drawn from the list. Every comparison is made on the
 * value as displayed (one decimal), so a row never contradicts its own figures.
 */
import type { BusinessReview } from '@/hooks/useBusinessReviews';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { formatDayMonthShortGB, formatDayMonthYearShortGB } from '@/i18n/format';

export type CatKey = 'design' | 'condition' | 'clubhouse' | 'facilities';
/** Canonical category order; also the tie-break everywhere. */
export const CAT_ORDER: CatKey[] = ['design', 'condition', 'clubhouse', 'facilities'];
const FIELD: Record<CatKey, 'design_score' | 'condition_score' | 'clubhouse_score' | 'facilities_score'> = {
  design: 'design_score', condition: 'condition_score', clubhouse: 'clubhouse_score', facilities: 'facilities_score',
};

export const r1 = (v: number) => Math.round(v * 10) / 10;
export const one = (v: number) => r1(v).toFixed(1);
export function catScore(r: BusinessReview, k: CatKey): number | null {
  const v = r[FIELD[k]];
  return v == null || Number.isNaN(Number(v)) ? null : Number(v);
}
export const countedReviews = (reviews: BusinessReview[]) => reviews.filter((r) => !r.is_team);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** The 6–10 scale shared by the dots, the average marker and the category bars. */
export const scalePct = (v: number) => Math.min(100, Math.max(0, ((v - 6) / 4) * 100));

/* Ruled (Brief 191, "Dots and axis"): the mock's values stand; the first dot
   floats 5px above the axis (bottom 6px on an 18px bottom margin). */
export const DOT_BASE = 6;
export const DOT_STEP = 11;
export interface Dot { id: string; left: string; bottom: number }
export function ratingDots(reviews: BusinessReview[]): Dot[] {
  const seen = new Map<string, number>();
  return [...reviews].sort((a, b) => a.rating - b.rating).map((r) => {
    const key = one(r.rating);
    const i = seen.get(key) ?? 0;
    seen.set(key, i + 1);
    return { id: r.id, left: `${scalePct(r1(r.rating)).toFixed(1)}%`, bottom: DOT_BASE + DOT_STEP * i };
  });
}

export interface CatRow { key: CatKey; avg: number }
export interface CatSummary {
  /** Strongest first; ties in canonical order. */
  rows: CatRow[];
  byKey: Partial<Record<CatKey, number>>;
  /** Counted reviews carrying at least one category score. */
  reviewCount: number;
  highest: CatRow | null;
  lowest: CatRow | null;
  allSame: boolean;
}
export function categorySummary(reviews: BusinessReview[]): CatSummary {
  const byKey: Partial<Record<CatKey, number>> = {};
  for (const k of CAT_ORDER) {
    const xs = reviews.map((r) => catScore(r, k)).filter((v): v is number => v != null);
    if (xs.length) byKey[k] = r1(mean(xs));
  }
  const present = CAT_ORDER.filter((k) => byKey[k] != null).map((k) => ({ key: k, avg: byKey[k]! }));
  const rows = [...present].sort((a, b) => b.avg - a.avg);
  const min = present.length ? Math.min(...present.map((r) => r.avg)) : 0;
  return {
    rows, byKey,
    reviewCount: reviews.filter((r) => CAT_ORDER.some((k) => catScore(r, k) != null)).length,
    highest: rows[0] ?? null,
    lowest: present.find((r) => r.avg === min) ?? null,
    allSame: present.length > 0 && present.every((r) => r.avg === present[0].avg),
  };
}

export type DiffTone = 'up' | 'dn' | 'eq';
/** A card's score against the scope's average: "+0.5", "−0.3" (true minus) or "=". */
export function scoreDiff(value: number, avg: number): { text: string; tone: DiffTone } {
  const d = r1(r1(value) - avg);
  if (d > 0) return { text: `+${d.toFixed(1)}`, tone: 'up' };
  if (d < 0) return { text: `\u2212${Math.abs(d).toFixed(1)}`, tone: 'dn' };
  return { text: '=', tone: 'eq' };
}

/** Ruled (Brief 191): the comparison table and both sentences drop a trailing "Course". */
export function shortCourse(name: string): string {
  const within = courseNameWithinClub(name);
  return within.replace(/\s+course$/i, '').trim() || within;
}

export interface CourseColumn {
  courseId: string; short: string; count: number; overall: number;
  cats: Partial<Record<CatKey, number>>;
}
/** Every course with a counted review, most reviews first (ties keep `order`). */
export function courseColumns(reviews: BusinessReview[], order: string[] = []): CourseColumn[] {
  const groups = new Map<string, BusinessReview[]>();
  for (const r of reviews) groups.set(r.course_id, [...(groups.get(r.course_id) ?? []), r]);
  const rank = (id: string) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
  return [...groups.entries()]
    .map(([courseId, rs]) => ({
      courseId, short: shortCourse(rs[0].course_name), count: rs.length,
      overall: r1(mean(rs.map((r) => r.rating))), cats: categorySummary(rs).byKey,
    }))
    .sort((a, b) => b.count - a.count || rank(a.courseId) - rank(b.courseId));
}
export interface CourseGap { key: CatKey; d: number; leader: CourseColumn }
/** The category with the biggest gap; 'same' when every comparable one is level; null when none compares. */
export function biggestGap(a: CourseColumn, b: CourseColumn): CourseGap | 'same' | null {
  let best: CourseGap | null = null;
  let compared = 0;
  for (const k of CAT_ORDER) {
    const x = a.cats[k], y = b.cats[k];
    if (x == null || y == null) continue;
    compared += 1;
    const d = r1(Math.abs(x - y));
    if (d > 0 && (!best || d > best.d)) best = { key: k, d, leader: x > y ? a : b };
  }
  return best ?? (compared > 0 ? 'same' : null);
}

/** Counted reviews with no reply, oldest first. */
export function waitingReviews(reviews: BusinessReview[]): BusinessReview[] {
  return countedReviews(reviews).filter((r) => !r.response)
    .sort((a, b) => new Date(a.review_date).getTime() - new Date(b.review_date).getTime());
}

export type AgoUnit = 'today' | 'yesterday' | 'days' | 'weeks' | 'months' | 'years';
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
/** Long relative time in calendar days: today, yesterday, days, weeks (under 30 days), months, years. */
export function agoParts(iso: string, now: Date = new Date()): { unit: AgoUnit; count: number } {
  const days = Math.max(0, Math.round((dayStart(now) - dayStart(new Date(iso))) / 86_400_000));
  if (days === 0) return { unit: 'today', count: 0 };
  if (days === 1) return { unit: 'yesterday', count: 1 };
  if (days < 7) return { unit: 'days', count: days };
  if (days < 30) return { unit: 'weeks', count: Math.floor(days / 7) };
  if (days < 365) return { unit: 'months', count: Math.floor(days / 30) };
  return { unit: 'years', count: Math.floor(days / 365) };
}
/** "18 Jan"; the year is added when it is not this year. */
export function writtenDate(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() ? formatDayMonthShortGB(d) : formatDayMonthYearShortGB(d);
}
export function firstName(name: string | null | undefined): string {
  return (name ?? '').trim().split(/\s+/)[0] ?? '';
}
