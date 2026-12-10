# Brief 145 — STOP

App commit: ed0d700d32 (all Brief 145 edits finished; shards NOT run).

## Failure
`vitest related` over the four changed sources: 819 tests / 80 files, **5 failed, 814 passed** (`affected.json`).

- `src/test/coursesBrowseHighestRatedRemoval.test.tsx` — "the Courses page never renders "What members rate highest"" and "the page gate opens once the remaining sections report ready"
- `src/test/coursesWholePageHold.test.tsx` — "holds the list and all sections together until the list is ready, preserving the list outside section bleed", "the signed-out fallback omits the circle shell", "the guest fallback shows the Latest holes shell and the signed-in fallback the circle shell"

All five, tool's words:
> Error: [vitest] No "isCompleteReview" export is defined on the "@/components/courses/browse/LatestReviewsSection" mock. Did you forget to return it from "vi.mock"?
> at latestReviewRailIds (useLatestReviewEngagement.ts)

## Cause
The new hook `useLatestReviewEngagement.ts` imports `isCompleteReview` from `LatestReviewsSection`. Both tests mock that module with only `LatestReviewsSection`, so the page now reaches an export the mock does not have. My wiring caused this, not the tests.

## Proposed fix (source only, no test edits)
Move `isCompleteReview` into a new pure module `src/components/courses/browse/completeReview.ts`. `LatestReviewsSection` re-exports it, so current importers keep working, and the hook imports it from the new module. Then rerun the affected set.

There is a second risk I can't check until the first error is gone. `useContentReactions` and `useStoryEngagement` now run inside `CoursesBrowsePage`. If either test renders the page without a QueryClientProvider and doesn't mock those hooks, the page could fail again with "No QueryClient set". If that happens, I'll stop and report again, not edit the tests.

## Tests so far
- New `src/test/latestReviewsActions145.test.tsx`: 7 passed.
- Authorised edit `whatsBeenPlayedV6.test.tsx`: done as briefed, file passes.
- No SQL, no migrations, no feed_config or get_suggested_feed_v3 changes.
