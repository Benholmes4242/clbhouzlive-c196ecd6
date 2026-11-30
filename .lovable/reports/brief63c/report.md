# Brief 63C — Live tab, suspended (report)

Status: **OPEN — STOPPED on the actual shard-4 failure below.**

## Actual post-item-4 four-shard result — STOP (30 Nov 2026)

Tested source revision: `b0b47da8ef7fc3069809d1d0cd57fc23eb91e950`; the working tree was clean before and after shard 4. No source or test changes were made during the shard-4 request.

Commands: `bunx vitest run --shard=1/4 --maxWorkers=2`, then `--shard=2/4`, then `--shard=3/4`, then `bunx vitest run --shard=4/4 --maxWorkers=2`. Shards 1–3 are the retained post-correction runs, not the superseded run.

| Shard | Passed tests | Failed tests | Passed files | Failed files | Duration |
|---|---:|---:|---:|---:|---:|
| 1 | 2,664 | 0 | 250 | 0 | 415.06s |
| 2 | 2,646 | 0 | 250 | 0 | 398.51s |
| 3 | 2,832 | 0 | 250 | 0 | 376.53s |
| 4 | 3,034 | 1 | 249 | 1 | 364.05s |
| Total | **11,176** | **1** | **999** | **1** | |

Executed: **11,177 tests / 1,000 files**. This is not an all-pass result. Baseline inventory was 11,150 / 994; no tests were edited in this request. Reports remain OPEN.

Tool's own failure output:

```text
FAIL  src/test/brief63dSearch.test.tsx > Brief 63D search > hides the cut line while searching
AssertionError: expected null not to be null
 ❯ src/test/brief63dSearch.test.tsx:61:62
     59|     setup();
     60|     const v = mount();
     61|     expect(v.container.querySelector('[data-lb63-cut]')).not.toBeNull(…
       |                                                              ^
     62|     expect(v.container.querySelector('[data-lb63-your-players]')).not.…
     63|     open(v); type(v, 'smith');

 Test Files  1 failed | 249 passed (250)
      Tests  1 failed | 3034 passed (3035)
   Start at  10:52:55
   Duration  364.05s
```

Shard 4 exited 1. STOP: no test edit, no rerun, and no closeout. Raw post-correction logs are retained under `.lovable/reports/brief63-rulings/final-item4/`, including `shard-4.log`; earlier shard logs remain superseded. Historical build descriptions below are not current run status.

## Historical implementation report (superseded test status)

Status: built; four shards NOT run (held with Brief 63's 12 pending test failures; no tests edited).

## Built
- §1 Trigger: existing `suspended` flag (live and current_round_status = 'suspended').
- §2 Hero: unchanged suspended path of OverviewHybridPhoto — kicker from the existing suspended heroStateLine, `ov48-kicker-suspended` (#F2A33A via --ov48-warning), no live dot. Leader card sub-line "{Lead words} when play stopped" via the Brief 63A tab-only `betweenTab` opt-in, now also applied when state is suspended (overview passes none). Lead words shared with 63A through one helper (`liveTabLeadWords`), new `liveTabSuspendedSub`.
- §3 Note card `.lb63c-note` directly under the hero, above the tiles, at the exact specified geometry/colours/copy.
- §4 Tiles, Your players and board as Brief 63; board head `live={!between && !suspended}`. Scores rendered as received.
- Locale keys `liveTab.suspended.*` in six locales.

## Tests
- New `src/test/brief63cSuspended.test.tsx` (4): suspended hero + note + no board live dot; flag cleared returns to live; sub-line wording; real hero renders the amber kicker with no live class.
- Focused: 5 files / 60 tests passed.
- Projected full total once shards run: 11,150 / 994 + 12 + 4 + 3 + 4 (brief63, 63a, 63b, 63c). Not claimed until shards pass.

No SQL, migrations, feed_config or round_pool_cap changes. No suspended event in preview: no screenshots.
