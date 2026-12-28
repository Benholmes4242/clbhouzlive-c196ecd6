# STOP — full suite part 3, 28 December 2026

## Exact failure

Command: bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/weekly-retirement-suite/part-3.json

Exit 1. src/test/brief259.test.tsx:337:60
Test: Brief 260 collection views > bleeds paper through the notch and restores the previous class shield and backgrounds
Assertion: expect(document.documentElement.style.backgroundColor).toBe('rgb(236, 230, 216)')
Tool error: AssertionError: expected 'rgb(10, 10, 12)' to be 'rgb(236, 230, 216)' // Object.is equality
Expected: rgb(236, 230, 216)
Received: rgb(10, 10, 12)

The collection test and collection implementation are outside this request's edited application paths. No cause established; not classified as a flake. No test or application change, no rerun and no part 4 started after this failure. Await Ben's ruling.

## Counts

Part 1: 4,086 passed / 314 files, zero failures; saved 48677694a2 before part 2.
Part 2: 4,168 passed / 314 files, zero failures; saved a157df86f8 before part 3.
Part 3: 4,367 executed, 4,366 passed, one failed / 314 files (313 passed, one failed), 166.44 seconds.
Combined executed: 12,621 tests / 942 files; 12,620 passed, one failed. Part 4 not run. These are partial-suite totals, not a full-suite pass.
Last verified full suite: 16,936 tests / 1,253 files (Brief 262). Expected inventory: 16,940 / 1,254, exactly four new imageCompletion28Dec.test.ts cases and one file. No existing test deleted, renamed or rewritten.
Focused upload command/result remains 34/34 across four files, as recorded in retirement-and-images.md. No SQL or backfill performed here; no migration file, edge deployment or video change.

Part 3 database guard refused 382 requests and zero realtime connections in 32 test files. Across executed parts it refused 1,439 requests and one realtime connection; none reached the database.
