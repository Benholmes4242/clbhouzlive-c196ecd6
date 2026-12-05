# WHS sync — Phase 0 report

Addendum 2 received 5 Dec 2026. Ruling (b): keep the existing ordering and proceed to measurement.

## Ordering — unchanged

`supabase/functions/sync-whs-due/index.ts:594-597` retains exactly:

```ts
.order("last_attempted_at", { ascending: true, nullsFirst: true })
.order("last_synced_at", { ascending: true, nullsFirst: true })
.limit(BATCH_SIZE);
```

The original requested `last_synced_at`-first replacement is withdrawn. No ordering edit was made.

## Per-run limit and safeguards

- `BATCH_SIZE = 25` at `supabase/functions/sync-whs-due/index.ts:80`.
- `OVERALL_BUDGET_MS = 90_000` at line 514 remains unchanged, leaving 60 seconds against the approximately 150-second platform limit.
- England Golf calls remain individually bounded at 20 seconds and connections are processed sequentially.
- The source ties the cap to the invocation wall-clock budget, not a documented England Golf rate limit or memory limit.

## Measurement result

The production edge-log lookup for `sync-whs-due` returned **“No logs found for edge function 'sync-whs-due'.”** There are no retained per-member duration logs in the repository. The addendum's 25 members between 14:00:05 and 14:01:04 supplies a 59-second batch span and a 2.36-second mean, but not a measured median or 90th percentile, and the ruling explicitly says to measure rather than adopt the approximate figure.

Therefore the required safety condition is not established. **BATCH_SIZE remains 25.** No cron, timeout or other function change was made and nothing was redeployed. The binding constraint for a safe increase is unavailable production timing evidence; Phase 2's bounded-concurrency worker removes this sequential-cap constraint.

## Phase 0 disposition

Complete with no code change: ordering preserved, limit preserved, measurement limitation reported. No SQL was run and no migration was written.
