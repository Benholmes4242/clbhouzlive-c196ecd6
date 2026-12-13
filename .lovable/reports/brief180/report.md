# Brief 180 — Comment notifications open the comment itself (reviews and rounds)

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json` (related: `bunx vitest related --run <the eight changed files> …`).

## Built
- §1 `activityLinks.ts` and `supabase/functions/_shared/notifRoute.ts` (identical change): a round comment with `data.comment_id` returns `/round/:id?openComments=1&comment=<id>`; a review comment / comment_post / comment_reply with course, review and comment ids returns `/courses/:cid?tab=reviews&review=:rid&comment=<id>`. Every other branch untouched.
- §2 `reviewSheetStore.ts` (two optional payload fields), `CourseReviewsTab.tsx` (reads `comment`, holds it in a ref beside the pending sheet review, deletes it from the URL with `review`, adds `openComments` / `initialCommentId` to the open call only when present), `ReviewBottomSheetPortal.tsx` (passes both), `ReviewBottomSheet.tsx` (comments start from `initialCommentsOpen`, re-set on each open keyed on `raiseKey` / `reviewId`; `initialCommentId` handed to the comments sheet).
- §3 `RoundPage.tsx` reads `comment`, passes `initialCommentId`, both added to the content memo's dependencies; `RoundDetailSheet.tsx` takes the optional prop and hands it to its comments sheet.
- `process-push-queue` (the only function importing notifRoute) deployed: source SHA-256 73c0a68d8b13d4be6a22dfa36a920f98fcd350ff6efbaa7eb12b3e4a360047b1.

## Readings
- `ReviewBottomSheet` now sets its comments closed on every fresh open without the prop. Before, comments left open when the sheet closed would still be open on the next open; §2 asks for the reset.
- The comment id stays with the comments sheet for the life of that open, so closing and reopening comments from the button highlights the same comment again (the round sheet behaves the same way).
- A `comment` param without `review` is left in the URL, as today.

## Tests
No existing test edited, renamed or deleted. New `src/test/brief180.test.tsx`, 24 cases; 12 fail with the eight source files restored to their pre-brief state.

| Run | Passed | Files | Commit |
|---|---|---|---|
| brief180.test.tsx | 24 / 24 | 1 | 1963b9990a |
| Related | 2,759 / 2,759 | 197 | 6f2c8748e6 |
| Shard 1 | 3,319 / 3,319 | 285 | f9536db2f2 |
| Shard 2 | 3,341 / 3,341 | 285 | 52dba0f108 |
| Shard 3 | 3,625 / 3,625 | 285 | f20c5bc48c |
| Shard 4 | 3,676 / 3,676 | 282 | cc3fd6d140 |

Suite: 13,937 / 1,136 → 13,961 / 1,137 (+24, +1 file). Sole delta by name: `src/test/brief180.test.tsx` 0 → 24 (reconciliation.json).

## Not checked
Signed in, on a real phone, or with a real push. Review links depend on Ben's server change carrying course_id.
