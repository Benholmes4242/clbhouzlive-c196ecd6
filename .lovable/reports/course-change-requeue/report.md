# Course-change re-queue: full suite, 18 Dec 2026

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/cc/sN.json`, N = 1 to 4 in order. Each quarter JSON was committed on its own before the next quarter started. Previous run remains in `../feed-course-omissions/`.

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,723 | 298 | 0 |
| 2 | 3,781 | 298 | 0 |
| 3 | 3,870 | 298 | 0 |
| 4 | 3,950 | 296 | 0 |
| Total | 15,324 | 1,190 | 0 |

Before: 15,315 checks / 1,189 files / 0 failing. After: 15,324 / 1,190 / 0. Delta: nine added checks in one new file, no deleted, renamed or rewritten checks. Compared by file and full check name with occurrence counts preserved for existing duplicate names, not inferred from totals.

## Nine added checks

- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) does not re-queue a round whose course is unchanged
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) does not re-queue an unreleased round whose course changed
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) leaves a new round to the normal path
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) re-queues a round once when both its counting flag and its course changed
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) re-queues a stored round that held no course and gains one
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) re-queues a stored round whose course number changed
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) reports nothing re-queued when the queue write fails, and does not throw
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) still re-queues a counting-flag change with the course unchanged
- `src/test/whsCourseChangeRequeue.test.ts` — course change re-queue at sync (18 Dec 2026) uses the one queue reset: same key, version 1, five fields reset

## Verification and scope

Platform build-errors.log reports build OK after the completed source edit. The full suite exercised the course-change rule and the preserved counting-flag path. No browser check is applicable to this server-only change; no live round or database query was used to exercise it. Course-change follow-up has not been deployed; never-blank is the previously deployed rule. No SQL or migration was run or written; database statements and P2/P3/DET-5 are delivered only in chat.

The re-queue keeps the existing helper names/signatures and one version-1 queue reset. D2 and invite options remain held. The main findings report records friend writers and original deletion scope, the reference-table scope correction, mapping dependency and unchanged standing work.
