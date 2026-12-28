# Brief 266 — Profile Overview Tidy (Form out, Top 100 courses row, inline bio More)

Date: 28 Dec 2026

## Patch application

- Applied `/mnt/user-uploads/projects/74d6ba70-bf1d-4665-bd9a-aff281e4c1df/brief266.patch` cleanly via `patch -p1` with zero fuzz, zero rejects and zero local edits.
- Committed as `396c0d744f` (17 files: 13 modified, 4 created).
- Build check (`/tmp/observability/build-errors.log`): `=== build 2026-12-28T16:59:23Z === build OK`.

## Focused test run (16 files)

Command: `bunx vitest run --maxWorkers=2 <16 files>`

Result: **16 files passed / 365 tests passed / 0 failures** (`brief266.test.tsx`: 9/9).

- `src/test/brief235.test.tsx`: 49
- `src/test/brief237.test.tsx`: 33
- `src/test/brief245.test.tsx`: 38
- `src/test/brief259.test.tsx`: 29
- `src/test/brief259Entry.test.tsx`: 6
- `src/test/brief262.test.tsx`: 12
- `src/test/brief264.test.tsx`: 8
- `src/test/brief265.test.tsx`: 7
- `src/test/brief266.test.tsx`: 9
- `src/test/heroConnectExample.test.tsx`: 16
- `src/test/hh3HeadToHead.test.tsx`: 24
- `src/test/honoursPhase2.test.tsx`: 94
- `src/test/oneIndexChart.test.tsx`: 10
- `src/test/profile104.test.tsx`: 4
- `src/test/profile98.test.tsx`: 20
- `src/test/profileBioFull.test.tsx`: 6

## Full test suite (4 sequentially committed parts)

| Part | Files | Passed | Failed | DB-guard refusals |
|---|---:|---:|---:|---|
| 1 (lines 1–315) | 315 | 4,782 | 0 | 228 requests, 1 realtime (20 files) |
| 2 (lines 316–630) | 315 | 4,304 | 0 | 734 requests, 0 realtime (42 files) |
| 3 (lines 631–945) | 315 | 3,828 | 0 | 225 requests, 0 realtime (28 files) |
| 4 (lines 946–1259) | 314 | 4,060 | 0 | 676 requests, 0 realtime (50 files) |
| **Total** | **1,259** | **16,974** | **0** | **1,863 requests, 1 realtime (140 files)** |

### Reconciliation

- Previous full-suite baseline: **16,965 tests / 1,258 files**.
- Delta: **+9 tests / +1 file** (`src/test/brief266.test.tsx`, T1–T9).
- Modified existing tests (exactly as in `brief266.patch`, net 0 test-count delta):
  - `src/test/brief235.test.tsx` (2 test blocks updated for Top 100 courses row & section order)
  - `src/test/brief237.test.tsx` (item 2 suite updated for Top 100 courses row)
  - `src/test/brief245.test.tsx` (tour pro count `'2 earned'`)
  - `src/test/brief259Entry.test.tsx` (list row clicks updated to Top 100 tile presses)
  - `src/test/brief265.test.tsx` (USA list click updated to Top 100 tile press)
  - `src/test/heroConnectExample.test.tsx` (CE1 Overview chart assertion updated)
  - `src/test/honoursPhase2.test.tsx` (states 1 & 3, GB&I tile label/figure, locked-tile tap, locked medal tone)
  - `src/test/oneIndexChart.test.tsx` (3 Overview source lines removed; hero line kept)
