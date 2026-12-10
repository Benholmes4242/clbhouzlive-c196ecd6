# Addendum 17 — due gate vs drain window

Code commit `b3b7ea71d4`. No SQL, migrations or feed_config changes.

## Every write of next_sync_after
| Where | Path | Changed? |
|---|---|---|
| whs-sync-worker/syncConnection.ts `syncOneConnection` (ok/partial update) | SUCCESS | YES: now `null` (was now+4h) |
| whs-sync-worker/syncConnection.ts `markFailure` | failure | no: same backoff |
| whs-sync-worker/index.ts catch block (`unknown_error`) | failure | no |
| connect-whs/index.ts reconnect of soft-deleted row | connect: already `null` | no: already eligible for next run |
| sync-whs-one | never writes it (comment-enforced) | no |
| sync-whs-due/syncConnection.ts success + markFailure, sync-whs-due/index.ts catch | legacy no-queue sweep, separate copy | no: has no queue key, so its 4h throttle is its only dedup. Not deployed. |
| whs-sync-enqueue | reads only (`is.null or lte now`) | unchanged |

## Change
The backoff rule moved, with identical failure maths (5·2^n min, cap 1440), into the pure `_shared/whsQueueRules.ts` `nextSyncAfter`. On success it returns null. The worker's `computeNextSyncAfter` wraps it. The `DEFAULT_SYNC_INTERVAL_HOURS` constant was removed from the worker.

## Tests
New `src/test/whsDueGate17.test.ts` (4): success → null and eligible next run; completion at the window's far end is still enqueued; failure skipped until the backoff passes; escalation 5,10,…,1280,1440 is unchanged. No existing test edited.

## Shards (each JSON committed before the next)
| Shard | Tests | Commit |
|---|---|---|
| 1/4 | 3,175 | `4aa4a757ba` |
| 2/4 | 3,231 | `fdaa3d7074` |
| 3/4 | 3,321 | `29f150c941` |
| 4/4 | 3,516 | `f1d49c07a2` |

Totals 13,239 / 1,097 (Brief 146) → 13,243 / 1,098. Only delta: `whsDueGate17.test.ts` +4.

## Deploy
whs-sync-worker, source SHA-256 `a7bece6f0c825c8e98b34701e8f98181ccecdabf45413878de155734f609b89b`. No callers changed.

## For Ben
Connections synced before this deploy still carry the old now+4h value. Those values clear by themselves within 4h, or Ben may clear them by hand.
