import type { HeroCourseFactRow } from '@/hooks/courses/useHeroCourseFact';
import type { StatLens } from '@/components/courses/useStatBrowse';
import { RATED_RANK_MIN } from '@/components/courses/courseListCardRules';

/** 1st, 2nd, 3rd, 11th — never "The 11 plays hardest". */
export function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

export const oneDecimal = (value: number) => Math.abs(value).toFixed(1);

/** The display sign is decided after rounding, so -0.01 is level/E, not under. */
export function signedOneDecimal(value: number, zero = 'E'): string {
  const rounded = Number(value.toFixed(1));
  if (rounded === 0) return zero;
  return rounded < 0 ? `−${oneDecimal(rounded)}` : `+${oneDecimal(rounded)}`;
}

export type HeroFactView = {
  kind: 'hardest_hole' | 'over_par';
  icon: 'flag' | 'up' | 'down' | 'level';
  label: string;
  name: string;
  figure: string;
};

/** Branch on fact_kind only: a winning record row may still carry hole data. */
export function heroFactView(fact: HeroCourseFactRow | null | undefined): HeroFactView | null {
  if (!fact) return null;
  if (fact.fact_kind === 'hardest_hole') {
    if (fact.hole_no == null || fact.hole_over == null || !Number.isFinite(Number(fact.hole_over))) return null;
    return {
      kind: 'hardest_hole', icon: 'flag', label: 'Hardest hole',
      name: `The ${ordinal(Number(fact.hole_no))}`, figure: `+${oneDecimal(Number(fact.hole_over))}`,
    };
  }
  if (fact.fact_kind === 'over_par') {
    if (fact.avg_over_par == null || !Number.isFinite(Number(fact.avg_over_par))) return null;
    const rounded = Number(Number(fact.avg_over_par).toFixed(1));
    return {
      kind: 'over_par', icon: rounded === 0 ? 'level' : rounded < 0 ? 'down' : 'up', label: 'Plays to',
      name: rounded === 0 ? 'Level par on average' : rounded < 0 ? 'Under par on average' : 'Over par on average',
      figure: signedOneDecimal(rounded),
    };
  }
  return null;
}

/** A name that ends on a joining word or mark ("&", "and", "+", "-", "/", ",") has been cut mid-name. */
export function endsOnJoiner(name: string): boolean {
  return /(?:\s(?:&|and|\+|-|\/)|,)$/i.test(name.trim());
}

/** A hero title wraps to two lines when it is taller than one and a half of its lines. */
export function heroTitleIsTwoLines(height: number, lineHeight: number): boolean {
  return lineHeight > 0 && height > lineHeight * 1.5;
}

export function heroVenueParts({ courseName, ratingAvg, reviewCount }: {
  courseName: string;
  ratingAvg: number | null | undefined;
  reviewCount: number | null | undefined;
}, share: (name: string) => { short: string; variant: string | null }, formatRating: (value: number) => string) {
  let { short, variant } = share(courseName);
  /* 31 Dec 2026: trimming a suffix can leave the name hanging on a joining word ("Portmarnock Hotel & Golf Links
     (Jameson)" -> "Portmarnock Hotel &"). Then the name is not split: the variant completes the title
     ("Portmarnock Hotel & Jameson"), or with no variant the name is shown whole. */
  if (endsOnJoiner(short)) {
    if (variant) { short = `${short} ${variant}`; variant = null; }
    else short = courseName.trim();
  }
  let rating: string | null = null;
  if (ratingAvg != null) {
    const formatted = formatRating(Number(ratingAvg));
    rating = reviewCount != null
      ? `Rated ${formatted} by ${reviewCount} ${reviewCount === 1 ? 'golfer' : 'golfers'}`
      : `Rated ${formatted}`;
  }
  return { short, variant, rating, venue: [variant, rating].filter(Boolean).join(' · ') || null };
}

/** Split a translated count sentence into plain and ink-600 digit runs. */
export function emphasiseDigitRuns(text: string): Array<{ text: string; emphasis: boolean }> {
  const parts: Array<{ text: string; emphasis: boolean }> = [];
  const re = /[0-9](?:[0-9.,\u00A0\u202F\u2009]|(?<=[0-9]) (?=[0-9]))*/g;
  let at = 0;
  for (const match of text.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > at) parts.push({ text: text.slice(at, index), emphasis: false });
    parts.push({ text: match[0], emphasis: true });
    at = index + match[0].length;
  }
  if (at < text.length) parts.push({ text: text.slice(at), emphasis: false });
  return parts;
}

export function tileCaptions(
  scope: { country: string | null; region: string | null },
  baseRows: ReadonlyArray<{ sub_country?: string | null }>,
  figures: { avgToPar?: number | null },
): { courses: string | null; rounds: string | null; holes: string } {
  let courses: string;
  if (scope.region) courses = `in ${scope.region}`;
  else if (scope.country) courses = `in ${scope.country}`;
  else {
    const areas = new Set(baseRows.map((row) => row.sub_country?.trim()).filter((area): area is string => !!area));
    courses = `in ${areas.size} ${areas.size === 1 ? 'area' : 'areas'}`;
  }
  const avg = figures.avgToPar;
  const rounds = avg == null || !Number.isFinite(Number(avg))
    ? null
    : Number(Number(avg).toFixed(1)) === 0 ? 'level par' : `${signedOneDecimal(Number(avg))} to par`;
  return { courses, rounds, holes: '18 per round' };
}

export function listScopeTitle(lens: StatLens): string {
  return ({
    rated: 'Rated by golfers', played: 'Most played', toughest: 'Hardest to score on',
    scoreable: 'Easiest to score on', lowest: 'Lowest rounds', longest: 'Longest', chase: 'Records to chase',
  } as const)[lens];
}

/** Server order is authoritative within both groups; only the partition changes. */
export function partitionRatedRows<T extends { review_count: number }>(rows: readonly T[]): { ranked: T[]; unranked: T[] } {
  return {
    ranked: rows.filter((row) => row.review_count >= RATED_RANK_MIN),
    unranked: rows.filter((row) => row.review_count < RATED_RANK_MIN),
  };
}

/** Positions cover the complete ranked group before any inline name filter. */
export function ratedPositions<T extends { course_id: string; review_count: number }>(rows: readonly T[]): Map<string, number | null> {
  const { ranked, unranked } = partitionRatedRows(rows);
  return new Map([
    ...ranked.map((row, index) => [row.course_id, index + 1] as const),
    ...unranked.map((row) => [row.course_id, null] as const),
  ]);
}
