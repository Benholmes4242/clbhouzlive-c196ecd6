# Brief 96 — App-wide speed pass, part 1c

## Commits

- Baseline: `b6c1d253e3b75dd954c446932a079a4a574ebbcd` — the Brief 95 report and final code commit (11,734 tests / 1,043 files).
- Implementation: `5120add9a7` (checkpoint), `c4c5b4c5a3` (named-export loader), `a94f62e21e` (Clubhouse loader typecheck), `f9b2aea15c` (approved test edits, Story revert, speed96 test 3 scope).
- Verified code commit: `f9b2aea15cefbdd2bca08c79667efe6d0c86eabc`. This report is committed on top of it.

## Tests and reconciliation

Command, one shard per call, sequential and foreground:

```text
bunx vitest run --shard=<n>/4 --reporter=json --outputFile=.lovable/reports/brief96/after-<n>.json
```

| | Shard 1 | Shard 2 | Shard 3 | Shard 4 | Total | Files | Failures |
|---|---:|---:|---:|---:|---:|---:|---:|
| Before (Brief 95 after) | 2,892 | 2,808 | 2,900 | 3,134 | **11,734** | **1,043** | 0 |
| After | 2,884 | 2,818 | 2,902 | 3,135 | **11,739** | **1,044** | 0 |

Shard counts move because Vitest reassigns files between shards; per-file comparison is the authority. Per file: no files removed, no existing file changed its test count, one file added: `src/test/speed96.test.ts`, **5 tests**. Net **+5 tests / +1 file**. Focused: `speed96` 5/5; the original focused comments set 83/83, including all 11 tests that failed at `5120add9a7`, with their mocks unchanged. Typecheck and production build passed.

### Existing tests edited (approved, narrowly)

Only `getByRole('dialog')` → `await findByRole('dialog')` and the test callback becoming `async`; same assertions afterwards.

1. `src/test/brief31TopTen.test.tsx:102–105`
   - Old: `it('course deep links … identity', () => {` … `expect(screen.getByRole('dialog')).toHaveAttribute('data-owner','owner');expect(screen.getByRole('dialog')).toHaveAttribute('data-course','c6');expect(screen.getByRole('dialog')).toHaveAttribute('data-comment','comment6');`
   - New: `it('course deep links … identity', async () => {` … `expect(await screen.findByRole('dialog')).toHaveAttribute('data-owner','owner');expect(await screen.findByRole('dialog')).toHaveAttribute('data-course','c6');expect(await screen.findByRole('dialog')).toHaveAttribute('data-comment','comment6');`
2. `src/test/brief34ProfileTenRail.test.tsx:88–92`
   - Old: `it('deep link opens the course band and its comment', () => {` … `expect(screen.getByRole('dialog')).toBeInTheDocument();`
   - New: `it('deep link opens the course band and its comment', async () => {` … `expect(await screen.findByRole('dialog')).toBeInTheDocument();`

No other existing tests were edited. `brief64Story.test.tsx` passes unchanged. Nothing was added to buttonBaseClassGuard's KNOWN list.

### New-test scope change

`speed96` test (3) checks only callers reachable at launch: `TenRail`, `RoundDetailSheet`, `HomeRail`, `WireFeedSlide`. It also checks that `LazyCommentsSheetV2` passes identical props.

## MEASURE

Same `measure.py` and launch-entry/modulepreload definition as Brief 95. Gzip bytes.

| Row | Before (`b6c1d253e3`) | After (`f9b2aea15c`) | Change | Aim | Met |
|---|---:|---:|---:|---:|:---:|
| (a) Launch JS | 1,031,771 | **947,670** | −84,101 | ≤ 900,000 | No |
| (b) Own-code launch JS | 600,032 | **570,088** | −29,944 | ≤ 520,000 | No |
| (c) CSS | 165,837 | **165,536** | −301 | — | — |
| (d) Source modules at launch | 848 | **835** | −13 | — | — |
| hls.js vendor chunk | 166,836 | **110,710** | −56,126 (−33.6%) | — | — |

Visualizer estimate of hls.js across launch: 294K → 199K. Neither aim was forced.

## hls.js API check

Checked before aliasing. Every Hls API, event and HlsConfig key used in `src/` is present in `hls.light.mjs`: `Hls.isSupported()`, `new Hls(config)`, `attachMedia`, `loadSource`, `stopLoad`, `startLoad`, `on`, `off`, `destroy`; the `MANIFEST_PARSED`, `ERROR` and `LEVEL_SWITCHED` events; and config keys `startPosition`, `backBufferLength`, `maxBufferLength`, `maxMaxBufferLength`, `maxBufferSize`, `enableWorker`, `lowLatencyMode`, `testBandwidth`, `startFragPrefetch`, `maxStarvationDelay`, `maxLoadingDelay`, `fragLoadingMaxRetry`, `manifestLoadingMaxRetry`, `capLevelToPlayerSize`, `abrEwmaDefaultEstimate`, `capLevelOnFPSDrop` and `startLevel`. Nothing was missing; `speed96` test (5) guards this. The alias matches only bare `hls.js` (`/^hls\.js$/`), so types still come from `hls.js`. `vendor-hls` stays its own chunk.

## Comments-sheet callers

Lazy (`LazyCommentsSheetV2`, one shared loader also used by the pointerdown warm-up and idle preload): TenRail, TenPostPermalink, FullscreenFeedOverlay, PostsTabContent, RoundDetailSheet, ReviewBottomSheet, LoopCard, NewsTabPage, HomeRail, WireFeedSlide, ExploreMagazine. Clubhouse also uses the same loader.

Static:
- `StoryEngagementBlock` — your ruling. It is not statically reachable from `main.tsx`, so it adds no launch weight. It was reverted to its original static import so the comments target appears immediately; `brief64Story.test.tsx` passes unchanged.
- Comments-v2 internals (`CommentDeepLinkV2` and the sheet's own child components) — they live inside the sheet's own chunk. `CommentDeepLinkV2` only mentions the sheet in comments; it has no import of it.

`react-mentions` is not at launch. The chain tool reports a `CommentsSheetV2.tsx` match through `LazyCommentsSheetV2.tsx <- idlePreload.ts <- App.tsx`. This is a filename substring match on the light wrapper. The real sheet is reached only through `import()`.

## Still holding heavy code at launch

```text
uploadPipeline.ts <- uploads/useUploadJobs.ts <- header/PostingAsMenu.tsx <- chrome-v2/ChromeIsland.tsx <- header/GlobalHeader.tsx <- App.tsx <- main.tsx
tus-js-client <- tusVideoUpload.ts <- uploadPipeline.ts <- (same chain)
browser-image-compression <- imageCompression.ts <- uploadPipeline.ts <- (same chain)
HybridOverviewShell.tsx <- overviewShells.tsx <- HybridHero.tsx <- clubhouse-tour/TourSlot.tsx <- Clubhouse.tsx <- ClubhouseWrapped.tsx <- App.tsx <- main.tsx
PageLoadGate.tsx <- overviewShells.tsx <- (same Clubhouse Tour chain)
```

- Item 2c is not met. `useUploadGuard` no longer imports the pipeline, but `useUploadJobs` in the header's PostingAsMenu still does statically. About 48K of tus and compression stays at launch. Changing PostingAsMenu is outside this brief's scope and needs a ruling.
- The Tour skeleton no longer reaches the overview tree. Its isolated module imports neither `HybridOverviewShell`, `PageLoadGate` nor the alsoWeek, comingUp or heroRoundPanel CSS. Render snapshots for `all` and `europe` match byte-for-byte. The overview tree still ships at launch, but only through Clubhouse's Tour slot.
- Other large launch packages, unchanged in scope: framer-motion with motion-dom (~115K), Supabase auth (44K), date-fns (33K), zod (21K, accepted in Brief 95).

## Not run on a device

- Video playback on iOS and Android with the light hls.js build.
- An upload resumed after relaunch, which uses the immediate pipeline import in `useUploadGuard`.
- Opening comments from the feed, fullscreen and Top 10, including the first open before the idle preload finishes.
- Opening comments from a Story.
- Any 320px/390px signed-in check.

No browser or device checks were run here. Behaviour is covered only by the suite, the snapshot comparison and the build.
