# Brief 239 — Stop ruling for Brief 237, Monthly tile wording

No database change. No function deploys. Nothing was run against the database.

## 1. The stop (Brief 237 item 4)
- `src/test/viewPost1Composer.test.tsx`: `setCourses: vi.fn()` added to the hoisted `h` (line 7); the `useStageComposer` stand-in returns `setCourses: h.setCourses` (line 14). Not added to the `beforeEach` reset.
- `src/test/wizardFixes134.test.tsx`: the same two edits (lines 10 and 17).
- Nothing else in either file. Both files pass with the guard on (10 and 22 tests), including the "called once" test.

## 2. Monthly tile
- `DashboardPage.tsx`: the line under the value reads "of members".
- Styling: the wrapping rule for that line is removed. The one-line rule for the "Monthly" label is kept: without it the label wraps (25px against 14px) and the spark sits 11px lower.
- `brief237.test.tsx`: two assertions now expect `of members`.
- Measured: the line is one line (12px high) and the four sparks are level at both widths. "of members" is 59.5px wide.
  - 390px: tile 72px. The text ends 3.5px inside the tile's edge (it uses 5.5px of the 9px inner margin).
  - 360px: tile 65px. **The text does not wrap but runs 4px past the tile's edge.** STOP item: reported, not changed.

## Tests
`bunx vitest run --shard=N/4 --maxWorkers=2`

| Part | Commit | Tests | Failed | Files | Refused requests | Realtime |
|---|---|---|---|---|---|---|
| 1 | 7609f1d920 | 3,928 | 0 | 307 | 359 | 1 |
| 2 | b2c4af147f | 3,999 | 0 | 307 | 630 | 0 |
| 3 | a1c074773d | 4,265 | 0 | 307 | 388 | 0 |
| 4 | 73ecc8013f | 4,178 | 0 | 306 | 410 | 0 |

Before (Brief 238): 16,370 / 1,227 files / 5 failed. After: 16,370 / 1,227 / 0 failed. No test added, renamed or removed. Refusals in parts 1 and 4 fell from 16,021 and 8,965.

Changed tests: the two stand-ins above; `brief237.test.tsx` › "shows monthly active members as a share of all members, with no delta" and the no-members test, `toBe('of all members')` → `toBe('of members')`.

Screenshots (fixture reads): `tiles-390.png`, `tiles-360.png`.
