# Approved search-button correction — 7 December 2026

Only app change: `src/features/tourhub/tournament-v2/sections/FullBoardSheet.tsx:177` adds `gridTemplateColumns: 'minmax(0, 1fr)'` immediately after `display: 'grid'` on the 28px search button. No other app change, test edit or guard exception.

Command:

```sh
bunx vitest run src/test/fixOverflowSource.test.ts src/test/fullBoard117.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/approved-grid/focused.json
```

Result: **50/50 tests passed across 2/2 files**, comprising `fixOverflowSource.test.ts` **9/9** and `fullBoard117.test.tsx` **41/41**. Test counts before/after: **50/50**, unchanged. No tests deleted, renamed or rewritten for this continuation. Full-suite target before/after this one-line correction: **12,492 / 1,068**, unchanged; final joint verification is reported separately after all four shards.

The first approved-correction shard-3 attempt exhausted the foreground 600-second waiting limit with no final JSON and no test-failure result. Its partial log is retained only as non-result apparatus evidence under `full-suite/prior-failed-shard-3/shard-3-wait-limit-partial.log`; it is not combined with any run. A fresh single-call shard 3 uses identical Vitest arguments and a 3,600-second allowance. The earlier unexpected failed run remains separately under `full-suite/prior-failed-shard-3/` as historical evidence, not passing verification.
