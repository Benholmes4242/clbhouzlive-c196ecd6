/** Brief 130 §5: "What your review did" rows, shown only when true, in order:
 * Members' score, Full scores, Top 100, Played with, Hole guide. Played with
 * and Hole guide come from the composer's state at submit (ReceiptState), so
 * the receipt never re-reads them. The members' comparison uses avg_before. */
import { numberWord } from '@/features/composer-flow/reviewCourseSearchRules';

type T = (key: string, options?: Record<string, unknown>) => string;
const ord = (n: number) => {
  const r100 = n % 100; if (r100 >= 11 && r100 <= 13) return `${n}th`;
  const r10 = n % 10; return `${n}${r10 === 1 ? 'st' : r10 === 2 ? 'nd' : r10 === 3 ? 'rd' : 'th'}`;
};
const k = (n: string) => `review.wizard.receipt.${n}`;

/** "Thomas", "Thomas and Billy", "Thomas, Billy and 2 more". */
export function joinNames(names: readonly string[], t: T): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return t(k('namesTwo'), { a: names[0], b: names[1] });
  return t(k('namesMore'), { list: names.slice(0, 2).join(', '), count: names.length - 2 });
}

/** The members counted before you: "the first review", "the first two", "the 12 before you". */
export function beforePhrase(countBefore: number, t: T): string {
  if (countBefore <= 1) return t(k('beforeFirst'));
  if (countBefore <= 10) return t(k('beforeFirstN'), { word: numberWord(countBefore) });
  return t(k('beforeMany'), { count: countBefore });
}

/** "4th", "4th and 12th", "4th, 9th and 12th" — distinct holes in hole order. */
export function holeList(holes: readonly number[]): string {
  const h = [...new Set(holes)].sort((a, b) => a - b).map(ord);
  return h.length > 1 ? `${h.slice(0, -1).join(', ')} and ${h[h.length - 1]}` : h[0] ?? '';
}

export interface ReceiptFacts {
  community_avg: number | null; rating_count: number | null; avg_before: number | null;
  subscore_threshold_met: boolean | null; top100_rank: number | null; top100_list: string | null;
  your_rated_in_list: number | null;
}
export interface ReceiptRow { id: 'members' | 'full-scores' | 'top100' | 'played-with' | 'hole-guide'; label: string; value: string; sub?: string | null }

export function receiptRows(r: ReceiptFacts, input: { overall: number | null; taggedNames: readonly string[]; holeShots: number; holes: readonly number[]; min: number; ordinalWord: (n: number) => string }, t: T): ReceiptRow[] {
  const rows: ReceiptRow[] = [];
  const score = input.overall == null ? '—' : input.overall.toFixed(1);
  const count = r.rating_count ?? 0;
  const first = count <= 1 || r.community_avg == null;
  if (first) rows.push({ id: 'members', label: t(k('rowMembers')), value: t(k('rowMembersFirst')), sub: input.overall != null ? t(k('rowMembersFirstSub'), { score }) : null });
  else {
    const before = r.avg_before;
    const delta = input.overall != null && before != null ? Math.round((input.overall - before) * 10) / 10 : null;
    const who = beforePhrase(count - 1, t);
    const sub = delta == null ? null : Math.abs(delta) < 0.05 ? t(k('rowDeltaEqual'), { before: who })
      : t(k(delta > 0 ? 'rowDeltaAbove' : 'rowDeltaBelow'), { delta: Math.abs(delta).toFixed(1), before: who });
    rows.push({ id: 'members', label: t(k('rowMembers')), value: t(k('rowMembersValue'), { avg: Number(r.community_avg).toFixed(1), count }), sub });
  }
  if (r.subscore_threshold_met) rows.push({ id: 'full-scores', label: t(k('rowFullScores')), value: t(k('rowFullScoresValue')), sub: t(k('rowFullScoresSub'), { ordinal: input.ordinalWord(input.min) }) });
  if (r.top100_rank != null) rows.push({ id: 'top100', label: t(k('rowTop100')), value: t(k('rowTop100Value'), { rank: r.top100_rank, list: r.top100_list ?? '' }), sub: r.your_rated_in_list != null ? t(k('rowTop100Sub'), { count: r.your_rated_in_list }) : null });
  if (input.taggedNames.length > 0) rows.push({ id: 'played-with', label: t(k('rowPlayedWith')), value: joinNames(input.taggedNames, t) });
  if (input.holeShots > 0 && input.holes.length > 0) rows.push({ id: 'hole-guide', label: t(k('rowHoleGuide')), value: t(k('rowHoleGuideValue'), { count: input.holeShots, holes: holeList(input.holes) }) });
  return rows;
}
