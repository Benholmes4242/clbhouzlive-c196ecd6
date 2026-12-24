# Brief 252 — report after the rulings on the stop report (24 Dec 2026)

## Checks

| Check | Result |
|---|---|
| Typecheck (`oj typecheck -b --noEmit`) | exit 0, no errors (was 14, all the protected Top 10% test values) |
| Lint (`bunx eslint .`) | 3,533 errors / 3,329 warnings. Brief 251: 3,536 / 3,329. No new finding in any file Brief 252 changed |
| Tests, part 1 (`bunx vitest run --shard=1/4 --maxWorkers=2`) | 4,051 tests / 311 files / 0 failed — saved `87313e21b0` |
| Tests, part 2 | 4,106 / 311 / 0 failed — saved `f3572ff8c8` |
| Tests, part 3 | 4,293 / 311 / 0 failed — saved `4b92362ab4` |
| Tests, part 4 | 4,301 / 309 / 0 failed — saved `2c80831814` |
| **Tests, total** | **16,751 tests / 1,242 files / 0 failed** |
| Production build | exit 0, built in 56.38s |

Lint note: the full run printed 3,533 / 3,337. All 8 extra warnings were in the new screenshot fixture written for R7 (`src/test/fixtures/brief252Shots.tsx`); they were cleared afterwards and that file lints clean, which gives 3,329. The full lint was not run a second time.

### Test count

Brief 251: 16,737 / 1,241. Stop report: 16,753 / 1,242 (61 failed). Now: 16,751 / 1,242 (0 failed). The −2 since the stop report:

- `honoursPhase3.test.tsx` −1: the ladder case ran for three tiers, now two. (The plate case lost its top10 row and gained "Top 10% is gone: it is not a status tier".)
- `brief250.test.tsx` −2: three "status plate top10 (bronze, 10%) at small/large/big" cases replaced by one, "Top 10% is gone: it is not a status tier, so no plate is drawn for it".
- `notifRoute.parity.test.ts` +1: "a top10 status_risk row is left out of Activity; a top5 one stays" (R2).
- `brief241.test.tsx` 0: per name component, the top10 row replaced by "Top 10% is gone, so a top10 answer shows no plate".
- `brief247.test.ts` 0: the hero top10 row replaced by "Top 10% is gone: a top10 answer draws no line"; the card top10 row replaced by "Top 10% is gone: a top10 answer has no card and the ladder has no Top 10% row".

Every other file's count is unchanged. Every changed test line, before and after, is in `test-lines.md` beside this report.

## What was done, by ruling

**R1.** The 21 played-tile checks in brief206, brief207, brief222, coursesRecentlyPlayed79A, portraitReviewCards80A, proVerification2B and railTileShapes now assert the stat line (`[data-card-stat]`) and the Part 5 CSS, as ruled. Titles reworded only where they named figures.

**R2.** Top 10% in honoursPhase3, brief241, brief244, brief247, brief250 and notifRoute.parity: data switched to top5 / 5% / silver where top10 was only data; one "tier is gone" assertion where Top 10% was the subject; ladders two rows; the not-in-yet plate is the dimmed 5%; the earned moment uses top1 and top5. No app code was changed for this. `profile99.test.tsx` needed nothing: its `top10` is the Top Ten post kind, not the status tier.

Test figures I had to pick, since the old ones sat on the Top 10% line: the chasing golfer holds Top 5% at +4.1 chasing +4.6 (dot at 71%, where the old case asserted 50%); the chasing course scores 9.02 against 8.70 and 9.07. They are in `test-lines.md`.

**R3.** pf1ComposerGolf: "a personal member can attach a round of any age; a member with no rounds cannot". The business case beside it is unchanged.

**R4.** Removed from brief247.test.ts: the `invalidateCourseStatuses` import and its one use, and the assertion pinning `CourseStatusMark.tsx` (with its comment). Deleted: `src/features/course-status/CourseStatusMark.tsx`, `useCourseStatuses.ts`, `courseStatusesCache.ts`, and from `courseStatus.css` the three `.cs-name` rules, the `.cs-mark` rule and their heading comment.

Left in place, for your word: `COURSE_STATUSES_CHUNK` in courseStatusRules.ts (brief247.test.ts still imports it); the `vi.mock` of the deleted `useCourseStatuses` at brief207.test.tsx:24 (harmless, but removing it is a test edit you have not ruled on); `get_course_statuses` in the generated database types and the old brief247 screenshot script.

**R5.** `leaderboard.css` (8 lines: the HoleMarks rules and their key) and `lately-tile.css` (5 lines: the lately marks and the "under" key swatch): #E24B3F → #C8372B, #F5C842 → #FFD200, #5E8FD9 → #2F63A8. #1E4577 and the bogey grey unchanged; shapes and sizes unchanged. The comment line is beside each set. `courseLatelyTiles.test.tsx` lines 156 and 157 changed, nothing else. The scorecard was not touched.

One thing I did not change: the lately key's Double and Triple swatches are #3B82F6, which is not one of the three colours you named, so they still differ from the marks above them.

**R6.** Cleared, in the files Brief 252 changed:
- `RegionRails.tsx`: the two literal strings; the stat words sit in helpers in the same file, as the file's other card wording does.
- `composerGolfRules.ts`: the two date calls now use `formatWeekdayShortGB`, `formatDayMonthShortGB` and `formatMonthLongGB`.
- `ComposerGolf.tsx` and `StageComposer.tsx`: the new card's words moved into composerGolfRules with the composer's other copy; two effect dependency lists corrected.
- `HeroCourseRecord.tsx` and `championsFlatBits.tsx`: the two helpers Brief 252 added moved into their own files (`heroRecordRules.ts`, `boardRowProfile.ts`), which is what the lint rule asks for.
- `brief252.test.tsx`: one dependency list.

Per-file comparison against the Brief 251 version of each changed file: 105 errors / 148 warnings before, 102 / 148 now.

## R7 — what I saw at 375px

These are the app's own components drawn in a browser with the reads stubbed, not the signed-in app. Screenshots are in Files.

**Played tiles, long name, three leads.** A name that needs two lines ("Alexander Fotheringham-Smythe") shows in full on two lines with its mark after it, and one stat line under it: "78 gross · +8", "Rated 8.5/10", "2 videos · 5 photos". No figure columns.

Two things to tell you:
1. A name too long for two lines ("Christopher Featherstonehaugh-Montgomery") ends in an ellipsis and its mark is cut off with it; on the round tile a sliver of the cut plate shows under the second line. This is the mock's own clamp, so I left it.
2. Beside a tile name the status plate draws 20px tall where PRO draws 14px. The tile name now wraps as text, and in that mode the plate takes the name's 13px type size while PRO sets its own. One declaration in status-mark.css would match them; it would also change the plate in comment previews and photo overlays, so I have not made it.

**PRO, Top 1%, Top 5% at every size.** 12px, 16px, 18px (island, PRO), 20px and 34px all measured at their height with squircle corners (4.1 / 5.4 / 6.1 / 6.5 / 10px); nothing is a pill and there is no bronze plate.

**Composer frames 1 to 4.** Frame 1 "Add your round / Latest: 78 (+8) at Royal St George's · Sun / Choose ›". Frame 2 the sheet with THIS WEEK, EARLIER IN DECEMBER, NOVEMBER, the tick and "On this post". Frame 3 the course with "From your round · Sun" and the round card with nines and 18 marks. Frame 4 the same with "Course changed to Royal St George's to match your round."

Differences from the mock: the mock's days read Sat/Wed because it was drawn for 2025; 20 December 2026 is a Sunday. The round card's top line reads "YOUR ROUND · SUNDAY" where the mock reads "YOUR ROUND · SAT 20 DEC"; that line is the existing one and Brief 252 did not change it.

**Colours against the scorecard.** I did not open a real feed post and its scorecard sheet. I drew the marks component the feed post and composer use beside the scorecard's own marks for the same 18 holes and read the colours back: birdie rgb(200, 55, 43) on both, double rgb(47, 99, 168) on both, bogey the same grey on both; the key's eagle is rgb(255, 210, 0) and triple rgb(30, 69, 119). The test round has no eagle or triple, so those two were checked on the key only.

## Files changed since the stop report

Modified: RegionRails.tsx, HeroCourseRecord.tsx, CourseLegendsDrilldown.tsx, BoardSection.tsx, FlatBoardSheet.tsx, championsFlatBits.tsx, courseStatus.css, lately-tile.css, leaderboard.css, StageComposer.tsx, ComposerGolf.tsx, composerGolfRules.ts.
Tests modified: brief206, brief207, brief222, brief241, brief244, brief247, brief250, brief252, courseLatelyTiles, coursesRecentlyPlayed79A, honoursPhase3, pf1ComposerGolf, portraitReviewCards80A, proVerification2B, railTileShapes, notifRoute.parity.
Added: heroRecordRules.ts, boardRowProfile.ts, src/test/fixtures/brief252Shots.tsx, src/test/brief252Shots.browser.py.
Deleted: CourseStatusMark.tsx, useCourseStatuses.ts, courseStatusesCache.ts.

Whole brief against Brief 251 (`950ac25c9d`): 66 modified, 20 added, 3 deleted, plus the two files above. The full list is `git diff --name-status 950ac25c9d`.

No SQL, no migration, no deploy, nothing published. `buttonBaseClassGuard`'s KNOWN list untouched.
