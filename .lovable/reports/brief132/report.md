# Brief 132 — Expanded course map opens

## Cause
1. Radix portals SheetContent one commit after `open` flips; the old effect read a null object ref and never registered the ResizeObserver (a 200ms timer had masked this). Fixed with a callback ref that registers/tears down on node arrival/removal and on close; no mount timer.
2. mapbox-gl.css `.mapboxgl-map { position: relative }` overrode the container's `absolute inset-0` classes, collapsing it to 390×0. Fixed with inline `style={{ position: 'absolute', inset: 0 }}`.
Audit: MapPreview (full width/height, not inset) and LocationMapCard (no own Mapbox container) do not match; unchanged.

## Real preview
Expanded map draws: stage, container and canvas all measured **390×379**; loading photo/spinner shown first; both directions rows retained.

## Tests
- New file `src/test/mapExpanded132.test.tsx`: 8/8. Ruling ac148f1743 correction (new file only): the source guard now asserts `style.position === 'absolute'` and `style.inset` in `['0','0px']`, replacing `toEqual({ position: 'absolute', inset: '0px' })`.
- Affected files: 10 files, 131/131.
- Shards (sequential): 3,156 + 3,158 + 3,301 + 3,416 = **13,031 / 1,081 files**, 0 failures.
- Reconciliation: Brief 131 baseline 13,023 / 1,080 → 13,031 / 1,081; sole delta +8 tests / +1 file `mapExpanded132`. No existing test edited.

## Commits
b776b05bcf, 747f00e380, ce1a2b4ce3, ac148f1743, and this report commit.
No SQL, migrations or feed_config changes. Ben checks a physical device after publishing.
