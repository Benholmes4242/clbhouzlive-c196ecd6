# Security and messaging — report 17

26 December 2026, 18:18 UTC evidence. Documentation and proposal only: no SQL executed or function body saved; no deployment, rotation, Vault change, schedule change or application edit.

27 December 2026 correction: report 18 supersedes the pending-funnel hypothesis and sequencing below. Ben's supplied funnel shows the like floor alone excludes every recent candidate; receiver investigation is stood down. Threshold calibration awaits Ben, and the carry-through repair follows that decision. Daily refresh is agreed, not implemented; durable worker pacing belongs to its own brief.

## Correction and confirmed schema

The live weekly editorial wrapper sends course_id, post_id and mood, skipping any pick missing either id. Its payload is correct. Withdraw the earlier diagnosis that the wrapper omits post_id; report 16 is corrected in place with this dated qualification.

The expired-row refresher selects and sends course_id, user_id and mood only. The repository receiver requires post_id plus an editorial mood to use the post/mood identity; otherwise it explicitly writes post_id null. A successful refresh therefore fails to renew the original editorial slot and can create a course-scoped row instead. It does not necessarily mutate or delete the original expired editorial row: the original may remain expired while a different null-post row is written. The approved repair preserves the original post_id, course_id and mood on post-scoped refreshes, and preserves member/course identity on null-post rows. No new table is authorised by this repair.

Ben's live columns confirm: course_id, mood and blurb required; user_id and post_id nullable; post_id has no default; generated_at defaults to now; expires_at defaults to now plus 30 days. The repository receiver explicitly chooses 30 days for model text and seven for fallback. Statement 25 still determines whether uniqueness and triggers correctly protect both scopes; columns alone cannot answer it.

## Missing editorial rows: investigation held

Candidate funnel and surviving-post derived_format/processing_status breakdown are with Ben. The supplied candidate rules include a 14-day creation window, published status, more than ten likes, course review_count at least five, and matching completed media format. No post clearing every gate would mean no wrapper loop iteration, no queued generation and no editorial write, without requiring a receiver failure. This is a hypothesis until the counts land.

Do not continue receiver probes, model calls or new failure theories while that evidence is pending. The current cache snapshot proves unmatched editorial joins now and six stored course/member moods, not that post_id was always null throughout history.

## Preferred freshness change

Recommend one run each day, retaining expired-only eligibility and the current 30/seven-day TTLs rather than adding a new early-refresh window. Reuse job 51, not a second overlapping schedule. Proposed time: 03:26 UTC. This is one trigger per day, versus one per month; it uses compute on each run even if no work exists. Only eligible due rows generate text, not all cache rows each day. Ben runs the eventual schedule statement; no schedule has changed here.

Why daily: both TTLs then receive the same bounded reconciliation window, without the calendar-month race or choosing a speculative advance window. Expiry just after a successful run waits just under 24 hours for the next selection, plus processing time. This is NOT uninterrupted freshness or a guaranteed 24-hour completion: failed generation, pauses and a backlog beyond the batch cap can extend it. If uninterrupted coverage becomes the requirement, pre-expiry refresh is a separate policy with an explicit lead window and failure allowance.

## Remove database sleeping without creating a burst

Do not merely delete pg_sleep and fan out 500 requests at once. The approved direction is to move orchestration and pacing outside the database transaction while reusing generate-course-mood-blurb as the single generation/write mechanism. Database work should select/claim due identities and persist progress quickly, then release the connection; no transaction stays open while a provider call or wait runs.

Proposed worker contract: a durable pending queue keyed by logical identity plus the expiry/version being renewed, a single-flight expiring lease, bounded work per invocation and a 500-item run ceiling, and sequential generation initially. Completed items are marked only after the receiver succeeds and the correct fresh slot is verified; queued and completed counts remain separate. Failed or unprocessed items remain pending rather than disappearing at the cap. An ambiguous generation outcome is checked before any replay to avoid duplicate billing. Credit/policy/access denial pauses processing visibly; rate exhaustion defers work rather than tight retries. Any continuation is bounded, delayed, and only armed while work remains; no permanent extra polling job.

This is background-job pacing, not a new caller request-rate limiter. No ad-hoc rate-limiting primitive or new external provider is being introduced. The live queue/claim/progress schema and all writer values must be checked before implementation; reuse a suitable existing mechanism if verified, otherwise brief the smallest required queue/lease storage for Ben. Statement 25 alone does not supply that job schema. No queue existence is asserted here.

## Sequence and holds

1. Await funnel/format results, statement 25 constraints/indexes/triggers, statement 24 tracking evidence and approved statement 23a dependency result.
2. Metadata wrapper: Ben runs 23a, 23b and 23c separately; non-CASCADE drop only on a clean check. Job 52 and its receiver remain frozen.
3. Editorial selector first; close and public-content-filter Clip/Video; all three picks filter eligible public posts/authors before ranking. Preserve member Watch until direct-member invocation evidence permits retirement; confirmed or inconclusive use means authenticated-only repair for one release cycle.
4. Coordinate wrapper switch and the two-body Vault anon_key pass with the now-approved refresher post_id correction. Implement daily refresh orchestration only after its storage/claim constraints are settled; do not ship the sleep removal alone. Verify both cache scopes, post joins and queued/completed outcomes before member-function tightening.
5. Thirteen other member repairs follow verification. msg_can_act_as is reused, connection helper unchanged, per-member can_view_played_courses gates names/counts/averages, names have no minimum and both averages require three distinct eligible members.

Statement 5 → nightly switch → statement 6 unchanged. The 29 cron literals remain their own brief. No weekend rotation; validate-prediction-field-status first in rotation readiness, Echo fallback afterwards, key scheme with Ben. The 88 unnamed Vault rows remain untouched pending every creator/reference. View repair, typing drops, report-only grants, missing-object list and aggregate LIMIT bug retain their prior scope. Brief 255 remains separately stopped.

## Checks and test counts

No tests added, deleted, renamed, rewritten or run; no test command this turn. Last verified full suite unchanged: 16,829 tests / 1,246 files / 0 failed. Brief 255's separate 14-test/one-file addition remains without a combined full-suite run (expected 16,843 / 1,247, unverified). No refresh behaviour is claimed implemented or exercised.