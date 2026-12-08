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

## Second stop after Ben's approved mock correction

Only the new `src/test/mapExpanded132.test.tsx` observer installation/restoration changed: direct assignments to `window.ResizeObserver` and `globalThis.ResizeObserver`, with the original restored in `afterEach`. The controllable `measure(width, height)` helper and every assertion remain unchanged. No other test or component was edited.

The same command now reports **1 passed / 6 failed / 7 total**. The preview close/reopen test passes. The other six tests fail when `measure(...)` calls `mapObserver()`:

```text
Error: Expanded map ResizeObserver not found
    at mapObserver (/dev-server/src/test/mapExpanded132.test.tsx:105:21)
    at measure (/dev-server/src/test/mapExpanded132.test.tsx:110:17)
```

The failing test locations are lines 144, 163, 176, 190, 204 and 239. No observer registered against `[data-map-expanded-canvas]`. In `src/components/map/MapExpandedView.tsx:96-139`, the open effect reads `mapContainerRef.current` and returns at line 139 when it is null; this is the relevant app path for the next ruling. Per Ben's instruction, no component change or further test correction was attempted.

The affected-file run and four shards did not follow this stop. Baseline remains **13,023 tests / 1,080 files**; no final total is claimed. The intended delta is still the new file's **+7 tests / +1 file**, with no existing-test edits. JSON: `.lovable/reports/brief132/new-tests.json`.
