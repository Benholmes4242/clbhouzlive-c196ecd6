# Brief 79B — STOP report

Shard 4 failed. No rerun, test changes, entry-point runtime checks or screenshots were performed after the failure. 79C stays paused.

## Sequential full-suite run

Each shard used `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79b/shardN.json`, foreground, sequentially.

| Shard | Executed | Passed | Failed | Skipped | Files |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 2,833 | 2,833 | 0 | 0 | 257 |
| 2 | 2,736 | 2,736 | 0 | 0 | 257 |
| 3 | 2,869 | 2,869 | 0 | 0 | 257 |
| 4 | 3,084 | 3,082 | 2 | 0 | 256 |
| Total | 11,522 | 11,520 | 2 | 0 | 1,027 |

## Per-file reconciliation

Accepted 79A **11,506 / 1,026 → 79B inventory 11,522 / 1,027** (+16 tests, +1 file). This is an executed inventory, not a passing acceptance total.

| File | Before | Added | Removed | After |
| --- | ---: | ---: | ---: | ---: |
| `src/test/aboutStripViewerFit.test.tsx` | 4 | 0 | 0 | 4 |
| `src/test/fsNotch1.test.tsx` | 6 | 0 | 0 | 6 |
| `src/test/fullscreenViewer79B.test.tsx` | 0 | 16 | 0 | 16 |
| `src/test/fullscreenViewerFollow.test.tsx` | 8 | 0 | 0 | 8 |
| `src/test/fullscreenViewerRedesign.test.tsx` | 10 | 0 | 0 | 10 |
| `src/test/fullscreenViewerStack.test.tsx` | 15 | 0 | 0 | 15 |
| `src/test/memberShotGalleryLayout.test.tsx` | 9 | 0 | 0 | 9 |
| `src/test/viewerFixes.test.tsx` | 12 | 0 | 0 | 12 |

All other 1,019 pre-existing files retain their case counts. No cases removed. The new `fullscreenViewer79B.test.tsx` supplies all 16 additions. Seven existing files were edited under the brief’s authorised list; their counts did not change. `galleryControls.test.tsx` is outside that list and remains untouched.

## Exact failures

### `course gallery controls the member-line avatar is the 32px squircle with the hairline ring`

File: `/dev-server/src/test/galleryControls.test.tsx`

```text
AssertionError: expected '30px' to be '32px' // Object.is equality
    at /dev-server/src/test/galleryControls.test.tsx:88:34
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

### `course gallery controls the date line reads the post createdAt as a full date, not the later tag month`

File: `/dev-server/src/test/galleryControls.test.tsx`

```text
AssertionError: expected '14 Jan 2026' to be '· 14 Jan 2026' // Object.is equality
    at /dev-server/src/test/galleryControls.test.tsx:97:56
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

## Approval needed before continuing

1. `src/test/galleryControls.test.tsx:88`: change only the avatar width expectation from `32px` to the signed-off `30px`, and rename its case to say 30px; preserve squircle/hairline assertions.
2. `src/test/galleryControls.test.tsx:97`: change only the date expectation from `· 14 Jan 2026` to `14 Jan 2026`, reflecting the date beginning author line two; preserve the createdAt-versus-tag-month assertions.

Neither change is applied. Await explicit approval. The runtime entry-point table and three 390px screenshots remain pending, not verified. No SQL, migrations, feed_config or round_pool_cap changes.
