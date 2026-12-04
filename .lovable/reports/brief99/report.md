# Brief 99 — Golfer profile: the Posts tab

Baseline: 11,761 tests / 1,046 files (Brief 98 coach-row fix, commit 9c9e4936b7).
Code commit: 86d11bd3b8.

## Files changed
- src/pages/ProfilePageV2.tsx — Posts case: `<PostsTabContent actorType="personal" variant="golfer" … ownerFirstName>` (actorType still first).
- src/components/posts-tab/PostsTabContent.tsx — `variant?: 'standard' | 'golfer'` (default standard, unchanged path), `ownerFirstName?`; golfer head, chips, view switch, grid/feed, pending cards, empty / filter-empty / loading / error, chip top-up (≤10 pages, target 9). Golfer batches enrichment over all loaded posts (scope `…:all`) so chip changes never refetch.
- src/components/posts-tab/visibleFeedPosts.ts (new) — the one dropUnresolvedRounds + omitUnreadableTens rule; LightCardFeed and the grid both read it (same Top 10 batch key → no second read).
- src/components/posts-tab/LightCardFeed.tsx — uses the shared hook; opt-in `profileCards`, `profileOwnerId`, `monthLabels`, `scrollToPostId`.
- src/components/posts-tab/golfer/{postsTabRules.ts, ProfilePostsHead.tsx, ProfilePostsGrid.tsx, profilePosts99.css} (new).
- src/components/feed/FeedCard.tsx — opt-in `profileCard`, `profileOwnerId`: owner date row; review band suppresses the media played-with pill, sets dots/mute top, actions 8px under the breakdown.
- src/components/feed/ReviewPostCard.tsx — opt-in `profileCard`: date row (chips, owner/Remove-me menu last, no follow pill) and the photo band (fade, course/region/with line, bandOverall, band breakdown); grid scores and media pill omitted on that card only.
- src/components/shared/ReviewScoreRow.tsx — variants `bandOverall`, `band`; header updated (the band still prints one review's overall + breakdown through this component).
- src/components/feed/MediaCarousel.tsx — opt-in `dotsPlacement`, `mutePlacement`; default literal unchanged.
- src/components/feed/InlineVideo.tsx — opt-in `mutePlacement`; default mute element unchanged.
- src/test/profile99.test.tsx (new, 25 tests).

No SQL, no migrations, no new reads; usePostGolfTags not called anywhere new. No existing test edited.
