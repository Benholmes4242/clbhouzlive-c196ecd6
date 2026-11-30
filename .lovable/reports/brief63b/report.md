# Brief 63B — Live tab, starts today (report)

Status: **OPEN — STOPPED on the actual shard-4 failure below.**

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

Status: built; four shards NOT run (Brief 63's 12 pending test failures still await Ben's ruling; nothing new edited).

## Built
- §1 Trigger: existing `preTournament` rule in LeaderboardTab (event in the live list, nobody has a score). The tab's live layout now mounts for `isLive || preTournament`.
- §2 Hero: OverviewHybridPhoto upcoming state with startDay "TODAY" through the existing heroStateLine (`STARTS {day}`), upcoming tone. New opt-in `startsTodayTab` (tab only; overview/tournament page pass none) gives the avatar-free FIRST TEE card: "{time} {city} time", "{time} your time · {n} two-balls|three-balls", right slot "Today" (20px/700 #F8FAFC, `.lb63b-today`). First tee = `earliestTeeTime(useTeeTimesAll(id, 1))`, course zone = course_timezone ?? timezone.
- Chips: selected event's second line reads "Starts today", no score.
- §3 Tiles: `hybridUpcomingTiles` with field/purse/wonAt only (par/yards/par5s passed null so no fallbacks fill); missing cells omitted. Won at = `useTournamentLastYearTop4.winningScore`.
- §4 Tee sheet: HybridTeeSection with new opt-in `tab` (tournament page passes none, unchanged): HybridHead "Round 1 tee times" + teeTimesTitle + search button; three groups; footer "And {n} more two-balls ›" (opens existing AllTeeTimesSheet, round 1) and "{city} time". Your players and the board are hidden until the first score; one score turns preTournament off and the Brief 63 board returns with tee times in THRU.

## Differences reported (build wins on frozen parts — please rule)
1. Group selection/order: uses 57B's live selection (your groups + last three out), deduped and capped at three, ascending as built. The mock lists 12:52, 12:41, 12:30 descending.
2. Times on the tab tee card are formatted in the course zone (footer says "{city} time"); the tournament page card stays in device time.
3. "Won at" label is the built tile label; mock reads "Won at last year".
4. Group size: three-balls when any round-1 group has three players.
5. No city: hero name shows the time alone; footer reads "Course time".

## Tests
- New `src/test/brief63bStartsToday.test.tsx` (3): starts-today hero/tiles/tee sheet; tile omission; one score flips to the board.
- Focused: 6 files / 68 tests passed (63B, 63A, 63, 57B, 57, hybrid48).
- Projected suite total once shards run: last full baseline 11,150 / 994 + brief63LiveTab (12) + brief63aBetween (4) + brief63bStartsToday (3). Not claimed until shards pass.

No SQL, no migrations, no feed_config, round_pool_cap untouched. Preview has no starts-today event: no screenshots.
