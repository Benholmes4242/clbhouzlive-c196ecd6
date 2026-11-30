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

---
# Addendum — course media readiness, Everything, stuck videos

Status: STOPPED before the four shards. Edits are complete; four existing tests now fail, every one because it encodes behaviour the brief or addendum retires. No test was edited.

## Stops (tool's own words)
1. `src/test/courseMediaV2.test.tsx:53:94` "exhausted covers and processing-only rows render the nonblank processing state" — `AssertionError: expected null not to be null`. Contradicts Brief 62 §2.2/§2.6 and addendum §A.3 (never "Processing").
2. `src/test/holeMediaVideos.test.tsx:41:171` "tagged video writes its authoritative source metadata" — `AssertionError: expected "spy" to be called with arguments: [ ObjectContaining{…} ]`; expects `duration_seconds: 42`, received `null`. Contradicts §A.2.
3. `src/test/composerHoleTags.test.tsx:257:22` "a tagged video writes one row with stream fields from the item" — same AssertionError; expects the item's duration at insert. Contradicts §A.2.
4. `src/test/composerHoleTags.test.tsx:304:42` "the upload controller passes a video through with its stream id and poster" — same AssertionError; expects `duration_seconds: 75`. Contradicts §A.2.
Proposed (awaiting authorisation): in 2–4 change only the expected duration to `null`; in 1 apply the Brief 62 proposal above.

Resolved without touching tests: `latestHolesSection.test.tsx` (4 tests) failed with `No "everythingPosts" export is defined on the ... useCourseGallery mock`; fixed in app code by moving `pageGalleryShots`/`everythingPosts` into `src/lib/courseMedia/courseGallery.ts` and re-exporting them from the hook.

## §A.2 video insert paths
| Path | Before | Now |
|---|---|---|
| `src/lib/courseMedia/composerHolePhotos.ts` (composer hole tag) | phone duration | null |
| `src/lib/courseMedia/holePhotoData.ts` `submitHolePhoto` | source duration | null |
| `src/components/course-media-tab/hooks/useCoursePlaceMedia.ts` `submitCoursePlaceMedia` | source duration | null for video |
| `holePhotoData.ts` `submitLibraryHoleVideo`, `libraryPlaceMedia.ts` | null | unchanged |
| `admin_tag_hole_media` / `admin_tag_place_media` RPCs | server SQL, not inspected or changed (no SQL) | Ben to check |
Note: `cloudflare-stream-webhook` fills only `course_hole_media`; place videos are filled by reconcile-course-videos. Tags of already-encoded posts no longer get a webhook, so they wait for the reconciler's next run (about 15 minutes once scheduled) before showing to others.

## §A.3
ReadyShotCover reports an exhausted non-uploader cover through `onUnavailable`; HoleWalk and CoursePlaceTiles drop that hole/place from the strip, count and rail. The uploader sees "Preparing your video".

## §B Everything
The grid now renders `everythingPosts`: loaded posts plus approved hole/place tags not among them, one tile per holeMediaKey, newest first by addedAt, unready videos only for their uploader. Tapping opens the existing gallery path. The All/Photos/Videos counts are the server counts plus the tag-only extras.
Gap: in the grid, the uploader's own unready tag-only video shows the shared feed `VideoProcessingCard` ("Processing / This video will be ready shortly"), not "Preparing your video". The card is shared with the feed and fullscreen, so I left it alone; that needs a ruling.

## §C
C.1: not obtained. The anon key reads no `course_hole_media` rows for either Ashford Golf Club (225bb774…, 2d3e8291…), so the stream_ids could not be found without SQL or a signed-in session. Nothing was changed. Ben: read the two rows' stream_id, then call cloudflare-stream-details with `{ "videoId": "<id>" }`.
C.2: deployed **reconcile-course-videos**, unscheduled. It requires the `x-internal-secret` header (INTERNAL_FN_SECRET). It records its first run in `app_config` key `reconcile_course_videos_initial_done`. On failure it sets status 'rejected' with reject_reason 'video_failed' and sends one `course_video_failed` notification; the title comes from `_shared/pushCopy.ts` (24 characters). Place rows read "Your {course} {place} video…" because the brief only gave hole wording.
C.3: 5 Deno tests pass (ready, error, under 24h, over 24h, no duplicate).

## Tests
New: `src/test/brief62AddendumMedia.test.tsx` (5). Focused run of the 44 affected files: 582 tests, 4 failures (above). Build OK.
Four shards: NOT run (stop). Expected once resolved: 11,145 / 993 (Brief 62 +7/+1, addendum +5/+1).

## Rulings for Brief 62 and addendum (30 Nov 2026)
Status: **OPEN — awaiting four sequential shards** (updated below).

### R1 `src/test/courseMediaV2.test.tsx:50` (approved)
Before:
```
fireEvent.error(image); expect(view.container.querySelector('.media-v2-processing')).not.toBeNull();
view.rerender(<ReadyShotCover shots={[{ ...row('b', 'views'), media_type: 'video', duration_seconds: null }]} />);
expect(view.container.querySelector('img')).toBeNull(); expect(view.container.querySelector('.media-v2-processing')).not.toBeNull();
```
After (a: no image, no label; b: non-uploader no label, uploader sees Preparing tile):
```
fireEvent.error(image); expect(view.container.querySelector('img')).toBeNull(); expect(view.container.querySelector('.media-v2-processing')).toBeNull();
view.rerender(<ReadyShotCover shots={[…video, duration_seconds: null]} viewerId="other" />);
expect(…'img').toBeNull(); expect(…'.media-v2-processing').toBeNull(); expect(…'[data-media-preparing]').toBeNull();
view.rerender(<ReadyShotCover shots={[…video, duration_seconds: null]} viewerId="member" />);
expect(…'[data-media-preparing]').not.toBeNull(); expect(…'.media-v2-processing').toBeNull();
```
Test title unchanged.

### R2 duration expectations (approved; only the value changed)
- `holeMediaVideos.test.tsx:41`: `duration_seconds: 42` → `duration_seconds: null`.
- `composerHoleTags.test.tsx:259` (test at :257): `duration_seconds: 75,` → `duration_seconds: null,`.
- `composerHoleTags.test.tsx:304`: `duration_seconds: 75 })` → `duration_seconds: null })`.
These mocks expose no confirmed duration elsewhere (the holeMediaVideos chain has no `limit`, so the lookup safely falls back to null), so null is the correct ruling-§4 result.

### R3 Everything grid — uploader's own unfinished tag-only video
`CourseMediaCanonGrid` now renders `PreparingVideoTile` (`media.v2.preparing`, in `ReadyShotCover.tsx`) for `library:` tag-only posts whose single video is unfinished; Everything keeps those only for their uploader. No tag button on that tile. Shared feed card unchanged.

Where the shared `VideoProcessingCard` ("Processing / This video will be ready shortly") can show: it is rendered by `InlineVideo` (feed card, `src/components/feed/InlineVideo.tsx:466`) and `FeedSlide` (fullscreen overlay, `FeedSlide.tsx:292`) whenever a MediaItem has `isProcessing`. Mappers that set it, and for whom (from client code):
- `feedMapper.ts` (Clubhouse/home and other post feeds, course media grid posts): any viewer the server returns the row to — no author check client-side.
- `activityPostMapper.ts` (profile/activity posts): any viewer of that profile — no author check.
- `useCommunityLibrary.ts` (Explore Community): **any viewer** — no author check.
- `useMomentsOfTheWeek.ts` (Moments rail): **any viewer** — no author check.
- `useDiscoverMediaPreview.ts` (Discover preview lead): **any viewer** — no author check.
- Course gallery (`courseGallery.ts:41`) and Everything: uploader only.
So the client can show "Processing" to members other than the uploader on the feed, activity, Community, Moments and Discover surfaces whenever the server returns an unready video. Whether those server reads already exclude other people's unready videos I can't confirm without SQL.

### R4 already-finished videos
New `src/lib/courseMedia/confirmedStreamDuration.ts`: copies a duration only from a `post_media` row with that stream_id whose processing_status is not pending/processing/error and processing_error is null, or a `course_hole_media`/`course_place_media` row with that stream_id and non-null duration; else null; any read error → null; never the phone figure. Used at insert by `writeComposerHolePhoto`, `submitHolePhoto`, `submitCoursePlaceMedia`. Library uploads (new Stream ids) stay null. Tests: `src/test/brief62RulingsDuration.test.tsx` (5): post-confirmed copy, tag-row copy, unconfirmed → null, nothing/no id → null, Preparing tile.

### R5 place failure wording: approved as shipped.

### R6 admin RPCs
`admin_tag_hole_media` / `admin_tag_place_media`: no definition exists anywhere in `supabase/migrations` (1,052 files searched, plus all of `supabase/`); they appear only in `src/integrations/supabase/types.ts`. So I cannot report what duration_seconds they write from the migrations; their live definitions must be read from the database (Claude/Ben). Nothing changed.

## Four sequential shards (after rulings)
- Shard 1: 2,660 / 2,660 tests, 249 files, exit 0
- Shard 2: 2,634 / 2,634 tests, 249 files, exit 0
- Shard 3: 2,833 / 2,833 tests, 249 files, exit 0
- Shard 4: 3,023 / 3,023 tests, 247 files, exit 0
- Total: **11,150 tests passed, 994 files, zero failures.**

Reconciliation from 11,133 / 991 (+17 tests, +3 files):
- `brief62CoachRowMedia.test.tsx`: +7
- `brief62AddendumMedia.test.tsx`: +5
- `brief62RulingsDuration.test.tsx`: +5 (added under ruling 4)
Edited existing tests (courseMediaV2, holeMediaVideos, composerHoleTags) kept their test counts. The earlier 11,145 / 993 projection predates the ruling-4 file.

Status: **Brief 62 and addendum closed.** Not verified: signed-in phone screenshots, live Stream states for the two Ashford rows, reconciler schedule (unscheduled), admin RPC live definitions.
