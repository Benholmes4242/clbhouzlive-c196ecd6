# Brief 113 — historical failures and approved resolutions

These are historical failures retained for audit, not automatically counted against the final accepted rerun. No new app or test fixes were made after Ben's 17:14 consolidated-report instruction.

## Initial focused failures

Twelve cases in three existing files failed on their individual runs. The period-send step required an additional click in eleven cases; the guest-results contract invalidated the twelfth case's no-section/no-reads assertion. Ben approved only the exact compatibility changes recorded in `authorised-test-ledger.md`. All three files later passed individually with unchanged counts.

### src/test/coach108.test.tsx — Brief 108 profile surfaces signed-out has no section or reads

```text
AssertionError: expected <section class="coach108" …(3)>…(2)</section> to be null
    at /dev-server/src/test/coach108.test.tsx:98:194
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runFiles (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1787:3)
```

Approved resolution: replace the signed-out assertion with results RPC/rendering and exclusion of all personal reads/cards, under Brief 113 4a.

### src/test/coach108.test.tsx — Brief 108 card and sheet contracts name sheet has no share and pending result does not claim confirmation

```text
AssertionError: expected "spy" to be called with arguments: [ Array(1) ][90m

Number of calls: [1m0[22m
[39m

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body[39m
    [33mstyle[39m=[32m"overflow: hidden;"[39m
  [36m>[39m
    [36m<div />[39m
    [36m<div[39m
      [33maria-hidden[39m=[32m"true"[39m
      [33mclass[39m=[32m"fixed inset-0 transition-opacity duration-300 opacity-100"[39m
      [33mstyle[39m=[32m"z-index: 1400; background-color: rgba(0, 0, 0, 0.6);"[39m
    [36m/>[39m
    [36m<div[39m
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mThomas[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mThomas[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r0:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mThomas still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Thomas still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mThomas[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1355:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalledWith (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/coach108.test.tsx:110:416
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/coach108.test.tsx — Brief 108 card and sheet contracts add uses the existing member search and keeps the sheet open

```text
AssertionError: expected "spy" to be called with arguments: [ 'Billy will be asked to confirm.' ][90m

Number of calls: [1m0[22m
[39m

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body[39m
    [33mstyle[39m=[32m"overflow: hidden;"[39m
  [36m>[39m
    [36m<div />[39m
    [36m<div[39m
      [33maria-hidden[39m=[32m"true"[39m
      [33mclass[39m=[32m"fixed inset-0 transition-opacity duration-300 opacity-100"[39m
      [33mstyle[39m=[32m"z-index: 1400; background-color: rgba(0, 0, 0, 0.6);"[39m
    [36m/>[39m
    [36m<div[39m
      [33maria-labelledby[39m=[32m"coach113-add-title"[39m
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
          [33mdata-coach-add-period[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-add-title"[39m
          [36m>[39m
            [0mSince when have you coached [0m
            [0mBilly[0m
            [0m?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mBilly[0m
            [0m confirms the dates. Once they do, their progress over that time counts towards your results.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r1:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mI still coach Billy[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"I still coach Billy"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mBilly[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1355:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalledWith (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/coach108.test.tsx:112:601
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/cb116NameCoach.test.tsx — CB116 coach naming no_handicap refusal keeps flow open with connect and no toast or invalidation

```text
Error: Missing [data-coach-connect]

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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mKestrel[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mKestrel[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r0:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mKestrel still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Kestrel still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mKestrel[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at el (/dev-server/src/test/cb116NameCoach.test.tsx:25:86)
    at /dev-server/src/test/cb116NameCoach.test.tsx:41:24
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/cb116NameCoach.test.tsx — CB116 coach naming names with chosen switches and invalidates all dependent reads

```text
AssertionError: expected "spy" to be called at least once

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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mKestrel[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mKestrel[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r1:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mKestrel still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Kestrel still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mKestrel[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1335:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalled (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb116NameCoach.test.tsx:64:391
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/cb116NameCoach.test.tsx — CB116 coach naming server no_handicap opens connect and no success toast

```text
Error: Missing [data-coach-connect]

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body[39m
    [33mstyle[39m=[32m"overflow: hidden;"[39m
  [36m>[39m
    [36m<div>[39m
      [36m<section[39m
        [33mclass[39m=[32m"coach-card"[39m
        [33mdata-coach-invite[39m=[32m"true"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"coach-kicker"[39m
        [36m/>[39m
        [36m<h2[39m
          [33mclass[39m=[32m"coach-title"[39m
        [36m/>[39m
        [36m<p[39m
          [33mclass[39m=[32m"coach-lead"[39m
        [36m/>[39m
        [36m<div[39m
          [33mclass[39m=[32m"coach-foot-row"[39m
        [36m>[39m
          [36m<button[39m
            [33mclass[39m=[32m"inline-flex items-center justify-center gap-2 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-transparent text-muted-foreground border-none active:opacity-70 h-11 px-5 py-2.5 rounded-[10px] coach-link"[39m
            [33mdata-coach-how[39m=[32m"true"[39m
          [36m/>[39m
          [36m<button[39m
            [33mclass[39m=[32m"inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-semibold bg-transparent border border-border/10 text-foreground active:opacity-70 h-11 px-5 py-2.5 rounded-[10px] coach-action"[39m
            [33mdata-coach-invite-action[39m=[32m"true"[39m
          [36m/>[39m
        [36m</div>[39m
      [36m</section>[39m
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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mKestrel[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mKestrel[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r2:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mKestrel still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Kestrel still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mKestrel[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at el (/dev-server/src/test/cb116NameCoach.test.tsx:25:86)
    at /dev-server/src/test/cb116NameCoach.test.tsx:66:332
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/cb116NameCoach.test.tsx — CB116 coach naming naming refusal own_business keeps sheet and reports error

```text
AssertionError: expected "spy" to be called at least once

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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mKestrel[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mKestrel[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r3:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mKestrel still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Kestrel still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mKestrel[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1335:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalled (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb116NameCoach.test.tsx:67:385
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/cb116NameCoach.test.tsx — CB116 coach naming naming refusal not_a_coach keeps sheet and reports error

```text
AssertionError: expected "spy" to be called at least once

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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mKestrel[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mKestrel[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r4:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mKestrel still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Kestrel still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mKestrel[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1335:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalled (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb116NameCoach.test.tsx:67:385
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/cb116NameCoach.test.tsx — CB116 coach naming naming refusal not_signed_in keeps sheet and reports error

```text
AssertionError: expected "spy" to be called at least once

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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mKestrel[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mKestrel[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r5:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mKestrel still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Kestrel still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mKestrel[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1335:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalled (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb116NameCoach.test.tsx:67:385
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/brief60CoachPros.test.tsx — Brief 60 naming a pro is named with p_coach_user_id only

```text
AssertionError: expected undefined to be truthy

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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mThomas[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mThomas[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r0:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mThomas still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"Thomas still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mThomas[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at /dev-server/src/test/brief60CoachPros.test.tsx:63:74
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/brief60CoachPros.test.tsx — Brief 60 naming a business is named with p_business_id only

```text
AssertionError: expected undefined to be truthy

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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mCoachTalk[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mCoachTalk[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r1:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mCoachTalk still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"CoachTalk still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mCoachTalk[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at /dev-server/src/test/brief60CoachPros.test.tsx:70:74
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

### src/test/brief60CoachPros.test.tsx — Brief 60 naming switching between a pro and a business invalidates both coach ids

```text
AssertionError: expected "invalidateQueries" to be called with arguments: [ Array(1) ][90m

Number of calls: [1m0[22m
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
      [33maria-labelledby[39m=[32m"coach113-name-title"[39m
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
          [33mdata-coach-period-sheet[39m=[32m"true"[39m
        [36m>[39m
          [36m<h3[39m
            [33mid[39m=[32m"coach113-name-title"[39m
          [36m>[39m
            [0mSince when has [0m
            [0mCoachTalk[0m
            [0m coached you?[0m
          [36m</h3>[39m
          [36m<p>[39m
            [0mChoose the month you started. [0m
            [0mCoachTalk[0m
            [0m confirms the dates, then your results count from then.[0m
          [36m</p>[39m
          [36m<div[39m
            [33mdata-coach-period[39m=[32m"true"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"coach113-picker"[39m
              [33mdata-coach-picker[39m=[32m"start"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-plab"[39m
                [33mid[39m=[32m":r2:-label"[39m
              [36m>[39m
                [0mSince[0m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"coach113-pick"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since month"[39m
                    [33mdata-coach-picker-month[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"0"[39m
                    [36m>[39m
                      [0mJanuary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"1"[39m
                    [36m>[39m
                      [0mFebruary[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2"[39m
                    [36m>[39m
                      [0mMarch[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"3"[39m
                    [36m>[39m
                      [0mApril[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"4"[39m
                    [36m>[39m
                      [0mMay[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"5"[39m
                    [36m>[39m
                      [0mJune[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"6"[39m
                    [36m>[39m
                      [0mJuly[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"7"[39m
                    [36m>[39m
                      [0mAugust[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"8"[39m
                    [36m>[39m
                      [0mSeptember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"9"[39m
                    [36m>[39m
                      [0mOctober[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"10"[39m
                    [36m>[39m
                      [0mNovember[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"11"[39m
                    [36m>[39m
                      [0mDecember[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"coach113-select"[39m
                [36m>[39m
                  [36m<select[39m
                    [33maria-label[39m=[32m"Since year"[39m
                    [33mdata-coach-picker-year[39m=[32m"start"[39m
                  [36m>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2020"[39m
                    [36m>[39m
                      [0m2020[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2021"[39m
                    [36m>[39m
                      [0m2021[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2022"[39m
                    [36m>[39m
                      [0m2022[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2023"[39m
                    [36m>[39m
                      [0m2023[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2024"[39m
                    [36m>[39m
                      [0m2024[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2025"[39m
                    [36m>[39m
                      [0m2025[0m
                    [36m</option>[39m
                    [36m<option[39m
                      [33mvalue[39m=[32m"2026"[39m
                    [36m>[39m
                      [0m2026[0m
                    [36m</option>[39m
                  [36m</select>[39m
                  [36m<i[39m
                    [33maria-hidden[39m=[32m"true"[39m
                  [36m>[39m
                    [0m⌄[0m
                  [36m</i>[39m
                [36m</span>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<label[39m
              [33mclass[39m=[32m"coach113-tog"[39m
            [36m>[39m
              [36m<span>[39m
                [0mCoachTalk still coaches me[0m
              [36m</span>[39m
              [36m<button[39m
                [33maria-checked[39m=[32m"true"[39m
                [33maria-label[39m=[32m"CoachTalk still coaches me"[39m
                [33mclass[39m=[32m"peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input data-[state=checked]:bg-slate-700"[39m
                [33mdata-coach-still[39m=[32m"true"[39m
                [33mdata-state[39m=[32m"checked"[39m
                [33mrole[39m=[32m"switch"[39m
                [33mtype[39m=[32m"button"[39m
                [33mvalue[39m=[32m"on"[39m
              [36m>[39m
                [36m<span[39m
                  [33mclass[39m=[32m"pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"[39m
                  [33mdata-state[39m=[32m"checked"[39m
                [36m/>[39m
              [36m</button>[39m
            [36m</label>[39m
            [36m<p[39m
              [33mclass[39m=[32m"coach113-info"[39m
              [33mdata-coach-floor-note[39m=[32m"true"[39m
            [36m>[39m
              [0mHandicap Index history starts when the World Handicap System began in Great Britain and Ireland, in [0m
              [36m<b>[39m
                [0mNovember 2020[0m
              [36m</b>[39m
              [0m, so that’s the earliest start you can choose.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-remove coach113-send"[39m
            [33mdata-coach-period-send[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mSend to [0m
            [0mCoachTalk[0m
          [36m</button>[39m
          [36m<button[39m
            [33mclass[39m=[32m"coach109-cancel"[39m
            [33mdata-coach-period-back[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [0mBack[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1355:10)
    at Proxy.<anonymous> (file:///dev-server/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveBeenCalledWith (file:///dev-server/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/brief60CoachPros.test.tsx:85:82
    at runWithExpensiveErrorDiagnosticsDisabled (/dev-server/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/dev-server/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:585:17)
    at processTimers (node:internal/timers:521:7)
```

Approved resolution: add the final period-send click; where specifically approved, add only the current-month p_start expectation, preserving the other assertions.

## Second focused stop: three expected arguments

Old assertions, all quoted exactly:

```typescript
expect(s.calls).toContainEqual(['name_coach', { p_coach_user_id: 'thomas', p_show_on_profile: true }])
expect(s.calls).toContainEqual(['coach_add_golfer', { p_golfer_id: 'billy' }])
expect(state.calls).toContainEqual(['name_coach', { p_business_id:'academy', p_show_on_profile:false }])
```

The actual arguments included the month start, unlike the quoted expected objects. The original second-stop runner output is not retained in this directory, so this section does not invent its exact error text; the contemporary stop report quotes the three old assertions and received extra field. Ben approved only `p_start: latestMonth()` (Europe/London, no fixed literal, no p_end) in those three objects. Later individual totals: coach108 67/67, cb116NameCoach 44/44, brief60CoachPros 8/8.

## Original shard 2: two uncaught exceptions

```text
Vitest caught 2 unhandled errors during the test run.
This might cause false positive tests. Resolve unhandled errors to make sure your tests are not affected.
TypeError: document.querySelector(...)?.scrollIntoView is not a function
 ❯ scrollToCoachResults src/features/coach/BusinessCoachCards.tsx:42:90
This error originated in "src/test/cb112BusinessHero.test.tsx" test file.
The latest test that might've caused the error is "the coach strip caps at three keys, below".
```

Both exceptions have the same stack. Complete original runner output is retained in `full-suite/shard-2.log`. Proposed and explicitly approved app-only resolution: guard the missing method with `?.scrollIntoView?.({...})`, retaining selector, smooth behavior and start alignment; no test edit. Results now render for every viewer (Brief 113 4a), producing a real results element in jsdom. cb112 passes 38/38 and shard 2 rerun passes 3,010/3,010, each exit 0 with no unhandled errors. The original exit-1 shard is rejected, not summed into the final run.
