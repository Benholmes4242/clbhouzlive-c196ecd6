# Brief 79B — Full-screen viewer: full-bleed media on every entry, two-line author row

## Result

The four sequential shards passed: **11,522 executed / 1,027 files, 11,522 passed, 0 failed, 0 skipped.**
Reconciles against the accepted 79A total **11,506 / 1,026** as +16 tests in one new file, zero removed.

## Sequential full-suite run

Each shard used `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79b/shardN.json`, foreground, sequentially.

| Shard | Executed | Passed | Failed | Skipped | Files |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 2,833 | 2,833 | 0 | 0 | 257 |
| 2 | 2,736 | 2,736 | 0 | 0 | 257 |
| 3 | 2,869 | 2,869 | 0 | 0 | 257 |
| 4 | 3,084 | 3,084 | 0 | 0 | 256 |
| Total | 11,522 | 11,522 | 0 | 0 | 1,027 |

## Per-file reconciliation (79A format)

Accepted 79A **11,506 / 1,026** → 79B **11,522 / 1,027**. Added 16, removed 0.

| File | Before | Added | Removed | After |
| --- | ---: | ---: | ---: | ---: |
| `src/test/fullscreenViewer79B.test.tsx` | 0 | 16 | 0 | 16 |

Every other file is unchanged in count. The 79A baseline already includes the six Stage 5
cases in `coursesRecentlyPlayed79A.test.tsx` (45), which is unchanged here. The eight files
edited under the brief keep their counts:
`aboutStripViewerFit` 4, `fsNotch1` 6, `fullscreenViewerFollow` 8, `fullscreenViewerRedesign` 10,
`fullscreenViewerStack` 15, `memberShotGalleryLayout` 9, `viewerFixes` 12, `galleryControls` 9.
Unchanged files: 1,018. New file: 1. Total files 1,026 → 1,027.

## Approved test edits outside the brief's authorised list

`src/test/galleryControls.test.tsx` (approved by the user before this run; assertion text only,
case counts unchanged):
1. `the member-line avatar is the 32px squircle with the hairline ring` renamed to
   `... the 30px squircle ...`; `expect(squircle.style.width).toBe('32px')` → `toBe('30px')`.
2. `expect(who.querySelector('.fs-time')?.textContent).toBe('· 14 Jan 2026')` →
   `toBe('14 Jan 2026')` (the date now begins author-line two with no leading middot).

## Entry-point audit

Full-bleed is universal by construction: `usesGalleryLayout()` in `src/lib/media/galleryLayout.ts`
returns `true` for every open, so `resolveViewerRect`, `FeedSlide`'s gallery slide +
`course-gallery-media-gradient`, and `FullscreenNotchScrim` all take the gallery MEDIA path on
every entry. Chrome is unchanged (`courseGallery` → `CourseGalleryChrome`, everything else →
`ImmersiveFullscreenChrome`). The two-line author row lives in the shared
`FullscreenBottomStack` member line and `CourseGalleryChrome`, so it renders on every open.

| Entry | File(s) | openedFrom | Full-bleed | Author row |
| --- | --- | --- | --- | --- |
| Courses top rail | `components/courses/browse/LatestCoursesSection.tsx` | courses-latest-courses | yes | yes |
| Courses rails below | `components/courses/browse/LatestHolesSection.tsx` | courses-latest-holes | yes | yes |
| Courses tile sheet | `components/courses/browse/tilePhotoViewer.ts` | courses-whats-played | yes | yes |
| Courses Latest reviews | `components/courses/ReviewRailSlot.tsx` | courses-latest-reviews | yes | yes |
| Course detail Media tab | `components/course-media-tab/hooks/useCourseGallery.ts`, `ShotTagCard.tsx` | course-media | yes | yes |
| Course detail Reviews | `components/courses/course-detail/CourseReviewsTab.tsx` | course-reviews | yes | yes |
| Course detail about strip | `components/courses/course-detail/AboutMediaStrip.tsx` | about-strip | yes | yes |
| Course detail Moments | `components/courses/phase5/CourseMoments.tsx` | (store `.open()`, none) | yes | yes |
| Course detail Your moments | `components/courses/course-detail/you/YourMomentsSection.tsx` | (store `.open()`, none) | yes | yes |
| Clubhouse feed | `components/feed/FeedCard.tsx`, `components/feed/CardFeed.tsx` | clubhouse | yes | yes |
| Posts tab | `components/posts-tab/LightCardFeed.tsx` | posts-tab | yes | yes |
| Explore | `components/explore-tab-new/ExploreTabContent.tsx`, `features/explore-magazine/watch/CreatorsRow.tsx` | course-media / explore-people | yes | yes |
| Search | `features/search-v2` | — | n/a — search navigates and never opens the viewer | n/a |
| Profile posts | `components/posts-tab/PostsTabContent.tsx` → `LightCardFeed.tsx` | posts-tab | yes | yes |
| Profile videos | `features/creator/ProfileVideosTab.tsx` | profile-videos | yes | yes |
| Profile round videos | `features/creator/ProfileRoundVideos.tsx` | profile-round-videos | yes | yes |
| Notifications | `features/activity-v2/components/FeaturedMomentCard.tsx` → `/post/:id` → `pages/PostDeepLinkPage.tsx` | post-deep-link | yes | yes |
| Post deep link | `pages/PostDeepLinkPage.tsx` | post-deep-link | yes | yes |
| Watch | `features/watch-v2/components/HubVideoRow.tsx`, `HubClipsRow.tsx` | watch | yes | yes |
| Amateur Watch | `features/explore-magazine/ExploreMagazine.tsx`, `watch/WatchFeaturedRail.tsx`, `watch/WatchLead.tsx`, `watch/openVideoList.ts`, `watch/WatchFeed.tsx`, `features/amateur/AmateurMediaBlock.tsx` | amateur-watch | yes | yes |
| Magazine | `features/explore-magazine/ExploreMagazine.tsx` | amateur-magazine | yes | yes |
| Moments | `features/explore-magazine/ExploreMagazine.tsx`, `watch/WatchFeed.tsx` | amateur-moments | yes | yes |
| Clips | `features/explore-magazine/ExploreMagazine.tsx`, `watch/WatchFeed.tsx`, `features/amateur/AmateurMediaBlock.tsx` | amateur-clips | yes | yes |
| Loop card | `components/loop-tab/LoopCard.tsx` | (store `.open()`, none) | yes | yes |
| Review sheet media grid | `components/posts/ReviewBottomSheet.tsx` | review-sheet | yes (runtime-verified) | yes (runtime-verified) |

Shared card `components/feed-cards/FeedCard.tsx` receives `openedFrom` as a prop and opens
through `openWithOrigin`, so it inherits the same universal path.

## Runtime verification

Checked in the preview at 390×844 (device scale 2) with Playwright, signed out:
- Courses → Latest reviews → review with photos → media-grid tap (openedFrom `review-sheet`):
  `.course-gallery-slide` present, `.course-gallery-media-gradient` present,
  `[data-fullscreen-notch-scrim]` absent, `[data-fullscreen-member]` present;
  the photo rect (468×1109 at −79,−132) covers the whole 390×844 viewport edge to edge.
  Author row read "Dirk Delfortrie" + PRO on line 1; "2d · Follow" + the `REVIEW ›` pill on line 2.
  Screenshot: `79b_courses_review.png` (attached).

Not checkable in this sandbox: the Clubhouse feed and profile entries. `/`, `/clubhouse` and
`/profile/:username` all redirect to `/auth` when signed out, and `lovable auth-session` refuses
to mint a session because this project's Supabase backend is user-managed (no credentials were
requested). Those entries are covered by the source audit above and by
`fullscreenViewer79B.test.tsx`, which pins the full-viewport rect, gradient, absent notch scrim
and two-line author row for clubhouse, profile and Courses opens.

## Files changed

Implementation: `src/lib/media/galleryLayout.ts`, `src/components/feed/FeedSlide.tsx`,
`src/components/feed/FullscreenNotchScrim.tsx`, `src/components/fullscreen-feed/FullscreenBottomStack.tsx`,
`ImmersiveFullscreenChrome.tsx`, `CourseGalleryChrome.tsx`, `fullscreenCanon.tsx`,
`course-gallery.css`, `fullscreen-stack.css`, `src/index.css`.
Tests: new `src/test/fullscreenViewer79B.test.tsx`; authorised edits in `viewerFixes`, `fsNotch1`,
`memberShotGalleryLayout`, `aboutStripViewerFit`, `fullscreenViewerStack`, `fullscreenViewerRedesign`,
`fullscreenViewerFollow`; approved assertion edits in `galleryControls`.

No SQL, no migrations, `feed_config` untouched, `round_pool_cap` unchanged.
