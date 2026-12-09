# Brief 139 — own posts are marked seen by the card actually on screen

Client only. No SQL, no migrations, no feed_config.

## Why feed_own_post_seen had 0 rows (each cause confirmed)

1. **The request was never sent (main cause, explains every missing row).** `markOwnFeedPostSeen` did `void supabase.rpc('mark_own_feed_posts_seen', …)`. A PostgREST builder (postgrest-js 2.76.1, `PostgrestBuilder.then` holds the `fetch`) sends nothing until it is awaited or `.then`'d. `void` never calls `then`, so no request ever left the device, and there was no error to see. The Brief 131 test passed only because its rpc mock returned an eager Promise. Repo search: this was the only un-then'd Supabase builder; the two other `void supabase` chains (video progress, Discover last-seen) call `.then`, and `functions.invoke` is eager.
2. **Cards went unobserved after a posts change.** On `[posts]` change, card ref callbacks re-run during commit and register with the *old* observer; the effect cleanup then disconnects it and cleared `cardEls`, and the new observer watched nothing until a later render. Own posts merge in after the first paint, so exactly the change that adds them left the cards unwatched. Fixed: the new observer re-observes every card still in `cardEls`, and the cleanup no longer clears it.
3. **Id mismatch: not confirmed.** `data-card-index` is the item's `postIndex`, which CardFeed remaps to the post-only `posts[]` order (rails render via `renderBeforePost`, wire items carry no card index). So `posts[idx]` and the card agreed: divergence on the home feed is 0, and ranker impressions were on the right posts. The id is now read from the card's `data-post-id` anyway, as the brief asks, and elements without one are skipped.
4. **Does the dwell reach onFeedImpression on device?** Only once the card is observed (cause 2). Not checked on device here; Ben's check.
5. **Are observed ids in the own-post set?** Yes: the own cards render with `data-post-id = post.id` from `acceptedOwn`, the same list `ownIdsRef` is built from.

## Fix
- `useOwnFeedPosts.ts`: the RPC is `.then`'d; an error or rejection goes to `console.error` in development and `trackError` (app_error events) in production, and drops the id from the session set so a later dwell can retry.
- `CardFeed.tsx`: id from `dataset.postId`; re-observe on observer re-creation; dwell rule (half on screen, 1s) and dedupe unchanged.

## Tests
New `src/test/ownSeen139.test.tsx`, 5 tests. Against the old CardFeed, the three card tests fail (checked). No existing test edited.

Affected (`vitest related`): 140/140 across 13 files.

| Shard | Tests | Commit |
|---|---|---|
| 1/4 | 3,150 | `5b51199de6` |
| 2/4 | 3,214 | `0611b5a990` |
| 3/4 | 3,307 | `60b94e97be` |
| 4/4 | 3,504 | `ac400e52c1` |

Total **13,175 / 1,090**, 0 failures. File-by-file against Brief 138's committed shards (13,154 / 1,087): `ownSeen139` new (+5); and from Addendum 15, already reported as 13,170 / 1,089: `whsReleaseModel15` new (+11), `whsPipeline15` new (+4), `whsQueueRules` 11 → 12. +21 tests / +3 files, all named.

App commit `c25b54fd36`; this report is the next commit.
