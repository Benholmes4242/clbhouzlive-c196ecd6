# Brief 79C — completed

## Result
The review sheet renders its bottom fade only when `scrollHeight > clientHeight + 1`. The fade becomes opacity 0 within two pixels of the end and returns when scrolling up, with an opacity-only 150ms transition. Scroll, window resize, content ResizeObserver and container ResizeObserver remeasure actual dimensions, including late image/video-poster sizing.

When a viewer is open at media-tap time, the sheet closes, the old viewer closes with `{ reason: 'navigating' }`, and the canonical viewer opens on the next animation frame at the id-first tapped item with all review media, normal layer and no tile origin. Closing it leaves no viewer or sheet behind. Photo, video and Show all use the same handler. Without an existing viewer, above-sheet FLIP and return to the sheet remain unchanged.

## Files changed
- `src/components/posts/ReviewBottomSheet.tsx`: fade measurement and conditional presentation; viewer replacement branch; local ownership notes.
- `src/store/fullscreenFeedStore.ts`: navigation-style closes discard restore entries; ordinary dismissals retain existing restoration.
- `src/test/reviewTile79C.test.tsx`: 12 new cases; authorised ResizeObserver setup-only repair. **All assertions unchanged by that repair.**
- `roadmap.md`, this report and JSON/log evidence.

**No existing test file was edited, rewritten, renamed or deleted. No test edit outside the authorised list. Shared test setup untouched.** No SQL, migrations, feed_config or round_pool_cap changes.

## Historical stop and approved repair
Initial focused check: 75 tests / 8 files, 63 passed and 12 failed in beforeEach, with `TypeError: Cannot redefine property: ResizeObserver` at `src/test/reviewTile79C.test.tsx:65:6`. Stopped and reported before rerunning or starting shards. The user then approved only the new test's ResizeObserver setup repair, keeping assertions unchanged.

The shared mock's global property is writable but non-configurable. The approved repair reuses that writable slot by assignment and restores the original mock in afterEach; existing `vi.unstubAllGlobals()` stays. No Object.defineProperty, shared setup change or other test change. Original failed evidence remains `focused.json` / `focused.log`; successful rerun is `focused-approved.json` / `focused-approved.log`.

## Commands and passing totals
Focused command:
`bunx vitest run src/test/reviewTile79C.test.tsx src/test/reviewVideoTilePosters.test.tsx src/test/reviewCardRedesign.test.tsx src/test/reviewSheetCalibration.test.tsx src/test/reviewCourseNoReopen.test.tsx src/test/brief20ReviewTapDismiss.test.tsx src/test/fullscreenViewer79B.test.tsx src/test/noPressScale.test.ts --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79c/focused-approved.json`

Focused: **75 / 8, all passed; zero failed/skipped.**

Four full-suite shards ran sequentially, each in its own foreground call:

| Shard | Exact command | Passed | Files | Failed | Skipped |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | `bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79c/shard1.json` | 2,833 | 257 | 0 | 0 |
| 2 | `bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79c/shard2.json` | 2,745 | 257 | 0 | 0 |
| 3 | `bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79c/shard3.json` | 2,862 | 257 | 0 | 0 |
| 4 | `bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79c/shard4.json` | 3,094 | 257 | 0 | 0 |
| Total | Four sequential foreground calls | **11,534** | **1,028** | **0** | **0** |

## Per-file reconciliation
Compared all four accepted 79B JSON inventories against all four 79C JSON inventories, by exact test file and executed case count.

| File | Before | Added | Removed | After |
| --- | ---: | ---: | ---: | ---: |
| `src/test/reviewTile79C.test.tsx` | 0 | 12 | 0 | 12 |
| All 1,027 existing files, each count unchanged | 11,522 | 0 | 0 | 11,522 |
| Total | **11,522 / 1,027** | **12 / 1** | **0 / 0** | **11,534 / 1,028** |

No other per-file delta. No removal/rename/rewrite assertion quotation is required because none occurred. New-file case names below account for all twelve additions.

## Passing over-viewer proof names
In `src/test/reviewTile79C.test.tsx`, under `79C over-viewer media replacement`:
- `photo 3 closes sheet, closes old viewer with navigating, then opens one viewer at tapped index with all media`
- `video 2 closes sheet, closes old viewer with navigating, then opens one viewer at tapped index with all media`
- `Show all closes sheet, closes old viewer with navigating, then opens one viewer at tapped index with all media`

Each asserts sheet-close before old-viewer-close, the sheet dialog gone, exact `{ reason: 'navigating' }` passed to the real store and original close callback, no viewer/new open before the next frame, then exactly one canonical open with one review post, all eight media ids, the tapped index/id (photo 3 = 2/m2, video 2 = 1/m1, Show all = 5/m5), normal layer, null origin, empty restore stack and nothing reopening on new-viewer close. The real canonical opener and real fullscreen store run; unrelated data reads and jsdom geometry/ResizeObserver are controlled inputs.

Further passing flow cases:
- `without a viewer, opens above the sheet with tile FLIP and keeps the sheet on return`
- `id-first selection survives a filtered earlier media item`
- `navigating replacement discards pre-existing restore entries rather than leaving a viewer behind`

## Passing fade cases
Under `79C review scroll fade`:
- `no fade when content fits`
- `one pixel of overflow still has no fade`
- `fade shows when scrollHeight exceeds clientHeight plus one`
- `fade hides within two pixels of the end and returns when scrolling up`
- `window resize remeasures overflow and removes a now-unneeded fade`
- `content ResizeObserver counts late images and video posters`

## Verification limits
No screenshots or screen recording, per the user's replacement request: passing test names supply the over-viewer evidence. Authenticated live viewer flow and native visual acceptance remain unverified; these tests do not claim live sign-in or browser pixel measurement. Automatic build evidence and diff whitespace check are recorded at closeout below.
