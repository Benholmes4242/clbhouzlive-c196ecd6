# Brief 219 report

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, N = 1 to 4, each JSON committed before the next quarter started. Typecheck (`oj typecheck -b --noEmit`): exit 0.

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,769 | 299 | 0 |
| 2 | 3,779 | 299 | 1 |
| 3 | 3,893 | 299 | 0 |
| 4 | 3,973 | 298 | 0 |
| Total | 15,414 | 1,195 | 1 |

## Reconciliation against 15,392 / 1,194 / 0

- Added: 22 checks, all in the new file `src/test/brief219.test.tsx` (+1 file). 15,392 + 22 = 15,414; 1,194 + 1 = 1,195.
- Deleted, renamed, rewritten: none.
- Failing: 1, stale, in `src/test/reviewCourseSearch.test.tsx`. See `.lovable/reviews/brief219-stop.md` and `.lovable/reviews/brief219/proposed-test-edits.diff`. STOPPED, awaiting approval.

## Files changed (commit d99b5fdab3)

```
src/components/feed/PostGolfTags.tsx               |   6 +-
 src/features/post-v2/StageComposer.tsx             |  42 +--
 src/features/post-v2/components/CourseTagSheet.tsx |  11 +-
 src/features/post-v2/lib/editCourses.ts            |  54 ++++
 src/features/post-v2/lib/postFlowRules.ts          |  26 ++
 src/hooks/useEditablePost.ts                       |  50 +++-
 src/test/brief219.test.tsx                         | 282 +++++++++++++++++++++
 7 files changed, 438 insertions(+), 33 deletions(-)
```

## For a ruling

1. One-word searches keep their existing order (exact, starts-with, word-start, the rest; played first within each). The brief's order (starts with the first word, then the rest, each alphabetically) is applied to searches of two or more words. Applying it to one-word searches would break four existing checks in `postFlowRules.test.ts`.
2. Matched letters are not highlighted in multi-word results: the highlight still looks for the whole phrase. Not asked for, left alone.
3. A course that failed to load can never be written by that edit, even if the member picks one in the sheet, as the brief states.

Not checked: none of the three on a device or in the preview.
