# Addendum 15 — queue identity conflict

## Baseline
Verified the four committed Brief 138 follow-up records, `.lovable/reports/brief138/r1.json` through `r4.json`: **13,154 tests / 1,087 files**, zero failures. This is the current last full-suite baseline, not the obsolete 12,003 / 1,057 figure. No tests run or changed in this preflight; before/after inventory is unchanged.

## Conflicting clauses — ruling required
Addendum 15 says:
> Every run enqueues every eligible connection; the worker drains them.

It also says:
> Keep the next_sync_after backoff check and keep the idempotent on-conflict insert keyed on run_date. run_date stays as it is.

The current implementation cannot satisfy both:
- `supabase/functions/_shared/whsQueueRules.ts:30–33`, `runDateFor`, returns today's London date before release_hour and tomorrow's date afterwards.
- `supabase/functions/whs-sync-enqueue/index.ts:39–44` upserts with `onConflict: "connection_id,run_date", ignoreDuplicates: true`.
- The existing queue contract (`daily-queue-worker-brief.txt:17`) declares run_date a date and unique `(connection_id, run_date)`.

For release_hour 6 in GMT, the 08:00, 14:00 and 20:00 runs on 9 December and the 02:00 run on 10 December all produce run_date **2026-12-10**. After the first insert, every later run for that connection conflicts with that same row and is ignored, even if the worker has already completed it. Removing the enqueue window does not make these four fetches happen. BST has the same collision.

Ben must rule on which invariant changes: separate run identity, or an explicit lifecycle for reusing completed daily rows. Neither is authorised by the current unchanged-queue wording. No schema assumption, reset, or alternate key has been implemented.

## Status
Implementation and deployment held to avoid building a release pipeline on contradictory run semantics. The dependent worker/release flow and its end-to-end tests require this decision. No app or test files changed; no SQL, migrations, feed_config writes, deployment, or publishing. The previous checkpoint also holds Addendum 10's category, notification, evaluator and pipeline-card work; those remain in scope after this ruling, not claimed complete here.
