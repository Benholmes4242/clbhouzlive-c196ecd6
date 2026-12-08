/**
 * HOME'S RAIL INSERTION RULE (Phase 3, option A).
 * Deliberately NOT shared with Explore's shelfCadence: Phase 4 retires Explore's Community composition, so a shared abstraction would be deleted work.
 *
 * Slots are keyed on a post card's postIndex (real cards only), so a rail that
 * lands after card 6 stays after card 6 when page two arrives.
 */
export const HOME_RAIL_CADENCE = { first: 6, every: 6 } as const;

export type HomeRailKind = 'featuredRound';

/** The rail's ordinal in the feed (0 = first rail) after card `postIndex`, or null.
 *  This is the analytics `pos` — the same kind of number Explore sends. */
export function homeRailOrdinalAfter(postIndex: number): number | null {
  const n = postIndex + 1 - HOME_RAIL_CADENCE.first;
  if (n < 0 || n % HOME_RAIL_CADENCE.every !== 0) return null;
  return n / HOME_RAIL_CADENCE.every;
}

/** The week's pick, once per feed session; every later rail renders nothing. */
export function homeRailKindFor(ordinal: number): HomeRailKind | null {
  return ordinal === 0 ? 'featuredRound' : null;
}

/** Rail rendered AFTER the card at `postIndex` (0-based), or null. */
export function homeRailAfter(postIndex: number): HomeRailKind | null {
  const ordinal = homeRailOrdinalAfter(postIndex);
  return ordinal == null ? null : homeRailKindFor(ordinal);
}

/** Brief 131 — the rail ordinal after display card `index` when `leadCount` own
 *  posts sit above the first ranked card; own posts never move the slab. */
export function homeRailOrdinalAfterRanked(index: number, leadCount: number): number | null {
  const ranked = index - leadCount;
  return ranked < 0 ? null : homeRailOrdinalAfter(ranked);
}
