# Brief 95 — App-wide speed pass, part 1b

## Commits

- Baseline: `1bfb991a64` (Brief 94, 11,726 tests / 1,042 files).
- Implementation checkpoints: `f7e6561da2`, `6de4c8c102`, `55645746f4`, `0d9061a0c4`.
- Final report commit: recorded below after the verified tree was committed.

## Delivered

- Added stable `vendor-react`, `vendor-data`, `vendor-ui` and `vendor-hls` chunks; stable vendor filenames were checked in a scratch build.
- Moved EXIF reading behind the existing photo-data dynamic loader; `exifr` is no longer reached at launch.
- Split the upload progress banner and toast bridge away from the eager upload pipeline, and replaced toast `date-fns` formatting with a local formatter checked against `date-fns` on fixed dates.
- Added the lazy comments sheet used by Clubhouse, retaining unmount-on-close, pointerdown warm-up and idle preload. Other existing static callers still pin `CommentsSheetV2` at launch and are addressed by Brief 96.
- Extracted `connectGlanceParts.tsx`; `EmptyStateScreen` and `ConnectGlance` share the CTA style and decline button statically, and `ConnectGlance` has no `EmptyStateScreen` import. `EmptyStateScreen` is no longer at launch.
- Seeded follow rows respect their existing freshness window; unseeded rows retain their individual read.
- Made `CourseImageFallback.cssWidth` required and supplied explicit sizing at the updated call sites.
- Final ruling: `GuestJoinCard` is again a static import in `GuestGateHost.tsx`; there is no Suspense delay. `AuthHeroScreen` and `zod` are therefore accepted back into launch. The guest join card no longer has a separate lazy-loading path.

## Tests and reconciliation

Command, one shard per call, sequential and foreground:

```text
bunx vitest run --shard=<n>/4 --reporter=json --outputFile=.lovable/reports/brief95/after-<n>.json
```

Baseline at `1bfb991a64`: **11,726 tests / 1,042 files**, zero failures (2,897 / 2,809 / 2,890 / 3,130).

Final: **11,734 tests / 1,043 files**, zero failures.

| Shard | Tests | Files | Failures |
|---|---:|---:|---:|
| 1 | 2,892 | 261 | 0 |
| 2 | 2,808 | 261 | 0 |
| 3 | 2,900 | 261 | 0 |
| 4 | 3,134 | 260 | 0 |

Per-file reconciliation against the normalized baseline paths: no files removed, no existing file changed test count, and one file added: `src/test/speed95.test.ts`, **8 tests**. Net delta **+8 tests / +1 file**. The originally added ninth assertion was removed under the static-guest-card ruling. Focused checks for `guestBrowsing.test.tsx`, `guestStage23.test.tsx` and `speed95.test.ts` also passed **46/46** before the full run.

### Existing tests edited

1. `src/components/explore-tab-new/courseled/__tests__/CourseImageFallback.pending.test.tsx`, approved fixture-only edit; assertion unchanged:
   - Old: `<CourseImageFallback courseId="c1" courseName="Royal Dornoch" imageUrl="https://x/y.jpg" pending>`
   - New: `<CourseImageFallback courseId="c1" courseName="Royal Dornoch" imageUrl="https://x/y.jpg" cssWidth={156} pending>`
2. `src/test/speed95.test.ts`, scope change from the static-guest-card ruling; the whole now-empty test case was removed, reducing that new file from nine tests to eight:
   - Deleted assertion: `expect(staticImportOf(src('src/features/guest/GuestGateHost.tsx'), 'GuestJoinCard')).toBe(false);`
   - Replacement: none; immediate static rendering is restored instead.

No other tests were edited. No assertion in `guestBrowsing.test.tsx` or `guestStage23.test.tsx` changed; both passed with the card static.

## MEASURE

Same measurement script and launch-entry/modulepreload definition before and after. Sizes are gzip bytes.

| Row | Before (`1bfb991a64`) | Lazy-card checkpoint | Final static card | Final vs before |
|---|---:|---:|---:|---:|
| (a) Launch JS | 1,058,844 | 1,012,525 | **1,031,771** | **−27,073** |
| (b) Own-code launch JS | 1,058,844 | 580,786 | **600,032** | **−458,812** |
| (c) CSS | 168,073 | 163,992 | **165,837** | **−2,236** |
| (d) Source modules at launch | 858 | 842 | **848** | **−10** |

Static-card effect from the lazy-card checkpoint: **(a) +19,246 bytes; (b) +19,246 bytes**. CSS +1,845 bytes and six source modules also return. Targets (a) 750 KB and (b) 400 KB remain missed; Brief 96 has revised targets.

`hls.js` remains in its own vendor chunk (166,836 gzip bytes at the chunk level; the visualizer estimates 294 KB across launch package parts). Vendor grouping deliberately omits `lucide-react` and `date-fns`, avoiding promotion of lazy modules into launch.

## Remaining launch chains

```text
uploadPipeline.ts <- useUploadGuard.ts <- App.tsx <- main.tsx
CommentsSheetV2.tsx <- RoundDetailSheet.tsx <- Clubhouse.tsx <- ClubhouseWrapped.tsx <- App.tsx <- main.tsx
TourHubOverviewSkeleton.tsx <- App.tsx <- main.tsx
GuestJoinCard.tsx <- GuestGateHost.tsx <- App.tsx <- main.tsx
zod <- AuthHeroScreen.tsx <- GuestJoinCard.tsx <- GuestGateHost.tsx <- App.tsx <- main.tsx
```

`exifr` and `EmptyStateScreen` are not reached at launch. `useUploadGuard` still statically pulls `uploadPipeline` (including tus/compression); changing its synchronous active-upload ownership is Brief 96 item 2. Comments remain reachable through out-of-scope callers, and the Tour skeleton still reaches overview code; both are explicit Brief 96 items.

## Checks not run

No physical-device or browser playback checks were run. In particular, iOS/Android video playback, a resumed upload after relaunch, and comments opened from feed, fullscreen and Top 10 remain device checks for Ben. The production build and measurement completed successfully.
