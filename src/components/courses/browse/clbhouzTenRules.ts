/** Brief 32: server owns chart ranking/story; these rules only govern presentation. */
export type ChartCohort = 'everyone' | 'pros';
export interface ChartRow {
  rank: number; course_id: string; name: string; region: string | null;
  sub_country: string | null; country: string | null; thumbnail_image: string | null;
  points: number; tens: number; number_ones: number;
  movement: 'up' | 'down' | 'same' | 'new' | 're' | null; delta: number | null;
  story: string | null; weeks_on_chart: number; weeks_at_one: number; best_rank: number;
}
export interface TenChart { week_start: string; cohort: ChartCohort; everyone_voters: number; pros_voters: number; rows: ChartRow[] }
export function chartCardSize(containerWidth: number) {
  const width = Math.floor(0.74 * (containerWidth - 32));
  return { width, height: Math.floor(1.22 * width) };
}
export const chartVisible = (chart?: TenChart | null) => (chart?.rows.length ?? 0) >= 3;
export const prosEligible = (everyone?: TenChart | null, pros?: TenChart | null) => (everyone?.pros_voters ?? 0) >= 5 && chartVisible(pros);
export function movementLabel(row: Pick<ChartRow, 'movement' | 'delta'>, sheet = false): string | null {
  switch (row.movement) {
    case 'up': return `▲${Math.abs(row.delta ?? 0)}`;
    case 'down': return `▼${Math.abs(row.delta ?? 0)}`;
    case 'same': return sheet ? '–' : 'NO CHANGE';
    case 'new': return 'NEW';
    case 're': return 'RE';
    default: return null;
  }
}
export function chartPlace(row: ChartRow) { return [row.region, row.sub_country || row.country].filter(Boolean).join(' · '); }

/* ── Brief 222 §2: the chart band ─────────────────────────────────────── */
/** #1 as a card, then ranks 2 to 5 as rows; the Full chart sheet holds the rest. */
export const BAND_ROWS = 5;
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;
/** "14 DEC" from week_start '2026-12-14': the date as written, never shifted by the device's zone. */
export function weekLabel(weekStart: string | null | undefined): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(weekStart ?? '');
  const month = m ? MONTHS[Number(m[2]) - 1] : undefined;
  return m && month ? `${Number(m[3])} ${month}` : null;
}
export function tenEyebrow(weekStart: string | null | undefined): string {
  const week = weekLabel(weekStart);
  return week ? `The clbhouz ten \u00B7 ${week}` : 'The clbhouz ten';
}
export const tenTitle = (cohort: ChartCohort) => (cohort === 'pros' ? 'The courses in pros\u2019 top tens' : 'The courses in golfers\u2019 top tens');
/** "27 golfers voted this week" / "1 pro voted this week". */
export function votersLine(cohort: ChartCohort, voters: number): string {
  const who = cohort === 'pros' ? (voters === 1 ? 'pro' : 'pros') : (voters === 1 ? 'golfer' : 'golfers');
  return `${voters.toLocaleString('en-GB')} ${who} voted this week`;
}
