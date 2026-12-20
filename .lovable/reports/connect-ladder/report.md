# Connect-flow retry brief — release held

## Verified result

The in-session retry implementation is written, not deployed. The background module contains pure, unwired rules only. There is no background credential persistence, scheduling, cancellation, pending-screen integration or success push in this change. No SQL or migration was run or written in this reporting continuation. No existing test was edited, deleted, renamed or rewritten.

The earlier investigation's live consent failure is not reverified here. The source does explicitly insert `connection_id: null` before a connection exists in `_shared/whsConsent.ts`. A current table definition and the exact refusal are needed before prescribing a safe database fix. Do not treat the source shape as proof of the live constraint.

## Tests

Command, N = 1 through 4 sequentially:

`env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/qcf/shardN.json`

Before: 16,019 tests / 1,208 files / 0 failing (Brief 228's committed s1–s4 records).

After: 3,839 + 3,945 + 4,152 + 4,102 = 16,038 tests / 1,209 files / 0 failing. File totals are 303 + 303 + 303 + 300. Reconciled by assertion names and filenames against the baseline: exactly one new file, `src/test/connectLadder.test.ts`, with 19 cases. No removed files or changed existing assertion inventories. Vitest's JSON `numTotalTestSuites` includes describe groups, so file totals come from the distinct `testResults` filenames, not that field.

Focused command from the earlier run:

`bunx vitest run src/test/connectLadder.test.ts src/test/connectWhsAttemptRules.test.ts src/test/wholeDay1219.test.ts src/test/egCrossMemberGuards.test.ts src/test/whsConnectConsent.test.tsx src/test/vaultAnswerRead.test.ts src/test/consentScreenMock.test.tsx`

Result: 81 / 81 tests, 7 files. No new focused execution in this reporting continuation.

Final `oj typecheck -b --noEmit` and `deno check supabase/functions/connect-whs/index.ts` both exit 0. The latest observed platform entries at 20:22:52 and 20:24:24 UTC say `build OK`.

### Record-saving exception

The background runner completed all four quarters but the expected project records and inter-quarter commits were absent on inspection. Recovered from /tmp/qcf and committed separately after all quarters finished:

- s1: c64146a683
- s2: 8b3616e7ab
- s3: 6fb791d1bb
- s4: 8bc49c6f43

This does not satisfy the standing requirement to commit each quarter before starting the next. It is disclosed, not represented as compliant.

## Stop: brief contradictions

1. The brief says **“All times are measured from the member's original attempt, not from the previous retry.”** It also says **“IN SESSION ... 2s, 5s, 15s, 25s - about 47 seconds in total.”** Original-attempt offsets end at about 25 seconds; successive waits sum to 47 seconds. The current implementation follows successive waits (`attemptRules.ts:91–96`). Ben must choose; no deployment until resolved.

2. The brief lists four in-session retries and ten background rungs, then says **“Fourteen attempts across twelve hours, then stop.”** Including the original tap gives fifteen attempts. The current modules number fourteen retries plus the original tap. Ben must choose whether the original tap counts toward fourteen; no rung is silently removed.

## Additional known unfinished defect

`_shared/whsConnectLadder.ts:120` currently stops after `end + LADDER_LIFETIME_MS * LADDER_JITTER`, permitting a healthy-token gate until 14.4 hours. This contradicts the brief's twelve-hour stop. The existing new test checks fifteen hours, not the interval immediately after twelve. This dormant rule is not used by any function, but must be corrected and regression-tested before background wiring. The passing suite does not prove the twelve-hour boundary.

## Dependencies and remaining work

- Retry instrumentation writes `retry_of`, `rung` and `ladder`. Their presence and constraints in the live attempt table are not verified in this continuation. Failed recording currently returns null rather than proving every attempt is stored.
- Pending retry storage, one-ladder-per-member concurrency, cancel/re-enter, stop-on-other-route-success, stop-on-erasure and vault removal with answer checking/admin alert must precede any background execution.
- Consent must cover temporary retention of unverified credentials. Existing legally operative wording is frozen; Ben supplies the exact addition. No draft legal wording is substituted.
- Both handicap and manage screens need short and long pending states. The successful background connection needs its required push and normal-screen transition. The twelve-hour terminal state needs Reconnect. None is claimed complete here.
- Ben supplies exact short/long pending text, success notification, terminal text and token-gap text.
- The existing-connection action guard is not changed or exercised in this change.
- The earlier source trace found member-facing token-refresh copy and free-text `health.detail` rendering on ManageScreen; it did not constitute a live end-to-end check that every engineer token message is excluded. That proof and any required suppression remain open.
- No live member attempt, cancellation, cleanup, push delivery, device walk, deployment or publishing was performed.

Anything Ben must execute will be pasted in chat in full, never left only in this report. No unverified table alteration is prescribed here.