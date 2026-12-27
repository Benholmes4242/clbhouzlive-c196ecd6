# Security and messaging — report 21: separate member image audit

27 December 2026. Read-only repository/history audit and Ben's supplied live-body/status evidence. No SQL, source/test edit, deployment, status promotion, replay or selection change.

## Close the editorial image concern entirely

Ben confirms live Watch primary media is derived_format clip/video and processing_status complete, never image. Clip and Video also exclude images by format. The image ready/complete split therefore affects none of the three editorial picks. Report 20's conditional Watch concern is closed, not carried into selector work.

Ben's all-time image counts supersede the earlier suggestion that there were no complete image rows: complete 407 (31 August 2025–22 April 2026), pending 567 (22 April–22 December 2026), ready 185 (from 19 July 2026). Total 1,159; 752 are not complete, 64.9%. This status distribution is not itself a count of invisible images or affected members.

## App and edge answer, separated from database answer

The requested frontend paths do not filter image rows on processing_status. This is code-level evidence, not a live signed-in visibility check:

| Surface | Read/mapping path | Image-status finding |
| --- | --- | --- |
| Clubhouse ranked feed | useSuggestedFeed.ts:29 calls get_suggested_feed_v3; :54 maps/groups returned rows | No frontend status filter. feedMapper.ts:55–85 sets processing only for videos without duration; images retain media_url |
| Clubhouse own-post insert | useOwnFeedPosts.ts:45–74 calls get_own_feed_posts, get_profile_posts/get_review_post and the same mapper | No frontend image-status filter; server eligibility still needs Ben's body checks |
| Profile gallery/grid and feed | PostsTabContent.tsx:130, :649 uses useProfilePosts and ProfilePostsGrid; useProfilePosts.ts:75–89 calls get_profile_posts | No frontend image-status filter. Grid maps supplied posts/media; grouping filters identity/deduplication and optional orientation only (feedMapper.ts:205–239) |
| Direct post/detail fullscreen | publishedPostViewer.ts:10–59 reads published posts plus nested post_media without selecting/filtering processing_status; :96–108 maps every media row; activityPostMapper.ts:48–79 | Images pass their URL through; only videos use the duration readiness proxy. PostDeepLinkPage.tsx:109–110 checks source presence, not image status |
| Composer and edit additions | postUploadController.ts:137–149 writes completed upload and ready processing for both formats; image paths :166, :226; StageComposer.tsx:781–805 handles media identity/removal/order | No image complete-only selection. Final publication calls finalize_post_v2 at postUploadController.ts:392, whose deployed body remains a database-owned gate, not proof of an image filter here |
| Course/hole own-media source picker | holePhotoData.ts:91–104 reads both formats | Explicitly exempts non-video rows from processing checks; images pass regardless of processing_status |

Global non-test app search finds processing_status readers only in holePhotoData and confirmedStreamDuration; the latter is video duration resolution. Other occurrences are writes or generated types. A missing field cannot be tested by the frontend mappers that do not receive it.

In edge source, processing_status comparisons found in this audit are not image visibility selectors. process-image writes skipped/processing/complete/failed for optional image-edit processing; cloudflare-stream-webhook writes complete/failed to matching *video* rows. Neither is a complete-only image read gate. Metadata backfill writes metadata, not status. The named stuck-post sweep implementation is absent from this checkout and is not judged by its label.

This does **not** establish that images are visible through every live database path. Ben's sweep must cover get_suggested_feed_v3, get_own_feed_posts, get_profile_posts, get_review_post, finalize_post_v2 and any policies/views/helpers they use. Direct nested post_media reads can also be restricted by live RLS. A status comparison must be read with its media-type branch: a video-only complete gate is not an image fault.

No live member image loss has been established here; do not yet call the whole status discrepancy cosmetic. If Ben finds a current image complete-only gate, quantify that path's excluded eligible rows and prioritise the confirmed member-facing defect separately. Until then no new repair is authorised.

## What changed on 22 April: exact saved mechanism

The saved 22 April 2026 migration 20260422195345_b06efd71-1bb4-439d-bc63-79d1360f2c32.sql has a **one-time image backfill** at lines 34–42. It marks image rows complete where upload_status is completed, status is pending/skipped and a media URL exists, preserving an existing processed_at or stamping the run time. It creates no ongoing image-completion trigger for future uploads. The same migration adds derived_format and complete-gated video/clip reads.

Git records its addition in 59a92ad1a6 at 19:54:06 UTC on 22 April; 2d780d09bc at 19:55:51 UTC is the “Fixed phase 4 migration audit” merge carrying it and the positive-duration video webhook change. These are saved repository timestamps, not independent proof of production deployment or execution time.

This one-time backfill provides a direct explanation for an apparent created_at boundary: images already present when it ran could become complete; later older-pipeline images continued to inherit the historical pending default because their insert omitted status and unedited images were never queued for edit processing. The boundary does **not** require an image writer to have stopped functioning on that day.

The three April uploader commits found for that day—874124fcdb (08:17:15), dc9c4e050a (08:18:07), 5dfb81fdef (08:18:35)—add video duration_ms and retry metadata measurement, not image status transitions. imageProcessing.ts has no later saved changes after January in the inspected history. Thus the evidence supports a one-off backfill followed by unchanged omission, not a demonstrated newly introduced April image-write regression. Actual cohort attribution still needs Ben's live function/trigger evidence.

The composer ready write appears in saved commit 5944cc2d89 on 10 July 2026, 18:42:08 UTC. Ben's observed ready-image cohort begins 19 July. Do not equate source introduction with first deployment or first row.

## Watch semantics and unchanged work

Ben's supplied live-body analysis confirms Watch is personalised: for_you, played_courses, follows and trending; played uses the passed member id against user_course_activity, follows uses user_follows, with no auth.uid comparison. Authenticated-only member ownership remains required, subject to invocation-conditioned retirement after wrapper switch.

The new service-role-only editorial selector has no member id, mood arguments, played/follows CTEs or trending ordering. Preserve the wrapper's current no-argument for_you outcome: unpersonalised candidates ordered by the recency-weighted score, alongside the already-required public-author/public-post checks. No sessionless exception or private candidate is introduced. Wrapper switch and verification precede thirteen member repairs; msg_can_act_as is reused, not copied.

All holds remain unchanged: >=3 floor proposal unapproved; threshold/window/course/video decisions with Ben; statement 25; 24a; 23a dependency/drop; service-role-only Clip/Video; all-three visibility checks; two-body Vault pass and separate 29-cron brief; validate-prediction-field-status first; key scheme with Ben; 88 unnamed entries untouched; 03:26 expired-only refresh agreed not implemented; carry-through after calibration; bounded worker its own brief; statement 5 → nightly switch → statement 6.

No test run or inventory change for this documentation response. Last full-suite result: bunx vitest run --maxWorkers=2, 16,882 tests / 1,249 files passed, zero failed. All existing tests unchanged.