# Header-only cron authentication — 28 December 2026

## Changes

- `supabase/functions/_shared/whsQueueRuntime.ts`: accept x-cron-secret only; remove URL fallback. Used by whs-connect-sweep, whs-release, whs-sync-enqueue, whs-sync-prune and whs-sync-worker.
- `supabase/functions/sync-whs-due/index.ts`: same header-only correction and auth comment; non-secret force/drain/includePoisoned parameters unchanged.
- `src/test/whsCronHeaderOnly.test.ts`: eight new tests execute the two actual authentication blocks without remote imports or queue work. Each rejects URL-only credentials, accepts correct headers, rejects incorrect headers even with correct URL credentials, and fails closed when configuration is absent.
- `roadmap.md`: findings, deployment and remaining gates recorded.

No existing test edited, renamed, deleted or rewritten. No queue logic, member copy, settings, secret values, cron commands or schema changed. No SQL or migration executed or written.

## Verification

Command: `bunx vitest run src/test/whsCronHeaderOnly.test.ts src/test/whsQueueRules.test.ts src/test/whsDueGate17.test.ts src/test/whsOncePerDay.test.ts src/test/whsPipeline15.test.ts src/test/whsConnectConsent.test.tsx --maxWorkers=2`.

69 tests / six files passed; zero database requests. New file: eight tests, all passing. Last full-suite pass: 16,950 tests / 1,256 files. Expected inventory now 16,958 / 1,257, solely +8/+1 in whsCronHeaderOnly.test.ts. This is an inventory reconciliation, not a new full-suite result; full suite not rerun.

Latest platform typecheck: build OK at 14:07:27 UTC. Touched-file ESLint has one existing error, identical on HEAD and changed code: `sync-whs-due/index.ts:202:45 — Unexpected any. Specify a different type — @typescript-eslint/no-explicit-any`. No new lint finding; unrelated line left untouched.

Independent review: clean, zero critical/high findings.

Deployment tool successfully deployed all six receivers. Live POST probes to all six, with deliberately invalid Authorization and no x-cron-secret, returned 401 `Unauthorized`; no preview-user token was injected. No real credential was obtained or used. Local tests demonstrate correct-header acceptance and correct-URL-only rejection; live probes demonstrate fail-closed handling, not authorised cron success or a comparison of live secrets. Await ordinary scheduled runs for positive operational evidence.

## Ben-confirmed findings and mapping

All seven 503 responses were token_unavailable / expired during the known 08:54–09:06 pre-auth gap. No worker fix. Ben's global stored-URL check found zero secret query parameters and zero distinct endpoints; no rotation or cron command changes.

| Job | Receiver |
| --- | --- |
| 125, 126 | verification-document-purge |
| 129 | onboarding-nudges |
| 135 | pick-video-poster |
| 162 | whs-sync-enqueue |
| 163 | whs-sync-worker |
| 164 | whs-release |
| 165 | whs-sync-prune |
| 189 | whs-connect-sweep |

125/126 remain unproven. Ben checks tomorrow 06:00–09:00 after 125's 03:15 run. If failing, the overdue document count remains a live-data question for Ben; no count fabricated and no purge invoked. Existing retention path uses list_expired_verification_documents and supports dry_run, but its capped response is not proof of an exact total.

Durable non-200 history remains its own brief: hourly copy into its own table, endpoint/status/timestamp/first response-body portion, retained a few weeks. Not implemented or scheduled in this request; table creation and SQL remain Ben's work. Overlay siblings and every other existing gate remain separate.
