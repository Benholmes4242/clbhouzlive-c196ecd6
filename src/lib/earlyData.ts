/**
 * EARLY DATA threshold - single source of truth.
 *
 * Consumers: business club analytics, and the golfer profile Rounds tab's
 * Where you play share-of-play title (Brief 105 addendum A). Courses stat browse and
 * Discover rails no longer surface an "Early data" label on the course card,
 * so this constant is the shared guard for those two surfaces' small samples.
 *
 * Change the number here and every surface follows.
 *
 * ASCII only.
 */
export const EARLY_DATA_MIN_ROUNDS = 10;

export function isEarlyData(rounds: number | null | undefined): boolean {
  return rounds != null && rounds < EARLY_DATA_MIN_ROUNDS;
}
