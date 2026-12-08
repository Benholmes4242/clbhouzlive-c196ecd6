# Brief 123 — Coaching: results by starting handicap

## Final status

Implemented the signed-off `mock123_coach_levels.html` scope. The preview's latest build signal is **build OK** (2026-12-08T08:17:43Z).

**Verified full-suite total: 12,872 / 12,872 tests passed across 1,073 / 1,073 files.** Baseline: Brief 119's verified **12,802 tests across 1,072 files**. The sole delta is `src/test/coachLevels123.test.tsx`: **+70 tests, +1 file**. No existing file's test count changed; no files are missing, duplicated or unexpected, and every file's count reconciles.

No SQL was run, no migration was written, `feed_config` was untouched, and nothing was deployed or published.

## Build delivered

- Added the server-owned **By starting handicap** card immediately after the results card in the coach owner block, signed-out and signed-in visitor sections, and non-team business path. It never renders without the qualifying results card.
- Added the five ordered levels, server-supplied counts and nullable changes, proportional bars, empty/withheld states, viewer highlight/mark, all lead and foot branches, coach/team privacy tags, and the fewer-than-three placeholder and pips.
- Added **Show results by level** directly after the existing results switch, including optimistic writes, rollback/toast, both invalidation paths, business copy, and immediate disabled/greyed presentation while results are hidden.
- Added strict payload normalization, guest-capable read behavior, typed contracts and target/viewer-scoped query keys. The client never derives or fills a level average.
- Added the remembered target-specific loading shell; hidden, malformed and failed reads render nothing without affecting results.
- Added the sixth results explanation point while preserving the five-point owner sheet and existing surrounding surfaces.
- Added the Brief 123 tokens/copy and the pure lead, foot and bar helpers. No amber, press scaling, names, links or card tap target was introduced.

Implementation/stop checkpoint: `acb8182b6b`.

## Affected gate

Command shape:

```
bunx vitest run --maxWorkers=2 --reporter=json --outputFile=<record> $(cat .lovable/reports/brief123/affected-files.txt)
```

The input list contains 86 test files plus the non-test `brief18EyebrowSites.json` fixture; reconciliation counts only the 86 test files.

| Record | Result | Commit |
| --- | --- | --- |
| `affected-run1.json` | 1,984 / 1,985 passed; the brief-predicted five-versus-six explanation-point assertion failed | `acb8182b6b` |
| `affected-run2.json` | Stopped on a test syntax error caused by the approved inline `//` comment commenting out the remainder of its one-line test; 1,940 assertions passed, none failed, 45 tests were not collected | `c54284e7ace5aefec2fc054b3d0654520e3006d4` |
| `affected-run3.json` | **1,985 / 1,985 passed across 86 / 86 files**, with no per-file count deltas from run 1 | `1df5f60ac19c97a7f0146018c32878d59a8f2e79` |

The delimiter-only correction changed `// Brief 123: results sheet has six points` to `/* Brief 123: results sheet has six points */`. The syntax error cleared, and the latest build is OK. Stop evidence is retained in `.lovable/reviews/brief123-stop.md` and `.lovable/reviews/brief123-affected-stop.md`.

## Existing test change disclosure

No test was deleted, renamed or removed. One existing assertion changed, exactly as authorized:

- File: `src/test/cb116NameCoach.test.tsx`
- Case: `CB116 coach naming public result and chart preserve server figures and support explanation`
- Before: `expect(document.querySelectorAll('[data-coach-how-step]')).toHaveLength(5);`
- After: `expect(document.querySelectorAll('[data-coach-how-step]')).toHaveLength(6); /* Brief 123: results sheet has six points */`
- Why: Brief 123 §7 inserts **By starting handicap** as results point 5 and moves **From November 2020** to point 6. Every other assertion in the case stayed unchanged.

New coverage: `src/test/coachLevels123.test.tsx`, **70 tests**. It passed 70 / 70 before the affected gate and again inside shard 4.

Suite accounting: **12,802 → 12,872 tests; 1,072 → 1,073 files**. Delta by name: `coachLevels123.test.tsx` **0 → 70**. No other count moved.

## Four sequential foreground full-suite shards

Each command used `--maxWorkers=2`, one JSON output record and its explicit file list. Each JSON file was confirmed on disk and reconciled against every expected filename and per-file assertion count, then committed before the next shard started.

| Shard | Files | Passed / total | Failed / pending | Record commit |
| --- | ---: | ---: | ---: | --- |
| 1 | 268 | **2,592 / 2,592** | 0 / 0 | `0925fe563ac529897bd8dd9b06604bbfe1b68539` |
| 2 | 268 | **3,640 / 3,640** | 0 / 0 | `a81a9111828d9910a307c7ebf8b1b3ced5258b73` |
| 3 | 268 | **3,097 / 3,097** | 0 / 0 | `3f82262ddff46a33be23a3ebb66b44aef7db2470` |
| 4 | 269 | **3,543 / 3,543** | 0 / 0 | `2a0ca74d24bad01b872e6a859af01f0a08646f1b` |
| **Total** | **1,073** | **12,872 / 12,872** | **0 / 0** | |

No shard timed out or required splitting. `full-suite/final-reconciliation-by-file.json` contains the complete per-file before/after accounting and all four record commits:

- Missing files: **0**
- Duplicate files: **0**
- Unexpected files: **0**
- Per-file count deltas against expected: **0**
- Baseline delta: **`coachLevels123.test.tsx` +70 / +1 file only**

## Visual/device verification

The requested 390px and 320px coach/team/visitor captures and signed-in switch/readback checks were not performed in this continuation. Signed-in preview access remained unavailable from the earlier user-managed Supabase session refusal. These states are not claimed visually verified; Ben checks them on device after publishing.

## Remaining scope boundary

The results card/chart, Your golfers, former golfers, coach hero, results-switch copy, and every sheet other than the results-mode How sheet were left outside the requested changes. All level figures and visibility decisions remain server-owned.
