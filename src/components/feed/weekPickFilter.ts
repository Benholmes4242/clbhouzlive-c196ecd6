/**
 * HOME ROUND-OF-THE-WEEK DE-DUPLICATION (Brief 127).
 * While a round is the week's pick, Home leaves its own ROUND post out of the
 * feed because the Round of the week slab already shows it. Only applied when
 * the slab will actually render (signed in, a string pick, and a feed long
 * enough to reach the slab), so the round is never hidden everywhere. Photo or
 * video posts that merely attach the round are not round posts and stay.
 * A round post already painted as an ordinary card this session is latched and
 * stays (no card vanishes after paint). Home only.
 */
import { HOME_RAIL_CADENCE } from './homeRailCadence';

export function weekPickSlabQualifies(input: {
  signedIn: boolean;
  weekPickScoreId: string | null | undefined;
  postCount: number;
  hasNextPage: boolean;
}): boolean {
  return input.signedIn
    && typeof input.weekPickScoreId === 'string'
    && (input.postCount > HOME_RAIL_CADENCE.first || input.hasNextPage);
}

export function filterWeekPickRoundPost<P extends { id: string }>(
  posts: P[],
  input: {
    signedIn: boolean;
    weekPickScoreId: string | null | undefined;
    hasNextPage: boolean;
    /** Round post -> score id (round posts only). */
    postScoreIdMap: { get(id: string): string | undefined | null };
    /** Post ids already painted as ordinary cards this session. */
    painted: ReadonlySet<string>;
  },
): P[] {
  if (!weekPickSlabQualifies({ ...input, postCount: posts.length })) return posts;
  const pick = input.weekPickScoreId as string;
  const out = posts.filter((p) => input.postScoreIdMap.get(p.id) !== pick || input.painted.has(p.id));
  return out.length === posts.length ? posts : out;
}
