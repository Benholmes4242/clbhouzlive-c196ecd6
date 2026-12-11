# Brief 160 — STOP

The completed-edit platform typecheck reports two errors in existing tests. Those tests are not authorised for edits by §8, so no fixture or assertion correction was made and no Vitest run or shard started.

```text
=== build 2026-12-11T19:00:42Z ===
--- typecheck ---
src/test/composerHoleTags.test.tsx(33,61): error TS2352: Conversion of type '{ holes: number[]; shots: MediaItem[]; assignments: {}; assign: Mock<Procedure>; unassign: Mock<Procedure>; metadata: {}; capture: () => ComposerHoleJob; }' to type '{ holes: number[]; pars: Map<number, number>; ready: boolean; shots: MediaItem[]; assignments: Record<string, number>; places: Record<string, "clubhouse" | "conditions" | ... 6 more ... | "views">; ... 4 more ...; capture: ...; }' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
Type '{ holes: number[]; shots: MediaItem[]; assignments: {}; assign: Mock<Procedure>; unassign: Mock<Procedure>; metadata: {}; capture: () => ComposerHoleJob; }' is missing the following properties from type '{ holes: number[]; pars: Map<number, number>; ready: boolean; shots: MediaItem[]; assignments: Record<string, number>; places: Record<string, "clubhouse" | "conditions" | ... 6 more ... | "views">; ... 4 more ...; capture: ...; }': pars, ready, places, assignPlace
src/test/reviewWizard130.test.tsx(191,61): error TS2739: Type '{ holes: number[]; shots: MediaItem[]; assignments: {}; assign: Mock<Procedure>; unassign: Mock<Procedure>; metadata: {}; capture: () => any; hideShotList: true; focusShotId: string; courseName: string; }' is missing the following properties from type '{ holes: number[]; pars: Map<number, number>; ready: boolean; shots: MediaItem[]; assignments: Record<string, number>; places: Record<string, "clubhouse" | "conditions" | ... 6 more ... | "views">; ... 4 more ...; capture: ...; }': pars, ready, places, assignPlace
```

## Pending scrolling ruling
§2a says “using window.scrollBy so the field lands at islandBottom + 8”. The standing page-scroller rule and src/lib/getScrollParent.ts say the page scrolls on #root, not window; eslint.config.js forbids window.scrollBy. The field/results presentation in §2b–c is added, but focus-time alignment and resize-time realignment in §2a are held pending Ben's ruling. No window scroll call was added.

## Requested fixture-only ruling
- src/test/composerHoleTags.test.tsx:33: add only pars, ready, places, assignPlace to the existing props fixture.
- src/test/reviewWizard130.test.tsx:191: add only those fields to the direct ReviewHoleTags fixture.
- Preserve all assertions, test names and case counts in both files.

No SQL, migrations, feed_config, round_pool_cap, get_suggested_feed_v3, dependency changes, deployment or publishing.

## Subsequent preview typecheck correction
The two fixture-only missing-field corrections were required to clear the preview errors. All assertions, names and case counts remain unchanged. Platform typecheck: build OK, 2026-12-11T19:02:57Z. This note retains the original stop evidence above; section 2a still awaits its scrolling ruling, and no Vitest run or shard has started.

## Both rulings applied
Ben authorised the real scroll owner for §2a and the exact two fixture corrections. Both are applied; the platform typecheck passes and the focused 29-case run passes. The STOP above is historical; related tests and shards are next.
