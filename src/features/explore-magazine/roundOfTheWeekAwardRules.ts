/**
 * Brief 289 — the Round of the week award's headline rules: WHY IT WON, and
 * the hole a tier-1 feat happened on. Pure; no reads.
 */
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import { standingOrdinal } from './ordinal';
import type { FeaturedRound } from './useFeaturedRound';

export type K = (key: string, opts?: Record<string, unknown>) => string;

/** The hole a tier-1 feat happened on: the ace (strokes 1) or the albatross
 *  (three under par). Null when the hole data is not there. */
export function featHole(shape: HoleShape | null | undefined, kind: 'ace' | 'albatross'): number | null {
  if (!shape) return null;
  const hit = shape.holes.find(h => h.strokes != null && h.par != null && (kind === 'ace' ? h.strokes === 1 : h.strokes - h.par <= -3));
  return hit ? hit.holeNo : null;
}

/**
 * WHY IT WON, as the headline and the line under it. The words are the ones
 * the card already used, except beating the handicap, which now reads
 * "9 better than handicap" instead of "−9 vs handicap".
 */
export function awardHeadline(
  r: FeaturedRound,
  shape: HoleShape | null | undefined,
  net: number | null,
  k: K,
  locale: string,
): { headline: string; sub: string | null } {
  const course = r.course_name?.trim() || null;
  const holeSub = (hole: number | null) => hole == null
    ? course
    : course
      ? k('award.holeSub', { hole: standingOrdinal(hole, locale), course, defaultValue: '{{hole}} · {{course}}' })
      : k('award.holeOnly', { hole: standingOrdinal(hole, locale), defaultValue: '{{hole}} hole' });
  switch (r.tier) {
    case 1: {
      const ace = r.reason === 'hole_in_one' || (r.reason !== 'feed_albatross' && (r.holes_in_one ?? 0) > 0);
      return ace
        ? { headline: k('holeInOne'), sub: holeSub(featHole(shape, 'ace')) }
        : { headline: k('albatross'), sub: holeSub(featHole(shape, 'albatross')) };
    }
    case 2: {
      const joint = (r.joint_count ?? 0) > 0;
      const sub = r.gross == null
        ? course
        : course
          ? k(joint ? 'award.recordJointSub' : 'award.recordSub', { gross: r.gross, course, defaultValue: joint ? '{{gross}} · the joint lowest on clbhouz at {{course}}' : '{{gross}} · the lowest on clbhouz at {{course}}' })
          : String(r.gross);
      return { headline: k(joint ? 'courseRecordJoint' : 'courseRecord'), sub };
    }
    case 3:
      if (r.reason === 'birdie_run') return { headline: k('birdieRun', { count: r.birdie_run }), sub: course };
      if (r.reason === 'eagle_brace') return { headline: k('eagleBrace', { count: r.eagles }), sub: course };
      if (r.reason === 'stableford_45') return { headline: k('pointsFeat', { count: r.stableford, defaultValue: '{{count}} points' }), sub: course };
      return { headline: k('underPar'), sub: course };
    case 4:
      if (r.reason === 'stableford_40') return { headline: k('pointsFeat', { count: r.stableford, defaultValue: '{{count}} points' }), sub: course };
      if (r.reason === 'birdie_haul') return { headline: k(r.birdies === 1 ? 'birdieHaul_one' : 'birdieHaul_other', { count: r.birdies }), sub: course };
      return { headline: k('cleanCard'), sub: course };
    default: {
      const v = r.vs_hcp;
      if (v == null) {
        return net != null
          ? { headline: k('netFact', { net }), sub: course }
          : { headline: course ?? k('label'), sub: null };
      }
      if (v < 0) return { headline: k('award.betterThanHcp', { count: Math.abs(v), defaultValue: '{{count}} better than handicap' }), sub: course };
      if (v === 0) return { headline: k('award.toHcp', { defaultValue: 'Played to handicap' }), sub: course };
      return { headline: k('vsHandicapFeat', { signed: `+${v}`, defaultValue: '{{signed}} vs handicap' }), sub: course };
    }
  }
}
