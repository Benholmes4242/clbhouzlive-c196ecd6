# Brief 129 — Comment mention destinations

## Result and scope
Comment-sourced mention notifications now resolve review targets and Top 10 targets before the existing post fallback. Reviews use review_id, then target_id, fall back to the Reviews tab without a review id, and remain inert without course_id. Top 10 mentions reuse buildTopTenLink, retaining owner, course, comment and parent ids. The earlier round branch and old post-only rows are unchanged.

Only activityLinks.ts changed in the app. Inbox rows, icons, copy and the comments sheet are untouched. No SQL, migration, feed_config, round_pool_cap, server deployment or publishing changes. Comments-v2 still never calls syncMentionsForContent; Ben's already-live trigger owns synchronization.

## Verified counts
- Before: **12,926 tests / 1,076 files**, Brief 127, report commit `819a588735`.
- Affected: **3,512/3,512 tests / 184 files**, `affected-run1.json`; includes all Activity V2 tests and tests referring to link consumers. Exact selection in `affected-files.txt`.
- After: **12,937/12,937 tests / 1,077 files**.
- Sole delta: **+11 tests / +1 file**, `src/test/commentMentionLinks129.test.ts`.
- Every baseline filename and assertion count reconciled against Brief 127's four JSON records; `reconciliation.json` contains the complete before/after inventory. No missing, duplicate or unexpected files, and no existing-file count changes.
- No existing tests edited, deleted, renamed or rewritten; no failures and no reruns.

Commands:
```text
bun x vitest run $(cat .lovable/reports/brief129/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief129/affected-run1.json
bun x vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief129/full-suite/shard1.json
bun x vitest run --shard=2/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief129/full-suite/shard2.json
bun x vitest run --shard=3/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief129/full-suite/shard3.json
bun x vitest run --shard=4/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief129/full-suite/shard4.json
```

All four shards ran sequentially in the foreground inside the 600-second limit, with no split. Each saved JSON was read, success and zero failures asserted, and its record committed before starting the next shard.

| Record | Passing tests | Files | Record commit |
| --- | ---: | ---: | --- |
| Affected + implementation | 3,512 | 184 | `76ab95f75f` |
| Shard 1 | 3,148 | 270 | `160bac3614` |
| Shard 2 | 3,107 | 270 | `a2aafadf1c` |
| Shard 3 | 3,292 | 270 | `6ef84f97bd` |
| Shard 4 | 3,390 | 267 | `a2f547dc98` |
| Full suite | **12,937** | **1,077** | Reconciled by filename and count |

## New test coverage (11)
1. Post mention opens `/post/post/comment/comment`.
2. Round mention resolves through the existing earlier branch to `/round/score`.
3. Review id wins over target_id and a carried post id.
4. Review target_id fallback.
5. Review without an id opens the Reviews tab.
6. Review without a course is inert, even with a post id.
7. Top 10 owner/course/comment destination wins over a carried post id.
8. Top 10 reply retains parent id.
9. Old post-only mention opens comments.
10. Old post/comment mention retains its comment permalink.
11. All comments-v2 source files are free of syncMentionsForContent.

## Checks still on Ben's device
The preview build log reports **build OK**. No manual build or typecheck was run.

Signed-in end-to-end verification was unavailable: `lovable auth-session --json --self` refused with `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`.

Client destinations are tested; actual server delivery/deduplication and UI readback are not claimed verified. After publishing, Ben checks:
- Reply to someone's reply; they receive “You were mentioned”, and tapping opens the post at the comment.
- Mention someone in a review comment; tapping opens the review.

The report commit is supplied in the final chat summary (a commit cannot include its own hash).