# Brief 284 no-bounce — suite part 1

Command: `bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief284-no-bounce/part1.json`

Files: 320. Tests: 4,134. Passed: 4,133. Failed: 1. Skipped/pending: 0. Runtime errors: 0.

No additional implementation edits during the suite. No existing tests or erasure code changed. The one inherited failure remains unsuppressed under the supplied Brief 284 rule.

Known inherited failure: `/dev-server/src/test/honoursStageB.test.ts:135:71`
Honours Stage B: the removal paths keep everything else handicap erasure touches every table it did before, minus the dropped ones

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

Brief 284: all five supplied tests passed.
