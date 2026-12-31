# Brief 283 — STOP: suite part 1

Command: `bunx vitest run --shard=1/4 --maxWorkers=2 --bail=1 --reporter=json --outputFile=/tmp/brief283-suite/part1.json`

Exit 1. Interrupted part: 320 file entries, 2,799 reported tests: 2,779 passed, 1 failed, 19 pending assertion entries after bail. Executed assertions: 2,780. Reporter top-level pending count is 0; the per-assertion statuses contain 19 pending, so this is not a completed passing part. Nested suite counters (777 total / 775 passed / 2 failed) are not file counts. Parts 2–4 not started. Full-suite expected total remains 1,277 files / 17,140 tests, not verified.

## Unexpected failure

`src/test/honoursStageB.test.ts:135:71`

Case: `Honours Stage B: the removal paths keep everything else handicap erasure touches every table it did before, minus the dropped ones`

```text
AssertionError: expected [ 'comments_v2', …(28) ] to deeply equal [ 'comments_v2', …(30) ]
    at /dev-server/src/test/honoursStageB.test.ts:135:71
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

The assertion requires the kept erasure table list. Previous Phase 4 commit `f0bf2c0c3d` removed the `whs_invites` and `whs_invite_completions` cleanup calls from `supabase/functions/_shared/whsErasure.ts`; this existing assertion still expects those stores. Neither file is in Brief 283’s patch. No fix-forward or test edit was made. A specific ruling is required before changing that assertion or restoring the retired cleanup.

## Patch verification

Exact twelve-file patch commit: `99c3b4220a`. Required diff check empty. Build reported OK after that edit. No SQL, migrations, deployments, generated types, KNOWN lists, firstPaintGate.ts, Clubhouse.tsx, feed_config or get_suggested_feed_v3 changes. Live signed-in scrolling not checked.
