# Brief 143 — feed review: the golfer's rating against the average

App commit `ee9ba54b0a`. No SQL, migrations, feed_config or get_suggested_feed_v3 changes.

## What changed
- `src/components/feed/reviewVsAverage.ts` (new): pure `reviewVsAverage(mine, ctx, courseId)` exactly per §1; no minimum sample, no COURSE_RATING_FLOOR.
- `src/components/feed/ReviewPostCard.tsx`: optional `courseContext` prop; media-first `scoreContents` is one flex row (center, gap 14, minWidth 0): name/region block unchanged inside `flex 1, minWidth 0`; right `[data-review-verdict][data-review-score-container][data-verdict-kind]` with 22px/700 #FFFFFF figure and 8.5px/700 uppercase label (green #5EE9A6 up / red #FF6B6B down triangle; grey rgba(248,250,252,0.55) for level, first, overall). Comment updated. `ReviewScoreRow` import kept for the words-first branch, which is untouched.
- `src/components/feed/FeedCard.tsx`: passes its existing `courseContext` to `ReviewPostCard`.
- `src/components/shared/ReviewScoreRow.tsx`: 'feed' variant and its header entry removed; 'card', 'caption', 'band' untouched (the 'band' entry's trailing clause "profile review cards use 'feed'" removed, as it named the deleted variant).
- `src/components/feed/feed-media-chrome.css`: the three `[data-variant="feed"]` rules deleted; `[data-hole-card]` rules unchanged.
- Locales: `feed.reviewPost.vsAvgAbove/Below/Level/First/Overall` in `en` and `en-XA` (pseudo-locale bracketed accented pattern).

## Surfaces without a courseContextMap
None found. `ReviewPostCard` is mounted only by `FeedCard`; Clubhouse and PostsTabContent (used by ProfilePageV2 and ClubFromTheClub) pass the map. Any FeedCard rendered without one shows the "Overall" state.

## Authorised test edits
- Deleted `src/test/feedScoreRow142.test.tsx` (8 tests; tested the retired 'feed' variant).
- `feedMediaChrome.test.tsx`: deleted `describe('feed score row')` — tests "plain row with ordered cells, divider and 700 figures and labels" and "responsive column gaps are 16px, 10px and 6px" (asserting `expect(css).toContain(\`[data-review-score-row][data-variant="feed"]{column-gap:${gap}px}\`)`). Its `ReviewScoreRow` import is now unused but was left, since nothing else in the file may change.
- Selector swaps (nothing else on each line changed; every fixture has an overall rating):
  - reviewGridScores:39 `'[data-review-score-row][data-variant="feed"]'` → `'[data-review-verdict]'`
  - profile103:91 `'[data-review-score-row][data-variant="feed"]'` → `'[data-review-verdict]'`
  - profile103:104 `'[data-variant="feed"]'` → `'[data-review-verdict]'`
  - profile99:274 `'[data-review-grid-scores] [data-variant="feed"]'` → `'[data-review-grid-scores] [data-review-verdict]'` (grid scope kept)
  - feedReviewGlass:43 `'[data-review-score-row][data-variant="feed"]'` → `'[data-review-verdict]'`
- New `src/test/feedReviewVsAverage143.test.tsx`: 11 tests, (a)–(f).

## Runs
Affected (`vitest related` over every changed source): 7,613/7,613 across 526 files, 0 failures (`affected.json`).

| Shard | Tests | Commit |
|---|---|---|
| 1/4 | 3,161 | `eb90a5ce65` |
| 2/4 | 3,224 | `739c816bfb` |
| 3/4 | 3,318 | `ca1c2b149f` |
| 4/4 | 3,512 | `a344a98dc6` |

Run one at a time in the foreground; each JSON committed and confirmed with ls-tree before the next.

## Reconciliation (file by file against Brief 142 shard JSON)
13,214 / 1,094 → **13,215 / 1,094**
- `feedScoreRow142.test.tsx` 8 → removed (−8, −1 file)
- `feedMediaChrome.test.tsx` 23 → 21 (−2)
- `feedReviewVsAverage143.test.tsx` new 11 (+11, +1 file)

No other file changed count. Not checked on screen: the feed needs a signed-in member; Ben's device check.
