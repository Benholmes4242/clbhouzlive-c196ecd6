# Brief 69A — season and game

## Status
Season/game implementation and all runnable focused checks complete. **Ruled (1 Dec 2026, 08:03 UTC):** no marker is added to the old Shots heading; the authorised Brief 21 change moves to Brief 69B, and `brief21PlayerEyebrows.test.tsx` stays untouched until then. The two Brief 21 A cases therefore fail on the current tree (`AssertionError: expected 5 to be greater than or equal to 7` at `src/test/brief21PlayerEyebrows.test.tsx:20`), so the full run must follow 69B. No shards run, as instructed; full run remains after 69F.

## Files touched
- `src/index.css`: semantic player-hybrid tokens; existing tokens unchanged.
- `src/features/tourhub/player-v2/playerRules.ts`: new `seasonTitle` and `gameTitle` only; existing selectors/calculations unchanged.
- `src/features/tourhub/player-v2/sections/PlayerForm.tsx`: hybrid season heading, one padded chart/legend card, 4px nonwinner dot radius. Date-based x coordinates, log-finish y coordinates, 1/10/50/MC rules and tournament links preserved.
- `src/features/tourhub/player-v2/sections/PlayerGame.tsx`: hybrid heading, one stat/caption card and separate best/catch tiles. Canonical `orderedStats`, `percentileLabel`, `statLabel`, `formatFitValue`, `catchSentence` and best/catch selection preserved.
- `src/features/tourhub/player-v2/playerHybrid.css`: all new presentation scoped under `.pv9`; neutral season dots, dashed major ring, 160px chart, legend, nowrap percentile column, 4px tracks and middle ticks, caption foot and duo tiles. Old shared `playerPage.css` and pro-profile appearance untouched.
- `src/test/brief69Player.test.tsx`: nine new cases, no existing cases altered.
- `src/test/fixtures/brief18EyebrowSites.json`: authorised `.pv-duo small` site removal only.
- `src/test/brief18EyebrowInk.test.tsx`: authorised length change only.
- `roadmap.md`: this task and its scoped hold.
- `.lovable/reports/brief69a/report.md`: this report.

Local module headers record the section ownership; no SQL, migrations, feed_config, round_pool_cap, shared heading implementation or product data reads changed.

## Authorised test changes
1. `src/test/brief18EyebrowInk.test.tsx`, **every Part 1 eyebrow declaration computes to rgb(248, 250, 252)**: old assertion `expect(sites).toHaveLength(110);` → `expect(sites).toHaveLength(109);`. One fixture site removed because `.pv-duo small` is now a 50%-ink tile label, not a section eyebrow. The case count stays one; all remaining colour assertions unchanged.
2. `src/test/brief21PlayerEyebrows.test.tsx`, **pga: every section eyebrow and pv-you small equals its upper case** and **lpga: every section eyebrow and pv-you small equals its upper case**: **held, not edited**. Authorised old selector: `container.querySelectorAll('.pv-head h2, .pv-head > span, .pv-duo small, .pv-you > small')`; old minimum assertion `expect(nodes.length).toBeGreaterThanOrEqual(7);`. Requested selector `[data-hero-head-eyebrow], .pv-duo small` with minimum four cannot yet match two section eyebrows: Game has the hybrid marker; Shots does not. Ruled on 1 Dec: the marker is **not** added to the old Shots heading. The change lands as part of Brief 69B, where `PlayerShots` gains its hybrid `finding`. Upper-case assertions remain untouched, as do all percentile/Scheffler cases.

No existing test deleted or renamed. No other existing assertion changed.

## Scoped clause not met
Brief 69A line 17 requests two section eyebrows plus two duo labels under the new selector. `src/features/tourhub/player-v2/sections/PlayerShots.tsx:10` still passes no `finding` to PlayerSection; `sections/PlayerSection.tsx:16` renders the legacy `<h2>{title}</h2>` without `data-hero-head-eyebrow`. The requested selector would find **three**, not the required four. The current old selector also loses the Game legacy heading/right note once Game becomes hybrid, so running those two cases before a ruling would knowingly fail. Neither test was run or weakened. Tool source words: `src/test/brief21PlayerEyebrows.test.tsx:20:  expect(nodes.length).toBeGreaterThanOrEqual(7);`. This is a source-level prerequisite hold, not a reported test failure; no invented failure message.

### Ruling — 1 Dec 2026, 08:03 UTC

The marker is not added to the old Shots heading. `src/test/brief21PlayerEyebrows.test.tsx` is left exactly as committed; no assertion in it was edited this turn.

Running the file unchanged on the current tree gives two failures, with the other nine cases passing (11 total):

```text
src/test/brief21PlayerEyebrows.test.tsx
  Brief 21 A — player eyebrows are all capitals pga: every section eyebrow and pv-you small equals its upper case
    AssertionError: expected 5 to be greater than or equal to 7   (line 20)
  Brief 21 A — player eyebrows are all capitals lpga: every section eyebrow and pv-you small equals its upper case
    AssertionError: expected 5 to be greater than or equal to 7   (line 20)
```

The change is made as part of Brief 69B instead: once `PlayerShots` becomes a hybrid section, the selector `[data-hero-head-eyebrow], .pv-duo small` finds His game, His shots and You against him plus the two duo labels — five nodes, above the minimum of four. Until 69B is built, these two cases stay failing and the full-suite run must not be treated as a clean baseline.

## New cases — brief69Player.test.tsx, +9
- seasonTitle counts top tens and all starts in digits
- seasonTitle without top tens uses the best displayed finish
- gameTitle at two or more 95th percentiles counts canonical stats
- gameTitle with one 100th percentile names the tour best
- gameTitle with one below 100 uses its percentile label
- gameTitle with no top-five stat uses the best percentile
- season dots retain tones, radii, major rings and tournament doors
- every percentile cell stays nowrap with content-sized column
- the stat caption is the card foot and duo tiles are outside it

## Focused verification
Commands (all foreground, maxWorkers=2):

```text
bunx vitest run src/test/brief69Player.test.tsx src/test/playerRebuildRules.test.ts src/test/playerRebuildPage.test.tsx src/test/brief18EyebrowInk.test.tsx src/test/noPressScale.test.ts src/test/buttonBaseClassGuard.test.ts --maxWorkers=2 --reporter=json --outputFile=/tmp/brief69a-focused.json
bunx vitest run src/test/brief21PlayerEyebrows.test.tsx -t 'percentiles never read as ranks' --maxWorkers=2 --reporter=json --outputFile=/tmp/brief69a-percentiles.json
bunx vitest run src/test/g2bTourHeaders.test.tsx src/test/fixGridClearance.test.ts src/test/playerSeason.test.ts src/test/proProfileBuildOneB.test.tsx src/test/proProfileBuildOne.test.tsx src/test/proVerification2.test.tsx src/test/proSeasonForm.test.tsx src/test/proResultsSwitch.test.tsx src/test/tourPlayerHeroBand.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief69a-consumers.json
```

| File | Passed | Failed | Excluded by filter |
| --- | ---: | ---: | ---: |
| `src/test/brief18EyebrowInk.test.tsx` | 1 | 0 | 0 |
| `src/test/brief69Player.test.tsx` | 18 | 0 | 0 |
| `src/test/buttonBaseClassGuard.test.ts` | 2 | 0 | 0 |
| `src/test/noPressScale.test.ts` | 2 | 0 | 0 |
| `src/test/playerRebuildPage.test.tsx` | 13 | 0 | 0 |
| `src/test/playerRebuildRules.test.ts` | 52 | 0 | 0 |
| `src/test/brief21PlayerEyebrows.test.tsx` | 9 | 0 | 2 |
| `src/test/fixGridClearance.test.ts` | 9 | 0 | 0 |
| `src/test/g2bTourHeaders.test.tsx` | 11 | 0 | 0 |
| `src/test/playerSeason.test.ts` | 5 | 0 | 0 |
| `src/test/proProfileBuildOne.test.tsx` | 11 | 0 | 0 |
| `src/test/proProfileBuildOneB.test.tsx` | 50 | 0 | 0 |
| `src/test/proResultsSwitch.test.tsx` | 5 | 0 | 0 |
| `src/test/proSeasonForm.test.tsx` | 43 | 0 | 0 |
| `src/test/proVerification2.test.tsx` | 19 | 0 | 0 |
| `src/test/tourPlayerHeroBand.test.tsx` | 4 | 0 | 0 |
| Total / 16 files | **254** | **0** | **2** |

The two excluded cases are precisely the held PGA/LPGA eyebrow cases, not unexpected skips. The nine percentileLabel/Scheffler cases passed unchanged. Full focused inventory before/after: **247 → 256 cases across the same 16 files**, including the same two held cases; runnable subset **245 → 254**. Delta only +9 new cases named above.

## Suite reconciliation and correction to Brief 69 report
Last completed full run: **11,398 tests / 1,013 files** (Brief 68). No full-suite total was measured in 69 or 69A; projected totals are not shard results.

The Brief 69 report said `brief69Player.test.tsx (+10)` and projected 11,408. Inspection of its committed file at the start of this turn shows **nine** `it(...)` cases, not ten (2 opt-ins + 5 hero + 2 Form). This is a prior reporting arithmetic error, not a deleted test. The nine baseline names are:
- default frame has no extra kicker dot and draws the venue string
- kickerExtra and venueNode render only when set
- kicker carries the country clause only when present
- the cutout walks candidates and renders nothing when all fail
- next start names our picks only when he is in them, with no amber
- live replaces next start inside the hero
- tiles carry data-player-figure alongside data-hybrid-tile
- formTitle for wins, top 10s and neither
- form tiles carry their tones

Thus corrected expected inventory before 69A: **11,407 / 1,014** = 11,398 +9 Brief 69 new cases (+1 file), with Brief 69 fixGridClearance −1/+1 balancing to zero. After 69A: **11,416 / 1,014**, +9 cases in the existing Brief 69 test file (9 → 18); eyebrow site removal and its one-case length assertion do not alter case counts. The two held Brief 21 cases still exist, count unchanged. The after-69F shards must verify the projected full total.

## Browser and build
Real public Matt Wallace page: `/tourhub/player/66dea805-d449-48ca-b4c4-18048f55bb2d`, reached by tapping his Players row. Chromium 390px and 320px: both sections fit their width (clientWidth equals scrollWidth), chart measures 160px, all six percentile cells are nowrap with no cell overflow. Screenshots inspected: season-390 and game-320; captures also taken at the other widths. Real chart-dot tap landed at `/tourhub/tournament/462bab2e-e82c-4285-a9be-ea3ee383229c`. Captures are element-only; the fixed nav remains visible over the captured page section, not chart geometry changes. iOS Safari not checked. Latest automatic preview signal: `build OK` at 2026-12-01T07:55:02Z. `git diff --check` passed.
