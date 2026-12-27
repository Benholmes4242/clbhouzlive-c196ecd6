# Security and messaging — report 28: image discovery complete, decisions held

27 December 2026, 08:36 UTC. Counts and live checks supplied by Ben in the uploaded response; no database query or execution here.

## Image prerequisites closed

The exact target has 752 rows: zero null upload_status, 752 valid values, zero would_raise. Its only distinct upload_status is completed. This closes the upload-validator obstacle for this target. The absent-claims SQL-editor guest-guard check and moderation checks remain closed on the supplied body/policy evidence.

The supplied all-time image census is 407 complete, 567 pending and 185 ready. Pending plus ready equals 752, matching the target. GROUP BY retains a null group; Ben confirms the census contains none. The null-processing-status caveat is closed for this census and target, without requesting another query. Future target definitions must still handle nulls explicitly.

All target uploads are recorded completed. This supports correcting the ordinary image path's unwritten processing status rather than promoting unfinished uploads. It is not a new per-file storage verification performed here. Recommendation remains: composer writes complete for images; the 752 existing rows are corrected in one statement after approval; video ready/complete and the Stream positive-duration check stay unchanged.

## Four decisions — discovery complete, nothing approved

Ben's ruling is awaited on the like floor, the editorial course-review gate, the video slot and image normalisation/backfill. Proposed floor remains >= 3, not approved. Do not start any editorial or image implementation, including composer status changes, backfill, selection/filter changes or replay. No further discovery prerequisite is being added to those four decisions.

The image impact remains 42 posts, 22 returned, 20 excluded and 8 affected members. The 752-row target is not the impact count. No fixed-22 claim or unsupported six-month forecast.

## Security pass continued — saved Vault creators

A read-only source scan located the following creation paths. These are saved-source findings, not a complete live database writer inventory or evidence of deployed execution. No function body or credential value is reproduced here.

| Saved source | Finding |
| --- | --- |
| supabase/functions/connect-whs/index.ts:158–161 | Calls vault_create_secret with new_name null and a supplied description. |
| Same file:165–171 | Fallback inserts secret and description into vault.secrets without a name. |
| supabase/migrations/20260717110846_38b3b2fb-37e6-4379-a6f7-14d570111fd2.sql:5,12 | Historical creation of named cleanup_secret and whs_cron_secret. |
| supabase/migrations/20260717125728_0a5bab01-0477-4ab2-9125-4e9b90634449.sql:32 | Historical create_vault_secret wrapper restricts the name to INTERNAL_FN_SECRET. |
| supabase/migrations/20260717130226_76f5d5ef-1d4b-491a-83af-20ac4bff3388.sql:15 | Historical upsert_internal_fn_secret creates the named INTERNAL_FN_SECRET when absent. |

The frontend EnglandGolfForm reference is a comment, not a creator call; generated types are declarations, not execution. The saved unnamed writer and fallback do not identify any particular one of the 88 rows. Their live provenance/reference inventory remains with Ben; no row is classified as orphaned or removed. No rotation or permission change is inferred from this source pass.

## Security dependencies remain separate

Statement 25 cache constraints/indexes/triggers; 24a Watch invocation evidence; fresh 23a metadata-wrapper dependency check followed by separate drop and verification, with job 52 and receiver untouched; selector then wrapper switch/verification then member repairs including course_shortlists; two service-role-only / seven authenticated-only / three v1 candidates, no drop from source absence alone; public-author/post visibility on all three picks; reuse msg_can_act_as for viewer/actor; two-body Vault pass, 29 cron commands as their own brief; validate-prediction-field-status first in any rotation plan; key scheme with Ben; 88 unnamed rows untouched pending every live creator; daily 03:26 refresh agreed but not implemented; post_id carry-through after calibration; bounded pacing as its own brief; statement 5 then nightly switch then statement 6. None becomes blocked merely because the four product decisions are pending; their own evidence and approval requirements still apply.

## Actions and checks

Updated this report, roadmap and memory ledger/index only. No app or test change; no SQL, migration, backfill, status promotion, filter/guard change, grant, drop, deployment, schedule, rotation or file deletion. No tests or browser checks run; test inventory delta zero. Last verified full suite: bunx vitest run --maxWorkers=2, 16,887 tests / 1,250 files / zero failures, reconciled to Brief 258.