# Security and messaging — report 20

27 December 2026, Ben's 07:40 UTC response. Documentation only; counts and cohort interpretation below are supplied evidence, not independently queried here.

07:45 UTC update: report 21 closes the conditional Watch image concern completely—its live media filter excludes images—and records the all-time vocabulary and separate member image audit. All-time complete image rows exist; earlier zero-complete framing is superseded.

## Pending media: legacy cleanup, not an incident

Ben reports no pending row younger than 24 hours. Pending images: 361 rows, oldest 28 September, newest 22 December. Pending clips: 44 rows, oldest 10 October, newest 15 December. These counts have a different scope from the earlier 90-day published-media counts and must not be silently treated as the same cohort.

Combined with the traced older pipeline's omitted processing-status writes for unedited images, Ben classifies these as stranded legacy rows, not a draining queue or a current processing incident. Record possible cleanup as non-urgent report-only work, not a fix task. No status promotion, replay, deletion or sweep change is authorised. Age alone does not identify every row's writer; the supplied interpretation is not represented as an independently verified per-row attribution.

Ben also reports 101 complete clip rows, newest 25 December, and all eleven videos complete. This is evidence that completion is occurring, not evidence that the retired pending rows need to be made complete. The old greater-than-ten like floor still prevents editorial picks.

## Image status concern: Watch only, pending its body

Narrow report 19's concern precisely: the saved Clip and Video selectors filter derived_format to clip/video and processing_status complete. An image marked ready cannot enter either format, so the image ready/complete split does not block those two picks.

Whether get_watch_of_the_week reads image media, and whether it requires complete, remains unconfirmed. Ben is obtaining its full guarded body and all-time status vocabulary. Only if those reads establish both an image branch and complete-only eligibility can the reported absence of complete image rows be called an independent image-selection blocker. No assumption or change before that evidence arrives. Receiver investigation remains stood down.

## Calibration and product decisions remain held

The proposed floor is now explicitly like_count >= 3: three likes qualifies. This is a proposal awaiting Ben's ruling, not approval. Threshold, window and course gate remain exactly as they are. The accepted statistical correction stands: 47/670 is seven percent, not top-one-percent rarity; the supplied 99th percentile is six.

Ben's response rejects shipping a video slot as a weekly fixture at the present volume. Do not repeat report 19's recommendation as the default. Hold the product decision between withholding the video slot and combining video with the clip pick; neither is authorised. Do not widen to 30 days, merge, remove or build an empty-state fixture here. The supplied “roughly three weeks in four empty” is a product estimate, not a measured weekly intersection.

The course gate's original purpose remains unknown; no rationale is invented. Its proposed removal remains for Ben to decide.

## Sweep and unchanged sequence

The admin label is not evidence of what sweep_orphaned_processing_posts does. Its guarded deployed body may be read later; no current incident or urgent repair is inferred. The missing implementation in this checkout is already reported, not a mandate to recreate it.

All holds remain: statement 25 constraints/indexes/triggers; 24a Watch invocation evidence; 23a metadata-wrapper dependency check and conditional drop; selector → wrapper switch/verification → thirteen repairs; service-role-only Clip/Video; public visibility checks on all three picks; reuse msg_can_act_as; two-body Vault pass with 29 cron commands separately; validate-prediction-field-status first in rotation readiness; key scheme with Ben; 88 unnamed Vault entries untouched pending every creator; daily expired-only 03:26 refresh agreed but not implemented; post_id carry-through after calibration; bounded worker pacing its own brief; statement 5 → nightly switch → statement 6.

No application or test changes, SQL, migrations, deployment, schedule change, receiver call or media-row repair. No tests run for this documentation response; no inventory change. Last full-suite result remains bunx vitest run --maxWorkers=2: 16,882 tests / 1,249 files passed, zero failed, with the prior +5/+1 entirely brief257.test.tsx.