# Brief 63 — Tour Leaderboards tab, live state

Status: **STOPPED before the four shards** — 12 existing tests fail because they encode the live presentation this brief replaces. None edited.

## Built (live state only: selected event status `inprogress`, suspended included)
Upcoming/finished events that are still in the live list keep today's layout untouched (63A–63D scope).
- §1 Hero: `OverviewHybridPhoto` with the tournament page's live props (liveHeroState via effectiveCurrentRound/roundsFromSchedule, `useOverviewRoundState`, `useBatchCourseImages`, `formatOverviewDateRange`, zone, fieldSize, `liveFactsLine` from `usePickField` + course-hole glance). No wrapper style or height override; `CHROME_CLEARANCE` top padding removed so the photo runs under the islands.
- §2 Chips (>1 live event): `.lb63-chips` under the hero, `shortEventName` + leader surname/`N tied` and score (getScoreColor dark; selected under-par #C9362B). Selection uses the existing `onSelectEvent` (`?event=`). Opacity-only press.
- §3 Tiles: `HybridTiles` — Finished today ring (finished/field excluding missed cut), Low today (`lowRoundScore`), Field today (`fieldAverageToday`, FIELD_GATE). FieldAverageTracker analytics kept.
- §4 Your players: `HybridHead` + ov48 card, rows without header; title from `liveTabYourPlayersTitle` (positionWord + new `numberLanguage.tied`).
- §5 Board: `HybridHead` Leaderboard + live dot, `boardTitle` leader title, 34×34 search button (existing toggle/filter behaviour). New `LiveTabRows` (`LiveTabBoard.tsx`): grid 26/22/1fr/34/26×n/38, gap 4, rows 42, sticky header under islands with DockBlur via `useDockedStuck`; movement from `movementFromRounds`; flag via CountryFlag sm (16×12); ★ and ClbhouzPickMark; tee times from existing teeTimes; round tones; leader wash; cut row from `resolveCutDisplay`/`hybridCutFooter`; rows below cut opacity .45; footnote with absent clauses dropped. Row tap/Enter/Space → existing ScorecardSheet.
- Weights: every 800 in the mock built as 700.
- New locale keys `liveTab.*` and `numberLanguage.tied` in all six locale files (English copy).
- FullBoardSheet/LiveBoard/BoardTable untouched.

## Tests
New `src/test/brief63LiveTab.test.tsx` (12 tests, all pass).

Failing existing tests (tool's own words), all reading the retired live-tab selectors (`data-board-row`, `.tour-board-title`, figures row, `data-board-sticky-header`, `.tour-board-search-btn`, kicker):
1. `leaderboardsPage.test.tsx:65:20` the title wraps with no nowrap or ellipsis — `expected null not to be null`
2. `leaderboardsPage.test.tsx:80:69` live below the field gate shows ON COURSE and LOW TODAY — `expected null not to be null`
3. `leaderboardsPage.test.tsx:91:68` live at the gate adds FIELD AVERAGE TODAY — `expected null not to be null`
4. `leaderboardsPage.test.tsx:114:72` LEADERBOARD is ink, not amber — `expected null not to be null`
5. `leaderboardsPage.test.tsx:123:15` the search button toggles the SearchFieldBox row — `Unable to fire a "click" event - please provide a DOM element.`
6. `leaderboardsPage.test.tsx:186:78` (a) between rounds: AFTER ROUND 1 kicker — `the given combination of arguments (undefined and string) is invalid for this assertion…`
7. `leaderboardsPage.test.tsx:197:19` (b) between rounds with tee times — `expected [] to include '12:10'`
8. `leaderboardsPage.test.tsx:206:19` (c) mid round — `expected [] to deeply equal ArrayContaining ["9", "13:30"]`
9. `leaderboardsPage.test.tsx:221:73` (e) the movement legend renders only when a movement mark exists — `expected 0 to be greater than 0`
10. `removeBoardHoleMarks.test.tsx:46:23` Space opens the sheet and a row without player id is not tappable — `expect(received).not.toHaveAttribute()` (queries `[data-board-row="team"]`)
11. `removeBoardHoleMarks.test.tsx:55:41` leaderboard is single-line at the overview board sizes — `expected undefined to be ''` (old 31px BoardTable row)
12. `tourDockCorrections.test.tsx:105:20` LeaderboardTab opts its real BoardTable into page frost — `expect(received).toHaveAttribute()` (`data-board-sticky-header`)

Two other removeBoardHoleMarks row-tap tests pass after rows gained the player name as accessible label.

Proposed (needs Ben's ruling): re-point 1–12 at the Brief 63 equivalents (or retire those superseded by brief63LiveTab), quoting each change.

Projected total once resolved: 11,150 + 12 = 11,162 tests, 995 files.

## Not done / not verified
- Screenshots at 390/320: no event is live in the preview right now (the tab redirects to Overview), so none taken.
- Chip score colour on the selected chip for even/over par: uses the chip's line-2 ink (brief only specified under par).
- Your players: when the best-placed followed player is below the cut, the title is only the wrong-side clause.
- No SQL, no migrations, feed_config/round_pool_cap untouched.
