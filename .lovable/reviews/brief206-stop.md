# Brief 206 — STOP for approval

The build is finished and committed. 21 existing tests fail, all because they assert the design Brief 206 replaces. None was edited. The exact replacements are in `.lovable/reviews/brief206/proposed-test-edits.diff` (8 files, verified: with the diff applied, all 72 related files / 1,376 tests pass and the typecheck is clean; the diff was then reverted). No test is added, deleted or moved by the diff; 9 are renamed, listed below.

## One conflict needing a ruling (not blocking the rest)

- Brief §2.1: "Use chartCardSize(containerWidth) … (width = floor(0.74 × (container − 32)), height = floor(1.22 × width)) … On a 430 phone that is 294×359".
- Mock: `.pc{…width:294px;height:359px…}` and a 359×359 square.
- The rule itself gives 294×**358** at 430 (1.22 × 294 = 358.68, floored). The clbhouz Ten already draws 294×358 there (measured in the preview). 390 (264×322) and 320 (213×259) agree with the brief.
- Built to the rule (358), so the played rails are the same height as the Ten. If 359 is wanted, the Ten's own formula has to change too, which this brief freezes.

## Failing tests (21) and why

| # | File | Test | Old assertion | Reason |
|---|---|---|---|---|
| 1 | coursesPageV5Sections | V5 §2 shell row draws the tile row bars at 156 × 216, radius 16, 8px apart, with no sub line | `expect(big).toHaveLength(3)` on 216-high bars | §4.2 shell: two bars at chartCardSize, radius 20, gap 10. **Renamed.** |
| 2 | coursesRecentlyPlayed79A | the Head86 section carries Recently played, Picked for you and the signed-off lead | `h2 … toHaveTextContent('Picked for you')` | §1.1 head removed. **Renamed.** |
| 3 | coursesRecentlyPlayed79A | an area pill filters only its courses in featured-score order, not busiest first | last line `h2 … 'Picked for you'` | §1.1; that one line removed, ordering assertion kept. |
| 4 | coursesRecentlyPlayed79A | portrait review rating sits on its own Rated line with no quote or round line | `[data-card-rated-line] … 'Rated9.0/10'` | §2.8e/f Rated line retired. **Renamed.** |
| 5 | coursesRecentlyPlayed79A | posts show the latest poster and the canonical media line | `'1 video & 15 photos'` | §2.8e counts are figures. **Renamed.** |
| 6 | coursesTab118 | uses Head86 and the signed-off Recently played lead | `toContain('<Head86 kicker="Recently played" title="Picked for you" />')` | §1.1. **Renamed.** |
| 7 | coursesWholePageHold | holds the list and all sections together until the list is ready… | `getByTestId('latestHoles')` | §3: Ten and Latest holes ride in the played section's slot; the test's stand-in ignored it. Mock updated only. |
| 8 | coursesWholePageHold | the signed-out fallback omits the circle shell | (mock lacked `ClbhouzTenShell`) | §4.3. Mock updated only. |
| 9 | coursesWholePageHold | the guest fallback shows the Latest holes shell and the signed-in fallback the circle shell | `getByTestId('latest-holes-shell')` | §4.3 the Ten's shell leads. **Renamed.** |
| 10 | coursesBrowseHighestRatedRemoval | the page gate opens once the remaining sections report ready | `expect(hidden).toHaveLength(0)` | §3 slot, as 7. Mock updated only. |
| 11 | fourFixes127 | puts the area chips at marginTop 14 | `/className="played79-pills" style=\{\{ marginTop: 14,/` | §1.2 chips lead with no margin. **Renamed.** |
| 12 | fourFixes127 | renders WhoPlayingShell without a lead bone | `toContain('<Head118Shell who>')` | §4.2 no head bars. **Renamed.** |
| 13 | portraitReviewCards80A | portrait card: rating on its own Rated x.x /10 line, nothing right of the golfer row | `played79-member`, `[data-card-rated-line]` | §2.8e. **Renamed.** |
| 14 | portraitReviewCards80A | landscape card: rating stays on the golfer row | `width: '252px'` | §2.2 square card, §2.8e. **Renamed.** |
| 15 | portraitReviewCards80A | Thomas Holmes with PRO keeps the full row on a portrait card | `.played79-member` | §2.8f class retired; selector only. |
| 16–18 | railTileShapes | region member media {4032 x 3024, 1080 x 1920, null x null} uses {252,156,156} by 216 | widths 252/156, height 216 | §2.1–2. **Renamed** (new sizes in the title). |
| 19 | railTileShapes | region fallback without member media stays 156 by 216 | `'156px'`, `'216px'` | §2.2. **Renamed.** |
| 20 | railTileShapes | region card widens once on deferred media settlement and never on image load | `'156px'` → `'252px'` | §2.2; sizes only. |
| 21 | railTileShapes | region video width uses the media row geometry, not its poster | `'252px'` | §2.2; size only. |

Not in the diff, left for a ruling: three retired exports stay in `RegionRails.tsx` only because frozen tests import them (`RAIL_CARD_W`, `RAIL_CARD_H`, `mediaLine`); `whatsBeenPlayedV3` "mediaLine…" still passes against the unused function. Say the word and I will propose removing them with their tests.

No failure is unexplained by the brief.
