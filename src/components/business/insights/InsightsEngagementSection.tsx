/**
 * Brief 194 §0/§4 — the Engagement card is retired: its figures are tiles
 * inside Your posts (InsightsPostsSection). Only the ratio rule lives here.
 */

/** Below this many golfers reached the ratio is not said in words. */
export const RATIO_MIN_REACHED = 20;

export type Ratio = null | { kind: 'half' } | { kind: 'exact' | 'about'; n: number };
export function ratioOf(engaged: number, reached: number): Ratio {
  if (reached < RATIO_MIN_REACHED || engaged <= 0) return null;
  if (engaged * 2 > reached) return { kind: 'half' };
  const n = Math.round(reached / engaged);
  return { kind: reached % engaged === 0 ? 'exact' : 'about', n };
}
