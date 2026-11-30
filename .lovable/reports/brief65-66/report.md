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
