# Brief 169 — Settings redesign: STOPPED at shard 2

Baseline: Brief 168, 13,684 tests across 1,125 files.
Command per shard: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=…`

| Run | Result | Commit |
|---|---|---|
| Build | — | `3354d278a6`, `f336ad95ff` |
| Affected files (29) | 645/645 | — |
| Shard 1 | 3,261/3,261, 282 files | `87dbce2ed8` |
| Shard 2 | **STOP** — 3,280 passed of 3,280 counted, 0 failed tests, 10 of 282 files failed | not committed |

## STOP — shard 2 (12 Dec 2026, 19:34 UTC)

The run took 7m52s (shard 1 took 2m18s). Its end notice read, in full:

```
3280 3280 0 282
FAILED FILE /dev-server/src/test/brief25Geocode.test.ts
FAILED FILE /dev-server/src/test/cb75DotOneNoticeDot.test.tsx
FAILED FILE /dev-server/src/test/courseVerdict.test.ts
FAILED FILE /dev-server/src/test/membersListRules.test.ts
FAILED FILE /dev-server/src/test/profileSheetV3.test.tsx
FAILED FILE /dev-server/src/test/scorecardGlassAccessibility.test.tsx
FAILED FILE /dev-server/src/test/searchOverlayYourCourses.test.tsx
FAILED FILE /dev-server/src/test/tourPlayerHeroBand.test.tsx
FAILED FILE /dev-server/src/test/youTabNoGate.test.ts
FAILED FILE /dev-server/src/components/media-system/utils/feedMapper.streamId.test.ts
```

No individual test failed: every counted test passed, and ten files failed as files (they did not run to completion).
The file, line and tool's own words cannot be given: the sandbox's /tmp was wiped while the run was in progress, taking the JSON, the log and the runner script with it, so there is no shard 2 JSON to commit.
None of the ten files is in Brief 169's authorised list and none imports a file this brief changed.
Nothing was rerun and no test or source was changed after the stop. Shards 3 and 4, the reconciliation and the final report are not done.
