# Security and messaging — report 24: shortlist images and moderation check

27 December 2026, 08:09 UTC. Ben's supplied full-body finding is evidence supplied by Ben, not a database query performed here. Documentation and read-only source audit only.

## Confirmed intersection and repair scope

The supplied body places the complete-only media gate above both source branches. Played selects clips/videos; want_to_play deliberately also accepts images. Pending/ready images cannot pass that latter branch. This closes report 23's intersection hold; it does not reopen the image concern for the other twelve functions.

Do not convert “never shown an image” into a verified universal historical claim: previously complete images, including backfilled or edited images, can pass the status gate if otherwise eligible. The supplied predicate proves exclusion of non-complete images, not absence of every past image result or actual member rail invocation.

The real impact remains with Ben: otherwise-eligible published posts whose selected primary media is an image at a course on a member's want-to-play shortlist, plus distinct affected members. The global 752 pending/ready images are not that count. No current app/edge caller was found in the earlier source audit; source absence neither proves historical absence nor permits dropping the function.

Extend the existing member repair specification to course_shortlists as well as user_course_activity. Verify the session before any function branch reads either source. A null subject means the caller; a supplied different subject is refused using the settled error shape. Preserve the compatible parameter/signature under the supported-build rule. Do not guard only one CTE. The existing actor checks reuse msg_can_act_as and existing visibility/sample rules remain unchanged.

## Moderation check — saved source result, not live clearance

No saved app/edge path found uses post_media.processing_status = pending as an image moderation or deliberate withholding state.

| Evidence | Meaning |
| --- | --- |
| Saved January migration 20260112145353, lines 4, 10, 15–17 | Pending was the default for image-edit processing, with an unfinished-processing index; not a moderation label. |
| src/services/imageProcessing.ts:35–49, 125–139, 153–179 | Images are queued for filters, overlays, rotation or crop; unedited images are not queued; skipped is an edit-processing result. |
| supabase/functions/process-image/index.ts:115–150, 170–244, 321–356 | No edits returns skipped; edited media progresses through processing to complete or failed. Processing failures are not moderation decisions. |
| src/features/post-v2/lib/postUploadController.ts:137–149 | Shared media insert writes completed upload and ready processing status. |
| supabase/functions/secure-admin-operations/index.ts:507–550 | Hide/unhide writes posts.moderation_hidden and related moderation metadata, not pending media status. |
| src/features/admin/hooks/useModerationQueue.ts:122–128 | The moderation queue reads auto_hidden and moderation_hidden on posts. |
| supabase/functions/_shared/mediaAccess.ts:15–27 | Non-owner access requires published, not moderation_hidden, plus audience/relationship checks. The owner has a deliberate separate exception. |
| Saved July migration 20260701093445, lines 16–52 | Post-level hiding changes posts.status to moderation_hidden and restores its previous status when unhidden; it does not use media pending. |

Search covered processing_status across executable src and edge code (generated types and tests excluded), all saved migration occurrences, and the named moderation paths. This is positive evidence of separate controls in saved source, not proof of every deployed database function, trigger or policy. No SQL was run. Live database writers/policies and publication gates still need Ben's confirmation before any backfill recommendation can become approval.

## Normalisation remains a proposal

Ben's supplied recommendation is image uploads writing complete and a reviewed backfill of pending/ready images, with video positive-duration completion unchanged. Nothing is approved. Do not promote all 752 rows solely because no moderation use was found in source. Any later approved repair must preserve post publication, hidden-state and audience controls, establish image upload/source validity and unfinished-edit handling, and check all writer values against live constraints before introducing a changed write. No helper, generated column, writer, filter or backfill was implemented.

## Unchanged sequence and holds

Keep the 2 service-role editorial / 7 authenticated member / 3 v1 candidates split. No drop from source absence; current pg_proc evidence wins. Floor >= 3, threshold, window, course gate and video-slot decision remain unapproved.

Still open: branch-specific image/member impact and live moderation confirmation; statement 25 cache constraints/indexes/triggers; 24a invocation evidence; 23a metadata dependency check and separate drop/verification; selector then wrapper switch/verification then member repairs, now including course_shortlists; grants and all-three-pick visibility; msg_can_act_as reuse; two-body Vault pass, 29 cron commands separately; validate-prediction-field-status first in rotation planning; key scheme with Ben; 88 unnamed Vault rows untouched pending every creator; daily 03:26 refresh agreed but not implemented; post_id carry-through after calibration; bounded worker in its own brief; statement 5 then nightly switch then statement 6.

## Checks and changed files

Changed this report, roadmap and memory ledger/index only. No app/test edit, file deletion, SQL, migration, deployment, grant, media-row action, schedule or credential change. Tests were not started for this documentation request; inventory delta zero. Last verified full suite is 16,882 tests / 1,249 files / zero failures. The separately started Brief 258 full suite remains running, expected 16,887 / 1,250, not a verified result. The observability build-errors log is absent this turn; no app source changed.