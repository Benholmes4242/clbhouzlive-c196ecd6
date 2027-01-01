# Year-boundary failures after the clock turned to 2027

Run: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json` on 1 Jan 2027.
Baseline before this work: 1,281 files / 17,191 tests (the expected total from the previous report).

## Brief 245 — fixed, authorised

`src/test/brief245.test.tsx:309` expected `'Oct'` and got `'Oct 2026'`.

Confirmed the formatter's current-year branch: `monthOnly` in
`src/features/honours/honourRules.ts:372-377` returns
`` `${MONTHS[p.m]}${p.y === thisYear ? '' : ` ${p.y}`}` `` — the year is dropped
only when the date's year equals the current year. The fixture is `2026-10-11`,
so it read "Oct" throughout 2026 and reads "Oct 2026" from 1 Jan 2027. No code change.

Fix, per the ruling: the clock is frozen in the test, the expectation is untouched.

```
vi.useFakeTimers({ toFake: ['Date'] });
vi.setSystemTime(new Date('2026-11-01T12:00:00Z'));
```

`afterEach` now also calls `vi.useRealTimers()` so a failed assertion cannot leak
the frozen clock into the next test. Commit `b2af925535`. The file passes 38/38.

## Suite totals

| part | files | tests | passed | failed |
|---|---|---|---|---|
| 1 | 321 | 4,154 | 4,153 | 1 |
| 2 | 321 | 4,242 | 4,231 | 11 |
| 3 | 321 | 4,418 | 4,416 | 2 |
| 4 | 318 | 4,377 | 4,374 | 3 |
| total | 1,281 | 17,191 | 17,174 | 17 |

17 failures: 1 inherited, 16 new. All 16 are the clock turning, not the
shared-round work — the only commits since the 31 Dec suite runs are the
shared-round endpoint, its type fix, and the Brief 245 clock freeze, none of
which touch these files or what they read.

## The inherited one

`src/test/honoursStageB.test.ts:135:71` — "expected [ 'comments_v2', …(28) ] to
deeply equal [ 'comments_v2', …(30) ]".

`ERASURE_KEPT` still lists `whs_invite_completions` and `whs_invites` (30
entries) while `whsErasure.ts` no longer touches them (28). `git log` shows this
test file has one commit, `68dce29a57` (Brief 226): the erasure-guard edit that
drops the two stores is **not on this branch**. Not edited here.

## The 16 new failures — two classes

**A. Month labels that drop the year for the current year** (same rule as Brief 245):
- `src/test/latestReviewsActions145.test.tsx` (1) — `'Benjamin Holmes · Nov 2026'` vs `'Nov'`
- `src/test/cb106ClubWhatGolfersSay.test.tsx` (2) — `'East Course · 26 Oct'` / `'26 Oct'`
- `src/test/profileRailFollowup.test.tsx` (1) — `'12 Nov 2026'` vs `'12 Nov'`

**B. The season year taken from the clock.** `ProProfileBuildOne.tsx:26` sets
`year = new Date().getUTCFullYear()`, and `ProSeasonSection` filters
`eventYear(e) === year` and renders `<h2>{year} SEASON</h2>`. The fixtures are
2026 events (`start_date:'2026-10-15'`), so on 1 Jan 2027 the section is empty
and the heading reads "2027 SEASON":
- `src/test/proProfileBuildOne.test.tsx` (2)
- `src/test/proProfileBuildOneB.test.tsx` (8) — "BEST FINISH 2026", "TOP 10S", "BEST", "EVENTS", round buttons
- `src/test/proResultsSwitch.test.tsx` (2) — "2026 SEASON"

## Proposed fix, awaiting authorisation

Freeze the clock in each of the six files the same way as Brief 245 —
`vi.useFakeTimers({ toFake: ['Date'] })` plus `vi.setSystemTime` to a 2026 date,
restored in `afterEach`. No expectation changes. This is not authorised by the
current brief, so nothing was edited.

Observed but not causal: the db-guard refused 38 database requests in one file
during an isolated run; these tests passed on 31 Dec with the same guard in place.
