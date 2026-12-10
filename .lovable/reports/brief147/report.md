# Brief 147 — Review posts in the feed: review first, then social parts

App commit `bcde979014`. Option A built; option B not built. No SQL, migrations, feed_config or get_suggested_feed_v3 changes. buttonBaseClassGuard KNOWN list untouched.

## Changes per file
- `src/components/feed/ReviewPostCard.tsx`
  - When `isMediaFirst && mediaFirstFooter && mediaLeads`, `reviewBlock` now renders right after `[data-review-grid-scores]` and the footer call is `mediaFirstFooter(null)` (was `mediaFirstFooter(mediaLeads ? reviewBlock : null)`). Every other path is unchanged.
  - Paddings when mediaLeads: body wrap `10px 16px 0`; CTA `6px 16px 0` with text, `10px 16px 0` without. Not mediaLeads: unchanged (`0 14px 6px` / `0 14px 12px`). Type unchanged.
- `src/components/feed/FeedCard.tsx`: the review mediaFirstFooter call adds `actionsTop: 14`. Nothing else in renderFooter changed.

## Authorised test edits
1. `cb109MediaFirstEverywhere.test.tsx`
   - Title: "photo review orders reviewer, media, actions, likes, review block, comments and Add-a-comment" → "photo review orders reviewer, media, scores, review block, actions, likes, comments and Add-a-comment".
   - Order: `[markers[0], markers[1], markers[5], markers[2], markers[3], markers[6], markers[7], markers[8], markers[9]]` → `[markers[0], markers[1], markers[5], markers[6], markers[7], markers[2], markers[3], markers[8], markers[9]]`.
   - Other assertions untouched.
2. `feedReviewGlass.test.tsx` (a)
   - Old: `expect(caption?.querySelector('[data-review-body]')?.textContent).toBe('Member Review body'); expect(caption?.querySelector('[data-review-cta]')).not.toBeNull();`
   - New: `expect(container.querySelector('[data-review-body]')?.textContent).toBe('Member Review body'); expect(container.querySelector('[data-review-cta]')).not.toBeNull(); expect(container.querySelector('[data-caption-slot] [data-review-body], [data-caption-slot] [data-review-cta]')).toBeNull();`
   - The caption no-course/score/region assertion stays. The test title was not changed (not authorised).

## New tests
`src/test/reviewPostOrder147.test.tsx` (10):
- (a) document order
- (b) body and CTA outside the footer
- (c) paddings, with and without text, including no-text order
- (d) five states: likes+comments, likes only, comments only, neither, signed out
- (e) photo post order unchanged
- (f) no-media review unchanged

LikedByRow is mocked to mirror its real `count <= 0 → null` rule.

## Related run
`vitest related` over ReviewPostCard.tsx and FeedCard.tsx: 1,307/1,307 passed, 107 files (`related.json`).

## Shards (each JSON committed before the next)
| Shard | Tests | Commit |
|---|---|---|
| 1/4 | 3,175 | `f556b8cbc3` |
| 2/4 | 3,231 | `166409d75e` |
| 3/4 | 3,330 | `48cd03ac35` |
| 4/4 | 3,517 | `311e0b4761` |

## Totals
Baseline is the latest reported total, Addendum 17: 13,243 / 1,098 (Brief 146 + 4). Now 13,253 / 1,099. Only delta: `reviewPostOrder147.test.tsx` +10. The two edited files keep their counts.

## Screenshots — NOT captured
The feed needs a signed-in session. Automated browsers must not mint guests, and the preview has no signed-in session available. The four requested states (photo review with likes + two comments; grid review with one comment; likes, no comments; no likes or comments) at 390 and 320 still need capturing on a device. The 320px overflow and verdict no-wrap are unchanged code (Brief 143), but not visually checked.
