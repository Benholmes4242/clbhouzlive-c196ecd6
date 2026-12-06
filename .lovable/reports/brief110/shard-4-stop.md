# Brief 110 — shard 4 stop report

**Stopped on one unexpected failure.** Shard 4 completed: **3,163 passed / 1 failed / 3,164 executed in 264 files**. No app/test edit or rerun followed this failure. Shard-4 evidence commit: `06678fec1f`.

## Exact failure

- File and line: `src/test/brief53VerifiedTick.test.tsx:120:17`.
- Case: `Brief 53 verification contract > no account-name file imports a local outline verification icon`.
- Failed assertion: `expect(bad).toEqual([]);`.

```text
AssertionError: expected [ Array(1) ] to deeply equal []
    at /dev-server/src/test/brief53VerifiedTick.test.tsx:120:17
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
Runner diff (ANSI removed):
```text
- Expected
+ Received
- []
+ [
+   "src/components/business/ClubVisiting.tsx",
+ ]
```

## Trace and proposed change — NOT applied

`ClubVisiting.tsx:30` imports `BadgeCheck` from lucide-react; its only use is at line 169 in the separate `BusinessVerifiedRow` action leading to `/legal/business-verification`, not beside an account name. Brief 110 section 6 explicitly says:

> Verified business (data-visiting-row="verified"): only when is_verified.
> BadgeCheck icon.
> Tapping it opens /legal/business-verification.

The Brief 53 case says:
> no account-name file imports a local outline verification icon

But its source scan bans any `BadgeCheck` import across src except two existing event/action files. The section-6 specified action icon therefore triggers the broader scan even though the business name already uses the canonical shared seal. These requirements cannot both pass unchanged; no silent choice or app change was made.

**Proposed test-only correction, requiring Ben's exact ruling:** recognise only the section-6 `BusinessVerifiedRow` action-icon use as an action exception. Pin its `data-visiting-row="verified"` and legal destination; reject any `BadgeCheck` occurrence outside that child. Do not broadly exempt the whole module, add an account-name icon, change the canonical seal, relax other scanned files, or alter other assertions/case counts. Keep the failing case's name and all file cases. No correction has been applied and no rerun has occurred.

## Totals and next authorised work

Baseline `d56659bfa3`: **12,055 tests / 1,058 files**. All four shards now executed the full scope **12,181 tests / 1,059 files**: **12,180 passed / 1 failed**. Sole count delta is `businessProfile110.test.tsx` **+126 / +1**; all 1,058 existing file counts are unchanged. Full per-file reconciliation is complete; a fully passing suite is NOT claimed.

Await the exact ruling; then apply only the authorised correction, run its focused file alone and rerun the affected shard as directed. Shards 1–3 remain passing evidence. Signed-in preview/live readback remains unavailable; no SQL/migrations, publication or deployment.
