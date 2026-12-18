# Review functions gate: full suite, 18 Dec 2026

Command per quarter: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`. Each quarter was run on its own and its JSON committed before the next started.

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,712 | 298 | 0 |
| 2 | 3,776 | 298 | 0 |
| 3 | 3,871 | 298 | 0 |
| 4 | 3,973 | 298 | 0 |
| Total | 15,332 | 1,192 | 0 |

Before (media-maintenance-gate): 15,329 / 1,191 / 0. After: 15,332 / 1,192 / 0.
Added, three, all in src/test/reviewFunctionsGate.test.ts (names in reconciliation.json). Nothing renamed, rewritten or deleted.
Build entry 14:23:54Z: build OK.

Live: select-review-of-week answers 401 to a call carrying only the app's key; delete-review-video answers 404. The four sync entry points were republished with the course-change re-queue at about 14:14 UTC.
