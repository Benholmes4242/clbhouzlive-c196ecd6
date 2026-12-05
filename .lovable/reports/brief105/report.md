# Brief 105 — final report

## Status

Implementation includes addenda A–E and accepted profile scroll stage 2 (`85f328931e`). The ruled app-only predicate extraction (`8e3d50f79a`) and one combined full suite are complete: **11,866/11,866 tests passed in 1,053 files**.

## Delivered

- Rounds period/year controls, scored-18 head/average population, summary tiles and year charts, records and full round log, course-label rules and per-year BEST selection.
- Where you play rows/bars/title share the scored full-18 denominator, rounded independently without redistribution, with the 2px bar minimum.
- Early-data chip uses the shared 10-round threshold. Nine-hole heads/secondary lines preserve own/named/unnamed voice and singular/plural; nine-only periods have no average. No scored-18 rows means tiles and chart are absent while the full log remains.
- Privacy, loading, error, connection and round-detail paths retained. No SQL or migrations run; ProfileHero, ClubsCard and lastFive left unchanged by the predicate extraction.

## Final combined verification and reconciliation

Command for each shard N, run sequentially: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief105/combined-suite/final4-N.json`.

| Shard | Passed tests | Files | Evidence commit | Slowest test | Slowest file |
|---|---:|---:|---|---|---|
| 1 | 2,905 | 264 | 347c13b587 | noPressScale: no source file contains a press scale — 8.554s | noPressScale — 8.588s |
| 2 | 2,884 | 264 | 1274c16466 | pf3aVideoComposerMounted: switches long-video header and publish button to post mode and restores title/details after photo removal — 2.523s | mediaV3 — 6.226s |
| 3 | 2,936 | 264 | 5d0ac13485 | fixOverflowSource: all non-test inline grids declare columns except the three wizard-owned files — 3.432s | holeTagBatchV3 — 18.281s |
| 4 | 3,141 | 261 | cddaa863b1 | holePhotoFastPaths: a second and third photograph can be tagged to the same hole — 1.937s | weightCanonSweep — 11.328s |

All exits are 0, all JSON reports successful; no fallback required. Earlier pre-addendum shards and the failed attempt below are excluded.

Baseline JSON: `.lovable/reports/brief104/final4-*.json`, **11,835 / 1,051**. Final **11,866 / 1,053**, delta **+31 / +2**:
- `src/test/profile101.test.tsx`: added, 24 tests (Brief 105 and addenda).
- `src/test/profileScrollStage2.test.tsx`: added, 7 tests.
- Every baseline file appears exactly once; no removed files or case-count losses. `combined-suite/reconciliation.csv` accounts for every file, before/after case counts and delta. 1,049 baseline files have identical test-name inventories; the two authorized rewrites below retain their counts.
- New `roundPredicates.ts` is application code, not an additional test file. Predicate extraction changes no test assertions.

## Requested shard 3/4 recheck

The original four-shard run and reports were already committed when this continuation arrived. Shards 3 and 4 were rerun separately, sequentially, on the unchanged application/test tree; earlier JSON evidence is retained. This is a recheck, not a second complete four-shard run.

Commands, one per call:
- `bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief105/combined-suite/recheck4-3.json`
- `bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief105/combined-suite/recheck4-4.json`

| Shard | Passed/executed | Files | Evidence commit | Slowest test | Slowest file |
|---|---:|---:|---|---|---|
| 3 | 2,936/2,936 | 264 | e815300781 | brandCase: keeps all copy lowercase in src/features — 4.062s | holeTagBatchV3 — 16.565s |
| 4 | 3,141/3,141 | 261 | 8646f41577 | holePhotoFastPaths: a second and third photograph can be tagged to the same hole — 1.679s | weightCanonSweep — 9.124s |

Both exits 0, no failures, no eight-way fallback. Original shards 1/2 plus rechecked shards 3/4 cover **11,866/11,866 passing tests / 1,053 unique files**, unchanged from the original complete run. Revalidated every row of `combined-suite/reconciliation.csv` against Brief 104's JSON and this evidence: **11,835 / 1,051 → 11,866 / 1,053**, exactly **+31 tests / +2 test files**. No baseline file is missing or duplicated; no case-count losses. The only changed inventories are the two additions and the two count-preserving authorized rewrites quoted below. No test edits were made during this request.

Every added application/test source file since the Brief 104 report commit:
- `src/components/profile/rounds/profileRounds101.css` — Rounds presentation; not a test file.
- `src/components/profile/rounds/roundsTab101Rules.ts` — Rounds rules; not a test file.
- `src/components/profile/rounds/roundPredicates.ts` — ruled unchanged predicate extraction; not a test file.
- `src/test/profile101.test.tsx` — 24 added tests.
- `src/test/profileScrollStage2.test.tsx` — 7 added tests.

Only the last two contribute to the suite-file delta; the three application files add zero test cases.

## Authorized existing test rewrites (count unchanged)

- `eyebrowColourCanon.test.tsx`, 10 → 10: renamed/rebuilt `SeasonSection own-profile eyebrow computes to amber` and `SeasonSection visitor-profile eyebrow computes to ink` as the own/visitor Head86-grey, never-amber cases. Old assertions: `expect(colour(container, 'section > div:first-child')).toBe('rgb(247, 147, 30)')` / `.toBe('rgb(248, 250, 252)')`. New assertions require the kicker to exist, compare its colour to the literal `rgba(248, 250, 252, 0.7)`, and use `expect(container.innerHTML.toUpperCase()).not.toMatch(/#F7931E|RGB\(247, 147, 30\)/)`. Reason: explicit ruling moves both mounts to Head86 grey; stylesheet provides computed colour only, never the expectation.
- `profileRoundsVoice.test.tsx`, 1 → 1: renamed `Rounds names the other member, with third-person fallbacks and no viewer-addressed copy — BRIEF_PROFILE_TABS_VOICE` with the prefix `visitor mounts only (isOwnProfile=false):`. Old assertions included `"Andrew's season"`, `"Their season"`, `"Andrew's five most played"`, `"Their five most played"`, `"Andrew has played Sundridge 4 times, 100% of their full rounds"` and `"They have played Sundridge 4 times, 100% of their full rounds"`. New assertions: `4 18-hole rounds in ${year}, averaging 80.5`, `Sundridge is 100% of Andrew's 18-hole rounds`, and `Sundridge is 100% of their 18-hole rounds`. Reason: ruled Brief 105 heading/title copy replaces the old headings, with addendum B's 18-hole wording. The original visitor no-you/no-your/no-their's guards remain unchanged; rendered own-title coverage lives in profile101.
- No tests deleted. No test edits in the predicate fix or final verification.

## Preview and outstanding checks

Build telemetry is OK after predicate extraction. Verification here consists of the focused mounted/pure tests and complete suite, not a real signed-in device run. Ben's 320px/390px check and manual bucket counts remain unverified; historical addendum E data findings/query are preserved in `addendum-e-report.md`.

## Historical failed attempt (excluded from final totals)

- Baseline: Brief 104 after-total, **11,835 tests / 1,051 files**.
- Command: `bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief105/combined-suite/shard-1.json`.
- Shard 1: **2,905 tests executed, 2,901 passed, 4 failed / 264 files**. Evidence commit: `47ab75da47`.
- Slowest test: `src/test/noPressScale.test.ts` — `Brief 56 — no press scale anywhere in src no source file contains a press scale`, 8.952 seconds.
- All four failures are in `src/test/proStatusSurfaceCoverage.test.tsx`, under `pro status mounted surface coverage`:
  - `pending own rounds omit invite and linked notice`
  - `empty own rounds omit invite and linked notice for pro linked=false`
  - `empty own rounds omit invite and linked notice for pro linked=true`
  - `empty amateur own rounds retain actionable invite`
- Identical error: `Error: [vitest] No "scoring" export is defined on the "@/components/profile/rounds/useProfileRounds" mock. Did you forget to return it from "vi.mock"?`
- Stack: `src/components/profile/rounds/roundsTab101Rules.ts:191:33` → `src/components/profile/rounds/ProfileRoundsTab.tsx:98:39`.
- The run stopped at this shard and was superseded by the four clean shards above. No tests changed in this verification request.

## Open items

- **Deferred until Brief 105 closes:** leave `ProfileHero.tsx:169` unchanged within Brief 105. Afterwards replace its inline expression with `isFullEighteen(round)` imported from `@/components/profile/rounds/roundPredicates`, safe from reader module mocks, with no behaviour change. First inspect hero/profile tests that mock `useProfileRounds`, then run hero and profile tests on their own. This is a separate follow-up, not part of the present suite or implementation.
- Ben's signed-in 320px/390px device checks remain external verification.
- Ben's manual data-bucket counts remain outstanding; no SQL has been run.

## Ruled app-only predicate fix

- Moved `isFullEighteen` and `scoring`, unchanged with their comments, into `roundPredicates.ts`; its reader import is type-only. `useProfileRounds.ts` re-exports both for existing consumers.
- Only `roundsDerivations.ts`, `roundsTab101Rules.ts` and `ProfileRoundsTab.tsx` switch to direct predicate imports. ClubsCard, lastFive, ProfileHero and all tests are untouched.
- Required multiline mock review: profileBioFull, profileCoverFallback and profileRailFollowup supply empty reader lists. heroConnectPanel has mutable round data but renders ProfileHero only, not the Rounds tab; no disallowed non-empty Rounds-tab fixture found.
- Search found **24**, rather than the ruling's 23, matching test files; all 24 ran separately and passed. Full file list and per-file JSON are in `predicate-focused/`; no file was omitted.
- Command per file: `bunx vitest run <file> --maxWorkers=2 --reporter=json --outputFile=<evidence path>`.
- Original failed shard is retained as historical evidence, not included in final totals.