# Brief 207 — rail cards paint their picture once

Status: built and committed; STOPPED on 10 existing tests (none edited). See `.lovable/reviews/brief207-stop.md`.

## Cause — confirmed
`PlayedCard` always drew `CourseImageFallback` (golf_courses.thumbnail_image) and laid the member media over it
only when `useCardMediaRows` returned. That read was `enabled` by `useNearViewport` (400px), so it usually
landed after the card was on screen: thumbnail first, member picture second, and a portrait→square width
change when the pick was landscape.

## What changed
- `browse/useNewestCourseMedia.ts`: `cardMediaQueryOptions` (one key + queryFn), `prefetchCardMedia`,
  `usePrefetchCardMedia`, one queue of 4 in flight shared by every card-media request. `useCardMediaRows`
  uses the builder. `useNearViewport` stays exported; nothing in the app calls it now.
- `browse/RegionRails.tsx`: `PlayedCard` is pending (ground + `clb-shimmer-dark`, no image) → member media
  only → or stock with `STOCK_FILTER`. 180ms ease-out fade on load, none if already complete; member image
  error → stock. Picture pinned for the visit (`CardPicturePins`). First two cards of each rail eager; the
  first Picked card `fetchpriority="high"`.
- `browse/WhoPlayingSection.tsx`: prefetches every rail course in rail order when the rails exist and on a
  chip change; 'whoPlaying' also waits for the first two Picked cards' rows, capped at 1,200ms.
- New `src/test/brief207.test.tsx` (21).

## §5 confirmations
- clbhouz Ten: `ClbhouzTenSection` passes `imageUrl={row.thumbnail_image}` to `TenRailCard` and no media. One image, no swap. Untouched.
- Latest holes: `LatestHoleCard` draws one img, or `HoleInlineVideo` (its still, then the 140ms fade to the playing video). No image swap. Untouched; `HoleInlineVideo` itself was not edited.
- `useCardMediaRows`: `PlayedCard` is its only caller. `useNewestCourseMedia`: no caller in the app (unchanged). `PlayedTileSheet` / `PlayedTile` / `usePlayedTile` read `galleryCourseMediaQuery` under a different key: unchanged.

## Notes for a ruling
- §3.1 contradiction (asked): "keeps that exact picture … even if … invalidated by cardActivityIdentity" vs
  "keyed by course id + cardActivityIdentity". Built to the first and to the §6 test.
- §4.1: the cap gates only the page reveal ('whoPlaying'); the section's own shell is not held by it.
- The pin is keyed by course and viewer, so the same course on two rails shows one picture.

## Suite — `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`, before any test edit
Baseline: 14,737 / 1,167 (Brief 206 final; no later whole-suite run).

| Quarter | Tests | Failing | Files |
|---|---|---|---|
| 1 | 3,515 | 5 | 292 |
| 2 | 3,628 | 0 | 292 |
| 3 | 3,736 | 5 | 292 |
| 4 | 3,879 | 0 | 292 |
| Total | 14,758 | 10 | 1,168 |

Delta +21 tests, +1 file: all `src/test/brief207.test.tsx`. None gone, none renamed, none edited.

## Not checked
The signed-in Courses page in the running app (no real session on this backend). The flick itself is
confirmed fixed only by the automated checks.
