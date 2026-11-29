# Brief 57C — Skins hybrid closeout

## Status and exact failure
Historical stopped result below is retained. Ben authorised the Skins-only full-field exception on 29 November; it is now implemented, with real Farmers page/card/scorecard/sheet verification completed. Combined shard result is recorded below when complete.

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
- `sections/TournamentSkinsHybrid.tsx`: shared tiles, hybrid table, unchanged hole cards, course composition and four-player-round key line. Course now opts into result.players.length as its minimum sample; all other callers retain 10.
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

## Ruling implementation and browser evidence
`holeAverages(holes,minPlayers=HOLE_AVG_MIN_PLAYERS)` and optional HybridCourse minPlayers preserve the default 10. SkinsHybridSections alone passes `result.players.length`, not `analysis.total_players`, so a hole qualifies only when every game participant has scored it. The key still reads total_players from the selected analysis.
The previously failing `one-round course uses player-round count and timeless labels` assertion remains **unchanged**: `expect(container.querySelector('.ov48-heat-key')?.textContent).toBe('Field average to par from the 4 players’ rounds. Lighter is harder, red is under par.')`. It never encoded ten-player hiding; no rewrite was required. Nine tests now passed.
Real Farmers event `c4e87703-43f7-4f48-ab3f-bf6576a45823`: 390px top and course card captured and inspected (`screenshots/farmers_top_390.png`, `farmers_course_390.png`). Koivun 7 skins, last four in playoff; course uses four players, hardest 11th +0.75 and easiest 15th −1.25. Actual skins row click opened the canonical Jackson Koivun scorecard, gross 66, with full 18-hole data (`farmers_scorecard_390.png`). Actual All 18 holes action opened the sheet with 18 rows; opened 15th and read back 100% birdie+, difficulty 18/18, −1.25. No isolated mount, intercepted data, page error or SQL. Log `logs/browser-final.log`.
The original unexpected failure and both prior authorised test rewrites remain documented above. No additional existing test deleted, renamed or rewritten by the rulings.
No SQL, migrations, deployment, security changes or scan; feed_config untouched; round_pool_cap remains 30.
