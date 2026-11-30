# Brief 63 — Tour Leaderboards tab, live state

## Latest rerun — STOP on shard 1 (30 Nov 2026)

Revision: `771d46f283ff5c99752ae2ca4bd84565fe7182bc` (unchanged during the run).
Command: `bunx vitest run --shard=1/4 --maxWorkers=2`.
Actual result: **2,664 passed, 1 failed / 250 files passed, 1 failed**; 2,665 tests executed in 251 files; exit 1, duration 452.06s. Shards 2–4 did not run: the sequential command stopped immediately on this failure. No test, timeout or configuration was edited, and no retry was attempted.

Tool's own words:

```text
FAIL  src/test/noPressScale.test.ts > Brief 56 — no press scale anywhere in src > no source file contains a press scale
Error: Test timed out in 15000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ src/test/noPressScale.test.ts:122:3
    120|   });
    121|
    122|   it('no source file contains a press scale', () => {
       |   ^
    123|     const offenders: string[] = [];
    124|     for (const f of walk(ROOT)) {

 Test Files  1 failed | 250 passed (251)
      Tests  1 failed | 2664 passed (2665)
   Start at  11:08:56
   Duration  452.06s
```

**Briefs 63–63D remain OPEN / STOPPED.** There is no new full-suite result to report; expected inventory 11,178/1,001 is not an all-pass claim. The 31/7 focused result and named +28/+7 reconciliation remain recorded below. Raw log: `/tmp/brief63-final-rerun/shard-1.log` (also retained under `.lovable/reports/brief63-rulings/cut-boundary-rerun/shard-1.log`). The prior failed four-shard attempt is historical, not combined with this incomplete rerun.


## Two-step shard-4 ruling — implemented; four-shard rerun pending

1. Rendered the exact original `brief63dSearch` fixture without opening search: current_round 2, cut_round 2, projected_cutline 0, all three rows thru 18. The tab was between rounds (`betweenTab` present), but no `.lb63-cut` or `[data-lb63-cut]` rendered. The actual cut index relied only on provider MC/inactive status, so the +2 active row did not establish a boundary; the shared actual count also counted all three unflagged rows.
2. Fixed only the tab's completed-cut-round calculation: score-above-line rows are represented as MC in temporary calculation copies for the cut boundary/count and Made-the-cut ring. Stored/source rows and shared `resolveCutDisplay`/`hybridCutFooter` are unchanged; later rounds retain provider-status authority. The existing cut row carries `data-lb63-cut="actual"`. The original fixture now produces `{kind: 'actual', line: 'E', count: 2}` and a cut row before p3, with ring 2/3.
3. Before altering the search fixture, ran its original four tests plus the existing three ruling tests and the new regression: **8/8 passed across 3 files**.
4. Then changed only shared `setup()` in `brief63dSearch.test.tsx`: p1 thru 12/today −13; p2 thru 15/today −10. This corrects all three setup-using cases ("opens, filters and clears", "hides the cut line while searching", "shows the no-match state inside the card"). Every assertion is unchanged; the fourth pure-footnote case does not use setup and is untouched. Exact quote:

```diff
diff --git a/src/test/brief63dSearch.test.tsx b/src/test/brief63dSearch.test.tsx
index 48afc53850..00b1b7610a 100644
--- a/src/test/brief63dSearch.test.tsx
+++ b/src/test/brief63dSearch.test.tsx
@@ -35,7 +35,8 @@ const mount = () => render(<QueryClientProvider client={new QueryClient({ defaul
 afterEach(() => cleanup());
 const setup = () => {
   f.meta = { current_round: 2, status: 'inprogress', cut_round: 2, projected_cutline: 0, start_date: '2026-11-26', end_date: '2026-11-29', course_timezone: 'Australia/Sydney', venue_city: 'Sydney' };
-  f.entries = [row('p1', 1, -13, 'Jordan Smith'), row('p2', 2, -10, 'Adam Scott'), row('p3', 3, 2, 'Cam Smith')];
+  // Live-state search fixture: the cut round is still in progress; assertions unchanged.
+  f.entries = [{ ...row('p1', 1, -13, 'Jordan Smith'), thru: 12, today: -13 }, { ...row('p2', 2, -10, 'Adam Scott'), thru: 15, today: -10 }, row('p3', 3, 2, 'Cam Smith')];
 };
 const open = (v: ReturnType<typeof mount>) => fireEvent.click(v.container.querySelector('[data-lb63-search]')!);
 const type = (v: ReturnType<typeof mount>, q: string) => fireEvent.change(v.container.querySelector('.lb63-search-field input')!, { target: { value: q } });
```

New `src/test/brief63CutBoundary.test.tsx`: one regression, "renders the actual even-par cut with two made it for the original search fixture", preserving the original all-thru-18 fixture. It asserts the actual E/count-2 calculation, between view, actual-kind attribute, boundary before p3, ring 2/3, source-row immutability, and unchanged behavior outside the completed cut round.

Final focused command: `bunx vitest run src/test/brief63LiveTab.test.tsx src/test/brief63aBetween.test.tsx src/test/brief63bStartsToday.test.tsx src/test/brief63cSuspended.test.tsx src/test/brief63dSearch.test.tsx src/test/brief63Rulings.test.tsx src/test/brief63CutBoundary.test.tsx --maxWorkers=2`: **31 tests / 7 files passed**. Latest build log: build OK.

Inventory: previous attempt executed 11,177/1,000; this request adds only the one named regression (+1/+1), with no retirement or assertion change. From Brief 62 baseline 11,150/994: seven new files +31 tests, authorized legacy retirements −3 tests = **+28 tests/+7 files**, expected inventory **11,178/1,001**, not yet a passing full-suite claim. Reports stay OPEN until the four new sequential shards pass.


Status: **OPEN — two-step correction verified; new sequential four-shard run pending.**

## Actual post-item-4 four-shard result — STOP (30 Nov 2026)

Tested source revision: `b0b47da8ef7fc3069809d1d0cd57fc23eb91e950`; the working tree was clean before and after shard 4. No source or test changes were made during the shard-4 request.

Commands: `bunx vitest run --shard=1/4 --maxWorkers=2`, then `--shard=2/4`, then `--shard=3/4`, then `bunx vitest run --shard=4/4 --maxWorkers=2`. Shards 1–3 are the retained post-correction runs, not the superseded run.

| Shard | Passed tests | Failed tests | Passed files | Failed files | Duration |
|---|---:|---:|---:|---:|---:|
| 1 | 2,664 | 0 | 250 | 0 | 415.06s |
| 2 | 2,646 | 0 | 250 | 0 | 398.51s |
| 3 | 2,832 | 0 | 250 | 0 | 376.53s |
| 4 | 3,034 | 1 | 249 | 1 | 364.05s |
| Total | **11,176** | **1** | **999** | **1** | |

Executed: **11,177 tests / 1,000 files**. This is not an all-pass result. Baseline inventory was 11,150 / 994; no tests were edited in this request. Reports remain OPEN.

Tool's own failure output:

```text
FAIL  src/test/brief63dSearch.test.tsx > Brief 63D search > hides the cut line while searching
AssertionError: expected null not to be null
 ❯ src/test/brief63dSearch.test.tsx:61:62
     59|     setup();
     60|     const v = mount();
     61|     expect(v.container.querySelector('[data-lb63-cut]')).not.toBeNull(…
       |                                                              ^
     62|     expect(v.container.querySelector('[data-lb63-your-players]')).not.…
     63|     open(v); type(v, 'smith');

 Test Files  1 failed | 249 passed (250)
      Tests  1 failed | 3034 passed (3035)
   Start at  10:52:55
   Duration  364.05s
```

Shard 4 exited 1. STOP: no test edit, no rerun, and no closeout. Raw post-correction logs are retained under `.lovable/reports/brief63-rulings/final-item4/`, including `shard-4.log`; earlier shard logs remain superseded. Historical build descriptions below are not current run status.

## Historical implementation report (superseded test status)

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

## Closeout — four sequential shards (code of 771d46f283)
- Shard 1: 2,665 / 2,665 passed, 251 files (rerun once after the noPressScale.test.ts:122 15000ms timeout; it passed, so the authorised timeout change was not used and no test was edited)
- Shard 2: 2,660 / 2,660, 251 files
- Shard 3: 2,829 / 2,829, 251 files
- Shard 4: 3,024 / 3,024, 248 files
- Total: 11,178 tests, 1,001 files, zero failures.

Reconciled from 11,150 / 994 (+28 tests, +7 files):
- New files (+31): brief63LiveTab 12, brief63aBetween 4, brief63bStartsToday 3, brief63cSuspended 4, brief63dSearch 4, brief63Rulings 3, brief63CutBoundary 1.
- Retired (−3, leaderboardsPage.test.tsx 22 → 19, per the 63–63E rulings): "live below the field gate shows ON COURSE and LOW TODAY, no lead and no average"; "(a) between rounds: AFTER ROUND 1 kicker, no LIVE marker, no figure row, no legend"; "(e) the movement legend renders only when a movement mark exists".
- Repointed with count unchanged: removeBoardHoleMarks.test.tsx (6), tourDockCorrections.test.tsx (6).
- Fixture-only corrections, no assertion changed: brief63LiveTab.test.tsx and brief63dSearch.test.tsx.

Status: CLOSED. Live/between/starts-today/suspended phone screenshots remain unverified (no such event in preview).
