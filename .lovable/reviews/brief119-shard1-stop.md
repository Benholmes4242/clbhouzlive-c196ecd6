# Brief 119 — shard 1 STOP

All 19 approved corrections, including #13's selector-only `.cp86-title`, are applied. No app changes. All **1,486/1,486 affected tests across 105 files** passed.

Shard 1 ran alone and stopped: **2,591/2,592 tests passed across 268 files; one failure; zero pending**. No rerun, correction, or shard 2–4 started.

Full-suite baseline **12,751 / 1,071**; expected before/after these test-only corrections **12,802 / 1,072**, unchanged. The only brief-level inventory delta is `top100Tab119.test.tsx` +51 tests/+1 file. Shard 1 filenames and case counts reconcile exactly to its list and previous baseline; no missing, unexpected or duplicate files, and no count deltas in this shard. No verified full-suite after-total yet.

## Commands
```text
bunx vitest run $(cat .lovable/reports/brief119/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief119/rulings/affected-approved.json > .lovable/reports/brief119/rulings/affected-approved.log 2>&1
bunx vitest run $(cat .lovable/reports/brief119/full-suite/shard-1-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief119/full-suite/shard-1.json > .lovable/reports/brief119/full-suite/shard-1.log 2>&1
```

## Failure — exact tool output
File: `src/test/brief18EyebrowInk.test.tsx:189:68`
Case: `every Part 1 eyebrow declaration computes to rgb(248, 250, 252)`

```text
AssertionError: src/components/courses/Top100CoursesHubPanel.tsx [top100-courses-hub-panel-1] is found exactly once: expected +0 to be 1 // Object.is equality
    at /dev-server/src/test/brief18EyebrowInk.test.tsx:189:68
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runFiles (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1787:3)
```

Original failing assertion:
```tsx
expect(found.length, `${label(site)} is found exactly once`).toBe(1);
```

## Cause and scope
The fixture `src/test/fixtures/brief18EyebrowSites.json` still lists the removed `top100-courses-hub-panel-1` inline eyebrow. Before Brief 119 it was the `FEWER THAN TWO RATINGS` group heading. Brief 119 explicitly replaces that heading with Brief 118's shared `ct118-divider` / `data-ct118-divider`, labelled `Fewer than 2 ratings`.

This is **not** the Head86 title-selector issue and not a request to change the shared divider to opaque ink. The canonical divider in `src/components/courses/browse/coursesTab118.css:14` uses `rgba(248,250,252,.45)`. Source enumeration found only one Top 100/Waiting fixture site in this 95-site fixture, the retired one. No app regression is demonstrated by this failure.

## Proposed only — permission required
1. Remove **only** `{file: 'src/components/courses/Top100CoursesHubPanel.tsx', eyebrow: 'top100-courses-hub-panel-1'}` from the site fixture.
2. Change only this test's fixture-length assertion **95 → 94**, explaining the Brief 119 retirement in its existing comment. Keep every remaining site's exact-once, resolved-colour and `rgb(248, 250, 252)` assertions unchanged.
3. In the same existing test case, retain coverage for the replacement by asserting the panel uses `className="ct118-divider" data-ct118-divider` with `Fewer than 2 ratings`, and the shared `.ct118-divider` rule declares `color:rgba(248,250,252,.45)`. No new test case, no renamed/deleted case, no app change, and no other fixture changes.

After authorization: run the complete 105-file affected gate **plus this newly identified file** (106 files), then fresh shard 1 followed by shards 2–4 one at a time, committing each shard's evidence and reconciling every filename against **12,802 / 1,072**. Any further failure stops work.
