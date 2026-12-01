# Brief 70 — Top 10 cards use the owner's own media

## Changes
- `topTenModel.ts`: `TenCourse.owner_media?: { type; url; poster; stream_id } | null` (absent/null = stock).
- `TenRailCard.tsx`: opt-in `media` prop. Without it (or with null) output is byte-identical (tested).
  - image: `media.url`; on load error falls back to stock `thumbnail_image`, then CourseImageFallback's own fallback.
  - video: poster → `generateStreamThumbnailUrl(stream_id)` → stock; unchanged `AutoplayLayer` (shared rail registry) with `generateStreamHlsUrl(stream_id)` or `.m3u8` url, inside a `pointer-events:none` span placed before the fade.
- `TenRail.tsx`: passes `media={c.owner_media ?? null}`. Nothing else changed.
- Courses chart (`ClbhouzTenSection`), share card, band, ticks, hint, pills, comments untouched.

## Tests
No existing test changed. New `src/test/brief70TenMedia.test.tsx` (+7):
1. without media the card is unchanged
2. an image draws its url and falls back to stock on error
3. a video draws its poster with AutoplayLayer on the stream HLS url
4. a video without a poster draws the stream thumbnail
5. a tap on a video card opens the band and does not navigate
6. TenRail passes owner_media through and null keeps stock
7. the Courses chart card passes no media

## Shards (sequential, foreground, `--maxWorkers=2`)
| Shard | Passed | Failed | Skipped |
|---|---|---|---|
| 1/4 | 2,753 | 0 | 0 |
| 2/4 | 2,726 | 0 | 0 |
| 3/4 | 2,861 | 0 | 0 |
| 4/4 | 3,101 | 0 | 0 |

Before 11,434 tests / 1,014 files (Brief 69F). After 11,441 / 1,015. Delta +7 / +1 = `brief70TenMedia.test.tsx` only. No reruns, no date-bombs.

## Not verified
Browser check of Ben's own profile Top 10 (390/320) and a Clubhouse top-ten post requires Ben's sign-in; not run. Live `owner_media` payload not inspected (no SQL run).
