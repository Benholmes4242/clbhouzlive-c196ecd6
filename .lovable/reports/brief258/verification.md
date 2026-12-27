# Brief 258 — Whole-season Big ones

## Changes

- src/features/tourhub/overview/sections/bigOnesRules.ts: replaces the six-card big-one cap with photo-qualified selection filtered to the season.year of the first remaining card; updates the file comment. Road-ahead top-up untouched.
- src/test/brief256.test.tsx: only the authorised title and expected card count change.
- src/test/brief258.test.tsx: five new tests for ten-card ordering, next-season exclusion, next-season handover, nine supplied 2027 names ending with Ryder Cup, and unchanged six-card road-ahead.
- roadmap.md: Brief 258 task status.
- .lovable/reports/brief258/verification.md: this report.
- Project memory ledger/index: the whole-season ruling and test constraints.

No file deleted, migration written or SQL run. No styling, press behaviour, Button guard list, live dot markup or skeleton changed. Live dots already map cards; skeleton dots remain six.

## Authorised existing-test edit, quoted

In src/test/brief256.test.tsx only:

- `caps at six with three or more big-one cards` → `shows every big one in the season, with no cap`.
- `expect(selectBigOnes(rows, 'euro', '2027-01-01', photos(rows)).cards).toHaveLength(6);` → the same assertion with `toHaveLength(8);`.

Reason: Ben replaced the six-card big-one cap with all qualified big ones in the first remaining season. No test deleted; one test renamed and its count assertion updated exactly as authorised. Existing test count unchanged.

The upload says Claude ran steps 1 and 3; this checkout still had the cap and old test when read, so both exact edits were applied here. The supplied Claude 45/45 is not substituted for this turn's checks.

## Checks completed

- Platform typecheck: `build OK`, 27 December 2026 08:05:16 UTC, after source/test changes.
- `bunx vitest run src/test/brief256.test.tsx src/test/brief257.test.tsx src/test/brief258.test.tsx --maxWorkers=2`: 3 files / 50 tests passed / 0 failed. Brief256 40/40, Brief257 5/5, Brief258 5/5. Database guard: 0 requests, 0 realtime connections. Log /tmp/brief258/focused.log.
- Changed-file lint: `bunx eslint` on bigOnesRules.ts and brief256.test.tsx before; those plus brief258.test.tsx after, JSON formatter. Before 0 errors / 0 warnings; after 0 errors / 0 warnings. New file had no before inventory. Logs /tmp/brief258/lint-before.json and lint-after.json.
- `git diff --check` passes. Existing-test diff contains exactly the two authorised lines.

## Full-suite status

Passed: `bunx vitest run --maxWorkers=2`, log /tmp/brief258/full.log; background task bgexec_6g1ymz5a2d87m8wm7ss9p3bwty. **1,250 files passed / 16,887 tests passed / zero failures**, start 08:06:58 UTC, duration 603.51 seconds. Baseline 16,882 tests / 1,249 files plus five brief258 tests in one new file, with none deleted, reconciles exactly. Database guard refused 1,861 database requests and one realtime connection across 139 files. Focused work was committed as 62701e12ff before the full suite started.

No browser or physical-device check ran for this brief; the five rule tests exercise the changed selection, while existing Brief256/257 tests cover the rail and touch behaviour. No application deployment or publication occurred.