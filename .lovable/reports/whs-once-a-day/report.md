# Handicap sync: one fetch per member per day, plus the release fix (23 Dec 2026)

No statement was run against the database. No database function body appears in this file.

## Counts
Command: `bunx vitest run --shard=N/4 --maxWorkers=2`, each part committed before the next.

| Part | Commit | Tests | Files | Failed |
|---|---|---|---|---|
| 1 | a6c0a78f60 | 4,015 | 310 | 0 |
| 2 | a14a0ee777 | 4,063 | 310 | 0 |
| 3 | 25d1daf25f | 4,285 | 310 | 0 |
| 4 | b40458e810 | 4,274 | 307 | 0 |
| **Total** | | **16,637** | **1,237** | **0** |

Before (Brief 249): 16,611 / 1,236 / 0. Difference by file: `src/test/whsOncePerDay.test.ts` 0 → 26. Nothing else moved.

## Existing test lines changed (the cadence wording Ben ruled on)
- `src/test/egSyncWordingTruth.test.ts` header comment (old lines 2–5): "four times a day … No screen may say daily" → "once a day … never daily".
- same file, old line 27 (title): `the disconnect sheet says every 6 hours, never daily` → `the disconnect sheet says once a day, never daily`.
- same file, old line 29: `expect(src).toContain('we check England Golf every 6 hours');` → `expect(src).toContain('we check England Golf once a day');`
- same file, old line 34: the forbidden pattern ended `check England Golf (daily|every day|once a day)`; now `check England Golf (daily|every day)`. "daily" is still refused everywhere.
- `src/test/consentScreenMock.test.tsx:51`: `['How often', 'Up to four times a day', …]` → `['How often', 'Once a day', …]`.

No other existing test changed. `whsPacing16.test.ts` is untouched: its "past the window every outstanding row is claimable up to the ceiling" case still describes `pacedClaimCount`, which is now only the upper bound; the worker narrows it with `catchUpClaimCount`.

## Change 1: release
- `whs-release/index.ts`: still sends `p_run_date` (the claim's signature keeps it). Before releasing a batch it reads each connection's last sync time and drops a held index when the connection has synced again since the row completed (`pendingIndexSuperseded`). The row and its rounds are still released.
- Why the guard: with the date filter gone, the first release claims every old held row. Without the guard each would write its two-week-old index back over the current one.
- The date filter itself is in the database claim and is Ben's to remove.

## Change 2: enqueue
- Selection unchanged. Nothing counts runs.
- New: rows still open from an earlier run are closed (`[superseded]`, failed) before this run is enqueued.
- The same-run repair is left in place; it only acts if the function is invoked twice in one London hour.

## Change 3: worker
- Hand back: a row stopped by our token or the 90-second budget has its attempt returned and stays claimed (taken again after the stale interval).
- Token pause: after England Golf refuses our token, nothing is claimed for 30 minutes (found from the handed-back row's `[token]` mark, no new table or setting).
- Catch-up: after the drain window, open rows are taken at the run's spacing (window / members). In-window pacing is untouched.
- One further try: a row that failed for a reason worth retrying (never refused details) is reopened once, 6 hours after it failed, one row per spacing, with exactly one attempt.

## Change 4: refresh on opening the handicap screen
- `sync-whs-one`: header `x-whs-trigger: open`. Runs only when the last success and the last attempt are both over an hour old, and only for the one caller that wins the claim on `last_attempted_at`. Parked: refused for every caller. Refused details: skipped on open. Deleted connections are never read.
- The function now answers the browser preflight (it returned 405 before, so "Sync now" could not work from a web browser).
- App: `useRefreshOnOpen` in `WhsHandicapTab`, own screen only, silent. `invalidateAfterSync` is the one refresh list for this and for "Sync now".
- The member comes from the verified session only.

## Change 5: wording
Manage screen (3 lines), disconnect sheet, consent screen: "once a day" / "Once a day".

## Deployed
`whs-release`, `whs-sync-enqueue`, `whs-sync-worker`, `sync-whs-one` at 12:28 UTC. Probes: preflight 204 with the headers; no sign-in 401; the three scheduled functions 401 without the cron secret. Worker log shows no error in the ticks after deploy.

## The six-hourly question
The job meant was `sync-whs-due`. It is not among the seven live jobs, so it is not running. Functions that call England Golf: `connect-whs`, `sync-whs-one`, `whs-sync-worker`, `backfill-whs-holes`, and `sync-whs-due` (unscheduled). No function is named `whs-course-divergence-check` and no function code refers to it, so that job runs inside the database; whether its command makes a web request cannot be seen from here.

## Not checked
- Any of this against live data; a signed-in refresh on open; the release after the claim is changed.
- The returned shape of the two claims beyond the generated types.
