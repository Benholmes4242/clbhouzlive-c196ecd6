# Six year-boundary clock freezes — 1 Jan 2027

## Scope and authorisation

Ben authorised freezing the clock in the six remaining year-boundary test files, matching each freeze to its own fixtures and editing no expectation. Implementation commit: `8d623d8862`.

Every file uses `vi.useFakeTimers({ toFake: ['Date'] })`, `vi.setSystemTime(...)` in `beforeEach`, and `vi.useRealTimers()` in `afterEach`. No assertion, fixture, test name or application source changed.

| Test file | Frozen clock | Fixture reason |
|---|---|---|
| `src/test/latestReviewsActions145.test.tsx` | `2026-12-31T12:00:00Z` | Review `2026-11-10`; beyond the footer's six-day relative-age branch, so it reads `Nov` |
| `src/test/cb106ClubWhatGolfersSay.test.tsx` | `2026-10-27T12:00:00Z` | Review `2026-10-26`; matches the explicit `now` in the current-year/year-shown helper test |
| `src/test/profileRailFollowup.test.tsx` | `2026-11-16T00:00:00Z` (`TODAY`) | Bars dated August/November 2026; the deliberate `12 Nov 2025` year-shown branch stays year-shown |
| `src/test/proProfileBuildOne.test.tsx` | `2026-11-16T12:00:00Z` | Event `2026-11-05` to `2026-11-08`; keeps `BEST FINISH 2026` and the 2026 season |
| `src/test/proProfileBuildOneB.test.tsx` | `2026-11-01T12:00:00Z` | Event `2026-10-15` to `2026-10-17`; keeps the 2026 season and hero figures |
| `src/test/proResultsSwitch.test.tsx` | `2026-11-01T12:00:00Z` | Event `2026-10-15` to `2026-10-17`; keeps `2026 SEASON` |

## Year-shown check

None of the six needs a 2027 clock. Two files deliberately cover both branches and retain both under their 2026 freeze:

- `cb106ClubWhatGolfersSay.test.tsx:133-135`: `reviewMetaDate('2024-05-03', new Date('2026-10-27'))` remains `'3 May 2024'`; the 2026 date remains `'3 May'`.
- `profileRailFollowup.test.tsx:140-143`: the 2025 bar remains `'12 Nov 2025'`; the 2026 bar remains `'12 Nov'`.

The other four expect bare-month or 2026-season output only. `reviewMetaDate` (`ClubWhatGolfersSay.tsx:23-27`) and the profile-form date (`HeroHandicapDisplay.tsx:148`) add the year only when the fixture year differs from the clock year. `shortAge` (`watchMiddle.ts:38-51`) uses relative days through six days, then a bare month in the current year and month-plus-year otherwise.

## Focused run

Command:

```
bunx vitest run src/test/latestReviewsActions145.test.tsx src/test/cb106ClubWhatGolfersSay.test.tsx src/test/profileRailFollowup.test.tsx src/test/proProfileBuildOne.test.tsx src/test/proProfileBuildOneB.test.tsx src/test/proResultsSwitch.test.tsx --maxWorkers=2
```

Final result: **6 files / 109 tests / 109 passed / 0 failed**.

The first attempt froze Latest reviews at `2026-11-16`, six days after its `2026-11-10` fixture, so `shortAge` correctly returned `6d` instead of `Nov`. That freeze date alone was corrected to `2026-12-31`; the assertion was not edited. The other five files passed on the first run.

Platform check: `/tmp/observability/build-errors.log` reported `build OK` at `2027-01-01T12:06:37Z`.

## Full suite

Baseline from `.lovable/reports/shared-round-suite/year-boundary.md`: **1,281 files / 17,191 tests / 17,174 passed / 17 failed / 0 skipped** — one inherited erasure-guard failure plus the sixteen failures addressed here.

Command for each part: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/year-freeze-suite/partN.json`.

| Part | Files | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|
| 1 | 321 | 4,154 | 4,153 | 1 | 0 |
| 2 | 321 | 4,242 | 4,242 | 0 | 0 |
| 3 | 321 | 4,418 | 4,418 | 0 | 0 |
| 4 | 318 | 4,377 | 4,377 | 0 | 0 |
| Total | 1,281 | 17,191 | 17,190 | 1 | 0 |

Part 1 has only the previously reported inherited failure:
`src/test/honoursStageB.test.ts:135:71` — `AssertionError: expected [ 'comments_v2', …(28) ] to deeply equal [ 'comments_v2', …(30) ]`.
No new failure occurred. Parts 2–4 passed in full. All four parts completed; each result was committed before the next part started.

Reconciliation: **1,281 files / 17,191 tests before and after**. No files or tests added, deleted or renamed; six existing files received timer setup/cleanup only, with every assertion unchanged. Passed tests increased by 16 (17,174 → 17,190), and failures fell by 16 (17 → 1). The sole remaining failure is the inherited erasure guard quoted above; it was not edited. The focused 109 tests all pass, including the two deliberate year-shown cases.

No application code, SQL, schema, migrations, deployment or publication changed in this request. The final check found the ephemeral build log absent; the last recorded platform check after the test edits was `build OK` (also read at 12:10:22 UTC). No browser check was needed for test-only clock setup.
