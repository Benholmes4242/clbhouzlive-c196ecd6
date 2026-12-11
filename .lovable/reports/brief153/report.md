# Brief 153 — Final verification passed

## Final result after the single-assertion ruling
Focused: **22/22 across 1 file**. Related: **7,199/7,199 across 511 files**. Four foreground shards: **13,342/13,342 across 1,108 files**, zero failures. Each shard JSON was committed before the next shard ran. The previously recorded stops below are historical, not current blockers.

## Authorised correction in this continuation
Only `src/test/islandsNav.test.tsx`, case `shows the 90-day headline, the shared chart, five dots and stats without a rule`, changed:

Old assertion:
```ts
expect(stats?.style.borderTop).toBe('1px solid var(--glance-rule)');
```
New assertions:
```ts
expect(stats?.style.display).toBe('grid');
expect(stats?.style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
expect(stats?.style.paddingTop).toBe('14px');
expect(readFileSync('src/features/chrome-v2/IndexGlance.tsx', 'utf8')).toContain("borderTop: '1px solid var(--glance-rule)'");
```
Reason: Ben authorised replacing only the jsdom CSS-variable shorthand assertion with grid/inset checks and a source hairline check; `readFileSync` is the sole added import. The component, every other assertion and all case names/counts remain unchanged. No test was deleted, renamed or added in this continuation. The two original first-round assertions, IndexWindowChart and indexWindow remain unchanged.

## Commands and evidence
- `bunx vitest run src/test/glanceAccountRail153.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-final-focused.json` — `final-focused.json`, 22 passed.
- `bunx vitest related --run src/features/chrome-v2/IndexGlance.tsx src/features/chrome-v2/ConnectGlance.tsx src/features/chrome-v2/index-glance.css src/features/chrome-v2/AccountGlance.tsx src/features/chrome-v2/account-glance.css src/components/profile/hero/HeroConnectExample.tsx src/components/profile/overview/profile98.css src/features/find-people/WhoToFollowRail.tsx src/features/find-people/railOrder.ts src/pages/Clubhouse.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-final-related.json` — `final-related.json`, 7,199 passed.
- For each N=1,2,3,4, sequential foreground command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-sN.json`; copied and committed as `sN.json` before running N+1.

| Shard | Passed / total tests | Files | Evidence commit |
|---|---:|---:|---|
| s1 | 3,214 / 3,214 | 277 | `254632a311` |
| s2 | 3,254 / 3,254 | 277 | `7ba9e4060c` |
| s3 | 3,335 / 3,335 | 277 | `d6d650b6ac` |
| s4 | 3,539 / 3,539 | 277 | `b6ea153bbc` |
| Total | **13,342 / 13,342** | **1,108** | All sequentially committed |

## Full-suite reconciliation
Before: **13,320 tests / 1,107 files** (Brief 152). Verified after: **13,342 tests / 1,108 files**. Compared every filename and assertion count in Brief 152's s1–s4 to Brief 153's s1–s4: sole addition `src/test/glanceAccountRail153.test.tsx`, **22 cases / 1 file** (19 initial cases plus the three already-disclosed ruling regressions). No removed files, duplicate files, or changed counts in any existing file. This matches the last projected 13,342 / 1,108 exactly; the current assertion correction contributes zero count delta.

## Scope and verification limits
No application source changed during this continuation. Prior per-file implementation and authorised test-edit disclosures are retained below. Signed-in visual checks and real-user readback remain unavailable under the previously recorded user-managed Supabase session refusal; no screenshot verification is claimed. No SQL, migrations, feed_config, get_suggested_feed_v3, server deployment, publishing or guard-list changes. Brief 154 is not started in this continuation; its prerequisite report and all four results are now ready to be committed together with this correction.

---

## Historical stops and implementation disclosure

# Brief 153 — Ruling applied; related-test STOP

## Uploaded Part 1 — fresh verification, stopped again

The uploaded Part 1 repeats the already-applied full-history gate ruling; no source or test edit was required or authorised for the separate hairline failure. The requested focused run passed **22/22 across 1 file**. The fresh related run again stopped at **7,198/7,199 across 511 files**. No retry after this failure; s1–s4 were not started. **Part 2 / Brief 154 has not started**, as explicitly required until Brief 153’s report and all four shard JSONs are committed.

Commands (foreground, sequential):
- `bunx vitest run src/test/glanceAccountRail153.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-upload-focused.json`
- `bunx vitest related --run src/features/chrome-v2/IndexGlance.tsx src/features/chrome-v2/ConnectGlance.tsx src/features/chrome-v2/index-glance.css src/features/chrome-v2/AccountGlance.tsx src/features/chrome-v2/account-glance.css src/components/profile/hero/HeroConnectExample.tsx src/components/profile/overview/profile98.css src/features/find-people/WhoToFollowRail.tsx src/features/find-people/railOrder.ts src/pages/Clubhouse.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-upload-related.json`

Evidence: `upload-focused.json`, `upload-related.json`. Exact failure, `src/test/islandsNav.test.tsx:207:36`:

```text
AssertionError: expected '' to be '1px solid var(--glance-rule)' // Object.is equality
    at /dev-server/src/test/islandsNav.test.tsx:207:36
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

No test was deleted, renamed, rewritten or added in this continuation. Suite before remains **13,320 tests / 1,107 files**; projected after remains **13,342 / 1,108**, solely the previously disclosed 22 cases in `glanceAccountRail153.test.tsx` (+22/+1). No executed full-suite after-total exists while shards are blocked. Original first-round assertions, IndexWindowChart and indexWindow remain unchanged. Awaiting a ruling for the single CSS-variable border assertion; no component change made to satisfy jsdom.

---

## Previous verification result
The authorised IndexGlance-only source fix is applied. Both original failing first-round assertions are unchanged and now pass. Focused run: **22 / 22**, 0 failures. Related run: **7,198 / 7,199**, 1 failure across 511 files. Stopped at that failure; no rerun, no shard started and no existing assertion changed in this turn.

## New stop — exact error
`src/test/islandsNav.test.tsx:207:36` — `IndexGlance > shows the 90-day headline, the shared chart, five dots and stats without a rule`:

```text
AssertionError: expected '' to be '1px solid var(--glance-rule)' // Object.is equality
    at /dev-server/src/test/islandsNav.test.tsx:207:36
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

The earlier authorised hairline assertion expects `stats?.style.borderTop` to equal `'1px solid var(--glance-rule)'`. This jsdom run reads it as `''`. The source supplies that declaration; jsdom does not retain this CSS-variable shorthand in the inline style. This is a test-environment representation failure, not evidence that the browser has no hairline. No browser verification of the signed-in glance is available. Recommend a ruling to replace this one assertion with a structure check for the grid plus 14px top inset and verify the hairline declaration in source/CSS (do not change the component to satisfy jsdom). No replacement applied.

## Applied ruling
- `src/features/chrome-v2/IndexGlance.tsx`: memoised `realObservations` counts entries in the already-loaded **all** history with finite observed_at time and finite, non-null handicap_index, matching indexWindow's numeric conversion and validity rules. `showChart = realObservations >= 2 && chartPoints.length >= 2` owns all three paths: IndexWindowChart rendering, the window move (otherwise existing glanceMoveText fallback), and first/last counting-round wording. A local ownership comment documents full-history and synthetic-edge exclusion. No other source file changed in this turn.
- `IndexWindowChart` and `src/lib/whs/indexWindow.ts` unchanged. The original first-round assertions at the prior lines 95 and 97 unchanged.
- System font and 16px GlanceShell padding preserved, now explicitly accepted by the ruling.

## Tests added, not rewritten
`src/test/glanceAccountRail153.test.tsx` grows **19 → 22** cases with these three new regression cases:
1. `keeps a flat 90-day chart for two full-history observations older than 90 days`: two January/February observations still show the chart and `Level in 90 days`, with last-round wording.
2. `does not count invalid times, null indices or non-finite indices as observations`: one valid observation plus invalid date, null, NaN and Infinity entries stays chartless and uses first-round wording; synthetic edges do not qualify it.
3. `falls back to the existing last-move text when the chart is hidden`: one real observation with an improving 0.6 move retains the existing last-move fallback.
The fixture history type is widened `handicap_index: number` → `number | null` solely to represent the null validity case. No existing case, assertion or mock was removed or renamed; the two first-round assertions remain byte-identical. No live database request through this file's fully mocked Supabase reads.

## Commands and results
- Focused: `bunx vitest run src/test/glanceAccountRail153.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-focused-ruling.json` — **22 tests / 1 file, 22 passed, 0 failed**. JSON retained as `focused-ruling.json`.
- Related: `bunx vitest related --run src/features/chrome-v2/IndexGlance.tsx src/features/chrome-v2/ConnectGlance.tsx src/features/chrome-v2/index-glance.css src/features/chrome-v2/AccountGlance.tsx src/features/chrome-v2/account-glance.css src/components/profile/hero/HeroConnectExample.tsx src/components/profile/overview/profile98.css src/features/find-people/WhoToFollowRail.tsx src/features/find-people/railOrder.ts src/pages/Clubhouse.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-related.json` — **7,199 tests / 511 files, 7,198 passed, 1 failed**. JSON retained as `related.json`.

| Shard | Tests | Files | Status |
|---|---|---|---|
| s1 | Not run | Not run | Blocked by related-test stop |
| s2 | Not run | Not run | Blocked by related-test stop |
| s3 | Not run | Not run | Blocked by related-test stop |
| s4 | Not run | Not run | Blocked by related-test stop |

## Full-suite accounting
Before: **13,320 / 1,107** (Brief 152). Projected after: **13,342 / 1,108**, solely **+22 tests / +1 file** from `glanceAccountRail153.test.tsx`: original 19 plus the three ruling regressions named above. Relative to the previous stop's projection 13,339 / 1,108, this is +3 / +0. **Not an executed or passing full-suite total**: shards are blocked. The three previously authorised existing-test edits are disclosed unchanged in the historical section below; all existing case counts remain unchanged.

Preview build log latest checked: **build OK, 2026-12-11T06:09:06Z**. No manual build/typecheck. Signed-in screenshots frames 1/4/5/8 remain unavailable following the previously recorded user-managed Supabase session refusal; no real-user end-to-end verification, guest creation, publishing, SQL or server changes.

---

## Historical first stop (superseded by the current result above)

# Brief 153 — STOP

## Status
Presentation and visit-order changes implemented, but not accepted as complete. The first focused run has 19 tests: 17 passed, 2 failed. Stopped at the first unexpected failures; no rerun, no assertion relaxation, no related run or shards.

Command: `bunx vitest run src/test/glanceAccountRail153.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-new.json` (shell output redirected to /tmp/brief153-new.log). Result retained as focused.json.

## Errors (the tool's words)

### Brief 153 connected glance last-round rule counter=true first=true

```text
AssertionError: expected 'Your last round on 3 Dec counts towar…' to be 'Your first round on 3 Dec counts towa…' // Object.is equality
    at /dev-server/src/test/glanceAccountRail153.test.tsx:95:31
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:861:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

### Brief 153 connected glance last-round rule counter=false first=true

```text
AssertionError: expected true to be false // Object.is equality
    at /dev-server/src/test/glanceAccountRail153.test.tsx:97:64
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:861:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

## Cause and proposed ruling (not applied)
The new tests supply one real history observation for the first-round cases. `src/lib/whs/indexWindow.ts:56` appends a synthetic trailing point at now. Therefore IndexGlance's preserved `chartPoints.length >= 2` gate shows a chart for one real observation. The new last-round sentence uses that same gate, so it says "last" rather than "first". Both failures arise from this gate, not the ordering or account changes.

Recommend authorising an IndexGlance-only eligibility gate based on at least two valid real observations (not synthetic window edges), used consistently for chart visibility, window move visibility and the first-round sentence. Leave IndexWindowChart and indexWindow untouched. Keep the failing assertions unchanged. No fix applied after the failure.

## Changes per file
- src/features/chrome-v2/IndexGlance.tsx: 11px eyebrow, 40px index with -0.03em tracking, 13px window move, "in" wording, chart margin 16, three equal-column hairline figures band, 19px values and 10px labels, Year low label, last-round date/counter sentence and dot, 44px/15px Open your handicap. Existing adjusted-gross figures and route unchanged.
- src/features/chrome-v2/ConnectGlance.tsx: new title/body, full-width 60px existing dashed chart, equal ghost slots/labels, 52px CTA with 18px top margin, local sentence-case decline overrides. No new reads. Existing hide write/invalidation and route unchanged.
- src/features/chrome-v2/index-glance.css: requested disconnected typography, ghost band, axis and slots; local soft/counting tokens and last-round line/dot styles; shared shell geometry and glass unchanged.
- src/features/chrome-v2/AccountGlance.tsx: Sign out label only.
- src/features/chrome-v2/account-glance.css: admin 11px/0.16em; sign-out 14px/600, no tracking, muted ink, 4px bottom padding. Every account action unchanged.
- src/components/profile/hero/HeroConnectExample.tsx: new actions wrapper containing Hide then Connect; handlers unchanged.
- src/components/profile/overview/profile98.css: 16px/18px tile inset, 17px title/ellipsis, 13.5px copy with 5px margin, right-aligned actions row and requested button geometry. Linked tile rules preserved separately.
- src/features/find-people/railOrder.ts: mulberry32, weighted Efraimidis–Spirakis ordering, last-lead 0.25 weight, nullable module visit seed, per-key try/catch localStorage. Prior leads snapshotted at visit start so slot 1 writes cannot reorder slot 2. Ownership rule recorded in module header per AGENTS.md's local-rule requirement.
- src/features/find-people/WhoToFollowRail.tsx: seeded people/non-club-business order, existing interleave, your_club moved to seeded position 0–3; both slots slice the same deterministic list. Kind rows use the same ordering under their rail key; first-three leads recorded. HIDDEN, railCards, railSlotCards, follow/dismissal paths and refetchType none unchanged.
- src/pages/Clubhouse.tsx: lazy useState initialiser starts the visit before rail children mount; no feed query or configuration change.
- src/test/glanceAccountRail153.test.tsx: 19 new cases, complete Supabase mock and real i18next/MemoryRouter/QueryClient providers; no live database calls through these mocked reads. 17 passed including connected typography/band, counter true/false, absent/null, prior-year date, disconnected title/body/slots/CTA/decline, account confirmation, profile actions, deterministic/seed/penalty/storage/slot-order cases; two first-round cases failed as above.
- roadmap.md: Brief 153 task and verification holds recorded.

## Authorised existing test edits — old → new
No existing test deleted or renamed, and no test counts changed in existing files.

### src/test/islandsNav.test.tsx
- "shows the 90-day headline, the shared chart, five dots and stats without a rule": `expect(dialog.textContent).toContain('▲ 0.2 · 90 days')` → `expect(dialog.textContent).toContain('▲ 0.2 in 90 days')`; §1 changes the separator.
- Same case: `expect(stats?.style.borderTop).toBe('')` → `expect(stats?.style.borderTop).toBe('1px solid var(--glance-rule)')`; §1 now requires the figures-band hairline. Case name retained, not silently renamed.
- "short history names the real span, never 90 days": `expect(dialog.textContent).toContain('▼ 0.5 · 20 days')` → `expect(dialog.textContent).toContain('▼ 0.5 in 20 days')`; span authority unchanged, separator changed.
- "reads the 90-day net from a start of %s": table values `'▼ 1.0 · 90 days'`, `'▲ 1.0 · 90 days'`, `'Level · 90 days'` → `'▼ 1.0 in 90 days'`, `'▲ 1.0 in 90 days'`, `'Level in 90 days'`; §1 wording only, score/tone assertions unchanged.
- "the 90-day headline treats a 0.1 move as a move and zero as level": `expect(glanceNinetyDayText(-0.1).text).toBe('▼ 0.1 · 90 days')`, `expect(glanceNinetyDayText(0.1).text).toBe('▲ 0.1 · 90 days')`, `expect(glanceNinetyDayText(0)).toEqual({ text: 'Level · 90 days', color: 'rgba(248,250,252,0.62)' })` → same assertions with `in` instead of `·`; §1 wording only.

### src/test/accountGlance.test.tsx
- "sign out requires two taps": `screen.getByRole('button', { name: 'SIGN OUT' })` → `screen.getByRole('button', { name: 'Sign out' })`; §3 label case, confirmation checks unchanged.
- "sign out reverts at four seconds": both occurrences of `screen.getByRole('button', { name: 'SIGN OUT' })` → `screen.getByRole('button', { name: 'Sign out' })`; §3 label case, 3999/4000ms and confirmation checks unchanged.

### src/test/accountGlanceWiring.test.tsx
- "second sign-out tap calls the existing logout and closes": `screen.getByRole('button', { name: 'SIGN OUT' })` → `screen.getByRole('button', { name: 'Sign out' })`; §3 label case, logout/close assertions unchanged.

No locale edit: English whsConnect.intro.decline already says "I don't hold an official handicap". The connect screen retains its existing CSS uppercase.

## Counts and verification
Baseline: 13,320 tests / 1,107 files (Brief 152). Projected after: 13,339 / 1,108, solely +19 tests / +1 file from glanceAccountRail153.test.tsx. This is an inventory projection, NOT a passing full-suite result. Existing three edited test files keep their case counts; no other test file changed.

| Run | Tests | Passed | Failed | Files |
|---|---:|---:|---:|---:|
| Focused | 19 | 17 | 2 | 1 |
| Related | Not run — stop | | | |
| s1–s4 | Not run — stop | | | |

Preview build log latest checked: build OK at 2026-12-11T05:58:10Z. No manual build/typecheck run.

Signed-in screenshots frames 1, 4, 5, 8 unavailable: `lovable auth-session --json --self` refused with: "this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it". No guest account created; no request for credentials. These signed-in surfaces and real-user end-to-end flows are unverified.

Frozen mock differences intentionally not adopted: mock uses Geist and 20px glance padding; existing system font and 16px GlanceShell padding retained. The mock's illustrative chart is not substituted for IndexWindowChart. Glass, anchors, routes and frozen account/follow-card presentation retained.

No SQL, migrations, feed_config, get_suggested_feed_v3, KNOWN guard list, publishing or server deployment changes.
