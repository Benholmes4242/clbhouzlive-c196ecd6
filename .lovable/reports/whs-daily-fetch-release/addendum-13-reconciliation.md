# Addendum 13 — module reconciliation report

No SQL run, no migration written, nothing deployed, nothing scheduled. The sweep stays active.

## Which file survives
`_shared/whs-fetch-core.ts` (`fetchAndUpsertRounds(sb, conn, token, stampReleased)`). `_shared/whs-sync-connection.ts` is **deleted**.
`await upsertScores(` now appears exactly once in `supabase/functions`: `_shared/whs-fetch-core.ts`.

## What moved out of whs-sync-connection.ts
| Piece | New home |
|---|---|
| `syncOneConnection` policy: decrypt, sign-in, preauth_expired rule, error→status, partial detection, snapshot, connection update | `sync-whs-due/syncConnection.ts` and a separate copy in `whs-sync-worker/syncConnection.ts` |
| `markFailure`, `computeNextSyncAfter`, backoff constants, `MAX_CONSECUTIVE_FAILURES` | both caller files (intentional duplicate) |
| Drain hole pass (50) | sweep file, via exported `enrichPendingHoles`, after the core |
| `maybeEnqueueAnalyticsPush` | `_shared/course-analytics-push.ts` (sole caller: sweep) |
| `preAuthTokenProblem` (opening guard) | `_shared/eg-preauth-guard.ts` (sweep + worker) |

`connect-whs` and `sync-whs-one` now call the core. connect-whs's local `upsertFriends` copy is gone; the core uses the shared one.

The preauth_expired rule is identical in every caller: sweep and worker return `preauth_expired` with no write; sync-whs-one returns 503 `eg_connection_refreshing` with no write; connect-whs keeps its own pre-existing handling (no connection row exists yet).

## Handicap index
- Core returns the coerced index in both modes; writes `user_profiles` only when `stampReleased`.
- Worker, deferred: no profile write, no snapshot; the index goes to `whs_sync_queue.handicap_index_pending` on completion.
- `whs-release`: applies `handicap_index_pending` (profile + snapshot) in the same pass that stamps the rounds, before the queue row is stamped. The rounds_released push lands with its category.
- Inline (sweep, sync-whs-one, connect-whs, worker for incomplete connections): core writes the profile, caller writes its own snapshot.

## Page size, conditions
1. `initial_sync_complete` is set only when the scores fetch succeeded (sweep, worker, connect-whs; sync-whs-one now also sets it, since it only marks ok after a successful fetch). **This is a change:** previously the sweep and connect-whs set it on any authenticated run, even when list-scores failed. That was the stranding defect.
2. Worker logs `scores_fetch_history` vs `scores_fetch_latest` per connection and adds `historyFetches` / `latestFetches` to its run summary. The sweep logs the same events.

## course_analytics_updated
- `whs-release` no longer sends it.
- After the sweep is retired, **nothing** sends it. It is dead at cutover. Removing it touches `notifRoute.ts`, `activityLinks.ts`, `notificationCategories.ts` and the `notifRoute.parity.test.ts` cases (lines 114, 231–232). Those test edits are not authorised yet, so removal is proposed for cutover, not done.

## Handicap check
`coerceHandicapIndex`: null / blank string → null; otherwise `Number(x)`, kept only if finite. The type is `EgUserDetails.HandicapIndex: number` in eg-api.ts. The scores payload also carries a separate `HandicapIndexText: string | null`. I can't observe a live response from here, so the runtime type is confirmed only by the type declaration.

## Behaviour notes
- sync-whs-one: a scores or friends fetch failure still returns 500 `sync_failed` and doesn't mark the row ok. But the core may already have stored whatever did fetch. Before, it wrote nothing.
- connect-whs: the core fetches user details a second time. If that fails, the profile index from the step-6 read is still written, so the old visible behaviour holds.

## Tests
- `courseMappingOnSync.test.ts` (approved, Addenda 12 Q1): replaced the per-file `it.each` (3 cases: connect-whs, sync-whs-due, sync-whs-one, each asserting `expect(src.match(/await upsertScores\(/g)).toHaveLength(1)` and no `requestCourseMapping`) with one whole-tree case (exactly one site, in the core) plus four per-caller cases (each calls `fetchAndUpsertRounds`, no `requestCourseMapping`). 11 → 13.
- New `whsFetchCore13.test.ts`: 5 tests (coercion, deferred = no profile write / no evaluation / no rpc, inline write once, NaN/empty never written, 300 then 30).
- Focused: 7 files passed individually, 63/63. Deno typecheck passed for all five functions.
- Full four-shard suite: not run for this checkpoint. Expected delta against 11,928 / 1,053: +7 tests, +1 file.
- Q2 (Settings 12 categories) is still on hold until the category lands.
