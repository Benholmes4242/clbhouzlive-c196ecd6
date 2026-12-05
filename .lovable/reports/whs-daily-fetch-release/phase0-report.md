# WHS sync — Phase 0 report (STOPPED, no change made)

Addendum received 5 Dec 2026: Phase 0 unblocked; Phases 1–3 schema to be handed over as SQL only.

## Stop condition hit
Brief Phase 0 FIRST: "If there is already an ORDER BY, report what it is and stop."
`supabase/functions/sync-whs-due/index.ts:595-596` already orders the due-connections query:

    .order("last_attempted_at", { ascending: true, nullsFirst: true })
    .order("last_synced_at",    { ascending: true, nullsFirst: true })
    .limit(BATCH_SIZE);

Comment at :502-509 / :583-584 records this as deliberate (Aug 2026 hung-call incident: ordering by
last_synced_at alone let one failing row lead every run). No edit made; function not redeployed.

## Per-run limit (read from code, not changed)
- `BATCH_SIZE = 25` at :80, "max connections per cron run". No comment ties it to an England Golf rate limit.
- Wall-clock guard: `OVERALL_BUDGET_MS = 90_000` at :514 ("platform limit ~150s; leave 60s headroom").
- Each EG call is bounded at 20s (`_shared/eg-api.ts`); connections run sequentially.
- Due gate: `next_sync_after <= now()+5min`; `DEFAULT_SYNC_INTERVAL_HOURS = 4`.
- Binding constraint appears to be the wall-clock budget with sequential processing, not EG or memory.
- Per-member median/worst duration from function logs: NOT measured yet (stopped before the second step).

## Awaiting ruling
Whether to (a) replace the ordering with last_synced_at-first, (b) keep it and proceed to the limit
measurement, or (c) skip to Phase 1 SQL handover.
