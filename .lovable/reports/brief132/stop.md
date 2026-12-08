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

## Third stop — real preview still blank after the callback-ref fix

Ben's callback-ref correction and the additional later-container test were applied exactly. The new file passed **8/8**; all **10 affected files** passed **131/131**. Four sequential foreground shards passed **3,156; 3,158; 3,301; 3,416**, reconciling to **13,031 tests / 1,081 files**, solely `mapExpanded132.test.tsx` **+8 tests / +1 file** over Brief 131. Record commits: `196bdba228`, `2d1eaa86b6`, `ae83ddd1cc`, `fd88a1b567`, `b298fefbc3`.

A fresh public desktop-Chromium run on Trump Turnberry Resort - Ailsa then failed the real never-blank requirement at 300ms, 3s and 7s. Screenshots and DOM records are under `/tmp/browser/brief132/verify-{300ms,3s,7s}.png` and `verify-states.log`.

Exact runtime geometry at 3s and 7s:

```text
stage [data-map-expanded-stage]: 390 × 379
container [data-map-expanded-canvas]: 390 × 0
Mapbox canvas: 390 × 300
loading: false; static: false; spinner: false
```

Only one canvas exists, so preview pausing works. No Mapbox request failure, page error, WebGL error or context loss occurred; only Chromium GPU-stall performance warnings appeared. The container has classes `absolute inset-0 mapboxgl-map`. Mapbox's loaded stylesheet declares `.mapboxgl-map { position: relative; }` (`mapbox-gl/dist/mapbox-gl.css:1`), overriding the Tailwind `absolute` class. The absolute inset therefore no longer stretches the container to the stage; its auto height is zero, Mapbox creates its default 300px canvas, `load` clears the loading state, and no fallback fires.

### Proposed correction for Ben's ruling
Make the existing map canvas container's positioning non-overridable by Mapbox, for example inline `style={{ position: 'absolute', inset: 0 }}` on `[data-map-expanded-canvas]` (or an equivalent important absolute-position rule). Do not change the callback ref, observer, fallback logic or tests. Then repeat the real preview geometry/screenshot check, the new file, affected files and required suite evidence. No app or test change for this newly discovered CSS cause has been attempted.

## Fourth stop — jsdom serialises numeric inset differently

Ben's inline-position fix was applied to the existing expanded-map container. The audit found only two `new mapboxgl.Map` construction sites: `MapExpandedView` and `MapPreview`. `MapPreview.tsx:173` uses `w-full h-full` inside a parent with an explicit numeric height, not absolute/inset positioning, so `.mapboxgl-map { position: relative }` does not collapse it and no change is needed. `LocationMapCard` owns no Mapbox container: it delegates its preview to `MapPreview` and its sheet to the corrected `MapExpandedView`, so it needs no separate change.

Real public-preview verification now succeeds on Trump Turnberry Resort - Ailsa. At 300ms, 3s and 7s the stage, map container and Mapbox canvas each measure **390 × 379**; inline position is `absolute`, computed position is `absolute`, and inline inset is `0px` in Chromium. The loading photo and spinner are visible at 300ms; the drawn outdoor map, amber pin and zoom controls are visible at 3s and 7s; both Open in Maps rows remain present and only one canvas exists. Screenshots/log: `/tmp/browser/brief132/inline-{300ms,3s,7s}.png` and `verify-inline.log`.

The new-file rerun then stopped at **7 passed / 1 failed / 8 total**. The added source-guard assertion at `src/test/mapExpanded132.test.tsx:153` expects jsdom to serialise numeric inset as `0px`, but jsdom returns `0`:

```text
AssertionError: expected { position: 'absolute', inset: '0' } to deeply equal { position: 'absolute', inset: '0px' }
    at /dev-server/src/test/mapExpanded132.test.tsx:153:88
```

The component and real browser are correct; this is solely the new assertion's unit expectation. Proposed correction for Ben's ruling: change only that new assertion's expected `inset` from `'0px'` to `'0'`, preserving the actual inline `style={{ position: 'absolute', inset: 0 }}` and all other assertions. No further app/test edit, affected-file run or shard run followed this stop.
