# Security and messaging — report 18

27 December 2026. Documentation only. Evidence below is supplied by Ben's uploaded funnel response, not independently queried here.

## Correction: no candidate reached the receiver

The supplied 14-day funnel contains 92 posts, 91 published and zero with more than ten likes. The `like_count > 10` gate therefore removes every candidate before the course-review and media gates; the format breakdown has no surviving rows. For that reported window, the wrapper loop body never executes, no request is sent and no editorial cache write is expected. Null `why_ai` for a nonexistent pick is correct, not evidence of a receiver defect.

Stand the receiver investigation down. Withdraw the failure/total-impact framing insofar as it implied a failing receiver. This is a quality-floor calibration question for Ben. These recent counts do not establish the all-time maximum or prove that no historical Monday ever produced a candidate.

## Threshold decision held for Ben

Do not change the threshold or scoring. Ben is obtaining maximum likes over 14 days, 90 days and all time; 90-day median, 90th and 99th percentiles; counts clearing three and five likes; and an independent course-review-gate check. The existing ranker is likes × 1.5 plus comments × 3.0, divided by days since posting. Retaining a quality floor is agreed; its new value awaits the distribution and Ben's ruling. `review_count >= 5` may be a separate barrier and remains untested in isolation.

## Refresh and pacing decisions

The refresher's missing `post_id` can write a different null-post row while leaving the original expired row in place; it does not erase that original. The approved carry-through repair stands but follows threshold calibration, rather than being coordinated into the urgent selector/grants work. Statement 25 remains pending.

Daily refresh is agreed: reuse job 51 at 03:26 UTC, expired-only, retaining the 30-day and seven-day TTLs. This is policy approval, not evidence of a changed schedule. A row expiring just after a run can wait nearly 24 hours plus processing time; this is not uninterrupted freshness. Pre-expiry selection is deferred.

Durable bounded orchestration is a separate brief, not an implementation in this report. Reuse the existing receiver; require deduplication, a single-flight lease, bounded work and distinct queued/completed counts. Check storage and claim rules first. Do not remove database sleeping on its own and create a 500-request burst. No queue or claim mechanism is asserted to exist.

## Unchanged higher-priority work and holds

Grants, visibility and member repairs keep priority over blurb calibration/refresh. Preserve:

- Statement 25: cache constraints, indexes and triggers.
- Statement 24a: Watch invocation evidence; silence or inconclusive evidence does not establish retirement safety.
- Statement 23a dependency check, then conditional metadata-wrapper drop and verification; job 52 and its receiver stay unchanged.
- Separate editorial selector, wrapper switch and verification, then thirteen member repairs; Watch retirement remains invocation-conditioned.
- Clip/Video service-role-only execution; public-author/public-post visibility checks on all three picks.
- Reuse `msg_can_act_as` for the viewer/actor pair, rather than duplicating membership checks.
- Two-body Vault pass; 29 cron commands in their own brief; no rotation before consumers are ready and Ben settles the key scheme. `validate-prediction-field-status` comes first in rotation readiness.
- All 88 unnamed Vault rows untouched pending every `vault.create_secret` call site and provenance/reference checks.
- Statement 5, then nightly caller switch, then statement 6.

No SQL, migration, deployment, schedule change, threshold change, receiver call or application/test edit ran for this response. No tests were added, removed, renamed or rewritten: inventory remains 16,882 tests / 1,249 files, with Brief 257's full-suite result still pending at this report's preparation.