# Brief 131 — own new posts at the top of the Clubhouse feed

Stop report: `stop.md` (a90befb62e). Ben's ruling applied (Option A + app fix).

## Cause of the button
`onClubhouse` called `navigate('/clubhouse')`; App.tsx redirects `/clubhouse` → `/` with replace, dropping state. The keep-alive Clubhouse neither refetched nor scrolled, and get_suggested_feed_v3 excludes own posts, so nothing changed. From the overlay context navigate('/') does leave the overlay; no separate defect found. Fix: `useOpenOwnFeed` navigates to `/` with `{ ownFeed: { reviewId } }`; `useOwnFeedArrival` scrolls to top (the nav retap event), holds the review id for the read, then clears state by replace.

## Ruling fix — own cards render as for anyone else
Clubhouse runs enrichment over ranked + own ids via `ownPostIds`, `enrichPosts`, `enrichIds`, `enrichScoreIdMap`, `enrichRoundMap` (course context, golf context, score ids, rounds, shapes, medals, competition, round course meta). `feedPostIds`, the gate's `postScoreIdMap`/`postRoundMap`/`roundChainSettled` and the week-pick filter inputs are unchanged and ranked-only. CardFeed's home rail slab counts ranked cards only (`leadCount`, `homeRailOrdinalAfterRanked`).

## Test edits (authorised)
- `src/test/reviewPlayedWith.test.tsx` "(a) business wizard has no Played with selection or suggestions read" — old: `expect(view.container.querySelector('[data-testid="played-with"]')).toBeNull(); expect(h.suggestions).not.toHaveBeenCalled();` → selector `[data-testid="post-tagged"]`, both assertions kept. Count-neutral.
- `src/test/fourFixes127.test.tsx` "keeps the slab after the sixth visible card" — old: `expect(club).toContain('posts={displayPosts}');` and `expect(club).toContain('injectWireStories(\n        displayPosts,');` → `posts={feedList}` and `injectWireStories(\n        feedList,`; added `expect(club).toContain('mergeOwnFeedPosts(acceptedOwn, displayPosts)');`. `postsLenRef.current = displayPosts.length;` and the feedPostIds line kept exactly. Count-neutral (one assertion, not a test).
- Ben confirmed the two extra Brief 130 header-fold removals.

## New tests — `src/test/ownPostsInFeed131.test.tsx` (7)
merge order + dedupe; review via get_review_post / post via get_profile_posts / unbuildable dropped; seen once per id per session; cadence + week-pick filter unchanged; receipt → arrival (scroll, review first, state cleared); slab after sixth RANKED card with own posts present; own review course band + own round post round card.
Note: the last test exercises CardFeed with the enrichment maps; the Clubhouse union itself is not rendered in a test (the page is too heavy to mount).

## Runs
- Affected: 110 files, 1,576/1,576 pass (`affected-run.json`).
- Shards (sequential, each JSON committed before the next): 1: 3,148 · 2: 3,155 · 3: 3,283 · 4: 3,437 — all pass, 270 files each.
- Total **13,023 / 1,080**, baseline 13,016 / 1,079. Per-file reconciliation against Brief 130 shard logs: only difference is `src/test/ownPostsInFeed131.test.tsx` +7 (new file). Shard 3/4 boundary shifts are membership only.
- Typecheck passes. Signed-in device checks unavailable. No SQL, migrations, feed_config or get_suggested_feed_v3 touched.
