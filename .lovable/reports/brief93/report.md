# Brief 93 · App-wide speed pass part 1 — report

Baseline: 8b92810b, 11,709 tests / 1,040 files. Shard 4 originally failed on `src/test/brief50Played.test.tsx:168:71` (existing timing flake, not Brief 93); fixed by the approved edit and shard 4 rerun clean (3,128 / 260) before any Brief 93 code (commit 0df208c84b).

## Edited existing tests
- `src/test/brief50Played.test.tsx`, "3 you-line › Brief 54 freezes the line slot…": `await act(async () => { await Promise.resolve(); });` → `await waitFor(() => expect(qc.isFetching()).toBe(0));` (approved ruling). No other test edited. No App.tsx/main.tsx source-reading test broke, so no approvals were needed for lazy imports.

## Suite
Before 11,709 / 1,040 → after 11,720 / 1,041. Shards: 2,897/261, 2,809/261, 2,890/261, 3,124/258. Sole delta: +11 tests, +1 file, `src/test/speed93.test.ts` (new).

## Bundle (vite build, same config; gzip = level 9)
| | before | after |
|---|---|---|
| entry JS raw | 4,231,560 | 2,770,171 |
| entry JS gzip | 1,322,257 | 868,966 |
| entry CSS raw | 1,077,387 | 876,345 |
| entry CSS gzip | 198,046 | 168,073 |
| src modules in entry | 1,371 | 858 |

Top src groups after: features/tourhub 100.9 KB, components/feed 54.1, features/explore-magazine 40.1, video 33.8, hooks 30.9 (gz). Before: components/profile 148.9, features/tourhub 113.8, components/courses 99.2, features/post-v2 85.4, components/feed 75.4.
Chunks: 257 → 347 JS; under 2 KB gzip 143 → 209 (+66 small route/overlay wrappers).

TARGET MISSED (≤ 650 KB). What still pins the heaviest modules (static chains):
- hls.js 294 KB gz: main.tsx <- App.tsx <- store/fullscreenFeedStore.ts / video/useVideoWakeLock.ts <- video/VideoEngine.ts <- hls.js; also via the landing Clubhouse feed.
- tourhub ~101 KB: App.tsx <- GlobalHeader <- ChromeIsland <- chrome-v2/ConnectGlance <- profile/handicap/whs/connect/EmptyStateScreen <- tourhub/overview-v3/OverviewHybridSections (pulls BoardTable, tournamentRules, ScorecardSheet, CardScorecardSheet, LikedByRow).
- tus-js-client 29 KB: App.tsx <- UploadProgressBanner <- uploads/uploadPipeline <- tusVideoUpload.
- feed / explore-magazine: App.tsx <- pages/Clubhouse <- CardFeed <- FeedCard <- ExploreCard (landing, expected).
Not forced, per brief.

## AppPrefetchProvider remaining configs
`/courses` ['golf-courses-infinite'] and `/tourhub` ['tournaments-cache'] stubs only. Persister allowlist untouched.

## Image call sites changed
ReadyShotCover (all hole/place/gallery/tagger thumbnails via cssWidth, default 118; lazy+async), HoleWalk (passes card width), HoleMediaThumbnail/ShotTagCard/CourseGalleryTagger (through ReadyShotCover), PlayedTile (background), RegionRails (img + CourseImageFallback), HardestSection, ByRegionSection (CourseImageFallback opt-in cssWidth), LatestHolesSection, LatestCoursesSection, course detail hero (GolfClubView background), course page Photos strip (AboutMediaStrip, both imgs), profile hero cover (ProfileCoverBand, fetchpriority=high, not lazy). PhotoFigureCard has no image (retired component). CourseImageFallback's other ~25 callers keep the original URL (opt-in prop absent) — listed for part 2. The course hero is a CSS background, so fetchpriority cannot apply.

## Other
- Search: React Query keyed ['global-search-v2', scope, q, limit, offset], 60 s stale, 10 min gc, keepPreviousData; same return shape.
- Zero state: one `follows` read seeds every suggested row's canonical key before the payload resolves; after useFollowState's 30 s staleTime the rows refetch as before (hook unchanged).
- Pointerdown warm-ups: search glyph (chunk + zero state), + composer button, Courses tab. There is no Profile tab in the bottom nav; Profile is warmed by the idle preloader only. GlobalBottomNavigation.tsx and routes/chunkLoaders.ts (comment) were touched for this, outside the listed scope.
- index.html: Supabase preconnect + dns-prefetch added; duplicate Stream customer pair removed.

## Not run
Device checks (cold launch timing, first-tap warmth, search typing feel, image sharpness at DPR 3) — not run; need Ben's phone.

## Amendment 1 (images)
- `src/utils/imageSrc.ts`: every transformed URL is `/cdn-cgi/image/width=<w>,format=auto,quality=80,onerror=redirect/<path><search>` (imageSrc, postImageProps, sizedImageSrc).
- Transformable hosts (`TRANSFORMABLE_HOSTS`): `media.clbhouz.co.uk`, `courses.clbhouz.co.uk`. All other hosts, blob:, data:, Cloudflare Stream and existing /cdn-cgi/ URLs pass through.
  - media: `https://media.clbhouz.co.uk/cdn-cgi/image/width=480,format=auto,quality=80,onerror=redirect/u/shot.jpg`
  - courses: `https://courses.clbhouz.co.uk/cdn-cgi/image/width=480,format=auto,quality=80,onerror=redirect/c/old-course.jpg?v=2`
- Test 6 (`speed93.test.ts`, authorised by the amendment): media assertion now expects the onerror=redirect form; added a courses.clbhouz.co.uk transform and an unrelated-host passthrough assertion inside the same test; ReadyShotCover check kept. Test count unchanged.
- Other tests asserting the old string: none (searched all tests for cdn-cgi / format=auto / quality=80 / both hosts; the 6 files naming either host passed, 99/99). No approval list needed.
- Four sequential JSON shards: 2,897/261, 2,809/261, 2,890/261, 3,124/258 = 11,720 / 1,041, 0 failures. Equal to the post-Brief 93 total; no delta.
