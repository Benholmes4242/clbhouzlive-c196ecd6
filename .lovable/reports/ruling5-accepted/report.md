# Ruling 5 accepted, with one change (Ben, 21 Dec 2026, 08:47)

## Built
- `whs-connect-sweep`: nightly server step, x-cron-secret only (same check as the other handicap jobs), reads nothing from the request, runs the one shared close (`closeAbandonedAttempts`). The close on each new tap stays as a backstop.
- No change to the rule itself: rows still 'started', not finished, opened more than 60 minutes ago become 'abandoned'.

## Confirmed
- `whs-connect-cancel` takes the member from the verified session (`auth.getUser` on the bearer token). The body accepts only `attempt_id`; the update is filtered by that id AND the session member AND still open. A `user_id` in the body is ignored.
- The sweep takes no id at all: age and open state only.
- Both are pinned by `src/test/connectSweepNightly.test.ts` (5 checks).

## Deployed 08:55 UTC, 21 Dec
whs-record-consent, connect-whs, whs-connect-cancel, whs-connect-sweep, from commit 61da0c1757. Deployed after part 1 of the suite and before parts 2 to 4 finished (all passed).
Live, without sign-in: sweep 401, cancel 401 (with a foreign user_id in the body), consent 401. A signed-in call was not made.

## Outcome writers (all edge functions; no database function touches the table, per Ben)
| Writer | Values |
|---|---|
| whs-record-consent | started, failure, abandoned (backstop close) |
| connect-whs | started, success, failure |
| whs-connect-cancel | cancelled |
| whs-connect-sweep (nightly) | abandoned |
| ladder helper (unwired) | expired |

## Suite
`bunx vitest run --shard=N/4 --maxWorkers=2`. Before 16,121 / 1,215 / 0. After 16,126 / 1,216 / 0. +5, all in connectSweepNightly.test.ts. No test changed, renamed or removed. Parts committed in turn: cfc2e7c726, e2947bfb85, 37bb4a8442, c79c275331.

## For Ben to run
The schedule statement is in the chat message (not run from here).
