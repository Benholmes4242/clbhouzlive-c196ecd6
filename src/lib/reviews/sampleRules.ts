/** REVIEWS_SAMPLE_1: fixed sample policy for every Reviews state. No settings
 * or fallback defaults. Counts are community counts AFTER viewer exclusion.
 * REVIEWS_STATE_1: absence uses TOTAL course ratings, never the excluding count
 * (a viewer-only rating is still a rated course). Other forms remain deferred. */
export const REVIEWS_SAMPLE = Object.freeze({ average: 2, distribution: 5, middle80: 10, splitBand: 10 });

export function reviewsCourseState(totalRatings: number): 'none' | 'rated' {
  return totalRatings === 0 ? 'none' : 'rated';
}

export const hasCommunityAverage = (count: number): boolean => count >= REVIEWS_SAMPLE.average;
/** REVIEWS_STATE_3 is selected by total ratings; its average still gates AFTER exclusion. */
export const isFewReviews = (totalRatings: number): boolean => totalRatings >= 2 && totalRatings < REVIEWS_SAMPLE.distribution;
/** REVIEWS_STATE_4 shares State 3's screen; chart eligibility is independently excluding. */
export const isFiveToNineReviews = (totalRatings: number): boolean => totalRatings >= REVIEWS_SAMPLE.distribution && totalRatings < REVIEWS_SAMPLE.middle80;
/** Brief 91: ten and more share the one rated page (FewReviews) with 2–9. */
export const isTenPlusReviews = (totalRatings: number): boolean => totalRatings >= REVIEWS_SAMPLE.middle80;
export const hasRatingDistribution = (count: number): boolean => count >= REVIEWS_SAMPLE.distribution;
export const subScoreBandStatistic = (count: number): 'min-max' | 'middle-80' =>
  count >= REVIEWS_SAMPLE.middle80 ? 'middle-80' : 'min-max';

/** A split needs at least two eligible bands; small bands are never drawn. */
export function showableSplitBands<T extends { count: number }>(bands: readonly T[]): T[] {
  const eligible = bands.filter((band) => band.count >= REVIEWS_SAMPLE.splitBand);
  return eligible.length >= 2 ? eligible : [];
}