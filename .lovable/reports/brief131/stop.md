# Brief 131 — STOP (affected-file gate)

## Carried-over authorised edit (Brief 130)
`src/test/reviewPlayedWith.test.tsx`, "(a) business wizard has no Played with selection or suggestions read".
Old assertion: `expect(view.container.querySelector('[data-testid="played-with"]')).toBeNull(); expect(h.suggestions).not.toHaveBeenCalled();`
New: selector `[data-testid="post-tagged"]`, both assertions kept. File passes 23/23. Count-neutral.
Ben confirmed the two extra Brief 130 header-fold removals ("folds on type…", "folds on pick…").

## Cause of the button
- `ReviewComposerV2` `onClubhouse` called `navigate('/clubhouse')`; App.tsx redirects `/clubhouse` to `/` with `replace`, dropping any state. The Clubhouse is keep-alive, so no refetch and no scroll: same feed, same position, and get_suggested_feed_v3 excludes own posts, so the review could never be there.
- From the overlay context (App.tsx backgroundLocation routes) navigate('/') replaces the background location, so it does navigate; no separate overlay defect found.

## Built
- `src/components/media-system/hooks/useOwnFeedPosts.ts` (read, canonical card building, merge, once-per-session seen mark, ranked-index cadence helper, receipt open + arrival hooks).
- `src/lib/ownFeedRefresh.ts` refresh signal, fired by `notifyComposerCompleted`, review staged publish success, post upload completion.
- CardFeed `onImpression` at the existing dwell point; Clubhouse merges own posts first, offsets rail cadence by own count, card skeleton in slot 1 while a receipt review loads.
- New `src/test/ownPostsInFeed131.test.tsx`: 5/5 pass.

## Failure (unexpected, not edited)
Affected run: 110 files, 1,574 tests — 1 failed / 1,573 passed.
`src/test/fourFixes127.test.tsx:90` "Brief 127 §2 … keeps the slab after the sixth visible card":
`AssertionError: expected 'import React, …' to contain 'posts={displayPosts}'`
The test reads Clubhouse.tsx source text. CardFeed now receives `posts={feedList}` (own posts + `displayPosts`) and `injectWireStories(\n        feedList,`, so lines 90 and 92 no longer match. Line 91 (`postsLenRef.current = displayPosts.length;`) and 93 still hold.

## Proposed correction (needs Ben's ruling)
A) Authorise lines 90 and 92 to read `posts={feedList}` and `injectWireStories(\n        feedList,`, plus an added assertion `mergeOwnFeedPosts(acceptedOwn, displayPosts)` so the week-pick filter is still proven to run before the merge. Or
B) Keep the test unchanged by renaming in Clubhouse so the merged list is called `displayPosts` and the filtered ranked list gets a new name — but then `postsLenRef.current = displayPosts.length` would count own posts and shift rail cadence, contradicting §2 of the brief. A is recommended.

## Not run
Four sequential shards (blocked by the stop). Signed-in device checks unavailable. Totals: baseline 13,016/1,079; projected after +5 tests/+1 file = 13,021/1,080 once resolved.
Known gap: own-post cards do not join the page's batched course/round context reads (those stay keyed on ranked `posts` to keep the filter's inputs unchanged).
