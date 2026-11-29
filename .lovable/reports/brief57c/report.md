# Brief 57C — stopped on unexpected test failure

## Status and exact failure
Implementation is partial, not accepted. Latest preview build entry: `build OK` (2026-11-29 20:36:10 UTC). No four-shard run or Farmers screenshots completed.

Command: `bunx vitest run src/test/brief57cTournamentSkins.test.tsx src/test/brief47SkinsGame.test.tsx src/test/brief47aSkinsFinal.test.tsx src/test/brief47Continue.test.tsx src/test/brief57bTournamentUpcoming.test.tsx --maxWorkers=2`

Result: **37 passed / 1 failed, 4 passed files / 1 failed file**. Full output: `logs/focused.log`.

`src/test/brief57cTournamentSkins.test.tsx:123:68` — `Brief 57C skins hybrid > one-round course uses player-round count and timeless labels`:

```text
AssertionError: expected undefined to be 'Field average to par from the 4 playe…' // Object.is equality
Expected: "Field average to par from the 4 players’ rounds. Lighter is harder, red is under par."
Received: undefined
```

Cause: `liveStateRules.ts:196` defines `HOLE_AVG_MIN_PLAYERS = 10`; `holeAverages` at line 213 suppresses every hole from a four-player field. `HybridCourse` returns null when none qualify. The brief requires the course card for four players; a Skins-only presentation exception needs Ben's ruling. The shared threshold and failed test remain unchanged. No rerun attempted.

## Implemented files
- `TournamentPage.tsx`: skins path uses OverviewHybridPhoto, selected-round analysis and SkinsHybridSections; removes PhotoBand, skins ChampionStrip and SkinsFactBand from this path; opts Moments into hybrid rendering. Upcoming skins still use Brief 57B.
- `sections/TournamentSkinsHybrid.tsx`: shared tiles, hybrid table, unchanged hole cards, course composition and four-player-round key line. Course presently suppressed by the shared threshold.
- `SkinsSections.tsx`: exports skinsFactCells; legacy band and hybrid tiles share unchanged figures.
- `OverviewHybridPhoto.tsx`: completed skins kicker includes SKINS GAME; standard photo status unchanged.
- `src/test/brief57cTournamentSkins.test.tsx`: nine new tests (eight passed, one failed).
- `roadmap.md`: adds brief and blocked closeout status.

## Authorised rewritten tests (none deleted)
1. `brief47SkinsGame.test.tsx`, former `5. a skins tournament page renders hero, band, The skins, Hole by hole; no hidden sections` (renamed band → hybrid hero/tiles).
   - Section order: `['hero','skins','hole-by-hole','course','moments']` → `['hero','tiles','skins','hole-by-hole','moments']` (analysis is null in this fixture; course now self-omits).
   - `expect(order).toEqual(['photo','band','skins','hole-by-hole'])` → `expect(order).toEqual(['photo','tiles','skins','hole-by-hole'])`.
   - PhotoBand kicker equality `PGA · SKINS GAME` → shared photo kicker contains `SKINS GAME · LIVE`.
   - Added absence assertion for `[data-photo-band],[data-skins-band]`.
   Why: brief replaces both old bands with shared photo/card and tiles. All standard-event and overview assertions unchanged.
2. `brief47aSkinsFinal.test.tsx`, former `5. the finished skins page renders hero, champion, band, The skins, Hole by hole and the note; no hidden sections` (renamed to hybrid hero/tiles).
   - Section order `['hero','champion','skins','hole-by-hole','course','moments']` → `['hero','tiles','skins','hole-by-hole','moments']` (null analysis).
   - PhotoBand kicker equality → shared photo contains `SKINS GAME · FINAL`.
   - Deleted old-only assertions `data-count === 'null'`, `data-progress === 'false'`, champion `[data-score,data-label] === ['7','SKINS · PLAYOFF']`, and skins-band present.
   - Replacement assertions: glass name `Jackson Koivun`, figure `7SKINS`, Playoff tile `4`, old PhotoBand/band/champion absent.
   Why: the brief explicitly retires those components; shared glass now owns champion identity/figure. Existing playoff-note and hidden-section assertions preserved.

## Counts
Corrected pre-57C suite baseline is **11,005 tests / 977 files**, from Brief 57B logs (see its report). Nine new tests in `brief57cTournamentSkins.test.tsx` give expected inventory **11,014 / 978**; this is NOT a full-suite passing result. No existing tests deleted; two old test names/layout assertions rewritten above. No other assertion rewrites.

## Remaining and exclusions
- Await Ben's ruling on skins-only threshold exception; then rerun focused tests and four sequential shards.
- Required real Farmers 390px top/course screenshots and end-to-end card/scorecard check unfinished.
- Root AGENTS save was refused by its size budget; module header records local ownership instead; no standing rules compressed.
- No SQL, migrations, deployment, security changes or scan; feed_config untouched; round_pool_cap remains 30.
