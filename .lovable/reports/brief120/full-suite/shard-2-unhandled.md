# Brief 120 — original shard 2 unhandled error

Original run: 2,766/2,766 tests passed across 267 files; handicapReconnectFlow.test.tsx passed 3/3. The process reported one post-teardown unhandled error and is not clean suite evidence.

## Exact runner error and stack

```text
⎯⎯⎯⎯⎯⎯ Unhandled Errors ⎯⎯⎯⎯⎯⎯

Vitest caught 1 unhandled error during the test run.
This might cause false positive tests. Resolve unhandled errors to make sure your tests are not affected.

⎯⎯⎯⎯⎯ Uncaught Exception ⎯⎯⎯⎯⎯
ReferenceError: window is not defined
 ❯ reassertRouteChrome src/lib/routeChrome.ts:95:20
     93| export function reassertRouteChrome(trigger?: ReassertTrigger): void {
     94|   console.info('[chrome] reassertRouteChrome', trigger ?? 'direct');
     95|   applyRouteChrome(window.location.pathname, true);
       |                    ^
     96| }
     97| 
 ❯ Timeout._onTimeout src/lib/routeChrome.ts:106:9
 ❯ listOnTimeout node:internal/timers:685:17
 ❯ processTimers node:internal/timers:618:7

This error originated in "src/test/handicapReconnectFlow.test.tsx" test file. It doesn't mean the error was thrown inside the file itself, but while it was running.
This error was caught after test environment was torn down. Make sure to cancel any running tasks before test finishes:
- cancel timeouts using clearTimeout and clearInterval
- wait for promises to resolve using the await keyword
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

```

No test or app code will be changed for the authorized diagnostic runs.

## Authorized isolated checks

Each command ran separately and sequentially:

```sh
bunx vitest run src/test/handicapReconnectFlow.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief120/full-suite/handicap-reconnect-isolated-N.json
```

| Run | Tests passed | Files passed | Exit code | Unhandled errors |
| --- | --- | --- | --- | --- |
| 1 | 3/3 | 1/1 | 0 | 0 |
| 2 | 3/3 | 1/1 | 0 | 0 |
| 3 | 3/3 | 1/1 | 0 | 0 |

All three final JSON reports and logs are retained; the original error did not recur in these checks. Test inventory is unchanged: baseline 12,492/1,068; expected Brief 120 total 12,538/1,069, solely switchesCoachCopy120.test.tsx +46 tests/+1 file.

## Authorized shard 2 rerun

```sh
bunx vitest run $(cat .lovable/reports/brief120/full-suite/shard-2-files.txt) --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief120/full-suite/shard-2.json
```

Fresh single rerun: **2,766/2,766 tests, 267/267 files, exit 0, no unhandled errors**, duration 531.02s. Original JSON/log are preserved separately as shard-2-original.json and shard-2-original.log. Every file reconciled against the assigned list and baseline; no app or test edits. Shards 3 and 4 may now continue under the ruling.
