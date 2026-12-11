# Brief 160 — STOP 2 (related tests)

Command: `bunx vitest related <all changed Brief 160 app/CSS files> --run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief160/related.json`.

Result: **7,363 / 7,367 tests across 535 files**, with four unexpected failures. No retry, no edit to reviewPlayedWith.test.tsx, no shard run.

## review Played with (b) create waits for the returned review id before writing selected ids

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:138:46
    at runNextTicks (node:internal/process/task_queues:65:5)
    at processTimers (node:internal/timers:615:9)
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## review Played with (b) edit preloads tags then syncs removal and addition after save

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:147:23
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## review Played with (c) review tag error reports review_create for eight seconds and still shows saved review

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:153:69
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## review Played with staged wizard waits for the published review id and preserves mention markup

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:219:108
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## Confirmed fixture assumption
reviewPlayedWith.test.tsx:112–115 `pick()` focuses the Played with search and clicks a result but never clicks Done or blurs. Its `pressSave()` then expects `[data-review-primary]` at :118. Under §2d the SubmitBar is correctly absent while this field is active, so all four cases stop at the helper before their write assertions. The same helper is used in all four failing cases.

## Proposed scoped ruling
Add one `fireEvent.click(screen.getByTestId('tagged-done'));` after result selection in `pick()`, line 115. No assertion/name/case-count changes; no SubmitBar or application change. Await Ben's authorisation before making it.

## Verification
New Brief 160 cases: 29/29 passing (focused.json). Latest platform check: build OK (2026-12-11T19:12:07Z). Full-suite baseline remains 13,490 / 1,114; expected inventory 13,519 / 1,115 is not verified. s1–s4 not run.
