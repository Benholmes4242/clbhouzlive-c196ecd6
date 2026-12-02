# Brief 79C — STOPPED at focused checks

Baseline accepted: **11,522 tests / 1,027 files** (79B).

## Completed edits, not yet verified
- `src/components/posts/ReviewBottomSheet.tsx`: overflow-only fade, two-pixel end threshold, opacity-only 150ms transition, scroll/window resize/content ResizeObserver measurement; over-viewer taps close sheet then old viewer with `{ reason: 'navigating' }` before next-frame canonical open with all review media, id-first tapped selection, no origin or z override. Non-viewer sheet opens preserve above-sheet FLIP.
- `src/store/fullscreenFeedStore.ts`: navigation-style close discards restore entries; ordinary dismissals preserve restoration.
- `src/test/reviewTile79C.test.tsx`: 12 new cases. No existing test edits, deletions or renames; no out-of-authorisation test edits.
- `roadmap.md` and this report: stop status and accounting.

## Focused result and exact failure
Command:
`bunx vitest run src/test/reviewTile79C.test.tsx src/test/reviewVideoTilePosters.test.tsx src/test/reviewCardRedesign.test.tsx src/test/reviewSheetCalibration.test.tsx src/test/reviewCourseNoReopen.test.tsx src/test/brief20ReviewTapDismiss.test.tsx src/test/fullscreenViewer79B.test.tsx src/test/noPressScale.test.ts --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79c/focused.json`

**75 tests / 8 files: 63 passed, 12 failed, 0 skipped.** Every new case failed in beforeEach, before its assertions ran:

```text
TypeError: Cannot redefine property: ResizeObserver
    at Function.defineProperty (<anonymous>)
    at Object.stubGlobal (file:///dev-server/node_modules/vitest/dist/chunks/vi.bdSIJ99Y.js:3948:11)
    at /dev-server/src/test/reviewTile79C.test.tsx:65:6
```

No rerun or full shards after failure. Approval requested to repair only the new test's ResizeObserver setup, preserving every assertion and existing test. Runtime/screenshots not performed, per requested test-evidence replacement. The over-viewer flow is **not proved yet** because its cases did not reach their assertions.

## Per-file reconciliation (inventory, not a passing full-suite result)

| File | Before | Added | Removed | After |
| --- | ---: | ---: | ---: | ---: |
| `src/test/reviewTile79C.test.tsx` | 0 | 12 | 0 | 12 |
| All 1,027 existing files (unchanged) | 11,522 | 0 | 0 | 11,522 |
| Total inventory | **11,522 / 1,027** | **12 / 1** | **0 / 0** | **11,534 / 1,028** |

The last accepted full-suite total remains **11,522 / 1,027**; **11,534 / 1,028** is the current projected inventory only. Zero existing tests rewritten, renamed or removed. No full-suite run was started for 79C.

## New cases (all failed at setup, not proving evidence)
- `79C review scroll fade no fade when content fits`
- `79C review scroll fade one pixel of overflow still has no fade`
- `79C review scroll fade fade shows when scrollHeight exceeds clientHeight plus one`
- `79C review scroll fade fade hides within two pixels of the end and returns when scrolling up`
- `79C review scroll fade window resize remeasures overflow and removes a now-unneeded fade`
- `79C review scroll fade content ResizeObserver counts late images and video posters`
- `79C over-viewer media replacement photo 3 closes sheet, closes old viewer with navigating, then opens one viewer at tapped index with all media`
- `79C over-viewer media replacement video 2 closes sheet, closes old viewer with navigating, then opens one viewer at tapped index with all media`
- `79C over-viewer media replacement Show all closes sheet, closes old viewer with navigating, then opens one viewer at tapped index with all media`
- `79C over-viewer media replacement without a viewer, opens above the sheet with tile FLIP and keeps the sheet on return`
- `79C over-viewer media replacement id-first selection survives a filtered earlier media item`
- `79C over-viewer media replacement navigating replacement discards pre-existing restore entries rather than leaving a viewer behind`

No SQL, migrations, feed_config or round_pool_cap changes.
