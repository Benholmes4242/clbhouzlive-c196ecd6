# Brief 212: STOP — five existing checks expect LIV

Whole suite after the build: 15,021 checks in 1,178 files, 5 failing.
Baseline (Brief 211 final): 14,995 / 1,177, 0 failing.

All five failures are existing checks that assert LIV appearing. None is edited.
The replacements are in `.lovable/reviews/brief212/proposed-test-edits.diff`;
with them applied on a copy, the five files pass 99/99. No check is deleted.

| File | Check | Error | Proposed replacement |
|---|---|---|---|
| `src/test/adminContentV3TourData.test.tsx` | sorts tour chips by count with no All chip… | `expected [ 'DP World 3', 'LPGA 2' ] to deeply equal [ 'DP World 3', 'LPGA 2', 'LIV 1' ]` | expected list becomes `['DP World 3', 'LPGA 2']`; the fixture keeps its LIV row, so the check now proves it is hidden |
| `src/test/pk2WinnerChance.test.tsx` | Tour switch omits LIV even when the record lists it | `TypeError: Cannot read properties of undefined (reading 'label')` | `{name:TOUR_MAP.LIV.label}` becomes `{name:'LIV Golf'}`; still proves no LIV button |
| `src/test/tourIsland.test.tsx` | uses the sentence-case display map, never uppercase | `expected undefined to be 'LIV Golf'` | `expect(TOUR_DISPLAY.liv).toBeUndefined()` |
| `src/test/tourOverviewDesignA.test.ts` | uses the same full tour kicker grammar in both tournament lists | `expected [ 'PGA TOUR', … ] to deeply equal [ …, 'LIV GOLF' ]` | `'liv'` and `'LIV GOLF'` dropped from the two lists |
| `src/test/tourRetirement.test.tsx` | retains LIV metadata but omits it from active lists and overview/picker chips | `TypeError: Cannot read properties of undefined (reading 'retired')` | renamed "holds no LIV metadata and omits it…"; the two `TOUR_MAP.LIV` lines become `expect(Object.keys(TOUR_MAP)).not.toContain('LIV')` |

One generated check no longer exists, with no test file edited:
`src/test/overviewNewsRebuild.test.tsx` › "liv uses its signed-off tour label".
That file makes one check per entry of the News tour labels; the LIV entry is gone.

Temporary, to keep the build compiling while these wait: `TOUR_MAP` carries a
string index and `TourMeta` an optional `retired` field in
`src/features/tourhub/constants/tourMap.ts`. Both come out once the diff is
approved.
