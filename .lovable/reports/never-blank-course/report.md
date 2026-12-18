# Sync never blanks a stored course — full-suite report

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/nb/sN.json` (N = 1, 2, 3, 4, sequentially). Every shard JSON was verified and committed individually before the next shard began. Previous baseline remains in `../country-vocabulary-canada/`.

| Quarter | Checks | Files | Failing | Evidence commit |
|---|---:|---:|---:|---|
| 1 | 3,723 | 298 | 0 | 2597f21ec2 |
| 2 | 3,785 | 298 | 0 | 994fb24fd4 |
| 3 | 3,864 | 298 | 0 | a717aa16b4 |
| 4 | 3,943 | 295 | 0 | e8b11cacca |
| Total | 15,315 | 1,189 | 0 | |

## Reconciliation

Before: 15,307 checks / 1,188 files. After: 15,315 checks / 1,189 files. Sole delta: eight new checks in `src/test/whsNeverBlankCourse.test.ts`. Every existing filename and assertion full name was compared to the baseline: no missing, duplicate or unexpected files, no existing assertion-name/count changes. None deleted, renamed or rewritten. Shard allocation shifts because the file inventory gained one file; compare the whole suite, not individual quarter totals.

### All eight additions
- sync never blanks a stored course (18 Dec 2026) leaves the course column out when the feed sends no course number for a stored round
- sync never blanks a stored course (18 Dec 2026) leaves the column out for a stored round that holds no course either
- sync never blanks a stored course (18 Dec 2026) records every round where the feed sent nothing against a stored course
- sync never blanks a stored course (18 Dec 2026) lets a different course number win over the stored course
- sync never blanks a stored course (18 Dec 2026) still writes a new round with no course number, holding no course
- sync never blanks a stored course (18 Dec 2026) never puts rows with and without the course column in one statement
- sync never blanks a stored course (18 Dec 2026) fails only the rounds that depend on a failed course write, and writes the rest
- sync never blanks a stored course (18 Dec 2026) reports the held-back rounds even when every round in the batch depended on the failed course

## Code and report files changed

- `supabase/functions/_shared/eg-api.ts`: existing rounds omit the course column when the feed sends no number; a different number wins; kept courses are recorded best-effort in the divergence log. A failed course batch is retried per course; dependent rounds alone are held back and reported, without blanking their stored course.
- `src/test/whsNeverBlankCourse.test.ts`: eight new rule checks; no existing test file edited.
- `.lovable/reports/unmatched-queue/report.md`: R3 design, Wales finding and durable course-evidence audit/limits.
- `roadmap.md`: current verification and evidence-audit status.
- This directory: four separately committed JSON results, this report and the full inventory reconciliation.

## Checks and limits

Final `oj typecheck -b --noEmit`: exit 0 (run because no current build-errors entry was available). Full suite: zero failures, including all consent checks. The focused sync/release/fetch checks previously passed 19/19 across three files.

No database statement was run, no database function body or migration was committed, no permission was changed, and nothing was deployed or published. This is a code-and-test verification, not a live England Golf sync check. Ben must make the sync change live before relying on the restores to hold. R2 and R3 dry-run/write/readback and M1 remain his steps; D1/D2/D3 are not built. D2 must be derived after the restores.

R3 was delivered separately in chat, with a 26-round self-check and rating-refusal reporting. Its evidence is weaker than R2's analysis-corroborated five. Ben's four projected historical record changes and two joint gross holds are carried in the main report, not claimed as live verified outcomes.

The durable-store inventory, deduplicated explicit-witness count and effective anon relation-privilege reconnaissance were delivered as read-only statements in chat. Their live results are pending Ben. No exact count of rounds whose every historical witness is already gone can be established from current relational evidence alone. Notifications, AI JSON, old snapshots and inactive-ledger evidence require a separate confirmed format/content audit before being counted.
