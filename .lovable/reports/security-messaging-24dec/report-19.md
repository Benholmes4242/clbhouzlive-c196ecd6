# Security and messaging — report 19

27 December 2026. Read-only investigation and documentation. Live counts are supplied by Ben, not independently queried. No selection, upload or server code is changed.

## All-time funnel closes the receiver question

| Published posts | Count | Maximum likes | Above ten |
| --- | ---: | ---: | ---: |
| 14 days | 91 | 6 | 0 |
| 90 days | 670 | 8 | 0 |
| All time | 1,816 | 9 | 0 |

On this supplied all-time evidence, no retained published post can pass the existing greater-than-ten gate. This answers report 18's all-time caveat. Ben reports the weekly loop has never executed since introduction; there is no receiver failure to pursue. Receiver investigation remains stood down permanently for this issue.

90-day distribution: median 1, 90th percentile 4, 99th percentile 6; 188 posts clear three likes, 47 clear five; 143 are at courses with at least five reviews. Preserve the supplied word “clear” until Ben specifies the exact inclusive or exclusive comparison for a replacement floor.

Arithmetic qualification: 188/670 is 28.1%, 47/670 is 7.0%, and 143/670 is 21.3%. Thus “five is at the 99th percentile” is not supported by these figures (the supplied 99th percentile is six). The marginal counts do not establish intersections, distinct eligible posts by format, or a weekly guarantee. The cited approximately three clips per fortnight without the course gate, versus one with it, remains Ben's estimate rather than an independently verified intersection here.

Three likes is a reasonable calibration proposal on the supplied distribution, not an approved rule. Threshold, comparison operator, 14-day window and course gate remain untouched pending Ben's ruling.

## Product recommendation on the sparse video slot

Prefer the third option: retain the separate video slot and accept its absence when nothing qualifies, rather than broadening a weekly pick to 30 days or merging clips and long-form video. This preserves recency and format identity without promising a winner every week. This is a recommendation for Ben, not a settled product decision or a claim that the current screen already handles it correctly.

Eleven complete video media rows in 90 days do not establish eleven distinct posts or their distribution within 14-day windows. No floor alone can guarantee that slot. Repository search finds no frontend caller of the three named weekly-pick RPCs outside generated types, so no active member-facing slot or its empty behaviour is asserted from those names.

## What the course gate does, and what its purpose cannot prove

The saved Clip and Video definitions use an inner join to a qualified-course set from course_rating_aggregates with review_count at least five (saved migration 20260422195345, lines 618/631 and 673/686). This excludes the entire post before ranking. The result returns the course name and post/media/author details, not an aggregate rating from that set. The gate is therefore a course-level candidate restriction, not a prerequisite for computing the post engagement score.

The source does not state why five reviews was chosen. It may have been intended as a course-confidence condition, but that is not established; do not report it as a rendering requirement or its historical purpose. Ben's original rationale is needed before deciding removal. No SQL has been run and historical definitions are not proof of today's deployed bodies.

## Media readiness: repository writer and reader trace

| Path | Status behaviour | Evidence |
| --- | --- | --- |
| New post composer, images and videos including remote/restored items | Inserts upload_status completed and processing_status ready after upload; video metadata may still await Stream | postUploadController.ts:137–149, 166, 226, 255, 309 |
| Older upload pipeline, fresh/restored/retry inserts | Records completed upload but omits processing_status | uploadPipeline.ts:702–735, 905–924, 1198–1236 |
| Historical column definition | Defaults omitted processing_status to pending; originally described as image-edit processing | saved migration 20260112145353:4, :10; current live default still needs Ben's confirmation |
| Older image edit service, unedited images | Does not queue them and returns without a status update when no edited images exist | imageProcessing.ts:35–49, :125–139 |
| Older image edit service, videos | Writes skipped for the image-edit stage, independently of Stream encoding | imageProcessing.ts:128–134, :172–179 |
| Image server processing | No edits: skipped. Edits: processing, then complete on output write; failed on processing failure | process-image/index.ts:120–150, :321–328, :342–356 |
| Stream webhook | Ignores events other than provider state ready; finds matching video rows by Stream id/URL; writes complete with positive duration, otherwise failed | cloudflare-stream-webhook/index.ts:130–138, :180–235 |
| Client metadata polling | Updates dimensions/duration only, not processing_status | pollStreamMetadata.ts:183–198 |
| Server metadata backfill | Selects missing metadata, writes dimensions/duration/poster/Stream id, not processing_status | backfill-video-metadata/index.ts:189–194, :269–281 |
| Saved Clip/Video selectors | Require processing_status complete, not ready or skipped | saved migration 20260422195345:614–615, :669–670 |

There is no deliberate universal “images use ready, videos use complete” rule in these writers: the new composer sets both ready, image processing can set complete, and Stream encoding later sets video complete. Upload completion, optional image-edit completion and provider encoding are being represented through the same field by different paths.

Two concrete repository risks follow, without proving which produced Ben's rows:

1. Older unedited/restored/retried images can retain an omitted status (historically pending) even with a completed upload; edited images have a separate processing path. A pending image count alone is not proof that image bytes are waiting for a worker.
2. A new composer image marked ready does not satisfy a saved complete-only selector. Metadata polling/backfill cannot by themselves repair a video's stale processing status, even after all metadata exists. The older skipped-video write can also race the webhook's complete write; no such live race is claimed observed.

Do not change the status vocabulary, initialise a new value, replay jobs, alter eligibility or repair rows in this request. Any repair must enumerate all writers and readers and check live constraints first.

## Sweep and live evidence still needed

sweep-orphaned-processing-posts has an admin job label (jobNames.ts:57), but no implementation under supabase/functions in this checkout. The label describes stuck *post* uploads; it does not establish that the deployed sweep drains post_media processing statuses. Neither its deployed body nor current schedule was checked here. It cannot be declared broken or effective from these counts.

Ben's pending-row age evidence should include media type, post id, upload_status, media URL presence, Stream id, duration, processing_error and parent post status alongside age. This separates an unfinished transfer, an old status left on an already-uploaded image, absent encoding metadata and an encoding-ready video with a stale status. For videos, corroborate provider readiness and matching webhook outcomes; for the sweep, supply its guarded deployed body and actual selection rules. No broad retry or cleanup is justified before that distinction.

## Priority and verification

Daily expired-only 03:26 UTC refresh remains agreed, not implemented; post_id carry-through follows calibration; bounded worker pacing is its own brief. All report 18 security dependencies and holds remain unchanged: statement 25; 24a; 23a/drop; selector → wrapper switch/verification → thirteen repairs; service-role-only Clip/Video and all-three public visibility checks; msg_can_act_as; two-body Vault pass and separate 29 cron commands; validate-prediction-field-status first; key scheme with Ben; 88 unnamed Vault entries untouched; statement 5 → nightly switch → statement 6.

No SQL, migration, deployment, schedule change, receiver invocation, status repair, source or test edit. No test added/deleted/renamed/rewritten for this request. Brief 257's separately completed full suite: bunx vitest run --maxWorkers=2; 16,882 tests / 1,249 files passed, zero failed, up five tests/one file from 16,877/1,248 solely through brief257.test.tsx. Its result was saved before this report.