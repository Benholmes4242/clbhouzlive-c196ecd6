# Briefs 57–57E — 29 November rulings

## Applied rulings
1. Skins course card alone passes the full game field size to optional `HybridCourse.minPlayers` → `holeAverages(holes,minPlayers=10)`. Three of four scores do not qualify; four do. Non-skins and overview defaults remain ten. Previously failing 57C assertion is unchanged and passes.
2. All requested 800s remain 700 under Ben’s accepted cap. No weight declaration changed in this ruling pass; scoped scan found no 800/900 declarations.
3. Accepted unchanged: player-headshot moments (headline then name), SUNDAY’S TEE TIMES, weekday counted back from end date, new Last year title rule, no-yardage detail.
4. Narrative lead phrases use absolute margins, locale words one–ten and tied-for-the-lead at zero. Real event illustrative live capture now reads `to lead by three`, not `to lead by -3`.
5. Every canonical pending-playoff status opts into live hybrid; OverviewHybridPhoto receives the derived pending state, calls the shared PLAYOFF state-line helper, never calls it finished and never shows a champion strip or final won block. `tourPlayoffShortenedEvents.test.tsx` unchanged: all 18 tests passed.
6. Shared numberLanguage helper reads all six tourhub locales. Tournament words/ordinals, wonTitle positions, numeric hole-type ordinals, hybrid photo winning-margin words and sheet count words use it. German/Spanish/Japanese/Korean ordinal entries were supplied; locales remain disabled as before. Existing locale keys were not deleted. Other unrelated retired/historical player/rank/upcoming extended-number builders are outside this 57–57E ruling scope.
7. Brief 57B report closeout committed first: `9704a2f1e8`. Brief 57C/D/E reports retain historical failures, prior authorised rewrites and real-versus-illustrative capture distinctions; final joint results are appended below.

## Source changes
- New `_shared/numberLanguage.ts`: common injectable locale grammar with locale-file English fallback for isolated consumers.
- `liveStateRules.ts`: optional sample floor; ordinal delegates to shared grammar.
- `OverviewHybridSections.tsx`: optional floor pass-through.
- `TournamentSkinsHybrid.tsx`: full result.players length, not partial scored-player count.
- `heroHeadRules.ts`: won position and numeric ordinal locale ownership; removed two existing non-null assertions in date parsing.
- `tournamentRules.ts`: words/ordinal/ordinalWord delegation, absolute current/historical lead grammar.
- `TournamentPage.tsx`: canonical pending-playoff live opt-in, overview state prop and champion-strip exclusion.
- `OverviewHybridPhoto.tsx`: pending state PLAYOFF (not Final), no final champion interpretation; winning-margin words use locale helper.
- `HolesHybridSheet.tsx`: count words from locale helper.
- Six tourhub locale files, local architecture note, one new test file, reports, captures and roadmap.

## Existing tests
**No existing test deleted, renamed or rewritten in this ruling pass.** The 57C key assertion remains exactly `expect(container.querySelector('.ov48-heat-key')?.textContent).toBe('Field average to par from the 4 players’ rounds. Lighter is harder, red is under par.')`; it never asserted ten-player hiding. Prior 57/57A/57B/57C authorised rewrites are named with before/after assertions in those individual reports; `historical-assertion-diffs.md` retains exact read-only diffs for all their assertion and mock changes. 57D/57E had no existing assertion rewrites.

## Added tests and count reconciliation
`src/test/brief57Rulings.test.ts`: **16 cases**, one new file:
- Two pending photo states: playoff / in_playoff.
- One non-skins floor (4/9 rejected, 10 accepted).
- One Skins floor (3 rejected, 4 accepted).
- Five concrete lead margins: −3, −1, 0, 10, 11.
- Six locale variants: fourth / 14th / one-through-ten and champion title position.
- One actual raceNarrative negative-historical-lead regression.

Last reported passing full-suite baseline: **11,005 tests / 977 files**, corrected 57B logs. Intervening inventory: 57C +9/+1 → 11,014/978; 57D +11/+1 → 11,025/979; 57E +13/+1 → 11,038/980; rulings +16/+1 → **11,054/981**, now confirmed by the final run below. No test losses.

Focused final command: `bunx vitest run src/test/brief57Rulings.test.ts src/test/brief57cTournamentSkins.test.tsx src/test/tourPlayoffShortenedEvents.test.tsx src/test/brief57eHolesSheet.test.tsx --maxWorkers=2` → **56 passed / 4 files**, exit 0 (`logs/focused-final.log`). Earlier focused run 41/3 passed. Existing jsdom canvas diagnostic and act warnings printed, no test failure.

Process disclosure: an initial full-suite command was launched before the last pending-photo/sheet locale checks were complete; it was cancelled during shard 1, retained in `logs/cancelled-intermediate-shard1.log`, no completed shard or acceptance total. Compatibility diagnostic `replaceAll` was replaced with split/join before final edits completed. The final four-shard command ran once on completed source, sequentially, with all four exit codes 0. No failure rerun is authorised or attempted.

## Browser evidence
- Real Farmers `c4e87703-43f7-4f48-ab3f-bf6576a45823`: top/course at 390; canonical scorecard via actual skins row; actual All 18 holes door with 18 rows and 15th expanded. Four-player key, hardest +0.75, easiest −1.25, no yardages. No injected component or response interception. Capture/log paths in 57C/57E reports.
- Real finished Australian PGA `a9b66471-e3bd-4f2b-a81d-516727691a53`: refreshed 390/320 final page and 390 overview `Led from Friday, never caught`; no horizontal overflow. Actual sheet action: All/3rd open, Hardest first, 700px scroller (fixed header unchanged), 320 overflow clean.
- Latest Australian PGA live layout: real scores with only browser status rewritten to live, explicitly illustrative, not a real currently live event. 390/320 captures, positive lead wording and no horizontal overflow. Existing overview live captures retained; default ten-player course unchanged.
- Pending-playoff layout: real Australian PGA source with browser-only status playoff; explicitly illustrative and its untied source scores are not an example playoff field. PLAYOFF state line, SituationBand, live leaderboard, no champion strip / won block, no page errors.
- Refreshed real Hero World Challenge upcoming 390/320: correct Last year playoff title, no overflow/errors, no field/draw/picks invented. Refreshed Presidents Cup 390/320: actual International 13 / United States 17, no forbidden stroke sections or overflow/errors. Prior real Match 390 and labelled populated upcoming supplements retained in individual reports. No currently live Cup/Match capture claimed.
All new captures inspected. Public data only; no guest minted, no credentials or authenticated production evidence claimed.

## Exclusions
No SQL, migrations, deployment, schedules, security changes, feed_config changes or round_pool_cap change (30).

## Final combined acceptance — Briefs 57–57E
**CLOSED.** The final completed-source run used `bunx vitest run --shard=N/4 --maxWorkers=2`, N=1,2,3,4 sequentially, once; exit 0 for every shard. Logs: `logs/shard1.log` through `shard4.log`.

| Shard | Passed tests | Passed files |
|---|---:|---:|
| 1 | 2,616 | 246 |
| 2 | 2,636 | 246 |
| 3 | 2,811 | 246 |
| 4 | 2,991 | 243 |
| Total | **11,054** | **981** |

**Before → after:** last passing full-suite baseline **11,005 tests / 977 files** (corrected Brief 57B) → **11,054 / 981**, **+49 tests / +4 files**, zero failures and no unhandled runner errors.
Delta by name: `brief57cTournamentSkins.test.tsx` +9/+1; `brief57dTournamentCup.test.tsx` +11/+1; `brief57eHolesSheet.test.tsx` +13/+1; `brief57Rulings.test.ts` +16/+1. No existing test deleted, renamed or rewritten during the ruling pass. Historical authorised rewrites and their reasons remain above; exact assertions/mock diffs are retained in `historical-assertion-diffs.md`.

Required captures are retained with real/illustrative labels above. The real Farmers page/course/scorecard/holes flow is now verified end-to-end; no threshold blocker remains. Pending-playoff checks passed unchanged. Latest observed preview signal before the sandbox resumed was `build OK` at 2026-11-29T21:10:20Z; observability logs are unavailable after resume, and no app source changed during this report-only closeout.
No SQL, migrations, deployment, feed_config change or round_pool_cap change (30). Implementation/evidence commit: `80a074c1b5`; Brief 57B report-first commit: `9704a2f1e8`.
