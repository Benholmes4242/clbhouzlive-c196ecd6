# Brief 127 — Four fixes

Suite: **12,926 / 12,926 across 1,076 files** (shards 3,119 + 3,124 + 3,272 + 3,411; 269/269/269/269 files), sequential foreground, `vitest run --shard=i/4 --maxWorkers=2`.
Baseline: Brief 126, 12,905 / 1,075 (4aa5c853b1). Delta +21 tests / +1 file: `src/test/fourFixes127.test.tsx` (21 new). Every other file matches the baseline by name and count. No test deleted.

Affected: 1,947/1,947 across 151 files (`affected-run1.json`), including commentLikesActor, fix6CommentsSurface, roundCommentsStacked, roundCommentsOneIdentity, roundAndReviewComments, ReplyRow.mention, Clubhouse/HomeRail and Courses shell tests. Typecheck (`tsc --noEmit -p tsconfig.app.json`) clean.

Commits: implementation b2cea6bbcf; shard 1 2c3e6be345; shard 2 69ae66b35f; shard 3 08c4d90290; shard 4 966a2c4090.

## Authorised test edits (exactly the two)
- `coursesTab118.test.tsx:266` — was `expect(who).toContain('data-ct118-lead>{PLAYED_SUBLINE}')`; now `expect(who).not.toContain('data-ct118-lead')`. Lead removed by §1.
- `coursesRecentlyPlayed79A.test.tsx:50` — was `toHaveTextContent('The last 30 days, nearest first.')`; now `expect(container.querySelector('[data-ct118-lead]')).toBeNull()`.

## Changes
1. Picked for you: lead line and PLAYED_SUBLINE / PLAYED_SUBLINE_LINE removed; chips marginTop 14; WhoPlayingShell renders `<Head118Shell who>`.
2. Home: `weekPickFilter.ts` drops the week pick's round post (postScoreIdMap entry === weekPickScoreId) only when signed in, pick is a string and posts > 6 or hasNextPage. displayPosts feeds CardFeed, injectWireStories, postsLenRef, skeleton shape and safeInitialState; batched reads stay on unfiltered posts. Gate also waits for `weekPickScoreId !== undefined` when signed in (cap still applies). Round posts painted while the pick was unknown are latched; pull-to-refresh and a new viewer clear the latch.
3. Likes: onSuccess writes only `liked` (and only when it is the last in-flight toggle for that comment), never `count`, then invalidates the enrichment with `refetchType: 'active'`; onMutate cancels in-flight enrichment and returns a snapshot; onError restores it.
4. Reply on replies: native Reply button in ReplyRow's like row (13/600/MUTE/FIGS), hidden on deleted replies. Target = parent_id with an @mention of the author (none for the viewer's own reply); composer prepends `serializeMention(m) + ' '`, clears it only while untouched.

## RPC count note (§3)
Can't tell from the client: `toggle_comment_like_v2` is typed `Returns: Json`, and no migration in the repo defines it, so which count it returns can't be confirmed here. The client no longer uses it.

## comment_mention answer (§4)
**No, as far as the repo's migrations show.** The only `comment_mention` writer is `create_comment_mention_notification()`, a trigger that joins `post_comments` (the legacy table). `comments_v2_notify` (20260918142223) writes `comment` / `top_ten_reply` / `top_ten_comment` only and has no mention branch, and no comments_v2 mention table or trigger was found. The live database may differ; Ben to confirm and supply SQL if needed. The reply still notifies the top-level author through comments_v2_notify (its parent branch writes type `comment`, not `comment_reply`).

## Visual checks
Not taken: the preview is on /auth (signed out). Ben to check on device at 390: Picked for you without a line, Home around the slab, and Reply on a reply with "Replying to …" and the mention.
