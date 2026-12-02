# Brief 80B — partial implementation, tick geometry awaiting ruling

Baseline: accepted 80A **11,543 tests / 1,029 files**. Full suite has not run for 80B.

## Completed changes

- `src/features/played/PlayedTick.tsx`: reviewed entries have no card or row tick; PlayedPill labels the existing rated state REVIEWED; Top 100 never renders a you-line. Courses keeps its original latched line slot. Tick pin and write ownership are unchanged.
- `src/hooks/played/playedRules.ts`: list viewerPill returns rated or null (played is represented by the tick); round-lock toast says `Played via your handicap record`. The rated-lock copy for non-list callers remains unchanged.
- `src/utils/invalidateCourseRatingCaches.ts`: adds the `['played-courses']` invalidation to the canonical rating refresh. The existing review-delete success handler in ReviewComposerV2 already calls this helper after the deletion succeeds, so server flags refresh without a reload; no optimistic played flags or server writes added.

## Held clause: visible tick geometry

The brief says `0.8 × its current diameter, rounded to whole px` and `At today's 32px that is 26px`; the mock repeats 32px → 26px. Current `src/features/played/played.css:54` is **36px**, with no CSS override. A literal 20% reduction is **29px**, whereas the mock specifies **26px**. Ben was asked to choose; no diameter, icon size, offset or hit-area change has been made pending the answer. The 44px hit area remains unchanged. The final geometry test, 390px reviewed/played/not-played screenshot and full sequential suite wait on this ruling.

## Authorised existing test changes — list before any full run

Only `src/test/brief50Played.test.tsx` changed, within the brief's played-tick/viewer-pill/you-line authorisation:

1. `1–2 card tick > locked tick %o does not mutate and toasts` (two generated cases retained): via_round expected toast `You have rounds here` → `Played via your handicap record`; via_rating no longer clicks an absent tick and asserts no tick/toast instead. Why: reviewed list entries now hide their tick, round ticks remain locked.
2. `4 pill and scope > RATED / PLAYED pill from usePlayedCourses in card and list views` renamed `reviewed-only pill from usePlayedCourses in card and list views`. `[data-viewer-pill="played"]` changes from `.not.toBeNull()` to `.toBeNull()`; you-line count **1 → 0**. Why: played has no pill and Top 100 cards have no you-line.
3. `4 pill and scope > list-view tick toggles without opening the course; locked row does not untick`: replaces clicking `Dornoch played` and expecting `You've rated this course` with asserting that reviewed tick is absent and that toast was not fired. Why: reviewed rows have a pill and no tick; the unreviewed row toggle assertion stays.

No test file outside the authorised list changed. No case deleted. Existing `brief50Played.test.tsx` remains **20 → 20** cases.

## Focused checks

Command: `bunx vitest run src/test/brief50Played.test.tsx src/test/top100Ticks80B.test.tsx --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief80b/focused.json`.

**30 tests / 2 files passed, zero failed/skipped.** New `top100Ticks80B.test.tsx` currently has ten cases: card/row reviewed tick absence, tap/untick, locked round, grey unplayed, reviewed/unreviewed Top 100 line absence, retained Courses line, and review-delete refresh with/without remaining rounds. The two delete-refresh cases use the actual canonical invalidation helper and real played query to read the changed server response; they are labelled fixture tests, not live authenticated deletion verification.

| Test file | Baseline cases | Added so far | Removed | Current cases |
| --- | ---: | ---: | ---: | ---: |
| `src/test/top100Ticks80B.test.tsx` | 0 | 10 | 0 | 10 |
| `src/test/brief50Played.test.tsx` | 20 | 0 | 0 | 20 |
| All other 1,028 baseline files | 11,523 | 0 | 0 | 11,523 |
| Inventory projection only (not full-run result) | **11,543 / 1,029** | **10** | **0** | **11,553 / 1,030** |

No SQL, migrations, feed_config, round_pool_cap, Explore CourseBoardRows, unrelated course cards or review deletion writes were changed. Build telemetry's latest completed entry was build OK after the completed edits; an intermediate test union-property error was corrected before the focused checks.