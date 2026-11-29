# Brief 57E — All 18 Holes sheet

## Status
Sheet implemented with Ben's state-specific live copy ruling. Focused checks passed; Ben’s 57C exception is now implemented and the Farmers sheet was verified through the actual page door. Combined full-suite closeout appears below.

## Changed files
- `sections/HolesHybridSheet.tsx`: selected-scope header and lead, present-round choices, fixed header/scroller, summary, hole-order/descending difficulty, nine totals, finite-hole omission, inline four-bucket panels and unchanged expansion analytics.
- `sections/CourseSection.tsx`: re-exports HolesSheet from its focused module. Legacy course preview and its comparison/legend remain unchanged; those pieces are removed only from the sheet.
- `components/overview-v3/HybridCourseVisuals.tsx`: shared split and heat primitives, same geometry/colour formulas. Callers retain eligibility ownership: overview ten-player floor untouched, sheet finite RPC averages unchanged.
- `OverviewHybridSections.tsx`: delegates split/heat presentation to the shared primitives; eligibility and defaults unchanged.
- `TournamentPage.tsx`: all HolesSheet doors pass phase/current round.
- `src/styles/tour-holes-hybrid.css`: semantic tokens and sheet-local rules. Weights capped at 700: requested 800 hole number, average and expanded share figures all use 700. Four tokenized split colours match existing colours exactly.
- `src/locales/en/tourhub.json`: sheetSubAll/sheetSubRound replace stray ` . ` with middle dots. Search of every locale found these keys only in en; no locale key removed.
- `src/test/brief57eHolesSheet.test.tsx`: thirteen new tests.
- AGENTS.md: shared visuals with caller-owned eligibility rule. Roadmap/report/screenshots/logs.

## Live copy ruling
Selected round in play: `<n> players so far · round <r> · tap a hole`; foot starts `Field average to par in round <r>, updating as groups finish holes.` and retains bars explanation. All/finished rounds use written variants, including one-round/no-yardage wording. Header and lead also follow selected scope rather than applying live wording to finished rounds.

## Tests
Command: `bunx vitest run src/test/brief57eHolesSheet.test.tsx src/test/brief57TournamentLive.test.tsx src/test/brief57aTournamentFinal.test.tsx src/test/brief57dTournamentCup.test.tsx src/test/noPressScale.test.ts --maxWorkers=2`
Result: **40 passed / 5 files**, zero failures (`logs/focused-final.log`). Existing canvas getContext diagnostic from race-label fallback printed but did not fail.
Subsequent sheet-only run: **13 passed / 1 file** (`logs/copy-final.log`). Unsupported Testing Library `exact` options in new tests were replaced by anchored name regexes; assertions unchanged. Intermediate automatic type diagnostics at lines 98/101 were addressed, not accepted as surviving errors.
No existing test deleted, renamed or rewritten. Before/after inventory: **11,025/979 → expected 11,038/980**, +13/+1 entirely this new file. At that stage, the last passing full-suite baseline was **11,005/977** from 57B; deltas +9/+1 (57C), +11/+1 (57D), +13/+1 (57E). Inventory is not a passing full-suite result.

## Browser evidence
Real finished Australian PGA `a9b66471-e3bd-4f2b-a81d-516727691a53`: opened through actual All 18 holes action, selected All, opened 3rd, selected Hardest first. 18 rows; header stayed at y=138.609375 while body scrolled 700px. 320px sheet scrollWidth/clientWidth both 320. No page errors. Captures `australian_all_open_390.png`, `australian_hardest_390.png`, `australian_hardest_320.png`.
Real Farmers data `c4e87703-43f7-4f48-ab3f-bf6576a45823`: **isolated real-component sheet mount, not an end-to-end page door**, because 57C hides that door pending threshold ruling. Real RPC data unchanged: four players, 18 holes, one round, no switch/yardages, 33/60/7/0 summary; 15th open = 100% birdie+, rank 18 of 18, −1.25. Captures `farmers_real_data_sheet_390.png` (top summary), `farmers_real_data_open15_390.png` (expanded). Two browser-script import mistakes were corrected; failed attempts and final no-error result retained in logs. All screenshots visually inspected.

## Retained differences and evidence limits
- Actual RPC nine totals/per-hole shares differ from illustrative mock. Farmers IN total is −1.50, not mock −0.75; actual 12th −0.25/14th 0.00/16th −0.50 retained, never overwritten.
- Shared playedCourseLine copy says `0.75 shots over par` and `100% of players` rather than mock's fraction/all-four sentence. Preserved requested shared builder, no global copy rewrite.
- Latest scope copy resolution tested; no live production event capture.
- Historical threshold blocker resolved by Ben’s ruling; the prior isolated Farmers capture is retained as historical evidence, not relabelled as page-door evidence. No existing test changed.
- No SQL, migrations, deployments, security scan or fixes. feed_config untouched; round_pool_cap 30.

## Real page-door closeout captures
Refreshed Australian PGA All (3rd open), Hardest first (3rd remains open), and 320px sorted captures via the actual page action; 18 holes and fixed header y=138.609375 before/after 700px body scroll; no page errors or horizontal overflow. `logs/browser-final.log`.
Farmers actual All 18 holes action now works: `screenshots/farmers_sheet_390.png` and `farmers_sheet_open15_390.png`; 4 players, one round, no round control, 18 holes and no yardages, 15th expanded with 100% birdie+, 18 of 18 and −1.25. Sheet clientWidth/scrollWidth both 390. `logs/farmers-page-door.log`. These supersede the isolated-mount limitation without altering real RPC values.
The sheet’s count words now read locale-owned numberLanguage entries; All/finished/live sentence structure and the accepted no-yardage variant are preserved. No existing test rewritten, renamed or deleted.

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
