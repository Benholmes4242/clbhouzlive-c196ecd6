# Security and messaging — report 27: validator bodies settle prerequisites

27 December 2026, 08:31 UTC. Live-body findings supplied by Ben, not queried here. Documentation only; no approval or execution.

## Guest-guard prerequisite closed

Ben's supplied body reads optional request JWT claims and raises only with non-null claims whose is_anonymous flag is true. In the specified SQL-editor context with no claims, it returns NEW. Close the guest-guard obstacle for that context on body evidence; no empirical test, guard disabling or fabricated member session is needed. Do not generalise this to a request carrying an anonymous member JWT.

## Upload validator — exact target count remains

The supplied live validator accepts pending, uploading, completed and failed. Its NOT IN predicate is null for a null upload_status and the IF does not raise. Null is not part of would_raise for this validator. This was already noted in report 26; the supplied live evidence now settles it rather than relying on the repository copy.

Only non-null values outside the four accepted values raise in this validator. Ben is obtaining their count and the distinct upload_status values for the precise image-not-complete target. Target definition must match any later approved update, including an explicit decision about null processing_status; do not silently lose nulls when describing “not complete”. Keep the global 752 cohort separate from both the impact set and the newly counted proposed target.

Zero would_raise removes this validator obstacle. It is not a guarantee that every constraint, permission, other trigger, source file or unfinished-edit condition is safe, and is not a product approval. Existing nulls passing this predicate also do not establish absence of a separate table constraint. Nonzero means separately report the values/count and hold for Ben's remediation decision. No legacy-status repair or guard disabling is proposed.

A raise inside one ordinary bulk update aborts that whole statement, not just its offending row. No update or backfill statement was drafted or run.

## Moderation, impact and wording

Source and supplied live trigger/policy evidence agree that processing pending is not a moderation hold; that question remains closed. Separate post publication, moderation and audience controls remain intact. SECURITY DEFINER caller/grant repairs remain necessary despite the supplied table read policies requiring a session.

Retain the supplied 42 image posts, 22 returned, 20 excluded and 8 affected members. Excluded means media eligibility, not moderation hiding. Successful optional editing can add complete images, while ordinary unedited uploads do not automatically reach complete and can add excluded eligible candidates. Do not quantify “minority”, “slow versus fast” or net future coverage without edit/upload-rate evidence; no fixed-22 claim or six-month forecast remains.

Normalisation recommendation unchanged: usable images reach complete and reviewed existing images are backfilled once; video's ready/complete distinction and positive-duration webhook are untouched. Nothing is approved. Caller check gates the whole course-anchored function across activity and shortlists, null means caller and mismatch refused; this is specification only.

## Remaining dependencies

Still open: exact would_raise/target vocabulary count and Ben's normalisation decision; statement 25 cache constraints/indexes/triggers; 24a Watch invocation evidence; 23a metadata dependency check and separate drop/verification; selector → wrapper switch/verification → member repairs including course_shortlists; 2 service-role-only / 7 authenticated-only / 3 v1 candidates, no source-only drop; visibility on all three picks; msg_can_act_as reuse; two-body Vault pass, 29 cron commands separately; validate-prediction-field-status first in rotation planning; key scheme with Ben; 88 unnamed Vault rows untouched pending all creators; agreed-not-implemented 03:26 refresh; post_id carry-through after calibration; separate bounded-worker brief; statement 5 → nightly switch → statement 6. Floor >= 3, threshold, window, course gate and video-slot choice remain unapproved.

## Checks and files

Read the upload, current ledger, report 26 and task list. Changed this report, roadmap and memory ledger/index only. No app/test edit, file deletion, SQL, migration, status promotion, filter change, guard change, grant, drop, deployment, schedule, credential or media-row action. No tests/browser checks started; inventory delta zero. Last verified full suite remains 16,887 tests / 1,250 files / zero failures, bunx vitest run --maxWorkers=2, already reconciled to Brief 258's five-test/one-file addition.