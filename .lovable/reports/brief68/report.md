# Brief 68 — Tour News: the photo below the islands

Build commit `1394c8e08d`. Failed shard 4 run kept in history as `56ebba60af`.

## Shards (sequential, foreground, `--maxWorkers=2`)

| Shard | Passed | Failed | Skipped | Files |
|---|---|---|---|---|
| 1 | 2,745 | 0 | 0 | 254 |
| 2 | 2,712 | 0 | 0 | 254 |
| 3 | 2,857 | 0 | 0 | 254 |
| 4 (rerun) | 3,084 | 0 | 0 | 251 |

Before: 11,392 tests / 1,012 files (67C, `a57eb60026`).
After: 11,398 tests / 1,013 files.

## Reconciliation by name (+6)
- `src/test/brief68News.test.tsx`: new file, +9 cases (+1 file).
- `src/test/newsFixes.test.tsx`: −2 (authorised deletions 1 and 2).
- `src/test/viewerFixes.test.tsx`: −1 (authorised deletion 3).
- `src/test/playersPage.test.tsx`: 13 → 13, count unchanged (date pin, see below).

## Authorised deletions
1. newsFixes "clearIslands draws a blurred backdrop and offsets the sharp photo from the islands": asserted `expect(backdrop.className).toBe('ov48-photo-backdrop')`, `expect(container.querySelectorAll('img')).toHaveLength(2)`, plus the blur and mask CSS strings. Why: the clearIslands branch was retired by Brief 68.
2. newsFixes "clearIslands with no image draws nothing extra": asserted `expect(container.querySelectorAll('img')).toHaveLength(0)`. Why: same retired branch.
3. viewerFixes describe "2 News heroes clearIslands" (one case): asserted the `CLEAR_PHOTO_TOP` and `CLEAR_FADE_PX` values and the strip-shade and fade markers. Why: those exports and the CSS were deleted.

The `CHROME_CLEARANCE` and `HybridPhotoFrame` imports were also removed from viewerFixes.test.tsx because nothing else in the file used them.

## Shard 4 failure and authorised fix
The first shard 4 run (`56ebba60af`) failed at `src/test/playersPage.test.tsx:120:18`, in "Players front page › the clock counts finished against remaining events", with `TypeError: Cannot read properties of null (reading 'querySelectorAll')`. The cause was a date bomb: the fixture race `closes_on` is '2026-11-30', so from 1 December `effectiveStatus` returns 'final' and RaceClock correctly unmounts. The product is correct.
As ruled, the existing `beforeEach` now calls `vi.useFakeTimers({ toFake: ['Date'] })` and `vi.setSystemTime(new Date('2026-11-30T12:00:00Z'))`, with a one-line comment above it. A new `afterEach` calls `vi.useRealTimers()`, and `afterEach` was added to the vitest import. Only Date is faked. No assertion and no product code changed. Run alone, the file passed 13/13.
