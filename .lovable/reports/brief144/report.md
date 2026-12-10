# Brief 144 — report

Baseline 13,215 / 1,094 (Brief 143) → **13,229 / 1,095**, 0 failures. No SQL, migrations, `feed_config` or `get_suggested_feed_v3` changes.

## What changed, per file
1. `features/review-v2/components/ReviewCourseHero.tsx` — `<PhotoBandFade />` (default fade, ends #0A0A0C); the now-unused `RV2` import removed.
2. `features/post-v2/lib/golfPostReads.ts` — `fetchPlayedWithSuggestions`: one `user_friends` read (accepted → tier 0 dated `updated_at ?? created_at`; blocked either way excluded), the two follows reads (1000 each; the "back" read no longer uses `.in`, so one-way followers are found), mutual → tier 1 (later created_at), one-way → tier 2; ONE `gam_round_stats` read by course and day intersected client-side; profiles + `fillMissingFaces` only for the final ≤30. `golfPostRules.ts` — `tier?: 0|1|2` on `WithCandidate`, `MAX_PLAYED_WITH_SUGGESTIONS = 30`, sort tier → sameRound → recency; `MAX_PLAYED_WITH` 8 and `toggleWith` unchanged. `playedWithLead` updated in en, en-XA (en-XA mirrors en in this file, so it matches the pattern), de, es, ja, ko.
3. `components/courses/browse/coursesTab118.css` — `.ct118-list-head { margin:34px -16px 0; }`. ListScopeHeader is mounted only by StatBrowse; nothing else adds a gap there.
4. `components/posts/ReviewBottomSheet.tsx` — replacement open keeps the replaced viewer's stacking floor (see cause below).
5. New `components/map/staticMapUrl.ts` (same URL shape, `zoom` param, default EXPANDED; re-exported from MapExpandedView) and `components/map/StaticCourseMap.tsx` (#141418 base, measured image ≤1280 @2x fading in over 200ms, `MapMarkerSVG` anchored `translate(-50%,-100%)`, one retry after 1500ms with `&retry=1`, then base + pin; never a photo). `WhereItIs.tsx` — card is `StaticCourseMap` (PREVIEW zoom, xs pin, 170px); state machine, `MAP_TIMEOUT_MS`, `heroPhoto` removed (and no longer passed from `CourseAboutTab.tsx`); `.cp86-fallback`/`.cp86-pin` removed from `lower86.css`. `MapExpandedView.tsx` — loading and static layers are `StaticCourseMap`; errors are fatal only for /webgl/i or a pre-load error without `sourceId`/`tile`; after load no error tears the map down; the 6s timeout only tracks `static/timeout` once and shows the static layer, the live map still appears if it loads later. `heroPhoto`, `photoStyle` and the spinner gone. `MapPreview.tsx` — `onStatus` removed (no other caller).
6. `styles/business-profile-110.css` — the two `[data-club115-tile]` rules.
7. `ReviewBottomSheet.tsx` — `ComparisonLeadText`: above #5EE9A6 + up triangle, below #FF6B6B + down triangle, level INK with none; text unchanged; comment now "Brief 144: above green, below red, with a triangle".

## Item 4 — cause
PlayedTileSheet's own photo opens already pass `VIEWER_ABOVE_SHEETS_Z` on the cached, uncached and 800ms-timeout paths (now covered by tests). The path that missed it: from a Courses sheet, a photo opens the viewer (12200); the viewer's REVIEW pill raises the review sheet above it; tapping media in that review sheet takes ReviewBottomSheet's *replacement* branch, which closes the review sheet and the viewer and reopens with **no zIndex**. With both claims released, the new viewer drops to `FS_OVERLAY_Z` (200), below the still-open Courses sheet (1400). Fix: the replacement reopens with `zIndex: viewer.zIndex` (the floor of the viewer it replaces), so viewers first opened from pages keep 200 and ones opened above a sheet keep 12200. The Courses sheet is never closed by a media tap, so closing the viewer returns to it where it was. ClbhouzTenSheet shows no media. I could not reproduce on the preview (needs a signed-in member); Ben's device check confirms.

## Authorised test edits (old → new)
- `allHeroesMatch.test.tsx:58` and `courseHeroesMatch.test.tsx:95`: `'<PhotoBandFade canvas={RV2.canvas} />'` → `'<PhotoBandFade />'`.
- `courseTabLower86.test.tsx`: "shows the dimmed photo while loading and after a failure, the map once loaded" (asserted `[data-where-fallback="loading"]` with `p.jpg`, `mapStatus('loaded')` clearing it, `"failed"` fallback and `.cp86-fallback` brightness) → "the card is the static course map with the glassy marker, never a photo" (`[data-static-map-image]` src contains `/outdoors-v12/static/` and `,13/`; `#marker-gradient` in the pin; no element with a `url(` background; no `[data-where-fallback]`).
- `mapExpanded132.test.tsx` (i): `photo.style.filter === 'brightness(.55)'` and `backgroundImage` contains `course.jpg` → `[data-map-expanded-loading] [data-static-map-image]` exists; map-creation assertions unchanged. (ii) "unmounts the course preview while the sheet is open and restores it after close" → "the card's static map stays while the sheet is open and after close". (iii) after the post-load `Style request failed`: `expect([data-map-expanded-static-image]).not.toBeNull()` → `toBeNull()` plus `expect(remove).not.toHaveBeenCalled()`; destinations/single-track unchanged.
- `reviewSheetCalibration.test.tsx`: "bold parts are ink, never green or red" → "above is #5EE9A6 with an up triangle, below is #FF6B6B with a down triangle, level is ink with none".

## Runs
Affected (`vitest related` over every changed source): 8,620/8,620 across 605 files (`affected.json`).

| Shard | Tests | Files | Commit |
|---|---|---|---|
| 1/4 | 3,162 | 274 | `24278a3c30` |
| 2/4 | 3,234 | 274 | `4079c23a89` |
| 3/4 | 3,320 | 274 | `1e37026d11` |
| 4/4 | 3,513 | 273 | `2f38883848` |

## Reconciliation
File by file against Brief 143's shard JSON, the only change is the new `src/test/fixes144.test.tsx` (0 → 14). Replaced tests kept their count. 13,215 + 14 = 13,229; 1,094 + 1 = 1,095.

App commit `012d2cd92c`. Device checks are Ben's.
