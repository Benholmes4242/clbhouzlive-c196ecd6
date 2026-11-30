# Brief 63B — Live tab, starts today (report)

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
