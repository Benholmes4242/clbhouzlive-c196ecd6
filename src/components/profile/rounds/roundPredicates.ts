/** Pure round predicates have only a type dependency on the reader, so reader mocks cannot replace Rounds-tab rules. */
import type { ProfileRound } from './useProfileRounds';

/** The canonical round-unit test (PersonalBestsSection). Unknown rows fail it. */
export const isFullEighteen = (s: ProfileRound) =>
  s.whs_joined && !s.is_nine_hole && s.total_holes === 18;

/** Addendum E (AA/AB): THE one Rounds-tab population — scored full 18s. Head count,
 *  average, tiles, chart gate and Where you play all share it; define it nowhere else.
 *  Consequence accepted: an unscored 18-hole round counts nowhere on the tab. */
export const scoring = (r: ProfileRound) => isFullEighteen(r) && r.gross_score != null;