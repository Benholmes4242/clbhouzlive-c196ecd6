# Security and messaging — report 26: live status clearance, backfill execution held

27 December 2026, 08:23 UTC. Live trigger/policy evidence supplied by Ben, not queried here. Documentation only; nothing approved.

## Moderation hold closed

Ben reports eight non-internal post_media triggers and eight policies, none referencing processing_status. Together with the accepted source audit, this closes whether image pending is a moderation/hold state. It does not approve a backfill, validate every source/upload/edit, or establish that the update can execute successfully.

The supplied triggers concern hole guides, insert/update duration sync, hole validation, poster timestamp, trim range, upload status and guest writes. The supplied read policies cover business posts, follows, accepted friends, public profiles and own posts and require a non-null auth.uid(). Record that as the supplied table-policy posture, not a complete independent privilege/security audit: SECURITY DEFINER functions above the table retain their separate caller/visibility/grant repair requirements. No anon grant is proposed.

## Two unconditional triggers are explicit prerequisites

Both trg_validate_upload_status and zz_block_guest_writes fire even on a processing-status-only update. Before any backfill is drafted, obtain:

1. Guarded current bodies for both functions, including their effective execution context and session/role decisions.
2. The live accepted upload_status vocabulary, including null behaviour, and counts of invalid/null values in the precisely defined backfill target, not every image row globally.
3. Whether the guest-write guard permits Ben's actual SQL-editor execution context without a member JWT; auth.uid() being null alone does not settle the answer.
4. Confirmation that sources are usable and optional edits are finished, and that publication/moderation/audience controls remain unchanged.

The saved validator at supabase/migrations/20260301112244_e7af0b0c-51b7-4382-99fb-0e10585719aa.sql:6–19 accepts pending, uploading, completed and failed and fires before every insert/update. This is a repository reference only, not a replacement for Ben's live body. Its NOT IN test alone does not reject null; any live not-null constraint is a separate prerequisite. No saved block_guest_writes definition was found by the current source-name search. Do not infer its behaviour from the name or invent a role exception.

If a row raises in a normal single bulk UPDATE, the statement fails atomically; do not describe earlier rows in that same statement as already repaired. Separate batches can have different committed outcomes. No evidence yet establishes that any target row is invalid or that either trigger will refuse the operation. If evidence finds incompatible rows, report them and ask Ben to choose the remediation. Disabling a guard or changing legacy upload statuses is never an implicit backfill detail and is not approved.

## Impact and trend wording

Keep the supplied 42 image posts / 22 returned / 20 excluded / 8 affected members. Excluded means media eligibility, not moderation. The global 752 remains a separate cohort.

Withdraw the six-month projection; no rate is established. Ordinary unedited images lack automatic completion and can add excluded eligible candidates. Do not revive the universal fixed-22 claim: successful optional image edits can still write complete, and shortlist/publication/selection eligibility can change. This limits the claim about total coverage, not the demonstrated ordinary-upload defect. No forecast is needed to retain that defect as an open recommendation.

## Unchanged approvals and sequencing

Nothing approved: no status promotion, backfill, filter change, grant, drop, guard disabling or upload-status repair. Normalisation remains a recommendation: usable images reach complete, reviewed existing-image backfill, video positive-duration completion path untouched. Caller check gates the entire course-anchored function across user_course_activity and course_shortlists; null means caller and mismatch refused; this is specification only.

Retain: floor >= 3, threshold/window/course gate/video-slot decisions with Ben; 2 service-role-only / 7 authenticated-only / 3 v1 candidates, no source-only drop; statement 25 cache constraints/indexes/triggers; 24a invocation evidence; 23a metadata dependency/drop/verification; selector → wrapper switch/verification → member repairs; visibility on all three picks; msg_can_act_as reuse; two-body Vault pass, 29 cron commands separately; validate-prediction-field-status first in rotation planning; key scheme with Ben; 88 unnamed Vault rows untouched pending all creators; agreed-not-live 03:26 refresh; post_id carry-through after calibration; separate bounded-worker brief; statement 5 → nightly switch → statement 6.

## Checks and changed files

Read the upload, current ledger/report/task list and saved upload validator. Changed this report, roadmap and memory ledger/index only. No app/test edit, SQL, migration, row change, deployment, grant, drop, guard change, schedule, credential action or file deletion. No tests or browser checks started; test inventory delta zero. Last verified full suite remains 16,887 tests / 1,250 files / zero failures, bunx vitest run --maxWorkers=2, with the Brief 258 +5/+1 delta already reconciled.