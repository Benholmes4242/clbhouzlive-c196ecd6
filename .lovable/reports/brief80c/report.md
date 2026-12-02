# Brief 80C — remove Standout rounds; complete reviews only in "In golfers' words"

## Files deleted
- src/components/courses/browse/StandoutRoundsSection.tsx, useCoursesStandoutRounds.ts, standoutRoundsRules.ts, standout-rounds.css (no remaining importers outside tests).

## Files changed
- src/components/courses/CoursesBrowsePage.tsx — section, import and `standoutRounds` gate id removed.
- src/components/courses/browse/sectionShells.tsx — StandoutRoundsShell removed.
- src/components/courses/browse/LatestReviewsSection.tsx — `isCompleteReview` filter (text, design/condition/clubhouse/facilities, overall, ≥1 media); section-scoped.

## Category-score columns
`design_score`, `condition_score`, `clubhouse_score`, `facilities_score` — already selected by useBrowseReviews; no select change.

## Test edits (approved)
- coursesWholePageHold.test.tsx — Standout mock and ready ids removed; parent check uses whoPlaying.
- coursesBrowseHighestRatedRemoval.test.tsx — Standout mock line removed.
- latestCoursesSection.test.tsx — gate/mount order now whoPlaying → clbhouzTen.
- latestReviewsTwoReads.test.tsx — `media` fixture given text and four category scores; assertions unchanged. (Earlier focused failure: focused-fail.log.)

## Full run (sequential, foreground, JSON)
| Shard | Tests | Files | Failed / skipped |
|---|---|---|---|
| 1 | 2,845 | 258 | 0 / 0 |
| 2 | 2,761 | 258 | 0 / 0 |
| 3 | 2,829 | 258 | 0 / 0 |
| 4 | 3,088 | 255 | 0 / 0 |
| **Total** | **11,523** | **1,029** | 0 / 0 |

## Reconciliation against 11,555 / 1,030
| File | Before | After | Delta |
|---|---|---|---|
| src/test/coursesStandoutRounds.test.tsx | 39 | removed | −39 |
| src/test/standoutFallbackInitials.test.tsx | 1 | removed | −1 |
| src/test/coursesTrim80C.test.tsx (new) | — | 8 | +8 |
| All other 1,027 files | unchanged | unchanged | 0 |

11,555 − 40 + 8 = 11,523; 1,030 − 2 + 1 = 1,029.

## Screenshot
courses-bottom-390.png (390×844, signed out, scrolled to the end). The bottom of the page is the course list. No Standout rounds node is present. "In golfers' words" did not render in the live preview data, which means no live review currently meets all four requirements (or the signed-out read returns none); not separately verified.
