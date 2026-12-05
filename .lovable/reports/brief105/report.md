# Brief 105 — final report pending clean combined suite

## Status

Implementation includes addendum E and accepted profile scroll stage 2 (`85f328931e`). Final verification is stopped on an unexpected test failure; this is not a completion report.

## Combined suite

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
- Shards 2–4 have not run. Final total and per-file reconciliation are pending. No tests changed in this verification request.

## Open items

- Unexpected suite failures above require a ruling before continuing; no test edits or application workaround applied.
- **Deferred until Brief 105 closes:** leave `ProfileHero.tsx:169` unchanged within Brief 105. Afterwards replace its inline `isFullEighteen` expression with `isFullEighteen(round)`, with no behaviour change. First inspect hero/profile tests that mock `useProfileRounds`, then run hero and profile tests on their own. This is a separate follow-up, not part of the present suite or implementation.
- Ben's signed-in 320px/390px device checks remain external verification.
- Ben's manual data-bucket counts remain outstanding; no SQL has been run.