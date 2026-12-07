# Brief 122 — affected-run stop

## Verified counts and scope

**Before:** Brief 121 verified 12,591 tests / 1,070 files.
**This first affected run:** 1,956 executed, 1,881 passed, 75 failed across 94 files; exit 1.
**New file:** coachingStates122.test.tsx adds 159 cases; 158 passed, one failed.
**Expected inventory after addition:** 12,750 tests / 1,071 files (+159/+1). This is NOT a verified full-suite after-total; four full-suite shards were not started.
All 93 existing affected files retain their baseline case counts. No existing tests were edited, deleted, renamed or rewritten; no assertions were relaxed. No rerun was performed.

```bash
bunx vitest run $(cat .lovable/reports/brief122/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief122/affected.json > .lovable/reports/brief122/affected.log 2>&1
```

## Stop classification

- 53 failures: old coach hook mocks omit useMyPastCoaches (four editor test files).
- 17 failures: expectations/entry sequences for behavior explicitly changed by Brief 122.
- 4 failures: unintended app regression — naming period errors other than overlap moved from toast feedback to an inline box; §5 freezes everything except its title. These tests must not be weakened to accept that change.
- 1 unexpected new Withdraw failure: the test cannot find the invitation row; cause remains unverified. Keep its concrete cancel_coach_request({p_link_id:"i"}) assertion and investigate before changing any test.

No application or test changes were made after this failure. The proposals below are NOT approved or applied.

## Every failing case and proposed action

### 1. `src/test/brief59EditProfile.test.tsx`
Brief 59 §2 Other clubs one sheet at a time zero clubs opens the search directly titled Add a club, no list sheet

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 2. `src/test/brief59EditProfile.test.tsx`
Brief 59 §2 Other clubs one sheet at a time from the list, Add a club unmounts the list before the search mounts

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 3. `src/test/brief59EditProfile.test.tsx`
Brief 59 §2 Other clubs one sheet at a time picking saves and remounts the list with the new club

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 4. `src/test/brief59EditProfile.test.tsx`
Brief 59 §2 Other clubs one sheet at a time closing the search returns to the list

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 5. `src/test/brief59EditProfile.test.tsx`
Brief 59 §2 Other clubs one sheet at a time the Home club row still opens a sheet titled Home club

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 6. `src/test/brief59EditProfile.test.tsx`
Brief 59 §3 coach search result subtitle Coach and Golf Academy results render a subtitle that is not the key

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 7. `src/test/brief60CoachPros.test.tsx`
Brief 60 search the sheet passes a trimmed query and renders pro and business rows

Location: `src/test/brief60CoachPros.test.tsx:41:22`

```text
Error: missing [data-coach-search]
    at el (/dev-server/src/test/brief60CoachPros.test.tsx:24:84)
    at /dev-server/src/test/brief60CoachPros.test.tsx:41:22
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

Open the new no-coach choices sheet, then Name your coach; use coach_finder fixtures/results and the 250ms debounced query. Retain the trimmed-query and pro/business routing assertions.

### 8. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming no_handicap refusal keeps flow open with connect and no toast or invalidation

Location: `src/test/cb116NameCoach.test.tsx:42:24`

```text
Error: Missing [data-coach-connect]
```

Test proposal: this fixture has a connected index, so expect the short-record toast and keep the naming flow open rather than force Connect. Add a separate explicitly unconnected fixture only if approved; preserve no-success assertions. Any count increase must be reconciled.

### 9. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming server no_handicap opens connect and no success toast

Location: `src/test/cb116NameCoach.test.tsx:67:367`

```text
Error: Missing [data-coach-connect]
```

Test proposal: this fixture has a connected index, so expect the short-record toast and keep the naming flow open rather than force Connect. Add a separate explicitly unconnected fixture only if approved; preserve no-success assertions. Any count increase must be reconciled.

### 10. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming naming refusal own_business keeps sheet and reports error

Location: `src/test/cb116NameCoach.test.tsx:68:420`

```text
AssertionError: expected "spy" to be called at least once
```

APP regression proposal, not a test correction: restore the existing non-overlap naming toast path, using coachErrorCopy for the new known-code wording; retain the test’s toast assertion. This was an unintended change under §5 “Everything else stays”.

### 11. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming naming refusal not_a_coach keeps sheet and reports error

Location: `src/test/cb116NameCoach.test.tsx:68:420`

```text
AssertionError: expected "spy" to be called at least once
```

APP regression proposal, not a test correction: restore the existing non-overlap naming toast path, using coachErrorCopy for the new known-code wording; retain the test’s toast assertion. This was an unintended change under §5 “Everything else stays”.

### 12. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming naming refusal not_signed_in keeps sheet and reports error

Location: `src/test/cb116NameCoach.test.tsx:68:420`

```text
AssertionError: expected "spy" to be called at least once
```

APP regression proposal, not a test correction: restore the existing non-overlap naming toast path, using coachErrorCopy for the new known-code wording; retain the test’s toast assertion. This was an unintended change under §5 “Everything else stays”.

### 13. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming edit not-set opens find and exact category-filtered search opens name sheet

Location: `src/test/cb116NameCoach.test.tsx:71:253`

```text
Error: Missing [data-coach-search]
    at el (/dev-server/src/test/cb116NameCoach.test.tsx:26:86)
    at /dev-server/src/test/cb116NameCoach.test.tsx:71:253
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

Open the new no-coach choices sheet, then Name your coach; use coach_finder fixtures/results and the 250ms debounced query. Retain the trimmed-query and pro/business routing assertions.

### 14. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming stop calls stop_coach, closes and toasts

Location: `src/test/cb116NameCoach.test.tsx:74:258`

```text
AssertionError: expected "spy" to be called at least once
```

Test proposal: after data-coach-stop, assert stop_coach has not been called; press data-coach-stop-confirm before the existing success/failure assertions. Do not weaken the no-success failure check.

### 15. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming failed stop preserves coach and sheet

Location: `src/test/cb116NameCoach.test.tsx:75:302`

```text
AssertionError: expected "spy" to be called at least once
```

Test proposal: after data-coach-stop, assert stop_coach has not been called; press data-coach-stop-confirm before the existing success/failure assertions. Do not weaken the no-success failure check.

### 16. `src/test/cb116NameCoach.test.tsx`
CB116 coach naming public result and chart preserve server figures and support explanation

Location: `src/test/cb116NameCoach.test.tsx:78:685`

```text
AssertionError: expected  to have a length of 4 but got +0
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1257:20)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveLength (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb116NameCoach.test.tsx:78:685
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

Test proposal: results explanation now has five data-coach-how-step points, rather than four naming steps; preserve server-figure/chart assertions.

### 17. `src/test/coach108.test.tsx`
Brief 108 card and sheet contracts add uses the existing member search and keeps the sheet open

Location: `src/test/coach108.test.tsx:113:473`

```text
Error: Missing [data-coach-add-result=billy]
```

Replace mentions search fixtures with coach_golfer_picker following/results and target arguments; select data-coach-picker-row. Update the old keep-open success expectation to the new sent-flow departure; preserve the golfer id and date-write assertions.

### 18. `src/test/coach109.test.tsx`
Brief 109 golfer actions failure leaves confirmation open without success

Location: `src/test/coach109.test.tsx:99:274`

```text
AssertionError: expected "spy" to be called with arguments: [ Array(1) ]

Received: 

  1st spy call:

  [
-   "Something went wrong. Please try again.",
+   "This has changed since you opened it.",
  ]


Number of calls: 1
```

Replace the generic not_yours error expectation with “This has changed since you opened it.” and assert the required refresh; preserve no-success and still-open assertions.

### 19. `src/test/coach113.test.tsx`
golfer naming sends p_start for a current coach

Location: `src/test/coach113.test.tsx:68:174`

```text
AssertionError: expected 'Which dates has Thomas coached you?' to be 'Since when has Thomas coached you?' // Object.is equality
    at /dev-server/src/test/coach113.test.tsx:68:174
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

Test proposal: change only the title expectation to “Which dates has Thomas coached you?”; retain the p_start/p_share_name write assertion.

### 20. `src/test/coach113.test.tsx`
golfer naming errors toast and keep the sheet

Location: `src/test/coach113.test.tsx:72:253`

```text
AssertionError: expected "spy" to be called with arguments: [ 'That date hasn’t happened yet.' ]

Number of calls: 0
```

APP regression proposal, not a test correction: restore the existing non-overlap naming toast path, using coachErrorCopy for the new known-code wording; retain the test’s toast assertion. This was an unintended change under §5 “Everything else stays”.

### 21. `src/test/coach113.test.tsx`
manage sheet and change dates rows in order and past coaches line

Location: `src/test/coach113.test.tsx:82:595`

```text
Error: Missing [data-coach-past-list]
    at el (/dev-server/src/test/coach113.test.tsx:39:84)
    at /dev-server/src/test/coach113.test.tsx:82:595
    at runNextTicks (node:internal/process/task_queues:65:5)
    at listOnTimeout (node:internal/timers:644:9)
    at processTimers (node:internal/timers:618:7)
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

Test proposal: supply get_my_past_coaches fixtures and assert the new past-spell rows, not data-coach-past-list’s retired plain text line; retain current management row order assertions.

### 22. `src/test/coach113.test.tsx`
coach side add a golfer sends p_start, then p_end when past

Location: `src/test/coach113.test.tsx:110:437`

```text
Error: Missing [data-coach-add-result=billy]
```

Test proposal: change only the title expectation to “Which dates has Thomas coached you?”; retain the p_start/p_share_name write assertion.

### 23. `src/test/coachDatesPeers121.test.tsx`
coach Change dates sheet no_handicap copy

Location: `src/test/coachDatesPeers121.test.tsx:117:76`

```text
AssertionError: expected 'Billy\'s handicap record doesn\'t go …' to be 'Billy has no official handicap for Ju…' // Object.is equality
```

Replace the old no_handicap text with “Billy's handicap record doesn't go back to June 2024. Choose a later month.”; retain the inline-error assertion.

### 24. `src/test/coachingStates122.test.tsx`
picker actions withdraw sends only the invitation link id

Location: `src/test/coachingStates122.test.tsx:85:233`

```text
Error: Missing [data-coach-picker-row=i]
    at el (/dev-server/src/test/coachingStates122.test.tsx:53:107)
    at click (/dev-server/src/test/coachingStates122.test.tsx:54:53)
    at /dev-server/src/test/coachingStates122.test.tsx:85:233
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

Unexpected failure: investigate why the before-typing invitation row is absent; keep the p_link_id:"i" assertion unchanged. No test-only correction is justified until the cause is reproduced. No rerun or fix has been attempted.

### 25. `src/test/ep1EditProfile.test.tsx`
EP1 frame signed in renders the card; signed out renders no card

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 26. `src/test/ep1EditProfile.test.tsx`
EP1 frame tabs switch and Settings renders SettingsTabContent

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 27. `src/test/ep1EditProfile.test.tsx`
EP1 card shows name, username and city, and the cover at the personal aspect

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 28. `src/test/ep1EditProfile.test.tsx`
EP1 card username alone without a city

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 29. `src/test/ep1EditProfile.test.tsx`
EP1 card index tag only with an index

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 30. `src/test/ep1EditProfile.test.tsx`
EP1 card home club tag only with a club

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 31. `src/test/ep1EditProfile.test.tsx`
EP1 photos empty cover opens the square frame at the cover aspect and saves only the header

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 32. `src/test/ep1EditProfile.test.tsx`
EP1 photos empty avatar opens the squircle frame and saves only the profile photo

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 33. `src/test/ep1EditProfile.test.tsx`
EP1 photos a failed save shows the retry line and retrying saves again

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 34. `src/test/ep1EditProfile.test.tsx`
EP1 photos a filled cover opens change-or-remove and remove saves the cleared header

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 35. `src/test/ep1EditProfile.test.tsx`
EP1 photos a filled avatar offers Remove photo and saves the cleared profile photo

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 36. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf connected resolution never uses a stale manual figure

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 37. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf connected unknown does not fall back to manual

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 38. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf disconnected resolution uses manual

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 39. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf no handicap has no numeric value

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 40. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf connected sheet has no input and Done does not save

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 41. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf disconnected Connect navigates to manage handicap

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 42. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf Done saves a manual figure

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 43. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf Done clears the manual figure

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 44. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf pending home club displays its pending name

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 45. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf home club selection saves name and primary id together

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 46. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf other clubs row has the first name and additional count

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 47. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf adding an other club saves independently

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 48. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf removing an other club saves independently

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 49. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf coach opens the existing find sheet

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 50. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf named coach uses the existing manage sheet

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 51. `src/test/ep3EditProfileGolf.test.tsx`
EP3 golf Top 10 opens profile editor and refreshes on close

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 52. `src/test/ep52SheetsCropperCoach.test.tsx`
EP5.2 coach search states shows a status while pending

Location: `src/test/ep52SheetsCropperCoach.test.tsx:66:112`

```text
Error: no field
```

Open Name your coach from the new no-coach choices sheet; change search_coaches fixtures to coach_finder and wait for debounce. Replace the old searching-only presentation expectation with retained rows/no empty-result flash while the new request waits; keep no-match and failure-state checks.

### 53. `src/test/ep52SheetsCropperCoach.test.tsx`
EP5.2 coach search states shows the no-match lines on an empty result

Location: `src/test/ep52SheetsCropperCoach.test.tsx:66:112`

```text
Error: no field
```

Open Name your coach from the new no-coach choices sheet; change search_coaches fixtures to coach_finder and wait for debounce. Replace the old searching-only presentation expectation with retained rows/no empty-result flash while the new request waits; keep no-match and failure-state checks.

### 54. `src/test/ep52SheetsCropperCoach.test.tsx`
EP5.2 coach search states shows the error line on failure

Location: `src/test/ep52SheetsCropperCoach.test.tsx:66:112`

```text
Error: no field
```

Open Name your coach from the new no-coach choices sheet; change search_coaches fixtures to coach_finder and wait for debounce. Replace the old searching-only presentation expectation with retained rows/no empty-result flash while the new request waits; keep no-match and failure-state checks.

### 55. `src/test/ep5Completion.test.tsx`
EP5 completion eligibility editor suppresses its connection chip for a live link with no index or rounds

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 56. `src/test/ep5Completion.test.tsx`
EP5 completion eligibility hidden while homeLoading

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 57. `src/test/ep5Completion.test.tsx`
EP5 completion eligibility hidden while topLoading

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 58. `src/test/ep5Completion.test.tsx`
EP5 completion eligibility hidden while whsLoading

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 59. `src/test/ep5Completion.test.tsx`
EP5 completion eligibility hidden while loading

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 60. `src/test/ep5Completion.test.tsx`
EP5 completion eligibility failed coach read suppresses stale completion

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 61. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival avatar chip opens the EP1 picker

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 62. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival cover chip opens the EP1 picker

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 63. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival bio chip opens the existing editor

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 64. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival homeClub chip opens the existing editor

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 65. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival handicap chip opens the existing editor

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 66. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival topTen chip opens the existing editor

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 67. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival coach chip opens the existing finder

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 68. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival nudge_club opens on arrival

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 69. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival nudge_username opens on arrival

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 70. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival unknown src opens no sheet

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 71. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival canonical route renders new page

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 72. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival CreateProfileRedirect preserves query and renders new editor

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 73. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival Back preserves legacy history behavior

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 74. `src/test/ep5Completion.test.tsx`
EP5 action reuse and arrival profile Edit shared entrypoint lands on new editor

Location: `src/features/coach/CoachSheets.tsx:244:128 (mock failure during YourCoachRow render)`

```text
Error: [vitest] No "useMyPastCoaches" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:

    at VitestMocker.createError (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:284:17)
    at Object.useMyPastCoaches [as get] (file:///dev-server/node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js:330:16)
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:244:128)
    at renderWithHooks (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at updateForwardRef (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:19245:20)
    at beginWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:21675:16)
    at beginWork$1 (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/dev-server/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
```

Test-harness proposal: extend this file’s full coach hook mock with useMyPastCoaches returning an explicit successful empty list (or this case’s past-spell fixture), with no assertions changed. Search cases also need the dedicated useCoachFinder export/fixtures and the new no-coach choices entry; do not partially replace or omit existing mock exports.

### 75. `src/test/postFlowPlayedWithRounds.test.tsx`
post flow: switch, Played with, Choose a round (a) switch is a plain role=switch with a left-aligned knob, translating 18px (3px inside) when on

Location: `src/test/postFlowPlayedWithRounds.test.tsx:33:19`

```text
AssertionError: expected 'width:44px;height:26px;border:0;borde…' to contain 'width:46px'
    at /dev-server/src/test/postFlowPlayedWithRounds.test.tsx:33:19
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

Update only the authorized composer geometry expectations: width 46→44, height 28→26, thumb 22→20, and white-on/dark-thumb token references. Retain role=switch, 3px inset and 18px translation checks.

