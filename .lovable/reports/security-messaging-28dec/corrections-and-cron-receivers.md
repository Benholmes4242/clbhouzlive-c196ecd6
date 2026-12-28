# Corrections and cron receiver audit — 28 December 2026

## Retirement closed on Ben's live verification

Job 53 unscheduled and gone; trigger_watch_editorial_blurb_refresh dropped, remaining zero, removing its literal Bearer. Three pick functions retain postgres/authenticated/service_role, PUBLIC absent, anon false, authenticated true. Authenticated retention remains deliberate pending Ben's accepted old-build evidence. No SQL or deployment performed here.

The post_id carry-through repair is struck: course/member blurbs always store null. The sole body in the Vault pass is refresh_expired_course_mood_blurbs; the 29 cron commands remain separate.

## Corrected backfill

The chat statement now filters derived_format = image, upload_status = completed, processing_status in pending/ready. Its returning/count result must be 752; any other result requires stopping and reporting, not proceeding. No statement was run or saved as a SQL file. Ben's column cross-tab remains his investigation; no claim that media_type equals derived_format.

## Isolated collection test

Command: bunx vitest run src/test/brief259.test.tsx --maxWorkers=2 (no shard).

29 tests / one file / zero failures, 6.97 seconds, started 11:04:16 UTC. Database guard refused zero requests. No application or test changes, no assertion changed. This reproduces an isolated pass, not a complete-suite pass or proof of a particular leaking file.

The previous shard remains 4,367 executed / 4,366 passed / one failed. Parts 1–3 remain 12,621 executed / 12,620 passed / one failed / 942 files. Part 4 has not run. Last full-suite pass 16,936 / 1,253; expected current inventory 16,940 / 1,254, exactly four new image tests and one file. This request changes zero tests and zero inventory.

Potential asynchronous interference, not an established cause: routeChrome.ts:100–108 schedules route reassertions at 250/750/1500ms on first application. Lines 182–184 write html/body backgrounds; the collection owns paper in its layout effect and calls applyRouteChrome during cleanup. The isolated pass alone does not prove cross-file pollution; load-sensitive same-file timing can also explain it. No speculative isolation fix applied.

## Receiver comparisons — repository source, not deployed authority

| Job | Named receiver | Source comparison |
|---|---|---|
| 129 | onboarding-nudge-sequence | Exact directory absent. Related onboarding-nudges/index.ts:380–389 accepts either nonempty CRON_SECRET or INTERNAL_FN_SECRET environment value, exact equality. No evidence the deployed name aliases this source. |
| 125 | verification-document-retention-purge | Exact receiver absent; comparison unconfirmed. |
| 126 | orphan-purge | Exact receiver absent; comparison unconfirmed. |
| 135 | pick-video-poster | index.ts:14–16 accepts either nonempty CRON_SECRET or INTERNAL_FN_SECRET environment value, exact equality. |
| 162 | whs-sync-enqueue | Calls cronAuthFailure, which compares against environment CRON_SECRET only. |
| 163 | whs-sync-worker | Same shared comparison, before work. |
| 164 | whs-release | Same shared comparison, before work. |
| 165 | whs-sync-prune | Same shared comparison, before work. |
| 189 | whs-connect-sweep-nightly | Exact directory absent; whs-connect-sweep uses the same shared comparison. Confirm the job targets this endpoint. |

Shared evidence: _shared/whsQueueRuntime.ts:21–27; missing CRON_SECRET returns 500, mismatch returns 401. Header x-cron-secret takes precedence over query secret. The helpers do not read a Vault entry called whs_cron_secret. Cron's Vault value must equal deployed environment CRON_SECRET for WHS jobs to pass; different names alone are not evidence of different values or rejection.

The related onboarding-nudges and poster auth blocks contain environment lookups, not a hardcoded secret literal. Ben's latest confirmation that job 129 reads Vault supersedes the historical hardcoded cron-command finding. Whether the distinct deployed onboarding-nudge-sequence receiver contains a literal remains unknown. Requested the deployed source for all three missing receiver names. No secret values retrieved, printed or compared externally; no side-effecting endpoint invoked to test auth.

## Remaining evidence

Deployed receiver source and secret equality confirmation are needed before diagnosing quiet failures. Exact collection isolation culprit remains unconfirmed. Statements 51/52, corrected backfill result, statement 25, metadata 23a/drop, thirteen repairs with shortlists, 7/3 grants split, msg_can_act_as reuse, single-body Vault/29 cron brief, validator-first rotation, key scheme, 88 unnamed Vault rows, 03:26 refresh, bounded worker and statement 5/nightly/6 retain their existing gates. No unrelated work or secret/auth change made.

## Superseded by 11:11 UTC ruling / Brief 263

The three alleged missing names were pg_cron job names, not endpoint names. Ben supplied redacted live commands: 129 calls onboarding-nudges; 125 and 126 both call verification-document-purge (retention/orphans). Exact receiver source exists. verification-document-purge compares with CRON_SECRET only (or falls back to verified full-admin bearer). No request for missing deployed receiver files remains. Vault-to-deployed-environment equality is still not confirmed. Ben independently reproduced and established the real collection timing defect; Brief 263 registers/releases the claim and adds exactly three tests. Ten isolated brief259 runs now pass 29/29 each; all four suite parts restart from part 1. See ../brief263/report.md for current verification; original partial-suite failure remains historical, not the final result.
