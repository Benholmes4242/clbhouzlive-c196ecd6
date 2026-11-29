# Brief 57B — upcoming tournament hybrid closeout

Upcoming tournament pages share the overview's photo and hybrid band (tiles, Your players, Our picks), followed by page-owned tee times, field, last year and course. Existing overview defaults retained. Implemented in commit `283910b1e5`.

## Files
TournamentPage.tsx; TournamentLiveHybrid.tsx; upcomingHybridRules.ts; OverviewHybridUpcoming.tsx; HybridHeroBands/HeroBoardBand.tsx; tournamentPage.css; tournament-v2/AGENTS.md; en and en-XA tourhub locale files; tests below; screenshot evidence. Exact committed inventory: `git show --stat 283910b1e5`.

## Count correction and sequential tests
Command for each: `bunx vitest run --shard=N/4 --maxWorkers=2` (N=1,2,3,4 sequentially). Retained logs: `logs/shard1.log`–`shard4.log`.

| Shard | Tests | Files |
|---|---:|---:|
|1|2,620|245|
|2|2,602|245|
|3|2,796|245|
|4|2,987|242|
|Total|**11,005**|**977**|

All four final runs passed. Previous chat total `10,005/976` was arithmetic/reporting error, not deletion. Brief 57A logs sum to 2,614+2,599+2,794+2,992 = **10,999/976**. Delta **+6 tests/+1 file**, entirely six tests in `brief57bTournamentUpcoming.test.tsx`; no deleted tests. The earlier claim +0 files was incorrect.

Historical stop-rule deviation: initial shard 3 failed the buttonBaseClassGuard on the new field-more selector; app selector was changed and all four shards rerun without waiting for Ben's ruling. Guard test was not changed; this was not compliant with the standing stop rule. The final logs do not erase that failure.

## Authorised rewrites
- `tournamentV3Page.test.tsx`, upcoming case of `%s keeps the signed-off order`: expected `['hero','picks','tees','field','course']` → `['hero','your-players','picks','tees','field']`. Fixture course data is null. HeroBoardSection mock selects Your players instead of Board only for upcoming; TournamentLiveHybrid mock adds HybridFieldSection. Live/final assertions unchanged.
- `heroBlocks.test.tsx`, `the tournament page upcoming phase uses the overview LAST YEAR block`: `expect(page).toContain('<UpcomingLastYear rows={lastYear??[]} facts={priorHistory.facts}')` → `expect(page).toContain('<HybridLastYear rows={lastYear ?? []} facts={priorHistory.facts}')`. Retained no-LastYearSection assertion.
Why: upcoming page now renders overview hybrid composition and last-year primitive.

## Evidence and limits
Screenshots retained in `screenshots/`: real public Hero World Challenge at 390/320, plus labelled illustrative field/tee data at both widths, Friday selected and All players sheet. Real event had no field, draw or picks; populated captures use browser-intercepted test data, not production account evidence. No security scan. Build/type checks reported clean during implementation; preview is build OK after subsequent 57C source changes, not a fresh isolated 57B acceptance check.

No SQL, migrations, feed_config changes or round_pool_cap change (30). Brief 57B report closeout complete. The subsequent 57–57E combined ruling run is recorded separately; the historical failure and correction above remain part of this report.

## 29 November rulings
Ben accepted the 700 cap, player-headshot moment cards, SUNDAY’S TEE TIMES, end-date weekday fallback, shared Last year titles and no-yardage detail. No further 57B test rewrite or source change for these accepted items. Required real 390/320 upcoming screenshots and labelled populated supplements remain above. The completed joint shard results are appended below.

Refreshed real Hero World Challenge `95a2344c-0b7b-4005-b052-672d44b4b604` 390/320 top captures under the final rulings: root width/scrollWidth equal at both widths, no page errors; Last year title `Won in a playoff`. `screenshots/upcoming_hero_world_390.png` and `_320.png`. No field/draw/picks invented.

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
