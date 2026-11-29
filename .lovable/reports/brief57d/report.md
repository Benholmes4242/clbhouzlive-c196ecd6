# Brief 57D — Cup / Match / Team

## Result
Implemented Cup/Match hybrid pages for live and finished events; team stroke pages remain unchanged. The previously stopped 57C floor has now been authorised and resolved; combined full-suite closeout is recorded below.

## Files changed
- `TournamentPage.tsx`: detects non-stroke Cup/Match via eventFormat; passes raw leaderboard rows to the shared photo only. Course uses the selected-round query when live and combined analysis when finished, plus HybridCourse/HolesSheet and hybrid Moments. No stroke board, tiles, picks, tee times, movers, race or old champion strip on these paths. Upcoming pages unchanged.
- `OverviewHybridPhoto.tsx`: Cup card requires two actual team rows, ignoring stray player rows. Fewer than two teams yields no glass; match remains glass-free. Removed the existing non-null assertion on the upcoming Cup rows while preserving its fallback behavior.
- `src/test/brief57dTournamentCup.test.tsx`: eleven new tests; real providers and full existing hook-mock setup copied from Brief 57 live coverage.
- `AGENTS.md`: cross-cutting raw-contest-row isolation rule.
- `roadmap.md`: implementation/evidence complete; final four-shard acceptance now closed.
- This report, retained logs and three real public screenshots.

## Tests and counts
Command:
`bunx vitest run src/test/brief57dTournamentCup.test.tsx src/test/brief57TournamentLive.test.tsx src/test/brief57aTournamentFinal.test.tsx src/test/brief57bTournamentUpcoming.test.tsx src/test/tournamentV3Page.test.tsx --maxWorkers=2`

**34 passed tests / 5 passed files**, zero failures; exit 0. Existing jsdom canvas-getContext diagnostic printed in Brief 57 race-label coverage (fallback is used); no unhandled error or test failure. Log: `logs/focused.log`.

Coverage: live/final raw Cup points 9½ and 6½; fewer than two team rows including a stray player; live/final match no glass; live/final team pairs, two flags and stroke tiles; unavailable course omission; canonical holes-sheet opening. Existing Brief 57/57A/57B and tournament page order tests passed unchanged.

No existing tests rewritten, renamed or deleted in 57D. Added eleven cases exclusively in `brief57dTournamentCup.test.tsx`. Corrected last full-suite passing baseline: **11,005 tests / 977 files** (57B). Pre-57D inventory: expected **11,014 / 978**, including nine 57C tests with one known failure. Post-57D inventory: expected **11,025 / 979** (+11/+1); this is inventory arithmetic, NOT a four-shard passing result. Difference from the last passing baseline: +9/+1 from 57C, +11/+1 from 57D.

## Real public browser verification
- Finished **Presidents Cup**, ID `0ba1be19-3a88-467a-aba9-20613fd11330`, 24–27 September 2026. Raw points shown: International 13, United States 17. Photo and points card visibly rendered at 390 and 320px; root scrollWidth equals clientWidth at each width; no forbidden contest sections or page errors. No course analysis or Moments available in this event; those populated states were checked in jsdom, not the production screenshot.
- Finished **T-Mobile Match Play presented by MGM Rewards**, ID `d52d99ee-4af5-4d17-b00d-e8123ec0e49c`, 2–6 April 2025. Real 390px photograph/title; no glass, board, tiles, picks, tees or champion strip; no page errors.
- Screenshots: `screenshots/real_cup_390.png`, `real_cup_320.png`, `real_match_390.png`, captured and visually inspected. Browser evidence logs retained alongside test log. No intercepted illustrative data used for these captures.
- No live Cup/Match event available for capture. Live point/card/course and team pair paths verified in tests only.

## Scope / differences
The mock's illustrative DAY 2 and photographs are not imposed on the shared overview photo: Brief 57D expressly calls for that existing primitive. Shared live wording remains ROUND; typography, photo geometry and Cup material retain existing canon. Empty course/moments are omitted, not replaced by mock's explanatory placeholders. Frozen team stroke layouts are unchanged.

Latest observed preview build: `build OK`, 2026-11-29T20:41:02Z. No SQL, migrations, deployments, feed_config change, security scan or security fixes. round_pool_cap remains 30.

## Blocker resolution
Ben’s 29 November ruling authorised the full-game Skins sample floor; no 57D source/test changes were needed. The historical lack of a full-suite run above is superseded by the combined run below. Existing real Presidents Cup/Match captures satisfy this brief; populated live course/moments remain test evidence, not an invented production capture.

Refreshed Presidents Cup real 390/320 captures under final rulings: points 13–17, no stroke board/tiles/picks/tees, no course or moments data; root widths equal, no page errors (`logs/browser-final.log`).

## Final combined acceptance — Briefs 57–57E
**CLOSED.** The final completed-source run used `bunx vitest run --shard=N/4 --maxWorkers=2`, N=1,2,3,4 sequentially, once; exit 0 for every shard. Logs: `../brief57-rulings/logs/shard1.log` through `shard4.log`.

| Shard | Passed tests | Passed files |
|---|---:|---:|
| 1 | 2,616 | 246 |
| 2 | 2,636 | 246 |
| 3 | 2,811 | 246 |
| 4 | 2,991 | 243 |
| Total | **11,054** | **981** |

**Before → after:** last passing full-suite baseline **11,005 tests / 977 files** (corrected Brief 57B) → **11,054 / 981**, **+49 tests / +4 files**, zero failures and no unhandled runner errors.
Delta by name: `brief57cTournamentSkins.test.tsx` +9/+1; `brief57dTournamentCup.test.tsx` +11/+1; `brief57eHolesSheet.test.tsx` +13/+1; `brief57Rulings.test.ts` +16/+1. No existing test deleted, renamed or rewritten during the ruling pass. Historical authorised rewrites and their reasons remain above; exact assertions/mock diffs are retained in `../brief57-rulings/historical-assertion-diffs.md`.

Required captures are retained with real/illustrative labels above. The real Farmers page/course/scorecard/holes flow is now verified end-to-end; no threshold blocker remains. Pending-playoff checks passed unchanged. Latest observed preview signal before the sandbox resumed was `build OK` at 2026-11-29T21:10:20Z; observability logs are unavailable after resume, and no app source changed during this report-only closeout.
No SQL, migrations, deployment, feed_config change or round_pool_cap change (30). Implementation/evidence commit: `80a074c1b5`; Brief 57B report-first commit: `9704a2f1e8`.
