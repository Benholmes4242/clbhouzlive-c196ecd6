# Addendum 6 — build report (writers, worker, enqueue, release, two social readers)

No SQL and no migrations. Every schema item below is for Ben.

## Built and deployed (5 Dec)
- **The release stamp sits in the one shared round writer** (`_shared/eg-api.ts upsertScores`). New rounds get `released_at = now()` by default, or `null` with `{ release: "defer" }`. Rounds that already exist are upserted in a separate statement that leaves out the column, so a re-sync can never un-release history. (A mixed PostgREST batch would set the missing column to null.) connect-whs, sync-whs-one and the legacy sweep all release inline, which is today's behaviour.
- **The single-connection sync is shared**: `_shared/whs-sync-connection.ts` is used by sync-whs-due and the new worker. In defer mode the analytics notification is skipped, and hole-arrival and counter-flip re-enqueues skip unreleased rounds. Otherwise a direct `gam_evaluation_queue` upsert would bypass the trigger guard.
- **Initial connect always releases inline.** A connection with `initial_sync_complete = false` gets release "now" in the worker as well.
- `whs-sync-enqueue` (hourly): London window including wrapping windows, run_date, idempotent insert respecting `next_sync_after`, and a one-shot transient-only repair marked `[repaired]`. The worker preserves that mark if the row fails again.
- `whs-sync-worker` (every 2 min): one claim per invocation, a pool of `concurrency`, a quiet period 15 min before release, `OVERALL_BUDGET_MS` 90 s, and `failed_at` set at `max_attempts`. It writes `last_attempted_at` and never sets `last_synced_at` on a failure.
- `whs-release` (every minute, from 07:00 London): one UPDATE stamps the member's unreleased rounds, so the triggers run the evaluator and the recompute. It emits a notification only when `rounds_new > 0`, then stamps the queue row. It is idempotent.
- `whs-sync-prune` (nightly): deletes queue rows older than 14 days.
- **Social readers** filter `released_at is not null`: `usePostRounds` and `fetchFriendFeaturedRound`. `useMemberFirstRoundYear` is unfiltered, as ruled.

## Tests
- `src/test/whsQueueRules.test.ts`: 11 tests covering run_date either side of 07:00 and both DST transitions, wrapping and non-wrapping windows, the claim stop, the repair rule and the release period.
- `src/test/whsReleaseStamp.test.ts`: 6 tests covering null versus inline stamps, never un-releasing, never mixing stamped and existing rows in one statement, the social reader filters, the unfiltered first-year reader and the counter-requeue skip.
- 17/17 passed. The 12 existing files that touch the changed readers passed individually: 148/148.
- **Not testable here (database behaviour in Ben's DDL):** a null insert enqueueing no evaluation, stamping enqueueing exactly one, concurrent claimers, stale reclaim, attempts counting. These need checking against production.

## URGENT for Ben
Between your DDL and this deploy, the old sync-whs-due, sync-whs-one and connect-whs inserted new rounds with `released_at` null, unless the column has a default. Those rounds were neither evaluated nor visible socially. Find them with `select count(*) from whs_scores where released_at is null and created_at >= '2026-12-05'`. Releasing them is one `update whs_scores set released_at = now() where released_at is null;`, which fires the evaluator for each.

## Stops / rulings needed
1. **Rate-course prompts. This is a stop under your rule.** The prompt is one `notifications` row, and `auto_queue_push_notification` pushes every personal row on insert. There is no per-row in-app-only path, so push and the in-app card cannot be separated without a schema or trigger change. The 08:00 gate is unchanged, and the window has not been widened. Consequence: rounds released at 07:00 are evaluated at 07:00, so their prompt is skipped. Eligibility already keys off release, because the evaluator now runs at release.
2. **Release notification type.** The ledgerKinds check found no round-arrival type. `course_analytics_updated`, which the sync already sends, has no ledgerKinds case and renders via the generic fallback. The release job uses it for now. A ruling is needed: keep it, or name a ledger type.
3. **Assumed claim contract.** I assumed `claim_whs_sync_batch` stamps `claimed_at`/`claim_token` and increments `attempts`, and that `claim_whs_release_batch` returns only unreleased completed rows. Please confirm.
4. **Health stale threshold of 30 h.** The 12 h figure is computed in the server health RPC, so it needs SQL from Ben. The UI copy ("over 12h", "in 12 hours") changes once that lands.
5. **Health WHS pipeline card (Phase G) is not built yet.** It needs a `security_invoker` view or RPC over the queue (Ben's SQL) to read figures server-side.
6. **Remaining duplication.** sync-whs-one and connect-whs still have their own inline sync bodies. They share the release rule through `upsertScores`, but they are not yet on `syncOneConnection`. Converting them is the next step.
7. **Server readers** (feed, boards, Personal Bests, standout rounds, compare sheet and others) wait on the deployed definitions you are supplying.

## Cron (Ben)
- whs-sync-enqueue at `5 * * * *`.
- whs-sync-worker at `*/2 * * * *`.
- whs-release at `* * * * *`.
- whs-sync-prune nightly.

All four take `x-cron-secret`. Disable the sync-whs-due schedule at cutover. I can't read its jobid without SQL, so please report it from `cron.job`.
