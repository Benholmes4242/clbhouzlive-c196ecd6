# Brief 154 — Historical related-test STOP

## Authorised resumption
Ben authorised only the proposed fade-identity/opacity assertion correction, preserving all eight cases, legacy-layer checks and every other assertion. Applied in `537c786b13`, with no app change. Fresh related run passed **1,252/1,252 across 96 files**; evidence `related-ruling.json`, committed in `fb78326c01`. All four sequential committed shards then passed **13,373/13,373 across 1,109 files**; report.md contains their commands, counts and commit hashes. The original failure below is historical, not a current blocker.

## Original result — historical
Completed all seven requested source changes. Related run: **1,251/1,252 tests passed across 96 files**, one unexpected existing-test failure. New `clubhouseChrome154.test.tsx`: **31/31 passed**. Stopped at the failure; no retry, no further test/source correction and no shard started.

Command:
```text
bunx vitest related --run src/features/chrome-v2/useIslandsCondensed.ts src/features/chrome-v2/ChromeIsland.tsx src/features/chrome-v2/IslandBackCapsule.tsx src/features/chrome-v2/island-back.css src/components/GlobalBottomNavigation.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief154-related.json
```
Evidence: `related.json` (foreground; stdout/stderr retained in `/tmp/brief154-related.log`).

## Exact error
`src/test/tourOverviewBand.test.tsx:53:53`, `Tour overview band > all three opted routes have one persistent soft fade and no legacy band`:
```text
AssertionError: expected '<div aria-hidden="true" data-chrome="…' to be '<div aria-hidden="true" data-chrome="…' // Object.is equality
    at /dev-server/src/test/tourOverviewBand.test.tsx:53:53
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

## Original cause and proposed ruling — subsequently authorised above
The test captures `const before = fade?.outerHTML;`, flips its mocked `useChromeScrolled` result to true without condensing, rerenders, and asserts:
```ts
expect(layer('island-scrim-soft')?.outerHTML).toBe(before);
```
That assertion requires the entire fade markup, including opacity, to stay identical across scrolling on all of `/`, `/clubhouse`, `/tourhub`. Brief 154 §2 explicitly changes Clubhouse opacity to `(condensed || scrolled) ? 1 : 0`; the full-markup equality therefore conflicts with the requested Clubhouse behaviour. Tour remains condensed-only. The existing test was not edited.

Proposed narrow authorisation: replace the pre-scroll outerHTML capture with an element-reference capture, assert that exact same fade element survives rerender, and assert opacity `1` on `/` and `/clubhouse`, `0` on `/tourhub` when scrolled but not condensed. Preserve the single-fade count and every absent legacy-layer check, all other cases and the eight-case count. Do not modify source to satisfy the old equality.

## Original counts — historical projection
Before: **13,342 tests / 1,108 files**, verified Brief 153. Projected after: **13,373 / 1,109**, solely **+31 / +1** from `clubhouseChrome154.test.tsx`. This is not an executed or passing full-suite total: s1–s4 were not run. Existing `navSq1.test.tsx` stays 3 cases and `roundsGateNav.test.tsx` stays 6; no test file removed or count changed. The authorised navSq1 case rename and all exact assertion edits are disclosed in report.md.

## Visual verification
`lovable auth-session --json --self` refused:
```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it; check the pages that need no sign-in, tell the user signed-in checks are not available for this project, and do not ask them for credentials
```
Signed-in mock sections 1–3 after-captures are unavailable. No signed-in flow or visual acceptance is claimed. No guest account created; no credentials requested. No SQL, migrations, feed_config, get_suggested_feed_v3, KNOWN guard-list, publishing or server changes.
