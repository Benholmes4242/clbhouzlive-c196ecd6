# Brief 150 — STOP

Status: all source edits for §1–§8 are complete and the new test file passes (18/18). Stopped at the related run because 19 failing tests fall outside the authorised update list. No test was edited. Shards not run.

Related run (`npx vitest related --run --maxWorkers=2` over every changed source + the new test): **4,106 tests, 19 failed, 4,087 passed; 305 files, 4 failed.**

## Failure 1 — incomplete mocks (18 tests, 3 files). Not authorised.

Three files mock `@/features/comments-v2/hooks/useCommentsContext` with only `useCommentsSubject` and `useThreadStandings`. §2 requires `useThreadIdentities` in that module, so `CommentsSheetV2` now calls an export the mocks lack. Tool output, verbatim:

> Error: [vitest] No "useThreadIdentities" export is defined on the "@/features/comments-v2/hooks/useCommentsContext" mock. Did you forget to return it from "vi.mock"?
> at CommentsSheetV2.tsx:130 `const { data: identityData } = useThreadIdentities(commenterIds, bus…`

| File | Line | Failing tests |
|---|---|---|
| src/test/roundCommentsStacked.test.tsx | 40 | 16 (all) |
| src/test/clubhouseExploreHeadingCanon.test.tsx | 36 | 1 — "CommentsSheetV2 title is canonical by default" |
| src/test/fix6CommentsSurface.test.tsx | 11 | 1 — "sheet and real composer paint the shared sheet colour" |

Proposed change, if authorised: in each mock, add `useThreadIdentities: () => ({ data: null })`. Nothing else in those files would change.

## Failure 2 — old row geometry asserted by class (1 test). Not on the authorised list.

src/test/fourFixes127.test.tsx:176, "shows Reply on a reply, in the like row, and not on a deleted reply":

> AssertionError: expected 'flex items-center' to contain 'flex items-center gap-3 mt-1'

§3 sets the reply actions to `gap 18, marginTop 9`, which are now inline styles. Proposed change, if authorised:
- old: `expect(btn.parentElement?.className).toContain('flex items-center gap-3 mt-1');`
- new: `expect(btn.parentElement?.className).toContain('flex items-center');` and `expect([btn.parentElement!.style.gap, btn.parentElement!.style.marginTop]).toEqual(['18px', '9px']);`

The test's other assertions (Reply sits in the like row, no flex-wrap, absent on a deleted reply) stay unchanged.

## Clause conflict found and resolved by the mock (please confirm)

§6 gives the line as "Its {n} replies will go with **them**", then its own examples and mock frame 9 both say "Its 3 replies will go with **it**". I built "with it", as in the examples and the mock.

## Points beyond the brief (reported, not decided by me)

- `CommentComposer` takes two props beyond §5's list: `onEditTextChange` and `isSavingEdit`. The sheet keeps owning the edit text and its `commentEditDraftKey` persistence, which also leaves the dismiss guard's meaning unchanged. The composer shows that text and reports edits back, so the new-comment text and its thread key are never touched.
- Likes previously showed a standing only alongside a handicap. Under PersonLine's rule ("No hcp but a standing: the standing alone"), a liker with a withheld or absent handicap now shows the standing on its own.
- A business commenter's line reads "Business" even when the business_accounts read fails. This is the same as a null category.
- `firstAppearanceStandings` and the new `firstAppearanceIdentities` share one walk (`firstAppearanceWalk`). The rule stays one rule. Business commenters are keyed `b:<id>`, so a business can never collide with a member.
- Deleted: `src/features/comments-v2/components/StandingLine.tsx`. Nothing else imported it.
- Added: `src/features/comments-v2/components/CommentPersonLine.tsx`, which holds the row's identity line and the neutral highlight. It exists so `ReplyRow` doesn't import from `CommentCard`, which imports `ReplyRow`.

Baseline to reconcile once ruled: 13,267 / 1,102. Expected after: +18 tests, +1 file (`commentsLikesSheets150.test.tsx`), with no other count change.
