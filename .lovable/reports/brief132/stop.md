# Brief 132 — STOP at the new-test gate

Baseline: Brief 131 **13,023 tests / 1,080 files**, report commit `dbae1140f6`.

## Cause found
A public desktop-Chromium reproduction of Trump Turnberry Resort - Ailsa showed the blank expanded sheet. The map container measured **390 × 379** after the sheet animation, but its canvas remained **390 × 300**; the preview canvas also remained alive, so two WebGL maps existed. No style/token failure, WebGL error or context loss appeared in that desktop run. This confirms the unchecked/changing geometry and dual-map risks on the reproduced path; physical iOS WebGL behaviour remains Ben's device check.

## Implemented before the stop
- `MapExpandedView`: ResizeObserver waits for non-zero width/height, creates once, resizes on later measurements and disconnects on close; the fixed 200ms timer is gone.
- Loading course photo at brightness .55 with spinner; six-second/error/WebGL/context-loss fallback to the matching Mapbox Static Images API image at expanded zoom and @2x, centred with the amber pin. Live map is removed cleanly.
- `map_expanded_status` once per open with course_id/status/reason/ms; admin label registered.
- `WhereItIs`: unmounts MapPreview while expanded, shows its photo fallback, restores and reloads the preview after close. CourseAboutTab supplies course id and existing hero photo.
- Both Open in Maps rows remain outside every map state.
- New `src/test/mapExpanded132.test.tsx` contains seven required tests. No existing test was edited.

## Exact failure
Command:

```text
bunx vitest run src/test/mapExpanded132.test.tsx --reporter=json --outputFile=.lovable/reports/brief132/new-tests.json
```

Result: **0 passed / 7 failed**. Every test fails in `beforeEach` at `src/test/mapExpanded132.test.tsx:128`, before rendering:

```text
TypeError: Cannot redefine property: ResizeObserver
    at Object.defineProperty (<anonymous>)
    at Object.stubGlobal (file:///persist/node_modules/vitest/dist/chunks/vi.bdSIJ99Y.js:3948:11)
    at /dev-server/src/test/mapExpanded132.test.tsx:128:6
```

The shared setup defines `window.ResizeObserver` as writable but not configurable; `vi.stubGlobal` uses `Object.defineProperty` and therefore cannot redefine it.

## Proposed correction for Ben's ruling
Change only the new file's observer installation/restoration: save `const originalResizeObserver = window.ResizeObserver`, assign `window.ResizeObserver = ResizeObserverMock` in `beforeEach`, restore the original in `afterEach`, and remove `vi.stubGlobal`/`vi.unstubAllGlobals` for this observer. This follows existing project tests and changes no assertion or app code. Then rerun the new file, every affected file, and—only if clean—the four sequential foreground shards with committed JSON records.

No affected-file or full-suite run followed this stop. Final after-totals are not yet verified; the expected delta remains +7 tests / +1 file. No SQL, migrations or `feed_config` changes.
