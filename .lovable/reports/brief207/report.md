# Brief 207 — rail cards paint their picture once

Status: green. 14,758 / 1,168, 0 failing. §3.1 ruled by Ben: the picture stays for the whole visit.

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
- §3.1 contradiction (ruled: picture stays): "keeps that exact picture … even if … invalidated by cardActivityIdentity" vs
  "keyed by course id + cardActivityIdentity". Built to the first and to the §6 test.
- §4.1: the cap gates only the page reveal ('whoPlaying'); the section's own shell is not held by it.
- The pin is keyed by course and viewer, so the same course on two rails shows one picture.

## Suite — `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`
Baseline: 14,737 / 1,167 (Brief 206 final).

Before any test edit (`before-edits/`): 14,758 / 1,168, 10 failing, none edited.

After the approved diff, applied byte-for-byte with `patch -p1` (changed lines md5 `e29b4475…` in both the
saved diff and the working tree; commit `8d583d2434`):

| Quarter | Tests | Failing | Files |
|---|---|---|---|
| 1 | 3,515 | 0 | 292 |
| 2 | 3,628 | 0 | 292 |
| 3 | 3,736 | 0 | 292 |
| 4 | 3,879 | 0 | 292 |
| Total | 14,758 | 0 | 1,168 |

Delta +21 tests, +1 file: all `src/test/brief207.test.tsx`. 0 deleted.
6 renamed with rewritten assertions (2 in `playedMemberMediaAutoplay`, 4 in `coursesRecentlyPlayed79A`),
3 with only the `near()` call removed, 1 mock completed (`proVerification2B`). Each is paired by name with
its old and new assertion and a why line in `reconciliation.json`.

## Not checked
The signed-in Courses page in the running app (no real session on this backend). The flick itself is
confirmed fixed only by the automated checks.
