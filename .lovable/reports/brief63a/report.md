# Brief 63A — Live tab, between rounds (mock63a) — STOPPED (inherits Brief 63 stop)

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

## Built
- §1 Between = the existing `afterRound` (betweenRounds, done < total rounds) already computed in LeaderboardTab.
- §2 Hero: OverviewHybridPhoto gains opt-in `betweenTab` (default null keeps the overview unchanged). With it, the kicker uses heroStateLine's afterRound wording ("AFTER ROUND {n}") instead of "ROUND {n} COMPLETE"; tone stays dim (no live dot). The LEADER card sub becomes `liveTab.between.leadAfter` ("Three clear after 36 holes") via shared numberWord; a shared lead reads "Tied for the lead after …".
- §3 Tiles: ring Made the cut (non-MC / field) when the cut is actual or MC rows exist, else Under par (active under par / field); Low round = lowRoundScore(round n); Field, R{n} = fieldAverageToday(round n). FieldAverageTracker not mounted between rounds.
- §4 Board: `LiveTabRows between` — header TEE, cell = next-round tee time (existing .lb63-tee 11/700 .62), MC rows read MC, empty TEE, opacity .45 (lb63-out). Round columns/movement use round n. Head title "Round {n+1} tees off from {earliest tee}"; no live dot. Tee read now asks round n+1 (was hookRound, which in the not-advanced provider case is the finished round).
- §5 Footnote: "Tee times are {venue_city} time · arrows are places since round {n−1}" + ★/◎ clauses when present; tap/F clauses dropped per brief.
- Locale keys `liveTab.between.*` in en, en-XA, de, es, ja, ko.

## Tests
- New `src/test/brief63aBetween.test.tsx` (4): between switch (hero prop, tiles, TEE, MC, actual cut), Under par before cut, course time zone (Sydney and New York), lead sub-line.
- `brief63LiveTab.test.tsx` 12/12 still pass. The same 12 Brief 63 failures (leaderboardsPage 9, removeBoardHoleMarks 2, tourDockCorrections 1) remain, unchanged in name; no new failures. No tests edited.
- Four shards NOT run: they would fail on the 12 tests awaiting the Brief 63 ruling. Last full baseline 11,150 / 994; this brief adds +4 tests / +1 file (brief63aBetween) on top of Brief 63's +12 / +1.

## For a ruling
1. Actual cut when the provider has NOT advanced current_round (current_round == cut_round, everyone through 18): resolveCutDisplay still returns projected/none, so the CUT line reads projected until current_round advances. I did not override the canonical cut authority (an attempt to ask it about round n+1 broke an existing Brief 63 assertion and was reverted). Should between-rounds ask the cut authority about round n+1?
2. Ring tile aria-label in shared HybridTiles still says "{a} of {b} finished"; left unchanged (shared component).
3. Footnote city uses venue_city; when absent the tee clause is omitted.

## Unverified
No live between-rounds event in preview; no 390/320 screenshots. No SQL, migrations, feed_config or round_pool_cap changes.
