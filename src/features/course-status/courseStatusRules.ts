/** Brief 247 — pure rules and wording for course status. Copy is the
 *  signed-off Phase 6 mock's. No brand orange: a club's figures are white. */
import { shareCourseName } from '@/lib/courses/shareCourseName';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { formatRatingValue } from '@/utils/formatters';
import type { StatusTier } from '@/features/honours/statusTypes';
import { SCALE_LEFT, SCALE_RIGHT, isStatusTier, ordinal, statusPct } from '@/features/status/statusRules';
import type { BusinessCourseStatus, CourseStatus, TeamCourseStatus } from './courseStatusTypes';

export const COURSE_STATUS_STALE_MS = 60_000;
export const COURSE_STATUSES_CHUNK = 500;
export const COURSE_STATUS_TIERS: StatusTier[] = ['top1', 'top5', 'top10'];

export const holdsCourseTier = <T extends { tier?: StatusTier | null }>(s: T | null | undefined): s is T & { tier: StatusTier } =>
  !!s && isStatusTier(s.tier);

const whole = (n: number | null | undefined): string => (n == null || !Number.isFinite(Number(n)) ? '' : Number(n).toLocaleString('en-GB'));
export const placeText = (place: number | null | undefined): string => (place == null || !Number.isFinite(Number(place)) ? '' : ordinal(Number(place)));
export const poolText = whole;
export const shortName = (name: string | null | undefined): string => shortCourseName(name ?? '') || (name ?? '').trim();

/** Hero line, the same words for everyone. */
export const courseLineText = (s: { tier: StatusTier; pct?: string | null }): string => `Top ${statusPct(s.tier, s.pct)} of courses on clbhouz`;
/** A club with more than one claimed course names the course that holds the tier. */
/** As the mock draws it: the course's own part of the name ("Red & Blue"), or its short name when it has none. */
export const clubLineName = (s: BusinessCourseStatus): string | null =>
  (s.named === true && s.course_name ? shareCourseName(s.course_name).variant || shortName(s.course_name) : null);
export const courseMarkLabel = (tier: StatusTier, name?: string | null): string =>
  `${name ? `${name}: ` : ''}Top ${statusPct(tier)} of courses on clbhouz, what this means`;

export const cardTitle = (s: { tier: StatusTier; pct?: string | null }): string => `Top ${statusPct(s.tier, s.pct)}`;
export const cardPlace = (s: CourseStatus): string => `${placeText(s.place)} of the ${poolText(s.pool)} courses`;
export const cardRating = (s: CourseStatus): string => (s.avg_rating == null || !Number.isFinite(Number(s.avg_rating)) ? '—' : formatRatingValue(Number(s.avg_rating)));
export const cardGolfers = (s: CourseStatus): string => whole(s.golfers) || '—';
export const rungRight = (s: CourseStatus, tier: StatusTier): string => {
  const n = whole(s.counts?.[tier]);
  if (!n) return '';
  return tier === 'top1' && whole(s.pool) ? `top ${n} of ${whole(s.pool)}` : `top ${n}`;
};
export const CARD_SOURCE_LINE = 'Ranked live on clbhouz ratings from the last 12 months. A course needs several strong ratings to rank high: one great rating on its own is not enough to reach the top.';
export const rateCourseLink = (courseId: string): string => `/courses/${courseId}/rate`;
export const insightsLink = (businessId: string): string => `/business/${businessId}/insights`;

/** Scores, lines and gaps: two decimals. The rating it would take: one. */
export const two = (n: number | null | undefined): string => (n == null || !Number.isFinite(Number(n)) ? '' : Number(n).toFixed(2));
export const one = (n: number | null | undefined): string => (n == null || !Number.isFinite(Number(n)) ? '' : Number(n).toFixed(1));

export type TeamState = 'risk' | 'top1' | 'chasing' | 'not_in' | 'unrated';
export function teamState(c: TeamCourseStatus): TeamState {
  if (c.rated === false) return 'unrated';
  if (isStatusTier(c.tier)) {
    if (c.at_risk === true) return 'risk';
    if (c.tier === 'top1' || !c.next_tier) return 'top1';
    return 'chasing';
  }
  return 'not_in';
}
export const placeOfPool = (c: { place?: number | null; pool?: number | null }): string => `${placeText(c.place)} of ${poolText(c.pool)}`;
const nextPct = (c: TeamCourseStatus): string => c.next_pct || (c.next_tier ? statusPct(c.next_tier) : '10%');

export interface TeamCardCopy { title: string; sub: string; figure: string | null; unit: string | null }
export function teamCopy(c: TeamCourseStatus, state: TeamState, lead: string): TeamCardCopy {
  const tier = c.tier as StatusTier;
  if (state === 'risk') return { title: `Top ${statusPct(tier, c.pct)} · at risk`, sub: `${lead}Score ${two(c.score)} · the line is ${two(c.hold_line)} · ${placeOfPool(c)}`, figure: two(c.above_line), unit: 'above the line' };
  if (state === 'top1') return { title: `Top ${statusPct(tier, c.pct)}`, sub: `${lead}${placeOfPool(c)}`, figure: two(c.above_line), unit: 'above the line' };
  if (state === 'chasing') return { title: `Top ${nextPct(c)} next`, sub: `${lead}You hold Top ${statusPct(tier, c.pct)} · ${placeOfPool(c)}`, figure: two(c.to_go), unit: 'to go' };
  if (state === 'not_in') return { title: `Top ${nextPct(c)} next`, sub: `${lead}Score ${two(c.score)} · ${placeOfPool(c)}`, figure: two(c.to_go), unit: 'to go' };
  return { title: 'Top 10% next', sub: `${lead}No ratings in the last 12 months`, figure: null, unit: null };
}
/** The bold part of the chasing / not-in-yet body, or null when the read gives neither figure. */
export function neededText(c: TeamCourseStatus): string | null {
  if (c.one_rating != null && Number.isFinite(Number(c.one_rating))) return `one more rating of ${one(c.one_rating)} or better`;
  if (c.tens_needed != null && Number.isFinite(Number(c.tens_needed))) return `${whole(c.tens_needed)} more ratings of 10`;
  return null;
}
export const nextPctOf = nextPct;
export const RISK_BODY = 'A lower rating, or another course passing you, and it goes. It comes back the moment you are above the line again.';
export const TOP_BODY = 'You hold the top line. Lines move with every rating on clbhouz.';
export const LINES_MOVE = 'Lines move with every rating on clbhouz, so they can come to you too.';
export const unratedBody = (name: string | null | undefined): string => `Once golfers rate ${shortName(name)} on clbhouz, it's ranked against every other course.`;
export const TEAM_EYEBROW = 'RATING STATUS · TEAM ONLY';

/** The "you" dot between the held line and the next, kept inside the two ticks. */
export function scoreScalePosition(c: TeamCourseStatus): number {
  const s = Number(c.score), lo = Number(c.scale_low), hi = Number(c.next_line);
  if (c.score == null || c.scale_low == null || c.next_line == null || !Number.isFinite(s) || !Number.isFinite(lo) || !Number.isFinite(hi) || hi === lo) return SCALE_LEFT;
  const t = Math.max(0, Math.min(1, (s - lo) / (hi - lo)));
  return SCALE_LEFT + t * (SCALE_RIGHT - SCALE_LEFT);
}

export const momentTitle = (e: { club_name?: string | null; tier: StatusTier; pct?: string | null }): string =>
  `${(e.club_name ?? '').trim() || 'Your course'} is Top ${statusPct(e.tier, e.pct)}`;
/** Brief 248: a club arriving to a course that already holds a status. */
export const momentClaimed = (e: { reason?: string | null }): boolean => e.reason === 'claimed';
export const momentCourse = (e: { course_name?: string | null }): string => shortName(e.course_name) || 'Your course';
export const momentPlace = (e: { place?: number | null; pool?: number | null }): string => `${placeText(e.place)} of the ${poolText(e.pool)} courses`;
