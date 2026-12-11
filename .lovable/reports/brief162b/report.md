# Brief 162b — a removal saved on close still closes the gap

## Result
13,558 / 13,558 tests across 1,117 files, all passing. Baseline 13,554 / 1,117.
Delta: +4 tests, all new cases (a)–(d) in `src/test/brief162.test.tsx` (now 14). No file added; every other file unchanged.

| Shard | Passed | Files |
|---|---|---|
| s1 | 3,257 | 280 |
| s2 | 3,340 | 280 |
| s3 | 3,399 | 280 |
| s4 | 3,562 | 277 |

Typecheck pass. topTenSheet1.test.tsx untouched and passing.

## Changes
- `src/hooks/useUserTopTenCourses.ts`: also returns `removeCourseAsync` and `reorderTopTenAsync` (mutateAsync). Nothing else.
- `src/components/profile/courses/AddCourseModal.tsx`: commitPending computes the compacted order (1..n, all pinned) synchronously, then runs one detached `removeCourseAsync → reorderTopTenAsync` sequence. Failure → fail() while mounted (tracked by ref), else `toast.error("Couldn't save your top 10. Try again.")`. Undo, timer, second-Remove and close/unmount paths unchanged.
- confirmSwap: same treatment (see departure). The now-dead `pendingAdd` state and effect were removed.
- `src/locales/en/profile.json`: `topTen.sheet.saveErrorClosed`.
- `src/test/brief162.test.tsx`: authorised test 5 update (async mocks, order asserted, positions 1..n pinned; other assertions kept) and new cases (a)–(d). The hook mock and a `@/lib/toast` mock gained the needed exports.

## Departure (needs your eye)
The swap's second step is `reorderTopTenAsync(ten with the incoming course pinned at the vacated position)`, not `addCourseAsync`. The hook's add picks "next free position" from the hook's own snapshot of the ten, captured at render time. After a close, that snapshot is stale and still holds the removed course, so the add would throw "Top 10 is full". reorder writes the same pinned row and clears that course's exclusion, as add does. The hook is unchanged, as briefed. Test (d) asserts that the incoming course lands at position 8 in a ten-entry reorder after the remove resolves post-unmount. The `profile_top10_slot_filled` event still fires.

Not checked on screen (no signed-in session).
