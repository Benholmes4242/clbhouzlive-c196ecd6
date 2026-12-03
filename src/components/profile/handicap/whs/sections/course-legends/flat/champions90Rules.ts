/** Brief 90: presentation/branch rules only. RPC ranks, reach and coursePlay
 * remain authoritative. Defence labels use the rival's first name (Ben's ruling). */
import type { CoursePlayInputs } from '@/lib/whs/coursePlay';
import { numberWord } from '@/lib/text/numbers';
export type NoProjection90 = 'rating' | 'index' | 'rounds';
export function noProjectionReason90(ratingPresent: boolean, index: number | null, inputs: CoursePlayInputs | null): NoProjection90 {
  if (!ratingPresent) return 'rating';
  if (index == null) return 'index';
  return inputs ? 'rounds' : 'rating';
}
export function postedTitle90(yours: number, total: number): string {
  const n = numberWord(total, false);
  return yours === 0 ? `None of the ${n} is yours yet` : `${numberWord(yours)} of the ${n} ${yours === 1 ? 'is' : 'are'} yours`;
}
export function rivalFirst90(name: string): string { return name.trim().split(/\s+/)[0] ?? name; }
export function championsBranch90(p: { loading: boolean; actorId?: string; userId?: string; whsFetched: boolean; error: boolean; rows: number; connected: boolean; yourRounds: number | null; projection: boolean }): 'loading' | 'error' | 'nobody' | 'field' | 'projected' | 'posted' {
  if (p.loading || (p.actorId && !p.whsFetched)) return 'loading';
  if (p.error) return 'error';
  if (!p.rows) return 'nobody';
  if (!p.actorId || p.actorId !== p.userId || !p.connected) return 'field';
  if (p.yourRounds === 0) return p.projection ? 'projected' : 'field';
  return p.yourRounds != null && p.yourRounds > 0 ? 'posted' : 'field';
}
export function scale90(marks: number[]) {
  const lo = Math.min(...marks) - 3, hi = Math.max(...marks) + 3;
  return { lo, hi, pos: (value: number) => (value - lo) / (hi - lo) * 100 };
}
