# Canada country vocabulary — full-suite report

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/ca/sN.json` (N = 1, 2, 3, 4, sequentially). Each shard JSON was committed on its own before the next shard began. Previous results remain in `../country-vocabulary/`.

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,715 | 297 | 0 |
| 2 | 3,772 | 297 | 0 |
| 3 | 3,863 | 297 | 0 |
| 4 | 3,957 | 297 | 0 |
| **Total** | **15,307** | **1,188** | **0** |

## Reconciliation

Against 15,306 checks / 1,188 files / 0 failing: +1 check, no file delta, no failing delta. Compared all test identities by file and full name.

Added in `src/test/whsCountryVocabulary.test.ts`:
- `WHS country vocabulary: a country maps to a set of catalogue values accepts a country the catalogue files whole, as it does Canada`

No tests deleted, renamed or rewritten. The added check accepts Canada, refuses Ontario and Washington for Canada, and refuses Canada for US.

## Scope and outstanding work

Canada vocabulary and its test are the only code/check changes in this pass. No database access, migration, matching-job wiring, stamp, or D2 change was made. The rating band still needs Ben’s S1–S3 results; the sync course-preservation decision and T1–T2 evidence remain with Ben. The six items in the brief remain unchanged. No running-app check: this pass changes an unwired pure country helper only.
