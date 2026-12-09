# Addendum 16 — the worker paces itself across the drain window

App commit `601c705d66`. No SQL, migrations or feed_config.

- `_shared/whsQueueRules.ts` `pacedClaimCount`: elapsed from the run's earliest enqueued_at; fraction = min(1, elapsed / drain_window_minutes); target = ceil(total × fraction); to_claim = max(0, min(target − done, claim_batch)). Zero rows → 0.
- Worker: the current run is the newest (run_date, run_hour) in the queue; it counts total, done (completed_at or failed_at not null) and the earliest enqueued_at, then claims `to_claim` through the unchanged `claim_whs_sync_batch`. Both drain_window_minutes and claim_batch are read from whs_sync_config on every tick. Zero → immediate exit. Quiet-hours decision unchanged, per claim.
- Note: the claim RPC itself isn't scoped to one run, so if an older run still had claimable rows, they'd be claimed first inside the same paced count.

Tests: new `src/test/whsPacing16.test.ts`, 8 tests. No existing test edited.

Baseline 13,175 / 1,090 → **13,183 / 1,091**; +8 / +1, all `whsPacing16`.

| Group | Tests | Commit |
|---|---|---|
| 1/4 | 3,150 | `d1b1997d52` |
| 2/4 | 3,214 | `76fd2a76cb` |
| 3/4 | 3,307 | `2db8ac3269` |
| 4/4 | 3,512 | `e2d991dcd7` |

Deployed `whs-sync-worker`, source SHA-256 `14661502e578dfdadea891ebd9196b40dc53440281a8619e9278e7e556b7987d`.
