# sync-whs-one — operator secret report

23 December 2026. Source save: `203ca694db`.

## Result and scope

The operator path is implemented in `supabase/functions/sync-whs-one/operator.ts`. Only `sync-whs-one` was deployed in the implementation turn. No SQL or migration was run or written, no secret value was requested or placed in source, and nothing was published.

A verified member session takes precedence and resolves only that member's connection. It never reads the submitted user_id or operator secret. With no established session, including an expired session, a valid operator secret may name a member. The operator path calls the existing runSync mechanism; it does not duplicate the sync or alter member refresh-on-open, cooldown or Sync now behaviour.

## Approved rules

- Reads `get_sync_whs_one_secret` on every secret-header call, with the service-role client; no environment variable holds the operator secret.
- Compares whole strings using SHA-256 digests and timingSafeEqual. No prefix matching or secret truncation.
- Wrong secrets produce a log line, no audit row and a 401. An absent header produces the unchanged unauthenticated response.
- Every valid-secret invocation opens a row in `whs_operator_sync_log` before reading a connection or fetching England Golf. Failure to open the record prevents syncing.
- Operator requests bypass the member cooldown, but parked, deleted and missing connections fetch nothing and return a readable explanation.
- Responses include whether the sync ran, new-round count, resulting last_sync_status and outcome. The completed connection status is read back rather than guessed.
- Invalid member ids are recorded with requested_user_id null and the submitted value in detail. **Difference from the approval:** detail currently keeps only the first 200 characters of malformed input, not the entire raw value. This limitation is reported, not described as full compliance.
- Audit-close failures produce an error log; the initial invocation row remains durable.

## Tests and typecheck

Command for each part: `bunx vitest run --shard=N/4 --maxWorkers=2`.

| Part | Tests | Files | Failed | Original save |
| --- | ---: | ---: | ---: | --- |
| 1 | 4,015 | 310 | 0 | 56efa8c0f8 |
| 2 | 4,063 | 310 | 0 | 097bf840d3 |
| 3 | 4,285 | 310 | 0 | a71c934b79 |
| 4 | 4,308 | 308 | 0 | 35b9f7e4bf |
| Total | 16,671 | 1,238 | 0 | |

Before: 16,637 tests / 1,237 files / 0 failed. After: 16,671 / 1,238 / 0. The only by-file delta is `src/test/syncWhsOperator.test.ts`, 0 → 34. No existing test assertion was changed, deleted or renamed.

The focused run completed at 102 passed / 5 files. During development, 13 of the new tests initially failed because their fake connection did not contain deleted_at and a source-pattern check accidentally matched the malformed-input detail cap; the new test setup and source-pattern check were corrected. No existing test was edited. Those intermediate failures are disclosed rather than omitted.

The background task recorded each part's commit before starting the next, as its completion notice confirms. After the turn boundary, those commits were still readable as Git objects, but not present in the current branch history and their files were missing from the working tree. The four JSON summaries here were recovered with git show from those original commits. Recovery is not presented as a replacement for sequential saving; the branch-history persistence gap is explicitly recorded.

`oj typecheck -b --noEmit` exited 0. Latest platform build entry: build OK. Independent review: 0 critical / 0 high.

## Live verification and limits

Implementation-turn probes: no credentials, wrong secret, wrong secret with a public key, and a public key with a requested member id all returned 401. OPTIONS returned 204 and its allowed browser headers did not include x-sync-secret.

Final-turn recheck: an explicitly invalid bearer token plus deliberately invalid operator secret returned 401 not_authenticated. No valid secret was available or requested, so a successful live operator sync, real audit-row contents and a valid member-session sync were not exercised. A wrong-secret 401 exercises the deployed secret branch; it does not verify the secret's value or a successful England Golf fetch.

Ben confirmed before implementation that the table and Vault-read function exist, service_role has the required access, anon/authenticated do not, neither ACL has a PUBLIC grant and RLS is on. These facts were supplied by Ben, not independently queried here.

## Connect-attempt outcome writer inventory

This change writes `whs_operator_sync_log`, not `whs_connect_attempts`. Existing outcome writers remain unchanged:

| Writer | Outcomes |
| --- | --- |
| `_shared/whsConnectAttempt.ts` startConnectAttempt | started |
| `_shared/whsConnectAttempt.ts` failConnectAttempt | failure |
| `_shared/whsConnectAttempt.ts` cancelConnectAttempt / closeOpenAttempt | cancelled |
| `_shared/whsConnectAttempt.ts` expireConnectAttempt / closeOpenAttempt | expired |
| `_shared/whsConnectAttempt.ts` closeAbandonedAttempts, used by nightly whs-connect-sweep and tap backstop | abandoned |
| `connect-whs/index.ts` recordAttempt | started |
| `connect-whs/index.ts` finishAttempt | success, failure |

No database function touches whs_connect_attempts, per Ben's standing confirmation; no SQL was used to recheck it.

## Remaining checks

Ben's shell must exercise a valid-secret request and inspect its audit record. The nightly SECURITY DEFINER guard is expected to flag the deliberate decrypted_secret source; Ben will re-baseline it. Nothing was changed to evade that check. The malformed-detail 200-character cap remains a stated departure from the approval.
