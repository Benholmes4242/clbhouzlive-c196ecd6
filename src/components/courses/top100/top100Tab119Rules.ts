/** Brief 119 display rules consume the existing comparison and career board;
 * they never rank courses, infer standings or read additional sources. */
import type { CareerRow } from '@/hooks/top100/useTop100Race';
import type { StatBrowseRow } from '../useStatBrowse';
import { courseListLead } from '../courseListCardRules';
import { ordinal } from '@/lib/text/numbers';

export function comparisonLead(n: number, listLabel: string): string {
  return n > 12
    ? `The 10 biggest gaps among the ${n} ${listLabel} courses with 2 or more golfer ratings, in official order. Tap a course to see why.`
    : `The ${n} ${listLabel} courses with 2 or more golfer ratings, in official order. Tap a course to see why.`;
}

export const hasTop100Rating = (ratingCount: number | undefined) => (ratingCount ?? 0) >= 1;

export function top100CardLead(row: StatBrowseRow, memberRank?: number | null) {
  const rated = hasTop100Rating(row.review_count);
  const lead = courseListLead(rated ? 'rated' : 'played', row);
  return { ...lead, label: rated && row.community_rating != null && memberRank != null
    ? `${lead.label} · golfers’ ${ordinal(memberRank)}` : lead.label };
}

export function top100ViewerRow(rows: readonly CareerRow[], viewerId: string | undefined) {
  if (!viewerId) return undefined;
  return rows.find(row => row.is_viewer || row.user_id === viewerId);
}

export function top100ControlCount(count: number, me?: CareerRow) {
  return `${count} courses${me ? ` · you’ve played ${me.value}` : ''}`;
}

/** Ben's below-five ruling: the placed non-leader suffix waits for five played. */
export function top100Behind(leader: CareerRow, me: CareerRow): number | null {
  return me.pos !== 1 && me.value >= 5 ? leader.value - me.value : null;
}

/** Same edge rules as the unchanged leaderboard sheet. */
export function hundredBar(played: number, leader: number, size = 100) {
  const pct = (value: number) => size > 0 ? Math.max(0, Math.min(100, value / size * 100)) : 0;
  const tick = pct(leader);
  return { fill: pct(played), tick, showZero: tick >= 18, showSize: tick <= 82,
    labelSide: tick < 18 ? 'left' as const : tick > 82 ? 'right' as const : 'middle' as const };
}