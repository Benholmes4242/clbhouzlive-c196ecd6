# Brief 181 — Reviews tab: comment on any review; comment notifications open the comments there

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json` (related: `bunx vitest related --run <changed files> …`).

## Built
- §1 `reviews/reviewComments.tsx` (new): `ReviewCommentsContext` with `countFor` / `open`. `CourseReviewsTab.tsx` is the only provider: one `useStoryEngagement('review', reviewIds)` read for every review the tab renders, one `LazyCommentsSheetV2` (mounted only while open, `targetType 'review'`), and on close it invalidates `engagementKeys.type('review')`, the same invalidation `useViewerEngagement` uses, so the count refetches.
- §2 `reviewFlatBits.tsx` (`FlatReviewRow`): the footer renders when the context is present or, as before, on another person's card with a like handler. Order: like, comment, More. The comment button is exactly §2's markup; never disabled. `reviews91.css`: `.rv91-comment { margin-left:18px; }` added, nothing else.
- Ben's ruling during the build: the 18px gap applies only after a like. The CSS rule stays as §2 wrote it; when there is no like (the own card) the button carries inline `margin-left:0`.
- §3 `CourseReviewsTab.tsx` deep-link effect: `review` + `comment` no longer calls `openReviewSheet`; it lands by the existing highlight path (scroll, highlight, three-second clock) and then opens the tab's comments on that comment. `review`, `reviewId` and `comment` are cleared as before. A review link without a comment is unchanged; an unknown review opens nothing and drops the highlight. The Brief 180 `openComments` / `initialCommentId` spread is no longer set from this tab; `ReviewBottomSheet`, its portal and the store keep those fields.
- No server change, so nothing deployed. Links (`activityLinks.ts`, `notifRoute.ts`) untouched.

## Readings
- The highlight's three seconds start when the card is landed on, as the highlight path does today, so some of it elapses under the comments sheet.
- The close invalidation covers every review engagement window (the tab's and the review sheet's), not only the one review; that is the granularity the existing key and existing invalidations have.
- A row outside the provider renders no comment button (§1); `SingleReview` rendered through the tab is inside it.

## Tests
Authorised edits only, both in `test-edits.diff`:
- `reviews91.test.tsx`: "own card is amber-bordered without a footer; others carry like and More" → "own card is amber-bordered with a comment-only footer; others carry like, comment and More". Removed `expect(own.querySelector('.rv91-ft')).toBeNull()`; added the own-footer and other-footer assertions §6 lists. No extra provider or mock was needed.
- `brief180.test.tsx`: "4. a link with a comment opens the sheet on that comment and clears both params" → "4. a link with a comment opens the tab's comments on that comment and clears both params". Removed `expect(openSheet).toHaveBeenCalledOnce()`, `payload.reviewId`, `payload.openComments`, `payload.initialCommentId`; now `openSheet` not called, probe target 'R', comment 'c1', same location. The file already mocked the comments sheet.

New `src/test/brief181.test.tsx`, 12 cases: §5's nine, with case 1 and case 3 each run twice more (card outside the provider; own card opens its comments) and one for the flush-left ruling. 9 of the original 11 failed with the three source files restored.

| Run | Passed | Files | Commit |
|---|---|---|---|
| Focused (181, reviews91, 180) | 49 / 49 | 3 | fc5dbf1de4 |
| Related | 179 / 179 | 16 | 8340d90717 |
| Shard 1 | 3,298 / 3,298 | 285 | ef20d69dde |
| Shard 2 | 3,371 / 3,371 | 285 | 064bd80b6f |
| Shard 3 | 3,617 / 3,617 | 285 | 73fe7b0645 |
| Shard 4 | 3,687 / 3,687 | 283 | 618781d0ff |

Suite: 13,961 / 1,137 → 13,973 / 1,138 (+12, +1 file). By name (reconciliation.json): `brief181.test.tsx` 0 → 12; `reviews91.test.tsx` 13 → 13 and `brief180.test.tsx` 24 → 24, one case renamed in each; every other file identical.

## Not checked
Signed in, on a real phone, or from a real notification.
