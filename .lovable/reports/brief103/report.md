# Brief 103 — Golfer profile, Posts tab, Feed view: build report

## Result
Profile Feed view review cards now match the Clubhouse review card from the media down (reference screenshots `ref-monte-rei.png`, `ref-beaverbrook.png`): mosaic/single photo, course name and region, grid score tile, actions row. The Brief 99 profile photo band and fade are removed; the played-with chip on the media returns.

## Files changed
- src/components/feed/FeedCard.tsx, src/components/feed/ReviewPostCard.tsx — profile cards use the standard media/score path; header row keeps no reviewer avatar.
- src/components/shared/ReviewScoreRow.tsx — band variants removed (no remaining consumer).
- src/components/posts-tab/golfer/profilePosts99.css — band overall rules removed.
- src/test/profile103.test.tsx — new, 5 tests.

## Tests changed (src/test/profile99.test.tsx)
- "review row: chips present, owner menu last, no avatar" — `expect(c.querySelector('[data-avatar]')).toBeNull()` became `expect(row.querySelector('[data-avatar]')).toBeNull()` plus a check that every remaining avatar sits inside `[data-played-with-face]`. Authorised by Ben's ruling (option 1 with one added line), commit `773a69aa6d`.
- "photo band: bandOverall and band render, grid scores and media pill absent" renamed to "Brief 103: no photo band; Clubhouse grid scores tile and media played-with chip"; assertions such as `expect(c.querySelector('[data-pp99-band] [data-variant="bandOverall"]')).not.toBeNull()` inverted to absence, grid tile and played-with anchor now expected. Why: the brief removes the photo band (rule-change authorisation).
- CSS key-numbers test renamed ("band 44px" → "no band overall"); `font-size: 44px` match replaced by `expect(css).not.toMatch(/\.pp99-band-overall/)`. Why: same removal.
Test count of profile99 unchanged (29).

## Full suite (vitest --shard N/4, maxWorkers 2, JSON reporter, sequential)
| Shard | Tests | Files | Result | Commit |
|---|---|---|---|---|
| 1 | 2,901 | 263 | pass | 73ce4fa275 |
| 2 | 2,877 | 263 | pass | 9bcae62eac |
| 3 | 2,918 | 263 | pass | 9f1773ae9e |
| 4 | 3,135 | 261 | pass | 9343040187 |

Before (Brief 100): 11,826 / 1,049. After: 11,831 / 1,050, all passing.
Per-file reconciliation against Brief 100 shard JSON: every file identical in test count except the new `src/test/profile103.test.tsx` (+5 tests, +1 file).

## Open items
- Ben's signed-in device check at 320/390.
