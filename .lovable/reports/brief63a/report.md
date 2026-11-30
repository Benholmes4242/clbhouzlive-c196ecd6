# Brief 63A — Live tab, between rounds (mock63a) — STOPPED (inherits Brief 63 stop)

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
