# Brief 122 — second affected stop

**STOP: 1,953/1,957 passed, four failures, 94 files, exit 1.** No reruns, fixes or shards followed this completed-edit failure.

Withdraw passed with only the approved selector quotation; its concrete `{ p_link_id: 'i' }` assertion and every other character of that case are unchanged. `coachingStates122.test.tsx` passed 159/159. The four frozen naming-toast tests and the new unconnected case passed. No app changes were made this turn.

## Counts and command

Expected full inventory before and after this selector fix: **12,751 / 1,071**, unchanged. Last verified full-suite pass: **12,591 / 1,070**. Brief 122 added `coachingStates122.test.tsx` +159/+1; approved follow-up added `cb116NameCoach.test.tsx` case **unconnected fixture still opens Connect without naming or success**, +1/+0. No additional delta. Affected inventory changes from 1,956 to 1,957 solely by that named case; every other affected file count matches, reconciled in `affected-rerun-reconciliation-by-file.json`. No test deleted, renamed or rewritten this turn; Withdraw selector only, assertion unchanged: `expect(call('cancel_coach_request')).toEqual({ p_link_id: 'i' })`.

```bash
bunx vitest run $(cat .lovable/reports/brief122/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief122/rulings/affected-rerun.json > .lovable/reports/brief122/rulings/affected-rerun.log 2>&1
```

Latest checked preview: build OK at 2026-12-07T20:10:00Z. No manual build/typecheck. Full-suite after-total, shards and signed-in device verification remain pending.

## Four failures and unapplied test-only proposals

These are mistakes in the previous correction pass, not demonstrated app regressions. No assertion or app change has been made after this run.

### 1. `src/test/coach109.test.tsx:99:422`
**Brief 109 golfer actions failure leaves confirmation open without success**

The added refresh assertion assumed a global prefix; actual refresh correctly targets this coach.

Exact tool error (complete, including DOM where present):
```text
AssertionError: expected "invalidateQueries" to be called with arguments: [ Array(1) ][90m

Received: 

[1m  1st invalidateQueries call:

[22m[2m  [[22m
[2m    {[22m
[2m      "queryKey": [[22m
[32m-       "get_coach_golfers",[90m
[31m+       "get_coach_results",[90m
[31m+       "pro",[90m
[31m+       "thomas",[90m
[2m      ],[22m
[2m    },[22m
[2m  ][22m

[1m  2nd invalidateQueries call:

[22m[2m  [[22m
[2m    {[22m
[2m      "queryKey": [[22m
[2m        "get_coach_golfers",[22m
[31m+       "pro",[90m
[31m+       "thomas",[90m
[2m      ],[22m
[2m    },[22m
[2m  ][22m

[1m  3rd invalidateQueries call:

[22m[2m  [[22m
[2m    {[22m
[2m      "queryKey": [[22m
[32m-       "get_coach_golfers",[90m
[31m+       "coach_golfer_picker",[90m
[2m      ],[22m
[2m    },[22m
[2m  ][22m

[1m  4th invalidateQueries call:

[22m[2m  [[22m
[2m    {[22m
[2m      "queryKey": [[22m
[32m-       "get_coach_golfers",[90m
[31m+       "coach_finder",[90m
[2m      ],[22m
[2m    },[22m
[2m  ][22m

[1m  5th invalidateQueries call:

[22m[2m  [[22m
[2m    {[22m
[2m      "queryKey": [[22m
[32m-       "get_coach_golfers",[90m
[31m+       "get_my_past_coaches",[90m
[2m      ],[22m
[2m    },[22m
[2m  ][22m

[1m  6th invalidateQueries call:

[22m[2m  [[22m
[2m    {[22m
[2m      "queryKey": [[22m
[32m-       "get_coach_golfers",[90m
[31m+       "get_member_coach",[90m
[31m+       "alex",[90m
[2m      ],[22m
[2m    },[22m
[2m  ][22m

[1m  7th invalidateQueries call:

[22m[2m  [[22m
[2m    {[22m
[2m      "queryKey": [[22m
[32m-       "get_coach_golfers",[90m
[31m+       "get_my_coach",[90m
[31m+       "alex",[90m
[2m      ],[22m
[2m    },[22m
[2m  ][22m
[39m[90m

Number of calls: [1m7[22m
[39m

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body[39m
    [33mstyle[39m=[32m"overflow: hidden;"[39m
  [36m>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mdata-location[39m=[32m"true"[39m
      [36m>[39m
        [0m/[0m
      [36m</div>[39m
    [36m</div>[39m
    [36m<div[39m
      [33maria-hidden[39m=[32m"true"[39m
      [33mclass[39m=[32m"fixed inset-0 transition-opacity duration-300 opacity-100"[39m
      [33mstyle[39m=[32m"z-index: 1400; background-color: rgba(0, 0, 0, 0.6);"[39m
    [36m/>[39m
    [36m<div[39m
      [33maria-labelledby[39m=[32m"coach109-golfer-title"[39m
      [33maria-modal[39m=[32m"true"[39m
      [33mclass[39m=[32m"fixed bottom-0 left-0 right-0 transition-transform duration-300 ease-out translate-y-0 coach109-sheet"[39m
      [33mrole[39m=[32m"dialog"[39m
      [33mstyle[39m=[32m"z-index: 1401; max-height: 85dvh; min-height: 0; border-top-left-radius: 24px; border-top-right-radius: 24px; display: flex; flex-direction: column; overflow: hidden; background: rgb(20, 20, 24);"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"w-full cursor-grab active:cursor-grabbing touch-none"[39m
        [33mstyle[39m=[32m"padding: 10px 0px 14px;"[39m
      [36m>[39m
        [36m<div[39m
          [33mstyle[39m=[32m"width: 36px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.18); margin: 0px auto;"[39m
        [36m/>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mstyle[39m=[32m"flex: 1; min-height: 0; overflow-y: auto;"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"coach109-sheet-body"[39m
          [33mdata-coach-golfer-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach109-golfer-title"[39m
          [36m>[39m
            [0mRemove [0m
            [0mAlex Reid[0m
            [0m from your golfers?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mFrom today [0m
            [0mAlex[0m
            [0m stops counting towards your results. Their time with you so far stays in your totals, so results can’t be tidied up by removing someone.[0m
          [36m</p>[39m
          [36m<p>[39m
            [0mAlex[0m
            [0m isn’t told. The “Coached by” line just disappears from their profile, and they can name you again later.[0m
          [36m</p>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mRemove[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mCancel[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1355:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalledWith (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/coach109.test.tsx:99:422
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:685:17)
    at processTimers (node:internal/timers:618:7)
```

**Unapplied proposal:** Change only the new refresh assertion from `{queryKey:['get_coach_golfers']}` to `{queryKey:['get_coach_golfers','pro','thomas']}`. Keep toast, still-open, no-close and no-success assertions unchanged.

### 2. `src/test/coach113.test.tsx:82:763`
**manage sheet and change dates rows in order and past coaches line**

The new past-row text assertion unintentionally included avatar initials.

Exact tool error (complete, including DOM where present):
```text
AssertionError: expected 'KAKestrel Golf AcademyMar 2021 – Dec …' to be 'Kestrel Golf AcademyMar 2021 – Dec 20…' // Object.is equality
    at /dev-server/src/test/coach113.test.tsx:82:763
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

**Unapplied proposal:** Scope the new text check to the row’s `.coach122-row-text` and expect `Kestrel Golf AcademyMar 2021 – Dec 2021`, omitting the avatar and chevron. Keep management row order, current date and past-spell fixture unchanged.

### 3. `src/test/ep3EditProfileGolf.test.tsx:58:241`
**EP3 golf named coach uses the existing manage sheet**

The no-coach setup click was mistakenly inserted into the named-coach case too.

Exact tool error (complete, including DOM where present):
```text
Error: Unable to fire a "click" event - please provide a DOM element.
    at createEvent (/dev-server/node_modules/@testing-library/dom/dist/events.js:27:11)
    at createEvent.<computed> [as click] (/dev-server/node_modules/@testing-library/dom/dist/events.js:106:38)
    at fireEvent.<computed> [as click] (/dev-server/node_modules/@testing-library/dom/dist/events.js:110:68)
    at fireEvent.click (/dev-server/node_modules/@testing-library/react/dist/fire-event.js:15:52)
    at /dev-server/src/test/ep3EditProfileGolf.test.tsx:58:241
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
```

**Unapplied proposal:** Remove only the added `fireEvent.click(document.querySelector('[data-coach-find-action]') as HTMLElement)` from **named coach uses the existing manage sheet**. Restore that case’s original setup and keep its assertion unchanged; leave the no-coach case’s authorized click intact.

### 4. `src/test/postFlowPlayedWithRounds.test.tsx:34:17`
**post flow: switch, Played with, Choose a round (a) switch is a plain role=switch with a left-aligned knob, translating 18px (3px inside) when on**

The existing exact CSS expression requires the translation declaration to be the entire rule; Brief 122 adds the authorized dark-thumb background in the same rule.

Exact tool error (complete, including DOM where present):
```text
AssertionError: expected '.composer-golf{margin:22px 16px 0;col…' to match /\.composer-golf-switch\[aria-checked=…/
    at /dev-server/src/test/postFlowPlayedWithRounds.test.tsx:34:17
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

**Unapplied proposal:** Update only the translation rule expression to include `;background:var(--switch-thumb-on)` after `transform:translateX(18px)`, preserving the exact 18px translation. Keep button/switch, class, left alignment, width 44, height 26, padding 3 and 3px inset checks unchanged.
