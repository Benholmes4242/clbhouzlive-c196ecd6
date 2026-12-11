# Brief 155 — Explore (the video page)

Baseline **13,373 / 1,109** (Brief 154) → **13,403 / 1,110** (+30 tests, +1 file: `src/test/explore155.test.tsx` only). Per-file comparison of all four shard JSONs against Brief 154: no other file changed case count, none removed. No unexpected failure at any stage. No SQL, no migrations, feed_config / get_suggested_feed_v3 untouched, buttonBaseClassGuard KNOWN list untouched.

## Changes per file
- `chrome-v2/IslandDock.tsx` — optional `onShownChange(shown)`, called from a `useEffect` on `[shown]` (ref-held callback). Nothing else changed.
- `tourhub/_shared/DockBlur.tsx` — optional `zIndex` (default 1; existing callers unchanged).
- `watch/ExploreTopControls.tsx` — `docked` state from `onShownChange`; `<DockBlur visible={docked} rowHeight={34} zIndex={Z.header - 2} />` rendered as a sibling before the IslandDock.
- `watch/watch-for-you.css` — §2 isolation/translateZ rules; §3 `.watch-fy-count`; §4 `.watch-fy-empty*` (outline action); §6 card width 300, foot gap 12 (figures then Follow with margin-left auto), labels 10/700/0.14em at .5 with margin-top 2, Follow padding 6px 12px, `[data-single="true"]` full width; §7 creator lines flex/nowrap with the `.pro-inline-*` rules scoped to `.watch-fy-tile-who` and `[data-watch-sub="creator"]` (class doubled to beat `.pro-inline-name[data-flow="text"]{display:inline}` used by business names).
- `watch/forYouParts.tsx` — `ForYouHeading` `count`; `FyRail` `single`; new `WatchEmpty`; Frame uses `WatchDurationBadge`; CoachCard Videos/Likes/Latest; `CoachCards` `label` (default "The coaches", null hides; single card flag); skeleton shells 300.
- `watch/forYouBusiness.tsx` — Likes/Latest (`latest_video_at ?? newest loaded`), single flag, skeleton 300.
- `watch/forYouRules.ts` — pure `cardLikes` (missing = 0, "+" at `COACH_VIDEO_LIMIT`) and `cardLatest` (shortAge, "—" when none).
- `watch/WatchDurationBadge.tsx` (new) — the brief's values; `data-watch-duration`.
- `watch/WatchFeed.tsx` — Poster (both branches), Community grid use `WatchDurationBadge`; Shorts chip heading "Shorts / Under three minutes" with BE.1 count ("Showing n" / "n videos"); Long form chip heading with count (the in-list Long form ShelfHeading is not repeated on that chip, still shown while searching); Coaching chip heading + count, coach cards without "The coaches", "Their videos" sublabel; Community chip heading + count, `.explore-community-sub` line removed; Search heading `Results for “q”` + count; WatchEmpty empty / failed (refetching only that chip's read; search refetches both) / no-results (Clear search → `onQuery('')`, field stays open). Chip-view ShelfRetry and "Nothing here yet" removed; For you keeps ShelfRetry and its empty line. Creator lines use a flex `creatorLine` style.
- `watch/videoUnit.tsx` — VideoCard badge → `WatchDurationBadge` (top right, both sizes); `videoTitle` adds `datedTitle` ("Video from 2 Dec", year when not this year) before the fallback.
- `watch/CourseVideosShelf.tsx`, `watch/CreatorSpotlight.tsx` — `WatchDurationBadge`; CourseVideosShelf's now-unused local `SHELF_BADGE` removed (WatchFeed's exported one kept).
- `watch/watchBottom.ts` — `spotlightLine` "{n} videos · latest {relative}"; `spotlight.css` line clamps to two lines.
- `components/common/ScrollToTopGlass.tsx` — wrapper `right:12`, `bottom: calc(var(--nav-pill-h, 60px) + 32px)`; button 46×46, radius 16, island glass values, 18px chevron. Visibility, scroll target, fullscreen rule and the existing opacity/scale-in fade unchanged; press is opacity only.

**Reported, not silently adopted:** For you's Shorts ShelfRetry heading read `t('amateur.watch.rail.quick')` = "Quick hits"; it now reads `t('amateur.watch.rail.shorts', 'Shorts')` so "Quick hits" appears nowhere (test c). Locale keys `rail.quick`/`quickKicker`/`quickCount` are left in place, unused by this page.

## Test edits (authorised by the brief's list)
1. `er1ExploreCommunity.test.tsx` "shows the existing empty state": `screen.getByText('Nothing here yet. Try another filter.')` → `[data-watch-empty-title]` is `'No moments yet'`. Why: chip empty line replaced (§4).
2. same, "counts only the displayed Shorts": `[data-watch-count]` `'1 clips'` → `[data-fy-count]` `'1 video'`. Why: "{n} clips" → "{n} videos" in the heading count (§3).
3. same, "Showing n excludes own Shorts…": `[data-watch-count]` → `[data-fy-count]`, value `'Showing 2'` unchanged. Why: count moved into ForYouHeading.
4. same, "CM1 video length uses the Shorts duration badge…": `[data-watch-badge="duration"]` → `[data-watch-duration]`. Why: Community SolidDurationBadge replaced (§5).
5. `ws2WatchMiddle.test.tsx` "the Shorts shelf badge sits top-right…": `['6px','6px','']` → `['7px','7px','']`; grid `[data-watch-badge="duration"]` → `[data-watch-duration]`. Why: one badge, top 7 right 7 (§5).
6. same, "the course tile is 156 × 248…": `['6px','6px','']` → `['7px','7px','']`. Why: §5.
7. `ws3WatchBottom.test.tsx` "creator videos are 150 tall with top-right glass duration": finder `top === '6px' && right === '6px'` → `'7px'`. Why: §5.
8. same, "line uses the newest loaded video…": `'1 video · today'` → `'1 video · latest today'`. Why: §7 wording.
No test deleted or renamed.

## Runs
- `explore155.test.tsx`: 30/30.
- First related run (before edits above): 2,279/2,287 — exactly the 8 authorised assertions. After edits: **2,287/2,287 across 179 files** (`related.json`).
- Shards (`bunx vitest run --shard=N/4 --maxWorkers=2`, foreground, each committed before the next):

| Shard | Tests | Files | Result |
|---|---|---|---|
| s1 | 3,245 | 278 | pass |
| s2 | 3,261 | 278 | pass |
| s3 | 3,359 | 278 | pass |
| s4 | 3,538 | 276 | pass |
| **Total** | **13,403** | **1,110** | pass |

## Visual checks
Not done: sign-in is unavailable here (backend auth is user-managed), so mock sections 1 and 2 were not screenshotted. §2 (featured card words on iPhone) needs the device check; jsdom cannot show it.
