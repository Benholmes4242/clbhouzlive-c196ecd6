# Weekly editorial retirement and image completion — 28 December 2026

## Ruling and scope

Weekly Watch/Clip/Video picks retired, not paused. Selector, wrapper switch, weekly visibility filter, calibration, editorial review-gate change and video-slot work cancelled. No replacement built. get_watch_of_the_week leaves the thirteen-reader repair work; get_user_course_anchored_content retains its whole-function activity/shortlist gate. Ben-run job 53 unschedule, wrapper drop and PUBLIC/anon revokes with authenticated retained have not been confirmed executed in this conversation. No SQL or migration executed or committed; no edge function or video-path edit.

## Application edits

postUploadController.ts: completed images now insert processing_status complete; video default stays ready. Covers both ordinary R2 image uploads and remote draft images.
uploadPipeline.ts: image-only complete patch on successful normal, restored and retry writes (update or insert). For videos the patch is empty, preserving the existing default and webhook path. Failed-image handling unchanged. No request sent to a real upload destination by tests.

## Compatibility answer

src/lib/buildFreshness.ts:14–18,52–57,68–86,94–100 detects a different build on resume, throttled 30 minutes, with session dismissal. UpdateReadyBar.tsx:10–12,46–49,62–76 offers Update and Later. Source search found no mandatory minimum-supported-version gate. No external native wrapper setting verified. ErrorBoundary's broken-chunk recovery is not a supported-version cutoff.

Dropping based on no app caller or zero retained calls alone is unjustified. An enforced minimum at/after the redesign would give a hard compatibility cutoff only if all distributions and already-running clients are covered. Otherwise version-tagged active-client telemetry and complete retained RPC request logs can justify an explicit bounded grace policy approved by Ben; they cannot prove a dormant/offline client never returns. No such live evidence obtained here; keep authenticated retention pending that decision.

## Refresher carry-through

Repository receiver generate-course-mood-blurb/index.ts:13,115–144,223–250 confines non-null post context/cache identity to the three retired moods. Course/member paths at 251–293 always store post_id null. The current course/member implementation therefore needs no post_id carry-through. No receiver or AI changes in this request; obsolete editorial branches remain in the repository receiver, not new app consumers. Statement 25 remains relevant to any later cache change. Single-body Vault pass covers refresh_expired_course_mood_blurbs only; the 29 cron commands remain separate.

## Checks and counts

Focused command: bunx vitest run src/test/imageCompletion28Dec.test.ts src/test/cb71ImageUploadName.test.ts src/test/postUploadCoverCorrections.test.tsx src/test/reviewUploadProgress.test.tsx --maxWorkers=2
34 passed / four files; database guard refused zero requests and zero realtime connections.

New cases in imageCompletion28Dec.test.ts:
- writes complete after a successful ordinary image upload
- writes complete for an already-uploaded draft image without uploading it again
- leaves video processing at ready, not complete
- does not create a complete media row when image upload fails
No existing test edited, deleted, renamed or rewritten.

Last full-suite baseline: 16,936 tests / 1,253 files / zero failures (Brief 262). Expected new inventory: 16,940 / 1,254, delta exactly these four cases/one file. Full-suite verification pending; four sequential shards, each recorded and committed before the next starts.

Platform typecheck after application edits: build OK, 10:19:29 UTC. Touched-file eslint has 32 errors / zero warnings, identical to HEAD's 4 post controller + 28 legacy pipeline errors; new test lint clean. A prefer-const finding in the new test was corrected without changing an assertion, then focused tests rerun 34/34. No browser check, live composer upload, live authenticated shortlist read or physical-device test performed; change exercised through mocked upload writes.

## Still open

Ben executes and reports the approved image backfill supplied in chat; 752 is his confirmed global pending/ready cohort, not a new impact count. No guard disabled, no upload_status repaired, videos excluded.
Ben confirms weekly retirement steps/grants and metadata 23a dependency/drop. Thirteen repairs, seven authenticated member grants/three v1 candidates, msg_can_act_as reuse, statement25, one-body Vault pass, prediction validator first, key scheme, 88 unnamed rows, agreed-not-live03:26 refresh, separate bounded worker and statement5→nightly switch→statement6 retain their existing gates. No statements inferred complete.


## 11:03 UTC ruling supersedes earlier pending items

Ben confirmed job 53 removed, wrapper dropped with remaining zero, and all three pick functions retain postgres/authenticated/service_role only (PUBLIC absent, anon false, authenticated true). Retirement is closed on his live evidence. Carry-through repair is struck entirely. Backfill uses derived_format, not the unverified media_type column; SQL is provided only in chat and never executed here. Affected count must be 752 or stop. See corrections-and-cron-receivers.md for the isolated test result and source-only authentication audit.
