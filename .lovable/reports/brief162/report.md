# Brief 162 — Your top 10 manage sheet

## Result
13,554 / 13,554 tests across 1,117 files, all passing. Baseline 13,544 / 1,116.
Delta: +10 tests / +1 file, all `src/test/brief162.test.tsx`. Every other file's count unchanged (brief18EyebrowInk keeps one case; its fixture shrank 94 → 93 sites).

| Shard | Passed | Files |
|---|---|---|
| s1 | 3,253 | 280 |
| s2 | 3,340 | 280 |
| s3 | 3,399 | 280 |
| s4 | 3,562 | 277 |

Typecheck (`oj typecheck -b --noEmit`): pass. Build log: build OK. topTenSheet1.test.tsx passes untouched.

## Ruled test edit (asked before running)
brief18EyebrowInk required the removed "Courses" kicker. Ruling applied:
- `src/test/fixtures/brief18EyebrowSites.json`: deleted only `{ "file": "src/components/profile/courses/AddCourseModal.tsx", "key": "topTen.sheet.kicker" }`.
- `src/test/brief18EyebrowInk.test.tsx:170`: `expect(sites).toHaveLength(94);` → `expect(sites).toHaveLength(93);`, comment gains "Brief 162: the Top 10 sheet's Courses kicker was removed."
- §7b kickers stay INK #F8FAFC (ruling overrides 0.62) with `data-eyebrow="add-course-modal-1"`.

## Files changed
- src/components/profile/courses/AddCourseModal.tsx (rebuilt §1–§8; course_rating_stats query deleted; no amber)
- src/hooks/useUserTopTenCourses.ts (`golfers_score` field)
- src/locales/en/profile.json (new topTen.sheet keys; old keys kept)
- src/test/brief162.test.tsx (new, 10 cases)
- src/test/fixtures/brief18EyebrowSites.json, src/test/brief18EyebrowInk.test.tsx (ruled)

## Notes and departures
- Test 3: jsdom drops `touch-action`, so the handle-only rule is asserted in source (one `touchAction`, on the handle) plus the dnd-kit `aria-roledescription` sitting on the handle, not the row.
- Header/switch/hint stay fixed via an inner column inside BottomSheet's scroll region, capped at `calc(85dvh - 30px)`; the list is its own masked scroll body.
- Row tap target is a button beside the handle (no nested buttons).
- Not checked on screen: no signed-in session. No deployment needed (app code only).
