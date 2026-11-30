
## Closeout — four sequential shards (code of 771d46f283)
- Shard 1: 2,665 / 2,665 passed, 251 files (rerun once after the noPressScale.test.ts:122 15000ms timeout; it passed, so the authorised timeout change was not used and no test was edited)
- Shard 2: 2,660 / 2,660, 251 files
- Shard 3: 2,829 / 2,829, 251 files
- Shard 4: 3,024 / 3,024, 248 files
- Total: 11,178 tests, 1,001 files, zero failures.

Reconciled from 11,150 / 994 (+28 tests, +7 files):
- New files (+31): brief63LiveTab 12, brief63aBetween 4, brief63bStartsToday 3, brief63cSuspended 4, brief63dSearch 4, brief63Rulings 3, brief63CutBoundary 1.
- Retired (−3, leaderboardsPage.test.tsx 22 → 19, per the 63–63E rulings): "live below the field gate shows ON COURSE and LOW TODAY, no lead and no average"; "(a) between rounds: AFTER ROUND 1 kicker, no LIVE marker, no figure row, no legend"; "(e) the movement legend renders only when a movement mark exists".
- Repointed with count unchanged: removeBoardHoleMarks.test.tsx (6), tourDockCorrections.test.tsx (6).
- Fixture-only corrections, no assertion changed: brief63LiveTab.test.tsx and brief63dSearch.test.tsx.

Status: CLOSED. Live/between/starts-today/suspended phone screenshots remain unverified (no such event in preview).
