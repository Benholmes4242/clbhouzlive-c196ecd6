# Media maintenance gate: full suite, 18 Dec 2026

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/mg/sN.json`

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,712 | 298 | 0 |
| 2 | 3,776 | 298 | 0 |
| 3 | 3,884 | 298 | 0 |
| 4 | 3,957 | 297 | 0 |
| Total | 15,329 | 1,191 | 0 |

Before: 15,324 across 1,190. After: 15,329 across 1,191.

Reconciliation: five checks added, all in the new file `src/test/mediaMaintenanceGate.test.ts`
("<function> checks the internal secret before it opens a database client", once each for
update-video-references, update-database-urls-to-stream, fix-stream-account-ids,
convert-iframe-to-hls, analyze-video-urls). Nothing renamed, rewritten or deleted.

Note: the four quarters ran back to back and their JSON files were committed one by one
after the run ended, not between quarters; the in-run copies did not reach the project.

Live check after deploy: all five answer 401 to a call carrying only the app's key.
