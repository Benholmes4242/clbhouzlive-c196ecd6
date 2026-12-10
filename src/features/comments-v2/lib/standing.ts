/**
 * BRIEF_COMMENTS_SHEET G.4 — a commenter's standing AT THE COURSE THIS POST IS
 * ABOUT. Highest tier only, one line maximum, and nothing at all when there is
 * no record: the line never appears to fill space.
 */
import type { CommentV2 } from '../hooks/useCommentsV2';

export type Standing =
  | { kind: 'record'; value: number }
  | { kind: 'top_ten' }
  | { kind: 'played'; n: number }
  | { kind: 'first' };

/**
 * ROUNDS PLAYED COMES FROM get_course_familiarity (gam_round_stats) ONLY.
 * gam_member_unit_bests.attempts counts rounds that produced a unit and reads
 * 1-5% short of the true count — never use it for a rounds figure.
 */
export interface LegendHit { rank: number; value: number }

export function standingFor(
  legend: LegendHit | undefined,
  rounds: number | undefined,
): Standing | null {
  if (legend && legend.rank === 1) return { kind: 'record', value: legend.value };
  if (legend && legend.rank >= 1 && legend.rank <= 10) return { kind: 'top_ten' };
  if (rounds != null) {
    if (rounds > 1) return { kind: 'played', n: rounds };
    if (rounds === 1) return { kind: 'first' };
  }
  return null;
}

/** Familiarity RPC is bounded at 50 ids per call. */
export const FAMILIARITY_BATCH = 50;

export function chunkIds(ids: string[], size = FAMILIARITY_BATCH): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < ids.length; i += size) out.push(ids.slice(i, i + size));
  return out;
}

/** A failed or absent familiarity read yields an empty map: the rounds tiers go silent, nothing else. */
export function familiarityMap(
  results: Array<{ data: unknown; error: unknown }>,
): Map<string, number> {
  const out = new Map<string, number>();
  for (const res of results) {
    if (res.error || !Array.isArray(res.data)) continue;
    for (const r of res.data as Array<{ user_id: string; rounds: number | string | null }>) {
      const n = r.rounds == null ? NaN : Number(r.rounds);
      if (r.user_id && Number.isFinite(n)) out.set(r.user_id, n);
    }
  }
  return out;
}

/** Personal commenters only — a business has no rounds. */
export function standingUserId(c: Pick<CommentV2, 'actor_type' | 'actor_id' | 'user_id'>): string | null {
  if (c.actor_type === 'business') return null;
  return c.actor_id || c.user_id || null;
}

/**
 * A REPLY INHERITS NOTHING AND REPEATS NOTHING: walking the thread in render
 * order, only a commenter's FIRST appearance carries their line.
 * Brief 150: the same walk carries the WHOLE identity line (hcp, standing,
 * business label) via firstAppearanceIdentities — one rule, two payloads.
 */
function firstAppearanceWalk<T>(
  threads: CommentV2[],
  keyOf: (c: CommentV2) => string | null,
  valueOf: (key: string, c: CommentV2) => T | null | undefined,
): Map<string, T> {
  const out = new Map<string, T>();
  const seen = new Set<string>();
  const visit = (c: CommentV2) => {
    const k = keyOf(c);
    if (!k || seen.has(k)) return;
    seen.add(k);
    const v = valueOf(k, c);
    if (v) out.set(c.id, v);
  };
  for (const t of threads) {
    visit(t);
    for (const r of t.replies) visit(r);
  }
  return out;
}

export function firstAppearanceStandings(
  threads: CommentV2[],
  byUser: Map<string, Standing>,
): Map<string, Standing> {
  return firstAppearanceWalk(threads, standingUserId, (uid) => byUser.get(uid));
}

/** Brief 150 — the comment standing's printed text (existing locale strings). */
export function commentStandingSegment(
  s: Standing | null | undefined,
  t: (k: string, o?: Record<string, unknown>) => string,
): { text: string; record: boolean; tier: string } | null {
  if (!s) return null;
  const text =
    s.kind === 'record' ? t('comments.standingRecord', { value: s.value })
    : s.kind === 'top_ten' ? t('comments.standingTopTen')
    : s.kind === 'played' ? t('comments.standingPlayed', { count: s.n })
    : t('comments.standingFirst');
  return { text, record: s.kind === 'record', tier: s.kind };
}

/** Brief 150 — the identity line's data for one commenter. */
export interface CommentIdentity {
  hcp: number | null;
  standing: Standing | null;
  businessLabel: string | null;
}

/** Business key is namespaced so a business id can never collide with a member id. */
function identityKey(c: CommentV2): string | null {
  if (c.actor_type === 'business') return c.actor_id ? `b:${c.actor_id}` : null;
  const uid = standingUserId(c);
  return uid ? `p:${uid}` : null;
}

export function firstAppearanceIdentities(
  threads: CommentV2[],
  standingByUser: Map<string, Standing>,
  hcpByUser: Map<string, number>,
  categoryByBusiness: Map<string, string | null>,
  labelFor: (category: string | null) => string,
): Map<string, CommentIdentity> {
  return firstAppearanceWalk(threads, identityKey, (key) => {
    const id = key.slice(2);
    if (key.startsWith('b:')) {
      return { hcp: null, standing: null, businessLabel: labelFor(categoryByBusiness.get(id) ?? null) };
    }
    const hcp = hcpByUser.get(id) ?? null;
    const standing = standingByUser.get(id) ?? null;
    return hcp == null && !standing ? null : { hcp, standing, businessLabel: null };
  });
}

/** Familiarity with best gross (get_course_familiarity now returns rounds, best_gross). */
export interface Familiarity { rounds: number; bestGross: number | null }

export function familiarityDetailMap(
  results: Array<{ data: unknown; error: unknown }>,
): Map<string, Familiarity> {
  const out = new Map<string, Familiarity>();
  for (const res of results) {
    if (res.error || !Array.isArray(res.data)) continue;
    for (const r of res.data as Array<{ user_id: string; rounds: number | string | null; best_gross?: number | string | null }>) {
      const n = r.rounds == null ? NaN : Number(r.rounds);
      if (!r.user_id || !Number.isFinite(n)) continue;
      const b = r.best_gross == null ? NaN : Number(r.best_gross);
      out.set(r.user_id, { rounds: n, bestGross: Number.isFinite(b) ? b : null });
    }
  }
  return out;
}

/**
 * BRIEF_LIKES_SHEET H.4 — the likes sheet's tiers, highest only:
 * record > best gross here > played here (once / n times) > nothing.
 */
export type LikerStanding =
  | { kind: 'record'; value: number }
  | { kind: 'best'; value: number }
  | { kind: 'played'; n: number };

/**
 * WHY THIS IS NOT standingFor, AND WHY THE TWO ARE NEVER TO BE UNIFIED INTO ONE
 * RULE. They answer different questions about the same person.
 *
 * A COMMENT is a statement, qualified by FAMILIARITY: how much of this course
 * you have actually seen. So standingFor's third tier is a ROUNDS COUNT.
 * A LIKE is an acknowledgement of a score, qualified by ACHIEVEMENT: what you
 * have managed here. So likerStandingFor's second tier is the BEST GROSS.
 *
 * Both share the record tier, and both fall silent when nothing is known.
 *
 * The top-ten tier is deliberately absent here: "Best here 71" already carries
 * the number that top-ten would only hint at, so keeping both would say the
 * same thing twice.
 */
export function likerStandingFor(
  legend: LegendHit | undefined,
  fam: Familiarity | undefined,
): LikerStanding | null {
  if (legend && legend.rank === 1) return { kind: 'record', value: legend.value };
  if (fam?.bestGross != null) return { kind: 'best', value: fam.bestGross };
  if (fam && fam.rounds >= 1) return { kind: 'played', n: fam.rounds };
  return null;
}
