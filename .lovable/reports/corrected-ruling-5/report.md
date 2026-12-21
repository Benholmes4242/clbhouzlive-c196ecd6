# Corrected ruling 5, 21 Dec 2026

## What changed
- The row opened at tap time reads 'started' again. 'pending' is gone from the code.
- Where it is written: in the permission step, straight after the sign-in check, before the request is read, before the consent write, and before any England Golf call. This was already the order in the repository; a test now pins it.
- An open row always closes. Three new stored outcomes, none previously written (existing: started, success, failure): 'cancelled' (the member stepped back before sending details; the app tells a new small endpoint, whs-connect-cancel, which only closes the caller's own open row), 'abandoned' (still open after 60 minutes, closed whenever anyone next taps Connect; no schedule), 'expired' (the retry ladder ran out; helper built, used when background retries are wired). Closing sets outcome and finished_at only; the step reached stays in failure_reason.
- Writers of whs_connect_attempts.outcome, all listed: whs-record-consent (started, failure), connect-whs (started, success, failure), whs-connect-cancel (cancelled), the sweep (abandoned), the ladder helper (expired). Nothing in the app reads the column. Database functions that write it cannot be read from here.

## Tests changed (authorised by the corrected ruling: "keep 'started'; do NOT introduce 'pending'")
- connectFirstTap.test.ts: "writes a pending row for the member at tap time" renamed "writes a started row for the member at tap time"; `outcome: 'pending'` back to `outcome: 'started'`.
- connectFirstTap.test.ts: fixture `open` outcome 'pending' back to 'started'.
- fiveRulings2141.test.ts: "reads pending, then started once the details arrive" renamed "reads started throughout; the waiting note comes off once the details arrive". Removed `expect(ATTEMPT_PENDING).toBe('pending')`; `expect(updates).toEqual([{ outcome: 'started', failure_reason: null }])` now `[{ failure_reason: null }]`, because the outcome no longer changes at that point.

## Suite
Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, each part run in the foreground and its record committed before the next started.
- Part 1: 3,863 / 304 files (a5ebf9d199)
- Part 2: 3,948 / 304 files (e39d6ed901)
- Part 3: 4,168 / 304 files (3d23311ffe)
- Part 4: 4,142 / 303 files
- Total 16,121 / 1,215 / 0 failing. Before: 16,110 / 1,214 / 0.
- Delta: +11 in the new correctedRuling5.test.ts; two renames as above (one removed, one added each), no other change by name.

## Not done / not verified
- Nothing deployed. The retry columns must exist before connect-whs is deployed.
- Background retries stay unwired, so 'expired' is not yet written by anything.
- The cancel step was not exercised against the live service.
