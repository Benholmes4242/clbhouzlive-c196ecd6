# Security and messaging — report 25: measured shortlist image impact

27 December 2026, 08:16 UTC. Figures and live-data conclusions supplied by Ben; no SQL or database read performed here.

## Impact-number hold closed

Ben reports 42 image posts at courses on members' want-to-play shortlists: 22 currently returned, 20 excluded, and 8 affected members. The 20 are excluded by media eligibility, not established moderation-hidden posts. The supplied measurement is recorded as branch-specific impact, not independently verified browser behaviour or a new global-image count. The global 752 pending/ready images remain a different denominator.

The earlier “clips and videos only since written” statement is withdrawn. Already-complete backfilled or edited images can qualify, and Ben's data confirms 22 do. Do not numerically attribute the 22 between backfill and editing without a breakdown.

## Trend, with two limits

Ordinary unedited uploads do not automatically reach complete, so additional otherwise-eligible images can join the excluded cohort. This is a continuing eligibility defect, not necessarily a fixed backlog of 20.

However, the visible 22 is not provably a permanently closed set: the accepted source evidence includes successful optional image edits writing complete. Images also depend on changing shortlist, publication and selection eligibility. Likewise, “22 of 80 within six months” is a supplied projection, not a verified forecast: no measured posting-rate/time-series basis accompanies it. Record the risk of worsening coverage, not a guaranteed numerator or trajectory. Eight is today's measured affected-member count; the potential audience can grow as eligible images and shortlist coverage change, not a verified future minimum.

## Moderation and recommendation remain held

Ben accepts the source-side audit: pending is image-edit processing; moderation uses separate post controls. This closes the source-audit question, not live-database clearance. Ben is obtaining every non-internal post_media trigger and every policy on that table. Their clean results would remove that particular blocker, not themselves approve a backfill or prove all upload/source/edit prerequisites.

Recommendation unchanged and unapproved: complete for usable image uploads, reviewed existing-image backfill, and no change to video's ready/complete distinction or positive-duration webhook gate. Preserve publication, moderation and audience controls and do not promote unfinished edits or unusable sources. No status, filter, writer or row changed.

## Repair specification and unchanged dependencies

The verified-session check precedes the whole get_user_course_anchored_content function, covering user_course_activity and course_shortlists. Null subject means caller; supplied mismatches are refused; compatibility and canonical actor resolution stay unchanged. This is the recorded repair specification, not an executed repair.

No status promotion, backfill, filter change, grants or drops are approved. Floor >= 3, threshold, window, course gate and video-slot choice remain with Ben. Keep the 2 service-role-only / 7 authenticated-only / 3 v1-candidate split, with no drop from source absence.

Still open: live post_media trigger/policy evidence; statement 25 cache constraints/indexes/triggers; 24a Watch invocation evidence; 23a metadata dependency check and separate drop/verification; selector → wrapper switch/verification → member repairs including shortlists; grants split; public-content visibility on all three picks; msg_can_act_as reuse; two-body Vault scope and separate 29-cron brief; validate-prediction-field-status first in rotation planning; key scheme with Ben; 88 unnamed Vault rows untouched pending all creators; agreed-not-implemented 03:26 refresh; post_id carry-through after calibration; separate bounded-worker brief; statement 5 → nightly switch → statement 6.

## Checks and files

Changed this report, roadmap and memory ledger/index. No app/test edit, file deletion, SQL, migration, deployment, schedule, grant, drop, credential or media-row action. No tests started for this documentation request; inventory delta zero.

The separately running Brief 258 full suite finished successfully: bunx vitest run --maxWorkers=2, 1,250 files passed, 16,887 tests passed, zero failures; 603.51 seconds, start 08:06:58 UTC. Baseline 16,882 / 1,249 plus five brief258 tests in one file, no removals, reconciles exactly. Database guard refused 1,861 requests and one realtime connection across 139 files. Its verification report and task status are updated separately; no new app verification or browser check was performed here.