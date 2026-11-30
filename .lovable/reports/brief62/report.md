# Brief 62 — coach result row; unfinished videos are the uploader's only

Status: STOPPED before the four shards. Edits are complete; one existing test now fails as a direct result of §2.2/§2.6.

## Stop
`src/test/courseMediaV2.test.tsx:53:94` — "exhausted covers and processing-only rows render the nonblank processing state"
Tool output: `AssertionError: expected null not to be null`
The test requires `.media-v2-processing` (the bare "Processing" label) for (a) a ready image whose every cover URL fails to load and (b) an unready video. §2.2 says other members never see "Processing" anywhere, and §2.6 requires no public surface renders it. The test is not edited. Proposed change, awaiting authorisation: case (a) asserts no image and no processing label; case (b) asserts no processing label for a non-uploader and `[data-media-preparing]` with `viewerId` equal to the row's user_id.

## §1 changes
- CoachSheets.tsx: text span `coach-person-text`, chevron `coach-person-chev`.
- coach.css: only the text column flexes (1 1 auto, min-width 0); chevron flex none, right, centred; row height auto (!important over the Button variant's h-10 and nowrap), min-height 56px; 12px gap below the search input; first-row hairline kept; name truncates within `.pro-inline-text`, badge flex none; subtitle one line with ellipsis.

## §2.5 surfaces
| Surface | Non-uploader | Uploader |
|---|---|---|
| HoleWalk hole cards, "N of 18 holes" count, hole strip | Unready-only holes omitted (rows filtered by `viewerVisibleShots` before `deriveHoleWalk`) | Hole shown; card is the dark "Preparing your video" tile with shimmer |
| CoursePlaceTiles | Unready-only places omitted; counts exclude them | Shown with the preparing tile |
| ReadyShotCover (shared cover) | Nothing rendered, never "Processing" | Preparing tile |
| HoleProcessingVideo (admin review sheet only) | Not a member surface | Label now "Preparing your video" |
| Everything gallery / fullscreen (courseGallery.ts) | Already drops `isProcessing` items — unchanged | Also excluded (uploader sees the card tile, not a viewer slide) |
| CourseMediaCanonGrid | Server RPC `get_course_media_v2` result; does not use the processing label — unchanged | unchanged |
| LatestHolesSection / course hero covers | Not changed this pass; unverified whether server rows can include unready videos — reported, not inferred | — |

New key `media.v2.preparing` in all six courses locales. `media.v2.processing` key kept (unused by public surfaces).

## Tests
New: `src/test/brief62CoachRowMedia.test.tsx` (7 tests, passing). Focused run: 38 tests / 4 files, 1 failure (above).
Four shards: NOT run because of the stop. Baseline 11,133 / 991; expected +7 / +1 once resolved.

## Screenshots
Not captured: the stop came first, and the coach result and Ashford uploader views need signed-in data.
No SQL, migrations, feed_config or round_pool_cap changes.
