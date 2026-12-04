# Brief 99 — Golfer profile: the Posts tab

Baseline: 11,761 tests / 1,046 files (Brief 98 coach-row fix, commit 9c9e4936b7).
Code commit: 86d11bd3b8.

## Files changed
- src/pages/ProfilePageV2.tsx — Posts case: `<PostsTabContent actorType="personal" variant="golfer" … ownerFirstName>` (actorType still first).
- src/components/posts-tab/PostsTabContent.tsx — `variant?: 'standard' | 'golfer'` (default standard, unchanged path), `ownerFirstName?`; golfer head, chips, view switch, grid/feed, pending cards, empty / loading / error, chip top-up (≤10 pages, target 9). Golfer batches enrichment over all loaded posts (scope `…:all`) so chip changes never refetch.
- src/components/posts-tab/visibleFeedPosts.ts (new) — the one dropUnresolvedRounds + omitUnreadableTens rule; LightCardFeed and the grid both read it (same Top 10 batch key → no second read).
- src/components/posts-tab/LightCardFeed.tsx — uses the shared hook; opt-in `profileCards`, `profileOwnerId`, `monthLabels`, `scrollToPostId`.
- src/components/posts-tab/golfer/{postsTabRules.ts, ProfilePostsHead.tsx, ProfilePostsGrid.tsx, profilePosts99.css} (new).
- src/components/feed/FeedCard.tsx — opt-in `profileCard`, `profileOwnerId`: owner date row; review band suppresses the media played-with pill, sets dots/mute top, actions 8px under the breakdown.
- src/components/feed/ReviewPostCard.tsx — opt-in `profileCard`: date row (chips, owner/Remove-me menu last, no follow pill) and the photo band (fade, course/region/with line, bandOverall, band breakdown); grid scores and media pill omitted on that card only.
- src/components/shared/ReviewScoreRow.tsx — variants `bandOverall`, `band`; header updated (the band still prints one review's overall + breakdown through this component).
- src/components/feed/MediaCarousel.tsx — opt-in `dotsPlacement`, `mutePlacement`; default literal unchanged.
- src/components/feed/InlineVideo.tsx — opt-in `mutePlacement`; default mute element unchanged.
- src/test/profile99.test.tsx (new, 29 tests: 25 + 4 ruling-2 title tests).

No SQL, no migrations, no new reads; usePostGolfTags not called anywhere new. No existing test edited.

## Rulings applied (4 Dec 2026)
1. Filter-empty card removed, along with the code: the `showFilterEmpty` branch, the "No {kind} to show" card text, "None of your/{first}'s posts is a {kind} now.", the "Show all posts" button, `kindWord`, and the `.pp99-none` CSS rules. The return to All is kept: when the active chip's kind is absent, no page remains and nothing is fetching, the chip resets to All. While pages remain, the §5 top-up keeps loading first.
2. titleFor (All): n = 1 gives "1 post in the last 30 days, a {round|review|video|Top 10 post}", or no clause for a photo or text post. Two posts of the same non-photo kind give ", both {plural}". Three or more of one kind give ", all {plural}". Every other case is unchanged. Tests added: n = 1 review, n = 1 photo, n = 2 both reviews, n = 3 all reviews.
3. The video length label is hidden only on the photo-band review card.
4. The emptied chip falls back to the All sentence.
5. `scrollToPostId` is an optional prop on LightCardFeed (listed above) and does nothing when undefined.
Commit: cb047b8d4c.

## Shard 6 stop and fix
On the first run, `fixOverflowSource.test.ts:66:24` failed. Three Brief 99 owner-menu wrappers used `display: 'grid'` without columns (FeedCard.tsx:1042, :1046; ReviewPostCard.tsx:222). With approval, `gridTemplateColumns: 'minmax(0, 1fr)'` was added to those three objects only. No test was edited. The test scans the whole of src and passes 9/9 alone, so no other Brief 99 grid lacks columns. Vitest reported "2 failed suites" for one failing test, because it counts the test group and the file. There was no second failing file.

## Full suite (8-way, sequential, JSON)
| Shard | Tests | Files | Exit | Unhandled / Vitest caught / export is defined |
|---|---|---|---|---|
| 1/8 | 1,317 | 131 | 0 | 0 |
| 2/8 | 1,579 | 131 | 0 | 0 |
| 3/8 | 1,450 | 131 | 0 | 0 |
| 4/8 | 1,398 | 131 | 0 | 0 |
| 5/8 | 1,513 | 131 | 0 | 0 |
| 6/8 (rerun) | 1,398 | 131 | 0 | 0 |
| 7/8 | 1,569 | 131 | 0 | 0 |
| 8/8 | 1,566 | 130 | 0 | 0 |

The before count is 11,761 tests / 1,046 files, built from the Brief 98 per-file JSON plus 3 profile98 coach tests. The after count is **11,790 tests / 1,047 files**. The only delta is `src/test/profile99.test.tsx`, a new file with +29 tests. No file is missing or duplicated (reconciliation.json). The background run of shards 1–2 from before the rulings is discarded.

## Open
Ben still needs to check the signed-in phone views at 320 and 390px.
