# Brief 206 — Courses page refit, one card: final report

## Result

Green. 0 failing.

| | Tests | Files | Failing |
|---|---|---|---|
| Baseline (England Golf round 4) | 14,696 | 1,166 | 0 |
| Stop report (before the approved edits) | 14,737 | 1,167 | 21 |
| Now | 14,737 | 1,167 | 0 |

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, N = 1..4. Raw results: `s1.json`–`s4.json` (each committed before the next quarter started).

| Quarter | Tests | Passed | Failed | Files |
|---|---|---|---|---|
| 1 | 3,515 | 3,515 | 0 | 292 |
| 2 | 3,628 | 3,628 | 0 | 292 |
| 3 | 3,716 | 3,716 | 0 | 292 |
| 4 | 3,878 | 3,878 | 0 | 291 |

## Rulings applied (Ben, 15 Dec 2026)

1. **358, not 359.** `floor(1.22 × 294) = 358`. Built to the rule already; no code changed. The Ten's formula is untouched.
2. **Approved test edits applied byte-for-byte.** `.lovable/reviews/brief206/proposed-test-edits.diff`, commit `0995852db6`. The added/removed lines of the commit hash identically to those of the saved diff. Nothing else was edited.
3. **Retired exports stay.** `RAIL_CARD_W`, `RAIL_CARD_H`, `mediaLine` remain in `RegionRails.tsx`.
4. **Signed-in page: could not check.** This project runs on a user-managed Supabase backend, so no signed-in session can be opened from here (the session command refuses, and credentials are not requested). Not checked: rounds on the cards with real data; the Abroad (Further afield) rail sitting below Latest holes on a settled signed-in page. Both are covered only by `brief206.test.tsx` (§3 order, §2.4 figures), not by the running app. Checked earlier in the running app: chips 16px under the switch at 390 and 430 (loading shell, stand-in session); Ten 34px under the switch signed out.

## Reconciliation against 14,696 / 1,166

- **+41 tests, +1 file:** all in the new `src/test/brief206.test.tsx` (names in `reconciliation.json`).
- **Deleted:** none.
- **Renamed (14), by the approved diff:**

| File | Was | Now | Why |
|---|---|---|---|
| `coursesPageV5Sections.test.tsx` | V5 §2 shell row draws the tile row bars at 156 × 216, radius 16, 8px apart, with no sub line | V5 §2 shell row draws two card bars at the clbhouz Ten card size, radius 20, 10px apart, with no sub line | §2.1/§4: shell draws two bars at the measured Ten card size, radius 20, 10px apart |
| `coursesRecentlyPlayed79A.test.tsx` | 79A card activity portrait review rating sits on its own Rated line with no quote or round line | 79A card activity review rating is the Rated figure with no quote or round line | §2.4: rating is a figure beside the golfer, not a "Rated" line |
| `coursesRecentlyPlayed79A.test.tsx` | 79A card activity posts show the latest poster and the canonical media line | 79A card activity posts show the latest poster and the media count figures | §2.4: media counts are figures, not the old media line |
| `coursesRecentlyPlayed79A.test.tsx` | the Head86 section carries Recently played, Picked for you and the signed-off lead | the section carries no Recently played / Picked for you head and no lead | §1: the head and lead are removed |
| `coursesTab118.test.tsx` | Brief 118 section, colour and locale wiring uses Head86 and the signed-off Recently played lead | Brief 118 section, colour and locale wiring uses Head86 on every section except the headless Picked for you block | §1: the Picked for you block has no Head86 head |
| `coursesWholePageHold.test.tsx` | the guest fallback shows the Latest holes shell and the signed-in fallback the circle shell | the guest fallback shows the clbhouz Ten shell and the signed-in fallback the circle shell | §3: signed out, the clbhouz Ten leads, so its shell is the fallback |
| `fourFixes127.test.tsx` | Brief 127 §1 Picked for you has no lead line puts the area chips at marginTop 14 | Brief 127 §1 Picked for you has no lead line puts the area chips first with no top margin | §1: chips are the first element; the 16px run-in is the section's margin |
| `fourFixes127.test.tsx` | Brief 127 §1 Picked for you has no lead line renders WhoPlayingShell without a lead bone | Brief 127 §1 Picked for you has no lead line renders WhoPlayingShell without a head or lead bone | §4: the shell has no head bars |
| `portraitReviewCards80A.test.tsx` | 80A portrait review cards landscape card: rating stays on the golfer row | 80A portrait review cards landscape card: a square card with the same Rated figure | §2.2: landscape media draws a square card of the same height |
| `portraitReviewCards80A.test.tsx` | 80A portrait review cards portrait card: rating on its own Rated x.x /10 line, nothing right of the golfer row | 80A portrait review cards portrait card: the rating is the Rated figure beside the golfer | §2.4: rating is a figure beside the golfer |
| `railTileShapes.test.tsx` | region fallback without member media stays 156 by 216 | region fallback without member media stays 294 by 358 | §2.1: one card size from chartCardSize (294×358 at 430, ruling 1) |
| `railTileShapes.test.tsx` | region member media 1080 x 1920 uses 156 by 216 | region member media 1080 x 1920 uses 294 by 358 | §2.1: same |
| `railTileShapes.test.tsx` | region member media 4032 x 3024 uses 252 by 216 | region member media 4032 x 3024 uses 358 by 358 | §2.2: square of the card height |
| `railTileShapes.test.tsx` | region member media null x null uses 156 by 216 | region member media null x null uses 294 by 358 | §2.1: same |

- **Assertions rewritten under an unchanged name (7):** the remaining previously failing tests in `railTileShapes`, `coursesWholePageHold`, `coursesRecentlyPlayed79A`, `portraitReviewCards80A` and `coursesBrowseHighestRatedRemoval`. Each old assertion is quoted, with the brief clause that changes it, in `.lovable/reviews/brief206-stop.md`; the exact replacement is in the diff.
- 14,696 + 41 = 14,737. 1,166 + 1 = 1,167. Matches the expected totals.

