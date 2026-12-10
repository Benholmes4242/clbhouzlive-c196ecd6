# Brief 145 — Like and comment on Latest reviews tiles: report

No SQL, no migrations, no feed_config / get_suggested_feed_v3, no buttonBaseClassGuard KNOWN additions, no press-to-shrink.

## Changes per file
- `src/components/courses/ReviewRailSlot.tsx` — exports `RailEngagement` and `railReviews` (BRIEF 36 filter + 20 cap, now shared). The rail takes an optional `engagement` prop and passes it to MediaReviewCard / WrittenReviewCard → ReviewFooter. The footer is now avatar 24 → name span (12/600, ellipsis) holding `{name}` + ` · {age}` (11/500 INK_FAINT). The right-hand media line is removed from both cards (`reviewMediaLine` is kept and exported). When engagement is supplied, not hidden and a reviewId exists, `[data-review-foot-actions]` (marginLeft auto, flex none, gap 14) holds ReactionAction (glass, helpful, 15/11.5, "Like this review", readOnly when `userId === viewerId`) and CommentAction (glass, 15/11.5, "Comment on this review"). The footer row is fixed at 24px high. The rail has no engagement hooks.
- `src/components/courses/browse/completeReview.ts` (new, ruling step 1) — pure `isCompleteReview`, moved verbatim.
- `src/components/courses/browse/LatestReviewsSection.tsx` — re-exports `isCompleteReview` from `completeReview.ts` and passes `engagement` through.
- `src/components/courses/browse/useLatestReviewEngagement.ts` (new) — ids = `railReviews(pool.filter(isCompleteReview))`. Uses `useContentReactions` + `useStoryEngagement('review', ids)` and sets hidden = `!viewerId || unavailable`. `toggle` → `reactions.toggle('review', id)`; local comments target.
- `src/components/courses/CoursesBrowsePage.tsx` — calls the hook, passes `engagement` and renders the lazy `CommentsSheetV2` (targetType "review") when a target is set.

Tile and card cache agreement: I checked the cache keys and changed nothing. Reaction windows are keyed by the id set. The toggle mutation patches every cached window that contains the id under the same actor, then invalidates `['content-reactions']`, so the review card reads the same state either from its patched window or from a fresh fetch.

## Authorised test edit (whatsBeenPlayedV6.test.tsx)
Old: "the media card footer carries the media counts and age; the written card footer carries the age only". It asserted `mediaFoot.querySelector('[data-review-media-line]')!.textContent).toBe('2 videos · 6 photos · Nov')` and the written card's `.toBe('Nov')`.
New: "both footers carry the name and the age in the name span, with no media line". For both footers it asserts `toContain('Benjamin Holmes')`, that `[data-review-foot-name]` contains 'Nov', and that `[data-review-media-line]` is null. Count unchanged (1 → 1).

Ruling step 2 (the pre-authorised mock line) was **not needed and not used**: after step 1 both files passed unchanged.

## Affected run
`vitest related` over the 5 changed sources: 819 / 819 passed, 80 files (`affected.json`). The first run, before the ruling, had 5 failures, recorded in `stop.md`.

## Shards (sequential, JSON committed before the next)
| Shard | Tests | Failed | Commit |
|---|---|---|---|
| 1/4 | 3,162 | 0 | 46f77b8795 |
| 2/4 | 3,232 | 0 | 73fb1fe23a |
| 3/4 | 3,319 | 0 | bc00bb7e31 |
| 4/4 | 3,523 | 0 | 87cf1c1ed0 |

## Totals
Brief 144 final: 13,229 / 1,095. Now: 13,236 / 1,096. A file-by-file comparison against Brief 144's shard JSONs finds one difference: `src/test/latestReviewsActions145.test.tsx` 0 → 7 (+7 tests, +1 file).

App commits: ed0d700d32 (build), 8ca84ed5cb (ruling step 1).
