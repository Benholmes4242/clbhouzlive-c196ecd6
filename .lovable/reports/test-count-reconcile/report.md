# Test-count reconciliation (496ba71b67 → 36c663d8df)

`vitest list --json` was available but did not finish within 590 s, twice, with no output. Both commits were therefore run as four sequential shards with `--reporter=json --maxWorkers=2`. The per-shard JSON files are in this folder.

| Shard | 496ba71b67 | 36c663d8df |
|---|---|---|
| 1 | 2,687 / 251 | 2,701 / 252 |
| 2 | 2,686 / 251 | 2,689 / 252 |
| 3 | 2,835 / 251 | 2,840 / 252 |
| 4 | **3,074 / 251** | 3,074 / 251 |
| Total | **11,282 / 1,004** | 11,304 / 1,007 |

There were zero failures and zero skips in all eight shards.

Files whose counts differ:
- `src/test/adminHealthRoleLoading.test.tsx`: absent → 6 (929a00262d)
- `src/test/adminSettingsV3.test.tsx`: absent → 9 (59f5dad0b8 added 8, 3f3c358380 added 1)
- `src/test/newsFixes.test.tsx`: absent → 7 (6cbbe2b34d)

No other file's count changed, and no file appears in only one list besides these three. No file-scanning test gained cases, and no collection errors or skipped files occurred.

The +10 comes from an error in the earlier report. It gave shard 4 at 496ba71b67 as 3,064 / 250, which is the Brief 64C figure. The rerun measures 3,074 / 251, so the correct total for that commit was 11,282 / 1,004 and the earlier 11,272 was wrong. `webHomeFixes.test.tsx` has 29 cases.

Reconciled baseline: **11,304 / 1,007 at 36c663d8df** = 11,253 / 1,003 + webHomeFixes 29 + adminHealthRoleLoading 6 + adminSettingsV3 9 + newsFixes 7.
