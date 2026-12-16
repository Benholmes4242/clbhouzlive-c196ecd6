# Brief 209 rulings (16 Dec 2026) — whole-suite run after the approved edits

Command, once per quarter: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`
Baseline: 14,944 checks in 1,175 files, 1 failing (the earlier run, kept under
`before-edits/`).

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,544 | 294 | 0 |
| 2 | 3,695 | 294 | 0 |
| 3 | 3,808 | 294 | 0 |
| 4 | 3,898 | 293 | 0 |
| Total | 14,945 | 1,175 | 0 |

## Reconciliation: +1 check, 0 files (every name in `reconciliation.json`)

- Added, `src/test/brief209.test.tsx` (45 → 46): "Brief 209 §7 — the course
  search sheet empty state › the pin above "No courses found" renders no
  amber: white pin on a 42px white-tint tile".
- Rewritten and renamed, `src/test/brief21HomeClubButtons.test.tsx` (3 → 3),
  approved by Ben, applied from `.lovable/reviews/brief209/proposed-test-edits.diff`
  with nothing else:
  - was "the light Request button keeps its amber", asserting
    `expect(getComputedStyle(...'[data-request-cta-primary]').backgroundColor).toBe(AMBER)`
  - now "Brief 209: the retired light tone takes the same white button", asserting
    `expect(getComputedStyle(button).backgroundColor).toBe(INK)` and `.not.toBe(AMBER)`
  - why: Brief 209 removes the amber button; the light tone is retired.
- Nothing deleted.

## Ruling 2 — course search sheet empty state

`CourseSearchSheet.tsx`: the pin above "No courses found" / "Search for a
course" is a MapPin at rgba(248,250,252,.62) on a 42×42 tile of
rgba(255,255,255,.08), radius 12. Nothing else in that empty state changed.
The amber pin on a result row with no photo is a different element and is
unchanged.

## Still open

- Ruling 4: after the 06:45 UTC standings run on 17 Dec 2026, read the stored
  euro 2026 top three and the DP World overview. Not possible before that run.
- Signed-in device check of the search overlay, course search sheet and both
  home club pickers (Ben).
