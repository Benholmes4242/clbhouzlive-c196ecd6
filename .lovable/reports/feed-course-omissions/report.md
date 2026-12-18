# Feed course omissions: suite run, 18 Dec 2026

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/om/sN.json` (N = 1 to 4, in order). Each quarter was committed on its own before the next began. Previous run kept in `../never-blank-course/`.

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,723 | 298 | 0 |
| 2 | 3,785 | 298 | 0 |
| 3 | 3,864 | 298 | 0 |
| 4 | 3,943 | 295 | 0 |
| Total | 15,315 | 1,189 | 0 |

Before: 15,315 / 1,189. After: 15,315 / 1,189. Compared by file and full check name: none added, none removed, none renamed.

One check rewritten in place, same name (authorised by ruling 5): `whsNeverBlankCourse.test.ts`, "records every round where the feed sent nothing against a stored course". Old: `expect(logRows(calls)).toEqual([{ source: 'sync_feed_sent_no_course', divergent_count: 2, round_ids: ['r1', 'r2'] }])`. New: `expect(logRows(calls)).toEqual([{ p_round_ids: ['r1', 'r2'] }])` and `expect(divergenceWrites(calls)).toHaveLength(0)`. Why: the record moved from the divergence log to one database call per member.

Typecheck: `oj typecheck -b --noEmit`, exit 0. Deployed after the run to the four sync entry points.
