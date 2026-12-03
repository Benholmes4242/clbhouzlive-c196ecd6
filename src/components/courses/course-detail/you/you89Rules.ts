/**
 * Brief 89 — the You tab's pure decisions (mock91). Every choice a section
 * makes about which title, figure, state or tone it draws lives here, so the
 * sections only render. No reads, no React.
 */
import { round1, type Aggregate, type HoleEdge, type EdgeSummary, type Season } from '@/lib/courseYou/youDerivations';

const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export const w89 = (n: number): string => (n >= 0 && n < NUM.length ? NUM[n] : String(n));
export const W89 = (n: number): string => { const s = w89(n); return s.charAt(0).toUpperCase() + s.slice(1); };

/* ---------- 2.1 Verdict ---------- */

export interface VerdictInput {
  year: number;
  season: Season | null;
  bestSeason: boolean;
  lifetime: Aggregate;
  rounds: number;
  fieldExcl: number | null;
}

export function verdictTitle(v: VerdictInput): string {
  if (v.season && v.bestSeason) return `${v.year} is the best golf you have played here`;
  if (v.fieldExcl != null && v.lifetime.avgOverPar != null) {
    const raw = v.fieldExcl - v.lifetime.avgOverPar;
    if (Math.abs(raw) < 0.5) return 'Level with the field here';
    const gap = Math.round(Math.abs(raw));
    const shots = gap === 1 ? 'shot' : 'shots';
    return `${W89(gap)} ${shots} ${raw > 0 ? 'better' : 'worse'} than the field here`;
  }
  return v.rounds === 1 ? 'Your one round here' : `Your ${w89(v.rounds)} rounds here`;
}

export type VerdictFigureKind = 'season' | 'one' | 'lifetime';
export function verdictFigure(v: Pick<VerdictInput, 'season' | 'rounds'>): VerdictFigureKind {
  if (v.season?.avgOverPar != null) return 'season';
  if (v.rounds === 1) return 'one';
  return 'lifetime';
}

export type LadderKind = 'field' | 'lifetime' | 'season' | 'you';
export interface LadderRow89 { kind: LadderKind; value: number; amber: boolean }

/** The verdict ladder; the LAST row is always the amber one. */
export function verdictLadder(v: Pick<VerdictInput, 'season' | 'lifetime' | 'rounds' | 'fieldExcl'>): LadderRow89[] {
  const rows: LadderRow89[] = [];
  if (v.fieldExcl != null) rows.push({ kind: 'field', value: v.fieldExcl, amber: false });
  if (v.rounds === 1) {
    if (v.lifetime.avgOverPar != null) rows.push({ kind: 'you', value: v.lifetime.avgOverPar, amber: false });
  } else {
    if (v.lifetime.avgOverPar != null) rows.push({ kind: 'lifetime', value: v.lifetime.avgOverPar, amber: false });
    if (v.season?.avgOverPar != null) rows.push({ kind: 'season', value: v.season.avgOverPar, amber: false });
  }
  if (rows.length > 0 && rows[rows.length - 1].kind !== 'field') rows[rows.length - 1].amber = true;
  return rows;
}

/** Fill width as a percentage of the ladder's largest value, minimum 3%. */
export function ladderWidth(value: number, values: number[]): number {
  const top = Math.max(...values.map((x) => Math.abs(x)), 0);
  if (top <= 0) return 3;
  return Math.max(3, Math.min(100, (Math.abs(value) / top) * 100));
}

/** "9" when whole, "9.4" otherwise. */
export const wholeOr1 = (v: number): string => {
  const r = round1(v);
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};

/* ---------- 2.4 Against the field ---------- */

export type EdgeState = 'totals' | 'one' | 'thin' | 'chart';
export function edgeState(mineCount: number, edges: Pick<HoleEdge, 'timesPlayed'>[]): EdgeState {
  if (mineCount === 0) return 'totals';
  const holeRounds = Math.max(0, ...edges.map((e) => e.timesPlayed ?? 0));
  if (holeRounds <= 1) return 'one';
  if (holeRounds < 5) return 'thin';
  return 'chart';
}
export const holeRoundsOf = (edges: Pick<HoleEdge, 'timesPlayed'>[]): number =>
  Math.max(0, ...edges.map((e) => e.timesPlayed ?? 0));

export function edgeTitle(n: number, s: Pick<EdgeSummary, 'behind' | 'unmeasured' | 'measured'>): string {
  if (s.behind.length === 0 && s.unmeasured === 0) return `You beat the field on all ${w89(n)}`;
  if (s.behind.length > 0) return `You beat the field on ${w89(s.measured.length - s.behind.length)} of ${w89(n)}`;
  return 'You beat the field on every hole measured';
}

/* ---------- 2.6 Form ---------- */

export type FormState = 'twenty' | 'some' | 'none';
export const formState = (scored: number): FormState => (scored >= 20 ? 'twenty' : scored >= 5 ? 'some' : 'none');

/** The sparkline's y-domain: at least 14 strokes, centred on the midpoint. */
export function sparkDomain(values: number[]): { lo: number; hi: number } {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = Math.max(max - min, 14);
  const mid = (max + min) / 2;
  return { lo: mid - span / 2, hi: mid + span / 2 };
}

/* ---------- 2.7 Within reach ---------- */

export type MarkTone = 'amber' | 'ink' | 'label';
export function reachMarkTone(row: { key: string; held?: boolean; rank?: number | null }): MarkTone {
  if (row.held) return 'amber';
  if (row.key !== 'gross' && row.rank === 1) return 'amber';
  if (row.key === 'gross') return 'ink';
  return 'label';
}

/* ---------- 3.3 Against your golf ---------- */

export type AgainstTitle = 'titleHarder' | 'titleEasier' | 'titleSame';
export function againstTitle(here: number, you: number): AgainstTitle {
  if (here < you - 5) return 'titleHarder';
  if (here > you + 5) return 'titleEasier';
  return 'titleSame';
}

/* ---------- 3.1 Projection ---------- */

export type ProjectionForm = 'zero' | 'full' | 'handicap_only' | 'compare' | 'none';
export function projectionForm(kind: 'full' | 'handicap_only' | 'compare' | 'none', totalRounds: number | null): ProjectionForm {
  if ((kind === 'full' || kind === 'handicap_only') && totalRounds === 0) return 'zero';
  return kind;
}

/* ---------- 4.1 Field verdict ---------- */

export type FieldVerdictForm = 'field' | 'few' | 'one';
export const fieldVerdictForm = (n: number): FieldVerdictForm => (n >= 5 ? 'field' : n === 1 ? 'one' : 'few');
