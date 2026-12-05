# Addendum 12 — one shared core: reconciliation report (before building)

No code, test, SQL or deployment change in this report.

## Decision proposed
`whs-fetch-core.ts` (draft `2d75c63c56`, `fetchAndUpsertRounds(sb, conn, token, stampReleased)`) survives.
`whs-sync-connection.ts` is deleted. After the move, the only `upsertScores(` call site in the function tree outside
eg-api.ts is the core; connect-whs (line 203) and sync-whs-one (line 132) are repointed to it.

## What moves out of whs-sync-connection.ts (all caller policy)
| Item | Goes to |
|---|---|
| vault decrypt + egAuth, preauth_expired no-touch rule | each caller (sweep, worker; connect/one keep theirs) |
| markFailure, computeNextSyncAfter, MAX_CONSECUTIVE_FAILURES, DEFAULT_SYNC_INTERVAL_HOURS | sync-whs-due/ (sweep) and a separate copy in whs-sync-worker/ |
| user-details error → status mapping | each caller (core throws EgApiError) |
| partial detection + whs_connections ok/partial update, initial_sync_complete=true | each caller |
| insertHandicapSnapshotIfChanged | each caller (core does not own snapshots) |
| maybeEnqueueAnalyticsPush (course_analytics_updated) | used by sweep AND whs-release — needs a ruling (below) |
| preAuthTokenProblem (sweep margin guard) | each caller, or eg-api.ts beside preAuthExpiry — needs a ruling |
| drain hole limit 50 | sweep calls exported enrichPendingHoles(…, 50) after the core's 5 |

## Behaviour differences between the two — rulings needed before I reconcile
1. **LIVE LEAK, already in production.** Deployed `whs-sync-worker` calls `syncOneConnection(..., "defer")` for
   connections with initial_sync_complete. That path writes `syncProfileHandicapIndex` and
   `insertHandicapSnapshotIfChanged` at fetch time, unconditionally — i.e. the index moves overnight before its rounds
   release (the "release tell" ruling 2 forbids). The core fixes this by writing the index only when stampReleased,
   but nothing then writes it at release: generated types show no `pending_handicap_index` column, and whs-release
   has no handicap logic. Ruling needed: where the deferred index (and snapshot) waits until 07:00, and whether to
   stop the leak now by pausing the worker's handicap write.
2. **Page size.** Old path always fetches 30 scores; core fetches 300 while initial_sync_complete is not true.
   The sweep can select incomplete connections, so the sweep would start importing history. Confirm.
3. **Push helper location.** course_analytics_updated is push emission (caller policy) but has two callers
   (sweep, whs-release). Options: one non-core helper file in _shared (e.g. `_shared/analytics-push.ts`), or a copy
   per caller. I propose the separate _shared helper — it is not the fetch core and owns no round write.
4. **Handicap guard.** Old: `!= null`; core: `Number.isFinite`. Core is stricter (NaN no longer written). Minor; confirm.

## Tests
- Q1 approved change will be written as one cross-tree assertion: exactly one `await upsertScores(` call site across
  supabase/functions excluding eg-api.ts's definition, and it is in whs-fetch-core.ts — replacing the per-file case.
- Q2 approved changes (lines 44, 45, 48 + named-category test) land with the Addendum 10 category build.
- Behavioural release test: the gam evaluation enqueue and friend-content call on stamping released_at are database
  triggers. A Deno/vitest test can assert the core writes released_at null and makes no evaluation/friend call itself,
  but "stamping then does all three, exactly once" can only be exercised against the database; I can't run SQL.
  Ruling needed: accept a mocked-client test for the core side plus a Ben-run SQL check for the trigger side, or
  another approach.
