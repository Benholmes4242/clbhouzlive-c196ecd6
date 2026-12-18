# Brief 218: video titles up to 200 characters

Status: built; STOPPED on the four stale checks the brief predicted. See `.lovable/reviews/brief218-stop.md`.

## Totals

Command per quarter: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`. Typecheck exit 0.

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,769 | 299 | 0 |
| 2 | 3,779 | 299 | 0 |
| 3 | 3,887 | 299 | 0 |
| 4 | 3,957 | 297 | 4 |
| Total | 15,392 | 1,194 | 4 |

## Reconciliation against 15,379 / 1,193 / 0 (brief217b)

Compared by file and full check name with occurrence counts (`reconciliation.json`). Added: 13, all in the new `src/test/brief218.test.tsx`. Removed: 0. Renamed: 0. Rewritten: 0. Failing: 4, all pre-existing checks pinning 80 (3 in `composerTagging.test.tsx`, 1 in `pf3aVideoUi.test.tsx`).

Quarters ran back to back, each committed on its own before the next started; after a workspace resume the four results were restored unaltered from /tmp and preserved one commit each.

## Files changed

- `src/features/post-v2/lib/videoDetails.ts` — `VIDEO_LIMITS.title` 80 → 200
- `src/features/post-v2/components/video/VideoComposerFields.tsx` — length check, trim, maxLength and counter read `VIDEO_LIMITS.title`; no typed number
- `src/features/video-details/VideoTeaser.tsx` — title text wrapped in a `video-title-text` span
- `src/features/video-details/video-viewer.css` — two-line clamp rule
- `src/test/brief218.test.tsx` — new, 13 checks

## Every place that limits the title

- `VideoComposerFields.tsx` `updateTitle`: plain-length check and mention-safe trim (was 80)
- `VideoComposerFields.tsx`: `maxLength` on the input (was 80)
- `VideoComposerFields.tsx`: the counter (was /80)
- Nothing else. Drafts (`restoreVideoDetails`), the write (`videoDetailsWrites.ts`), the reader (`videoDetailsModel.ts`), the publish path and the edit flow carry no title length rule. No server function names the title. The database rule is Ben's and was not read.

## Every place that shows the title

| Place | Before | Now |
|---|---|---|
| Feed card teaser (`FeedCard` → `VideoTeaser feed`) | whole title | 2 lines, ellipsis |
| Fullscreen teaser (`ImmersiveFullscreenChrome` → `VideoTeaser`) | whole title | 2 lines, ellipsis |
| About sheet (`VideoAboutSheet` h2) | whole, wrapping | unchanged |
| Watch long-form rail tile (`videoUnit.tsx`) | 2 lines | unchanged |
| Watch rails and grids (`WatchFeed.tsx`, four sites, `clamp2`) | 2 lines | unchanged |
| For you tile (`.watch-fy-tile-title`) | 2 lines | unchanged |
| Composer title field | grows as typed | unchanged |

Nothing draws the title on the cover: `titleOnCover` is stored and read into the model, and no component renders it.

## Departure

The clamp sits on a span inside the title button (`.video-teaser .video-title-text`), not on `.video-title` itself: a button does not reliably honour a line clamp. One rule serves both sizes. Tapping still opens About.

## Measured

Static page at 320 wide with the real stylesheet, Chromium: feed title 39px tall at 19.5px line height (2 lines); fullscreen title of 200 unbroken W's 41.6px at 20.8px (2 lines); page scroll width 320.

## Not checked

The signed-in feed and fullscreen in the running app (cannot sign in here); Safari.
