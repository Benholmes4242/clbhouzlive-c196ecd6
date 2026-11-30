# Briefs 65, 66, 66A, 66B — build report (STOPPED at shard 2)

Commits: f9050a55ba (65), ed6f79d4b2 (66–66B), c7b9a6031f (phone-width fixes).

## STOP
Shard 2/4 (`bunx vitest run --shard=2/4 --maxWorkers=2`, json reporter) failed one test:
`src/test/tourDockCorrections.test.tsx:93` — "Tour dock frost corrections > week headers retain their normal backgrounds until stuck, then become transparent".
Tool's words: `expect(element).toHaveStyle()  - background: rgb(14, 14, 17);  + background: rgb(10, 10, 12);`
Cause: the assertion `expect(headers[0]).toHaveStyle({ background: '#0E0E11' })` encodes the old shaded THIS WEEK header. Brief 66 §3 moves that emphasis into the lifted This week card; the section labels now sit on the page canvas, as in mock66 (`.sc-wh` has no background). The docking behaviour the test also checks (transparent when stuck) is unchanged.
This file is not in Brief 66's list of tests that may be updated, so nothing was edited. Shards 3 and 4 were not run.
Shard 1: 2,715 passed / 253 files, 0 failed, 0 skipped. Shard 2: 2,691 passed, 1 failed, 0 skipped / 2,692 in 253 files.

## Brief 65
- Order: AlsoThisWeek, ComingUp, News, World rankings. StoryBand and OverviewPhotoSlot no longer render. Still imported by: OverviewPhotoSlot.tsx (imports StoryBand), OverviewPageV3 (selectOverviewBandStory/selectOverviewSlotStory only), tests overviewRhythm and tourOverviewDesignA.
- News: buildOverviewNewsItems(band, slot, selectOverviewNews(...)) deduplicated; OverviewNewsSection = HybridHead + OverviewLeadCard + NewsPairCard pair + NewsListRow rows card (likes 0 on the overview).
- Readiness: StoriesReady now waits on `leadReady` — OverviewLeadCard's onSettled fires on image load or error (or at once with no image), with a 4 s ceiling so a stalled image cannot hold the page. Shell recorder reads the new pair/rows markup; the shell draws News before Rankings.
- Rankings: HybridHead title + `.ov65-lede` tail, Brief 63 `lb63-chip` buttons, one `.ov48-card` with header (# / PLAYER / SINCE or WINS / PTS), five rows, YOUR PLAYERS group and the climb last. No amber. Shared `Movement` keeps its colours for Also this week; the card uses RankMovement with CSS colours.
- Rule conflict for a ruling: the brief's group label is rgba(.45) and the climb label rgba(.5), while the Core eyebrow rule says eyebrows are ink #F8FAFC. The brief was followed.

## Brief 66 / 66A / 66B
- Head, tiles, sections, row, lifted card, year divider and break card as specified (schedule66Rules.ts, schedule66.css under .sc66).
- §5 island count: the island counted tour picker ROWS with a completed or upcoming slide (`allToursCaption`, src/features/tourhub/components/tourIslandRules.ts:85, rows from useTourPickerRows), so last week's finished tours and next slides counted. The Schedule bucketed events by start date into Monday–Sunday weeks (useMergedSchedule.ts week buckets, timelineUtils.weekKey). The island was wrong. Both now use isThisWeekStart over the merged schedule rows (useThisWeekCount, same query key). Single-tour count shows only on the Schedule tab.
- isMajor for AfrAsia Bank Mauritius Open: getContextLabel (utils/tournamentClassification.ts:122–134) matches the cross-tour keyword 'us open' inside "mauritiUS OPEN". Not changed. It also drives the "10 D Next major" tile today.
- Conflict for a ruling: §4 and mock66 leave a defender row's right column empty, but the scope says purse stays among what each event shows, and a row-data test asserts it. The purse was kept under DEFENDS.
- 66A: 332 rows for 2026-01-01..2028-01-01 (182 in 2026, 150 in 2027), under the 1,000 limit. Winners and leaders cover live/completed (all current year); the defender lookup builds an entry for every row with a defender.

## Tests changed (assertions quoted in git diff; see test-diffstat.txt)
worldRankingsRebuild (RailChips role 'tab'→'button' ×7; data-overview-title→data-hero-head-title ×3; header children 3→4 ×2; flag inline size→ov65 classes; bar fill colours→data-leader; amber wash→none + white star), eyebrowColourCanon (YOUR PLAYERS label colour→ov65-rk-group class), overviewRhythm (three page-order tests rewritten for one News section; News mock now OverviewNewsSection), tourOverviewShellV2 (shell order story,rankings,news→story,news,rankings), scheduleSeasonRow (eight row-markup tests rewritten to the sc66 row; data assertions kept).
Added: src/test/brief65Overview.test.tsx (14), src/test/brief66Schedule.test.tsx (20).

## Phone widths (Chromium, 320 and 430)
The lead card is 288/398×300 with its photo; the rankings card fits; no horizontal overflow; Schedule rows don't overflow. "Von Dellingshausen" moves to its own line in full at 320; a MAJOR badge row was checked. Island reads "3 events this week", matching THIS WEEK (3).
Unconfirmed: iOS Safari search-row centring (News), real-phone views.

## Rulings close-out (30 Nov 2026) — commit 6c94d06b14

1. `src/test/tourDockCorrections.test.tsx` lines 93 and 98 (authorised). Before: `expect(headers[0]).toHaveStyle({ background: '#0E0E11' });` After: `expect(headers[0]).toHaveStyle({ background: TOUR_CANVAS });`. The transparent-when-docked assertions (94, 99) are unchanged.
2. Purse: already in the right column for every upcoming event with a purse, defender or not (PURSE 9px/700/.12em rgba(.45) over 14px/700 rgba(.8)); finished = winning score, live = leader's score. Only header/inline comments changed. Row-data test unchanged and passing.
3. Rankings group labels at 45%/50%: accepted as built.
4. Major detection: new `hasKeyword` whole-word matcher in `tournamentClassification.ts`, applied to CROSS_TOUR, PGA, LPGA and CHAMPIONS major keyword lists. LPGA `'us women'` had the same substring fault (would match "…mauritius women…"). Signature/playoff lists left as substring. New `src/test/majorWholeWord.test.ts` (9 tests). U.S./US Women's Open tested under LPGA Tour, since the cross-tour branch deliberately excludes "women". Loaded schedule (517 rows from 2025): only AfrAsia Bank Mauritius Open (18 Dec 2025, 10 Dec 2026) changes, MAJOR CHAMPIONSHIP → DP WORLD TOUR EVENT.

### Shard run — STOPPED at shard 3
- Shard 1: 2,715 passed / 0 failed / 0 skipped, 253 files
- Shard 2: 2,692 / 0 / 0, 253 files
- Shard 3: 2,855 / 1 / 0, 253 files — STOP. Shard 4 not run.
- Failure: `src/test/brief18EyebrowInk.test.tsx:180:68`, "every Part 1 eyebrow declaration computes to rgb(248, 250, 252)": `AssertionError: src/features/tourhub/overview/sections/WorldRankings.tsx [world-rankings-1] is found exactly once: expected +0 to be 1`.
- Cause: Brief 65 (f9050a55ba) moved the climb label's colour from inline `INK` to the `ov65-climb-label` class at 50% (accepted in ruling 3), so the fixture site `world-rankings-1` in `src/test/fixtures/brief18EyebrowSites.json` no longer locates an inline colour. No test or fixture edited.

## Second eyebrow ruling — commits 401f8d83e4, 33a4a57194
- Removed site: `{ "file": "src/features/tourhub/schedule-v2/ScheduleTab.tsx", "key": "schedule.nextMajor.label" }` (with world-rankings-1: 112 → 110).
- Added `data-eyebrow="canon-section-head"` at `src/features/tourhub/_shared/CanonSectionHead.tsx:30` (attribute only) and site `{ "file": "src/features/tourhub/_shared/CanonSectionHead.tsx", "eyebrow": "canon-section-head" }`; `toHaveLength(111)`. Covers every HybridHead/HeroSectionHead eyebrow, including World rankings and News. Sites are one test case, so the file count is unchanged.

### Shard run on 33a4a57194 — STOPPED at shard 4
- 1/4: 2,715 / 0 / 0 (253 files); 2/4: 2,692 / 0 / 0 (253); 3/4: 2,856 / 0 / 0 (253); 4/4: 3,083 passed / 1 failed / 0 skipped (251).
- Failure: `src/test/brief50Played.test.tsx:163:71`, "3 you-line Brief 54 freezes the line slot: played keeps its height after untick; unplayed never grows one": `AssertionError: expected <div class="pl-you" …(2)>…(2)</div> to be null`.
- The test file and BrowseCourseCard are unchanged since 36c663d8df. Not rerun, no edit (stop rule). Reconciliation withheld until a ruling.

## Close-out — brief50Played ruling (30 Nov 2026)

- Timing flake recorded: `src/test/brief50Played.test.tsx` — "3 you-line Brief 54 freezes the line slot: played keeps its height after untick; unplayed never grows one". One failure in shard 4/4 on `33a4a57194` (`AssertionError: expected <div class="pl-you" …(2)>…(2)</div> to be null`). Three standalone runs at HEAD `ddc4aeb3dd` (code identical to `33a4a57194`; diff is report/shard JSON only): 20/20, 20/20, 20/20. No test edited.
- Shard 4/4 rerun alone (json reporter, `shards/shard4-rerun.json`): 3,084 passed, 0 failed, 0 skipped, 251 files.
- Final: shards 1–3 (2,715 / 2,692 / 2,856) + rerun shard 4 (3,084) = **11,347 passed / 1,010 files**, 0 failed, 0 skipped.
- By-name reconciliation from 11,304 / 1,007 (`test-count-reconcile/now-*.json`): only differences are new files `brief65Overview.test.tsx` +14, `brief66Schedule.test.tsx` +20, `majorWholeWord.test.ts` +9. Every other file count identical. Authorised edits (tourDockCorrections lines 93/98, brief18EyebrowSites entries and toHaveLength 111) are quoted above and change no test counts.
- Briefs 65–66B closed. iOS Safari search-row centring remains unconfirmed.
