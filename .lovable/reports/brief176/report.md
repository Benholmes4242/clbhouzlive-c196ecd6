# Brief 176 — Post confirmation shows the wizard's tiles in a carousel

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json`.

## Result
Full suite **13,879 / 1,132 → 13,898 / 1,133** (+19 cases, +1 file). Every case passes.
- `src/test/brief176.test.tsx`: 0 → 19 (new).
- `src/test/brief171.test.tsx`: 37 → 37, three authorised rewrites (four case names, because one is an `it.each` of two).
- No other file's case list differs. See `reconciliation.json`.

| Run | Passed | Files | Commit |
|---|---|---|---|
| brief176.test.tsx | 19 / 19 | 1 | 7cd3dc7654 |
| Related | 741 / 741 | 42 | db929f3114 |
| Shard 1 | 3,307 / 3,307 | 284 | 9277f8d2f9 |
| Shard 2 | 3,316 / 3,316 | 284 | acf2f8b8e3 |
| Shard 3 | 3,614 / 3,614 | 284 | 612bd87a16 |
| Shard 4 | 3,661 / 3,661 | 281 | db4e9fb72d |

## Files changed
- `src/features/post-v2/components/PostSuccessV2.tsx` — PostCard and the "1 / N" count deleted; `OutcomeStrip` (exact §2 signature), `outcomeCurrentItem` (the existing `item` computation, now shared by the status copy and the strip), a private `OutcomeViewer`; `useOwnedPreviews` passes frame, crop, duration (dimensions already passed); `confirmed.holeTags` carry `itemId`; the page returns a fragment of the overlay portal and the viewer portal.
- `src/styles/post-wizard128.css` — `.pw-outcome-hero` and `.pw-outcome-count` deleted; §5 rules added in their place; `.pw-outcome-spin::after{animation:none}` added to the existing reduced-motion block. `.pw-hero-photo` untouched.
- `src/features/post-v2/hooks/usePostSubmit.ts` — `SubmitResult.holeTags[].itemId?`, `mediaPreviews[].frame/crop/duration`; holeTags from `Object.entries`; previews carry frame, crop, duration.
- `src/features/post-v2/StageComposer.tsx` — edit path: holeTags from `Object.entries` with `itemId`; previews add naturalWidth, naturalHeight, frame, crop, duration.
- `src/lib/zLayers.ts` — **new constant `POST_OUTCOME_VIEWER_Z = 12501`**, above the confirmation's 12500 overlay.
- Tests: `src/test/brief176.test.tsx` (new); the six authorised edits in `test-edits.diff`.

## Authorised test edits (all in test-edits.diff)
- `brief171.test.tsx` — "preview dimensions give $aspect aspect" (asserted `style.aspectRatio` and `maxHeight '300px'` on outcome-hero) → "single shot takes the wizard tile size ($w wide)": the card is gone, the tile is 360 tall and 360 / 270 wide.
- `brief171.test.tsx` — "failed keeps the 360 cap, Done and no close hint" → "failed keeps the single 360 tile, Done and no close hint"; only `outcome-hero … maxHeight '360px'` became `outcome-tile … height '360px'`.
- `brief171.test.tsx` — "multi-shot count is on the bright photo" (asserted `.pw-outcome-count` reads "1 / 2") → "multi-shot shows one numbered 300 tile per shot and no count".
- `postWizard128.test.tsx:200`, `postFlowScreens.test.tsx:34` — selector outcome-hero → outcome-tile only.
- `postCardCaption.test.tsx` — imports and renders `OutcomeStrip` (snapshot null, mode live); title and both expectations unchanged.
No test was deleted. No other test was edited.

## Open rulings (questions asked in chat)
1. **Weight of the red "!"** — §5 and the mock say `font-weight:800`; the standing rule caps weights at 700 and `weightCanonSweep.test.ts` scans `src/styles`. Built at **700**; every other §5 value is exact. Test 12 asserts the rest of the rule and leaves the weight digit open.
2. **Label of the failed mark** — §4: "This shot stopped uploading"; mock: "This one failed". Built with §4's wording; no test asserts the words.

## Readings to confirm
- **Viewer URLs.** §6 says the viewer uses "the strip's owned URL", but the exact §2 signature gives the page no way to receive the strip's items. The viewer is its own small component, mounted only while a shot is open, and takes its own URLs from the same `useOwnedPreviews` (revoked when it closes). `useOwnedPreviews` keeps its independent-URL behaviour.
- **"Never 0:00".** A video shows its length only when the duration is at least one second; anything shorter or unknown shows the number chip.
- **Mock vs brief, not visible:** in the mock's Uploading state the finished tile has an empty `data-state`; §4 says "done". Built as §4.
- The hole chip is a `span` with the exact §2 style; a tap on it opens the viewer like the rest of the tile.

## brief176.test.tsx (19 cases)
The twelve listed, plus: a hole tag without an item id (no chip, row kept); uploading without a current item id; publishing marks all done; the strip follows the current and failed shot (scrollTo left = offsetLeft − 56, once per shot); Enter/Space; producer source guard; object-URL ownership. Mutation check: with stopPropagation removed, the chip gate forced on and the uploading state dropped, 5 of 19 fail.

## Not checked
Nothing was checked signed in or on a real phone: tile appearance against the mock, swipe, the self-scroll while uploading and the viewer on a device are unverified.
