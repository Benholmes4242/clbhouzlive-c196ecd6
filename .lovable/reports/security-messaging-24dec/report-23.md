# Security and messaging — report 23: format closure and three-way grants

27 December 2026, 08:00 UTC ruling. Ben's supplied live-catalogue and predicate findings are recorded as supplied evidence; no database query was run here. Documentation only.

## Image concern closed for twelve functions

Ben's complete predicate findings establish video/clip-only scope for these twelve:

| Scope | Functions |
| --- | --- |
| Clip only | get_clip_of_the_week, get_watch_shorts, get_watch_shorts_v2 |
| Video only | get_long_form_videos, get_long_form_videos_v2, get_video_of_the_week |
| Clip and video | get_watch_hub_counts, get_watch_mixed_grid, get_watch_mixed_grid_v2, get_watch_most_loved_this_week, get_watch_of_the_week, get_continue_watching |

Strike image-processing-status concerns from all twelve. The earlier null-format concern for get_continue_watching is closed by this supplied format evidence. The three editorial picks remain entirely free of the image question. This closes media-type scope, not their separate grants, caller-ownership or public-content issues.

## One held exception — get_user_course_anchored_content

Ben reports a PUBLIC grant, an image-inclusive derived_format occurrence and a complete-only status occurrence. The predicate extraction concatenates separate branches. It does **not** yet prove those predicates constrain the same image rows.

Hold the visibility conclusion and any repair for the guarded full body Ben is obtaining. Read the media branches, joins and eligibility together before claiming exclusion. No current app/edge caller was found in this turn's src/functions search, so a specific current member rail must not be invented from the function's name. Ben's authenticated-audience ruling is recorded independently of that source-search result.

The 752 pending/ready images are a global status cohort, **not** an established count missing from this function or a member surface. Even if the full body proves an image complete-only gate, quantify only rows otherwise eligible for that branch and establish the actual caller before reporting member impact. No missing-image incident or status promotion is authorised by this excerpt.

## Accepted completion wording

Ordinary unedited uploads have no automatic completion path. Optional edited images can go processing → complete/failed. The April boundary is where a one-time backfill stopped, not a demonstrated broken ordinary-upload writer. Complete images can include the backfill and successful optional edits; the supplied evidence does not split those contributions numerically. Keep July saved-source and first-observed-row dates separate. No cleanup, replay or completion-state rewrite is approved.

## Explicit grants split — twelve PUBLIC-granted functions

| Class | Functions | Ruled destination |
| --- | --- | --- |
| Editorial | get_clip_of_the_week, get_video_of_the_week | service_role only; wrapper callers, no current app caller |
| Member | get_long_form_videos_v2, get_watch_mixed_grid_v2, get_watch_shorts_v2, get_watch_hub_counts, get_watch_most_loved_this_week, get_user_course_anchored_content, get_watch_of_the_week | authenticated only; member Watch after repair unless its separately ruled retirement evidence permits drop |
| v1 retirement candidates | get_long_form_videos, get_watch_mixed_grid, get_watch_shorts | demonstrably no invocation permits drop after dependency checks; inconclusive history means authenticated-only retention for one release cycle, then drop under the ruled sequence |

This is 2 + 7 + 3 = 12, not twelve additions to the previous picks inventory or twelve extra member repairs. The separate new Watch editorial selector remains service_role-only. Authenticated guests use their own identity; no anon compatibility grant. Grants do not replace the required session/actor/visibility enforcement.

Current source uses v2 only for all three pairs; the 20 July saved switches are documented in report 22. They do not establish older-build absence. Do not drop v1 from source search alone. Preserve exact signatures for retained builds and do not treat the inconclusive-evidence one-release rule as indefinite retention. No new function body or SQL is written in this report.

Every revoke uses `from public, anon, authenticated`, in that order, then grants the ruled audience and verifies effective EXECUTE with has_function_privilege for the actual roles and exact signatures. PUBLIC is an ACL pseudo-role, not a role to pass to has_function_privilege; inspect ACLs for PUBLIC. A successful revoke alone is not proof. Check policy/caller dependencies before any separately approved execution. None ran here.

## Correct get_continue_watching now — do not block on history

Ben's current pg_proc evidence establishes that get_continue_watching exists, with prosecdef and an ACL. That is the current authority. Withdraw the report-22 requirement to reconcile existence before proceeding: current existence is settled, not held. Its format scope is clip/video and the earlier supplied grant sweep reports it closed; this does not place it in the twelve PUBLIC-granted functions above or authorise a new grant/drop.

The stale record has a traceable documentary source: the 20 December Core memory lists it under “Dropped by Ben”; the 19 December report instead lists it under “Drop (no caller, no dependant)” as a disposition. These are historical reports/rulings, not a fresh catalogue verification. This turn's history read also finds the earlier six-function drop instructions, not an independently verified present absence. Whether a drop happened and the function was later recreated, a different signature was dropped, or the historical completion record was wrong is not established. Do not choose a cause or hold current work for that history.

Standing evidence rule: when a report and current database evidence disagree, current database evidence wins and the report is corrected. Preserve the dated historical note as a superseded record, never use it to assert today's absence.

## Unchanged decisions and sequencing

The proposed floor >= 3 remains unapproved. Threshold, window, course gate and video-slot product decision remain unchanged. Selector specification stays unpersonalised: no p_user_id/p_mood/played/follows, recency-weighted likes × 1.5 + comments × 3.0 score ordering, clip/video plus complete, settled public-author/public-post checks, service_role only.

Still open: guarded course-anchored body; statement 25 constraints/indexes/triggers; 24a Watch invocation evidence; metadata 23a dependency check and separate drop/verification; selector → wrapper switch/verification → thirteen member repairs and conditional member Watch handling; three-way grants above; visibility on all three picks; reuse msg_can_act_as for viewer/actor; two-body Vault pass with 29 cron commands separately; validate-prediction-field-status first before rotation; key scheme with Ben; 88 unnamed Vault rows untouched pending every creator; agreed-but-unimplemented 03:26 daily expired-only refresh; post_id carry-through after calibration; separate bounded worker brief; statement 5 → nightly switch → statement 6.

## Verification and changes

Changed report-23.md, a dated correction in report-22.md, roadmap.md and memory ledger/index only. Current source search found no course-anchored or continue-watching app/edge call; documentary/history reads identified the stale note. No app/edge or test edit, file deletion, SQL, migration, deployment, grant, schedule, credential or media-row action. No tests run; inventory delta zero. Last verified full suite remains 16,882 tests / 1,249 files / zero failures. All work requiring Ben's body, invocation evidence, constraints or execution remains open rather than reported complete.