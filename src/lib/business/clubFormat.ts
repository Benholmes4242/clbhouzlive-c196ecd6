import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { toParParts } from '@/features/courses/components/holes/analytical/tokens';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import type { BusinessReviewStats } from '@/hooks/useBusinessReviewStats';

export interface ClubCourseFigures {
  name: string;
  rounds_tracked?: number | null;
  avg_over_par?: number | null;
  harder_than_pct?: number | null;
}

export type ClubLeadPart = { text: string; bold?: boolean };

const finite = (value: number | null | undefined): value is number => value != null && Number.isFinite(value);
const roundsOf = (course: ClubCourseFigures) => finite(course.rounds_tracked) ? Math.max(0, course.rounds_tracked) : 0;
const signed = (value: number | null) => value == null ? null : toParParts(value, 1)?.text ?? null;

/** A within-club course name without a trailing variant word. */
export function shortCourse(name: string): string {
  return courseNameWithinClub(name).replace(/\s+Course$/i, '').trim();
}

/** Rounds-weighted club scoring average; unmeasured courses never enter either side. */
export function clubOverPar(courses: readonly ClubCourseFigures[]): number | null {
  let weighted = 0;
  let rounds = 0;
  for (const course of courses) {
    const n = roundsOf(course);
    if (n < 1 || !finite(course.avg_over_par)) continue;
    weighted += course.avg_over_par * n;
    rounds += n;
  }
  return rounds > 0 ? weighted / rounds : null;
}

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const grouped = (n: number) => n.toLocaleString('en-GB');

export function playsTitle(courses: readonly ClubCourseFigures[]): string {
  const played = courses.filter(course => roundsOf(course) >= 1);
  const total = played.reduce((sum, course) => sum + roundsOf(course), 0);
  if (played.length === 0) return 'No rounds logged here yet';
  if (played.length >= 2) return `${NUMBER_WORDS[played.length] ?? played.length} courses, ${grouped(total)} rounds`;
  const course = played[0];
  if (finite(course.harder_than_pct)) return `Harder than ${Math.round(course.harder_than_pct)}% of courses`;
  return `${grouped(total)} ${total === 1 ? 'round' : 'rounds'} logged here`;
}

export function playsLead(courses: readonly ClubCourseFigures[], clubName = 'this club'): ClubLeadPart[] {
  const played = courses.filter(course => roundsOf(course) >= 1);
  if (played.length === 0) {
    return [{ text: `Once members log rounds here, this shows how ${shortCourse(clubName)} scores: its average against par, and its hardest and easiest holes.` }];
  }

  const measured = played.filter(course => finite(course.avg_over_par));
  if (played.length >= 2 && measured.length >= 2) {
    const ordered = [...measured].sort((a, b) => (b.avg_over_par ?? 0) - (a.avg_over_par ?? 0));
    const hardest = ordered[0];
    const easiest = ordered[ordered.length - 1];
    const difference = Math.round(((hardest.avg_over_par ?? 0) - (easiest.avg_over_par ?? 0)) * 10) / 10;
    if (difference >= 0.1) {
      const parts: ClubLeadPart[] = [
        { text: 'The ' }, { text: shortCourse(hardest.name), bold: true },
        { text: ' plays ' }, { text: difference.toFixed(1), bold: true },
        { text: ` shots harder than the ${shortCourse(easiest.name)}` },
      ];
      if (finite(hardest.harder_than_pct)) {
        parts.push({ text: ', and harder than ' }, { text: `${Math.round(hardest.harder_than_pct)}%`, bold: true }, { text: ' of courses.' });
      } else parts.push({ text: '.' });
      return parts;
    }
    return [
      { text: `The ${shortCourse(hardest.name)} and the ${shortCourse(easiest.name)} play the same, ` },
      { text: signed(clubOverPar(played)) ?? 'E', bold: true },
      { text: ' over par on average.' },
    ];
  }

  const total = played.reduce((sum, course) => sum + roundsOf(course), 0);
  const parts: ClubLeadPart[] = [
    { text: 'From ' }, { text: grouped(total), bold: true },
    { text: ` ${total === 1 ? 'round' : 'rounds'} logged here so far.` },
  ];
  if (total >= 1 && total <= 9) parts.push({ text: ' Early data: every new round sharpens it.' });
  return parts;
}

export interface ScoringMix {
  birdie: number;
  par: number;
  bogey: number;
  double: number;
}

/** Largest-remainder rounding keeps the four displayed integers at exactly 100. */
export function scoringMix(holes: readonly CourseHole[]): ScoringMix | null {
  if (holes.length === 0) return null;
  const weights = [0, 0, 0, 0];
  let totalWeight = 0;
  for (const hole of holes) {
    const weight = finite(hole.rounds) ? Math.max(0, hole.rounds) : 0;
    if (weight < 1) continue;
    const buckets = [
      hole.dist.ace + hole.dist.albatross + hole.dist.eagle + hole.dist.birdie,
      hole.dist.par,
      hole.dist.bogey,
      hole.dist.double,
    ].map(value => finite(value) ? Math.max(0, value) : 0);
    const bucketTotal = buckets.reduce((sum, value) => sum + value, 0);
    if (bucketTotal < 1) continue;
    buckets.forEach((value, index) => { weights[index] += (value / bucketTotal) * weight; });
    totalWeight += weight;
  }
  if (totalWeight < 1) return null;

  const exact = weights.map(value => value / totalWeight * 100);
  const floors = exact.map(Math.floor);
  let remaining = 100 - floors.reduce((sum, value) => sum + value, 0);
  const order = exact.map((value, index) => ({ index, remainder: value - floors[index] }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const item of order) {
    if (remaining <= 0) break;
    floors[item.index] += 1;
    remaining -= 1;
  }
  return { birdie: floors[0], par: floors[1], bogey: floors[2], double: floors[3] };
}

/** Signed one-decimal scoring average for each par present, in par 3/4/5 order. */
export function byPar(holes: readonly CourseHole[]): Array<{ par: 3 | 4 | 5; value: string }> {
  return ([3, 4, 5] as const).flatMap(par => {
    const matching = holes.filter(hole => hole.par === par && finite(hole.avg_to_par) && finite(hole.rounds) && hole.rounds > 0);
    const rounds = matching.reduce((sum, hole) => sum + hole.rounds, 0);
    if (rounds < 1) return [];
    const average = matching.reduce((sum, hole) => sum + hole.avg_to_par * hole.rounds, 0) / rounds;
    return [{ par, value: signed(average) ?? 'E' }];
  });
}

const SUB_ORDER = ['design', 'condition', 'facilities', 'clubhouse'] as const;
type SubKey = typeof SUB_ORDER[number];
type SubRatings = BusinessReviewStats['subRatings'];

function subEntries(stats: Pick<BusinessReviewStats, 'subRatings'> | null | undefined): Array<{ key: SubKey; value: number }> {
  if (!stats) return [];
  return SUB_ORDER.flatMap(key => finite(stats.subRatings?.[key]) ? [{ key, value: stats.subRatings[key] }] : []);
}

export function highestSubRating(stats: Pick<BusinessReviewStats, 'subRatings'> | null | undefined) {
  const entries = subEntries(stats);
  if (entries.length === 0) return null;
  return entries.reduce((highest, entry) => entry.value > highest.value ? entry : highest, entries[0]);
}

export function sayLead(stats: Pick<BusinessReviewStats, 'totalReviews' | 'subRatings'> | null | undefined): ClubLeadPart[] {
  const total = stats?.totalReviews ?? 0;
  const parts: ClubLeadPart[] = [
    { text: 'From ' }, { text: grouped(total), bold: true }, { text: ` ${total === 1 ? 'review' : 'reviews'}.` },
  ];
  const entries = subEntries(stats);
  if (new Set(entries.map(entry => entry.value)).size >= 2) {
    const highest = entries.reduce((result, entry) => entry.value > result.value ? entry : result, entries[0]);
    const lowest = entries.reduce((result, entry) => entry.value < result.value ? entry : result, entries[0]);
    parts.push(
      { text: ' The ' }, { text: highest.key, bold: true }, { text: ' scores highest, the ' },
      { text: lowest.key, bold: true }, { text: ' lowest.' },
    );
  }
  return parts;
}

export function reviewGlass(stats: BusinessReviewStats | null | undefined) {
  if (!stats || stats.totalReviews < 1) return null;
  const highest = highestSubRating(stats);
  return {
    name: `From ${grouped(stats.totalReviews)} ${stats.totalReviews === 1 ? 'review' : 'reviews'}`,
    sub: highest ? `${highest.key[0].toUpperCase()}${highest.key.slice(1)} scores highest, ${highest.value.toFixed(1)}` : null,
    figure: stats.avgRating.toFixed(1),
  };
}
