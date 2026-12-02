/**
 * Brief 86 — pure rules for the lower Course tab (Hole by hole to the bottom).
 * Every rule here is a pure function so courseTabLower86.test.tsx can pin it.
 */
import { nationOf } from '@/components/courses/browse/playedRings';
import { activeTop100CourseIds } from '@/components/courses/browse/playedRings';
import { RANK_LIST_BY_SLUG, RANK_LIST_LABEL, type RankList } from '@/features/courses/_shared/courseRankLabels';
import {
  formatGapFromChampion,
  isLowerBetterCategory,
} from '@/components/profile/handicap/whs/sections/course-legends/drilldown/_shared/helpers';
import { formatLegendValueCompact } from '@/lib/gam/visuals';
import type { LegendCategory } from '@/lib/gam/types';

const MINUS = '\u2212';

/** Signed figure with a true minus: "+2.42", "−0.30", "0.00". */
export function signedFig(v: number, digits = 2): string {
  const r = Number(v.toFixed(digits));
  if (r > 0) return `+${r.toFixed(digits)}`;
  if (r < 0) return `${MINUS}${Math.abs(r).toFixed(digits)}`;
  return (0).toFixed(digits);
}

/* A3 — THE TOUGHEST RUN. Three consecutive hole numbers (no wrap past 18) with
   the highest summed avg_to_par; a tie keeps the earliest run. Fewer than three
   holes with data, or no three consecutive numbers, is no run. */
export interface ToughestRun { from: number; to: number; sum: number }
export function toughestRun(holes: ReadonlyArray<{ hole_no: number; avg_to_par: number }>): ToughestRun | null {
  const rows = holes
    .filter((h) => Number.isFinite(h.hole_no) && Number.isFinite(h.avg_to_par))
    .slice()
    .sort((a, b) => a.hole_no - b.hole_no);
  if (rows.length < 3) return null;
  let best: ToughestRun | null = null;
  for (let i = 0; i + 2 < rows.length; i++) {
    const [a, b, c] = [rows[i], rows[i + 1], rows[i + 2]];
    if (b.hole_no !== a.hole_no + 1 || c.hole_no !== b.hole_no + 1) continue;
    const sum = a.avg_to_par + b.avg_to_par + c.avg_to_par;
    // Compare at micro precision so float noise cannot break a true tie.
    if (!best || Math.round(sum * 1e6) > Math.round(best.sum * 1e6)) best = { from: a.hole_no, to: c.hole_no, sum };
  }
  return best;
}

/* B1 — the title names the best-rated category, compared as printed (one decimal). */
export const RATING_CATEGORY_ORDER = ['design', 'condition', 'clubhouse', 'facilities'] as const;
export type RatingsTitle =
  | { kind: 'one'; a: string }
  | { kind: 'two'; a: string; b: string }
  | { kind: 'even' };
export function ratingsTitle(bands: ReadonlyArray<{ key: string; label: string; mean: number }>): RatingsTitle | null {
  const ordered = RATING_CATEGORY_ORDER.flatMap((k) => bands.filter((b) => b.key === k && Number.isFinite(b.mean)));
  if (ordered.length === 0) return null;
  const shown = (m: number) => Math.round(m * 10);
  const top = Math.max(...ordered.map((b) => shown(b.mean)));
  const leaders = ordered.filter((b) => shown(b.mean) === top);
  if (leaders.length === 1) return { kind: 'one', a: leaders[0].label };
  if (leaders.length === 2) return { kind: 'two', a: leaders[0].label, b: leaders[1].label };
  return { kind: 'even' };
}

/** B2 — the shared "in line" band: a gap under this reads "In line". */
export const RATING_IN_LINE_DELTA = 0.2;
export type ViewerGap = { kind: 'inLine' } | { kind: 'below' | 'above'; d: string };
export function viewerGap(viewer: number, field: number): ViewerGap {
  const delta = Math.round((viewer - field) * 10) / 10;
  if (Math.abs(delta) < RATING_IN_LINE_DELTA) return { kind: 'inLine' };
  return { kind: delta < 0 ? 'below' : 'above', d: Math.abs(delta).toFixed(1) };
}

/* C4 — the viewer's line on one board. */
export type RecordViewerLine = { kind: 'holds' } | { kind: 'back'; value: string; gap: string } | null;
export function recordViewerLine(
  category: LegendCategory,
  opts: { signedIn: boolean; holds: boolean; viewerValue: number | null | undefined; championValue: number },
): RecordViewerLine {
  if (!opts.signedIn) return null;
  if (opts.holds) return { kind: 'holds' };
  if (opts.viewerValue == null || !Number.isFinite(opts.viewerValue)) return null;
  const diff = opts.viewerValue - opts.championValue;
  const behind = isLowerBetterCategory(category) ? diff > 0 : diff < 0;
  if (!behind) return { kind: 'holds' };
  const gap = formatGapFromChampion(category, opts.viewerValue, opts.championValue).replace(/^[+\-\u2212]/, '');
  return { kind: 'back', value: formatLegendValueCompact(category, opts.viewerValue), gap };
}

/* D2 — "{county}, {nation}", never the grouping. In the USA sub_country is the
   state and region is null, so the state takes the county slot. */
export interface PlaceCourse { country?: string | null; sub_country?: string | null; region?: string | null }
export function placeParts(course: PlaceCourse): { county: string | null; nation: string | null } {
  const nation = nationOf({ country: course.country ?? '', subCountry: course.sub_country ?? null });
  const isUsa = nation === 'USA';
  const local = (isUsa ? course.sub_country : course.region)?.trim() || null;
  const county = local && nation && local.toLowerCase() === nation.toLowerCase() ? null : local;
  return { county, nation };
}
export function placeText(course: PlaceCourse): string {
  const { county, nation } = placeParts(course);
  if (county && nation) return `${county}, ${nation}`;
  return nation ?? county ?? '';
}

/** D3 — bare domain: no protocol, no www, no path. */
export function bareDomain(url: string | null | undefined): string | null {
  const raw = (url ?? '').trim();
  if (!raw) return null;
  const host = raw.replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0];
  return host.replace(/^www\./i, '') || null;
}

/* D3 — the Top 100 row: only an ACTIVE list, most specific first. */
export const TOP100_ROW_ORDER: RankList[] = ['gbi', 'europe', 'usa', 'global'];
export interface MembershipRow {
  rank?: number | null;
  top100_lists: { slug?: string | null; name?: string | null; is_active?: boolean | null } | null;
}
export function activeTop100Row(courseId: string, memberships: ReadonlyArray<MembershipRow> | null | undefined) {
  const found = (memberships ?? []).flatMap((m) => {
    const slug = m.top100_lists?.slug ?? null;
    const list = slug ? RANK_LIST_BY_SLUG[slug] : undefined;
    const rank = Number(m.rank);
    if (!list || !Number.isFinite(rank) || rank < 1 || rank > 100) return [];
    if (!activeTop100CourseIds([{ course_id: courseId, top100_lists: m.top100_lists }]).has(courseId)) return [];
    return [{ list, slug: slug as string, rank, label: `${RANK_LIST_LABEL[list]} Top 100` }];
  });
  found.sort((a, b) => TOP100_ROW_ORDER.indexOf(a.list) - TOP100_ROW_ORDER.indexOf(b.list));
  return found[0] ?? null;
}
