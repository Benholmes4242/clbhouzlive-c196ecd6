# Brief 171 — STOP at first check

Brief 170 finished green and was reported first: 13,745/13,745 tests / 1,127 files, report commit `ebf9e6d839`. Its four separately committed shards are `a4786099b0`, `b917e0b8eb`, `bb6e8f1e7e`, `8528e1ac20`.

## Scope built before the stop

All six presentation sections are applied. Legacy WizardHero remains exported; the composer uses WizardHead and shape-aware tiles, keeping media sheet/tag/reorder ownership. Independent photo previews are bright at their own aspect, with status/facts below and a fixed footer. Connect CSS uses the doubled block selector. Bare Messages has three actions only; loading/populated/footer stay unchanged. Own social-list invitation has neutral paint and a three-avatar minimum. Add a golfer opts into scoped cards, clear search, held content height and 40px identities; dates and other coach screens stay unchanged. No SQL, migrations, deployment or publishing.

Existing test edits: only the five authorised lines in brief23PostStrip.test.tsx, in `test-edits.diff`. No existing case renamed, removed or added; that file’s count is unchanged. No existing tests have been run for Brief 171 yet.

## Counts and command

`bunx vitest run src/test/brief171.test.tsx --maxWorkers=2 --reporter=json --outputFile=/root/b171/focused.json`

**37 tests executed: 33 passed, 4 failed, 1 file.** New file count 0 → 37, so provisional inventory would be 13,745 / 1,127 → 13,782 / 1,128. That is NOT a verified full-suite after-total. Related tests, s1–s4 and final reconciliation are held. No rerun or test/source correction was made after this failure.

## Exact failing tests

### Brief 171 shape-owned tiles tagged pill carries its hole label

```text
Error: [2mexpect([22m[31melement[39m[2m).toHaveTextContent()[22m

Expected element to have text content:
[32m  Hole 7[39m
Received:
[31m  7th[39m
    at Proxy.expectWrapper (file:///persist/node_modules/@vitest/expect/dist/index.js:1745:12)
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveTextContent (file:///persist/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/brief171.test.tsx:94:230
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
```

### Brief 171 shape-owned tiles mixed widths drag 432 reaches slot 1

```text
AssertionError: expected 2 to be 1 // Object.is equality
    at /dev-server/src/test/brief171.test.tsx:97:193
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:863:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

### Brief 171 mounted composer plain head replaces photo hero and tapping photo 2 opens its media sheet

```text
TypeError: Cannot read properties of undefined (reading 'length')
    at ComposerSharing (/dev-server/src/features/post-v2/components/golf/ComposerSharing.tsx:16:109)
    at renderWithHooks (/persist/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at mountIndeterminateComponent (/persist/node_modules/react-dom/cjs/react-dom.development.js:20103:13)
    at beginWork (/persist/node_modules/react-dom/cjs/react-dom.development.js:21626:16)
    at beginWork$1 (/persist/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/persist/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/persist/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/persist/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
    at recoverFromConcurrentError (/persist/node_modules/react-dom/cjs/react-dom.development.js:25889:20)
    at performSyncWorkOnRoot (/persist/node_modules/react-dom/cjs/react-dom.development.js:26135:20)
```

### Brief 171 mounted composer empty composer holds Library, Camera and both anchored inputs

```text
TypeError: Cannot read properties of undefined (reading 'length')
    at ComposerSharing (/dev-server/src/features/post-v2/components/golf/ComposerSharing.tsx:16:109)
    at renderWithHooks (/persist/node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at mountIndeterminateComponent (/persist/node_modules/react-dom/cjs/react-dom.development.js:20103:13)
    at beginWork (/persist/node_modules/react-dom/cjs/react-dom.development.js:21626:16)
    at beginWork$1 (/persist/node_modules/react-dom/cjs/react-dom.development.js:27465:14)
    at performUnitOfWork (/persist/node_modules/react-dom/cjs/react-dom.development.js:26599:12)
    at workLoopSync (/persist/node_modules/react-dom/cjs/react-dom.development.js:26505:5)
    at renderRootSync (/persist/node_modules/react-dom/cjs/react-dom.development.js:26473:7)
    at recoverFromConcurrentError (/persist/node_modules/react-dom/cjs/react-dom.development.js:25889:20)
    at performSyncWorkOnRoot (/persist/node_modules/react-dom/cjs/react-dom.development.js:26135:20)
```

## Findings and proposed new-test-only corrections (not applied)

1. `brief171.test.tsx:94`: tag test expects “Hole 7”, actual “7th”. The specified existing `shotTagLabel` in `golfPostRules.ts:32–34` returns `ordinal(t.hole)`. The brief says to keep that helper; its frozen output is not changed by a mock’s example text. Proposed test expectation: `toHaveTextContent('7th')`.
2. `brief171.test.tsx:97`: added boundary fixture `{dx:432,to:1}` is wrong; actual slot 2. The brief’s rule gives `(300+10) + (225+10) − (225+10)/2 = 427.5`. Proposed boundary inputs: `{dx:427,to:1}`, `{dx:428,to:2}`, keeping the requested 270→1 and 520→2 cases and the same test count.
3. `brief171.test.tsx:101–102` (component error at `ComposerSharing.tsx:16:109`): `Cannot read properties of undefined (reading 'length')`. StageComposer reads `availableActors` from ActiveActorContext and supplies it to ComposerSharing. This new test’s context mock omitted it. Proposed correction: supply a complete ActiveActorContext mock with the existing personal actor, `availableActors: [actor]` and a mocked setter; no component change.
4. Nine `exact:true` role-option uses are not supported by Testing Library’s ByRoleOptions. Remove only those properties; the names and assertions stay unchanged. Locations: lines 90, 96, 101, 102 (two), 116, 120, 127 and 129.
5. `brief171.test.tsx:105:94`, TS2352: snapshot fixture uses invalid phase “uploading” and omits required fields. UploadJobPhase is `running | complete | failed`; stage is `preparing | uploading | publishing`. Proposed complete typed fixture: jobId, postId, phase “running”, totalFiles 1, completedFiles 0, failedFiles 0, overallProgress 42, stage “uploading”, bytesUploaded 0 and bytesTotal 0. Keep the percentage/white-button assertions and case unchanged.

All proposed changes affect only the new brief171.test.tsx, with 37 cases retained. No authorisation to apply them is assumed.

## Latest typecheck errors (verbatim)

```text
=== build 2026-12-12T22:06:09Z ===
--- typecheck ---
src/test/brief171.test.tsx(90,202): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(96,192): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(101,610): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(102,217): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(102,305): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(105,94): error TS2352: Conversion of type '{ phase: "uploading"; overallProgress: number; completedFiles: number; }' to type 'UploadJobSnapshot' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
Type '{ phase: "uploading"; overallProgress: number; completedFiles: number; }' is missing the following properties from type 'UploadJobSnapshot': jobId, postId, totalFiles, failedFiles, and 3 more.
src/test/brief171.test.tsx(116,707): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(120,293): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(127,342): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/brief171.test.tsx(129,409): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
```

## Mock differences / unchanged details

- Mock171e’s invite-button border is 12% white, whereas the brief’s generic glass border is 14%; used the mock’s 12% only on this invite button.
- Mock171d’s bare body uses 62% alpha ink rather than MSG.INK_3; used the mock on this changed body, not on populated states.
- Tagged example text in mock171a is “Hole 7”; the explicitly retained shotTagLabel outputs “7th”, so the helper stays unchanged and this difference is reported.
- Islands, Share footer, caption/under-hint content, connected handicap views, review receipts and shared ImmersiveSuccessShell are frozen; their mocked simplifications were not adopted.
- The two uploaded mock171e files are byte-identical.
- No autofocus or imperative focus was found in AddGolferSheet or CoachSearchField. No new keyboard code added there.

## Not verified

No browser frames were captured for Brief 171. Signed-in preview checks remain unavailable for this user-managed backend (Brief 170’s auth-session refusal). The six visual changes are not claimed complete while tests/typecheck are stopped.

## Required preview typing correction after the stop

The platform required clearing the preview’s typecheck errors before finishing. Removed only the nine unsupported `exact:true` role-option properties and replaced only the invalid/incomplete snapshot fixture in the already-passing uploading case with the complete typed fixture listed above (`satisfies UploadJobSnapshot`). Case names, assertions and all 37 cases are unchanged. No failed assertion, actor mock or source code was corrected; no test rerun. The original failed-run and build-error evidence remains intact. The outstanding ruling now concerns corrections 1–3, not the two completed typing fixes.

## Ruling of 12 Dec 2026 applied, then a second STOP

Applied exactly:
1. `GolfPostSections.tsx` tag pill only: a hole tag reads `Hole ${tag.hole}`; place tags keep `shotTagLabel(tag)`. `shotTagLabel` itself is unchanged.
2. `brief171.test.tsx` line 97: `{dx:432,to:1},{dx:433,to:2}` → `{dx:427,to:1},{dx:428,to:2}`.
3. `brief171.test.tsx` ActiveActorContext mock: `activeActor: actor`, mocked `setActiveActor`, `availableActors: [actor]`, `listedActors: [actor]`, `isLoading: false`. No component change.
(2) and (3) are recorded in `test-edits.diff`.

Rerun of `src/test/brief171.test.tsx`: **36 passed, 1 failed, 37 total** (`focused-rerun.json`, `focused-rerun.log`).

### STOP: a failure the ruling does not cover
- File: `src/test/brief171.test.tsx:101:539`
- Case: "Brief 171 mounted composer plain head replaces photo hero and tapping photo 2 opens its media sheet"
- Tool's words: `AssertionError: expected '2em' to be '28px' // Object.is equality`
- This assertion was never reached before: the case used to crash earlier on the incomplete actor mock.
- Read-only finding: the build has the rule (`src/styles/post-wizard128.css:122` `.pw-wizard-head h1{font-size:28px;…}`), but `vitest.config.ts` does not apply imported stylesheets, so `import '@/styles/post-wizard128.css'` in the test has no effect and jsdom reports its default h1 size, `2em`. Existing tests that measure computed styles (e.g. `brief31TopTen.test.tsx:55`) inject the stylesheet text into a `<style>` element themselves.
- The rest of that case (the `2/3` media sheet expectation) has not been reached, so it is unverified.
- Nothing was changed after the failure. Related files, shards and the reconciliation against brief170 are held.

## Second ruling applied (stylesheet for the mounted composer describe only)
`brief171.test.tsx` rerun: **37/37** (`focused-37.json`), commit `cc62d5645e`. Recorded in `test-edits.diff`.

## THIRD STOP: related run, 60 files — 1,179 passed, 9 failed, 1,188 total (`related.json`, list in `related-files.txt`)
None of these files is authorised by §7 or a ruling. Nothing changed after the run; shards and reconciliation held.

| # | File:line | Case | Tool's words |
|---|---|---|---|
| 1 | src/test/coachLevels123.test.tsx:163:86 | CSS token-only colours | `expected '/* Brief 123: results by starting han…' not to match /#[0-9a-f]{3,8}\b|rgba?\(/i` |
| 2 | src/test/pf3aVideoComposerMounted.test.tsx:67:28 | switches long-video header and publish button to post mode and restores title and details after photo removal | `Unable to find an accessible element with the role "button" and name "Edit first slide"` (the strip now offers "Edit video 1") |
| 3–6 | src/test/postWizard128.test.tsx:200:346, 203:337, 207:306, 210:445 | edit save / scheduled outcome / uploading progress / failed outcome | `expected 'none' to be 'uppercase'` (footer action text-transform) |
| 7 | src/test/wizardFixes134.test.tsx:109:58 | a tile tap with no course changes the photo at the top and opens no dialog | `expect(received).toHaveAttribute()` received null for `[data-hero-shown]` |
| 8 | src/features/post-v2/__tests__/postCardCaption.test.tsx:17:35 | renders a tagged member as their name, not the storage markup | `expected '' to be 'Great round with Ben Smith'` |
| 9 | src/features/post-v2/__tests__/postPhase3.test.ts:60:17 | draws the hero and islands, not a counter of its own | `expected … to contain '<WizardHero'` |

## Third ruling applied (commit c627c96147), then a FOURTH STOP
Related rerun, 60 files: **1,187 passed, 1 failed, 1,188 total** (`related-rerun.json`). The other eight ruled failures now pass.

- File: `src/test/wizardFixes134.test.tsx:111:40`
- Case: "Ben ruling (Brief 171, replaces Brief 134 Option B now the photo hero is gone): a tile tap with no course opens that shot's media sheet"
- Tool's words: `Error: expect(element).toHaveTextContent()` — Expected `2/2`, Received `1/2Original4:51:19:1612+Tap a shot, then move it. This is the album order.`
- Read-only finding: the sheet does open. This file's own `useStageComposer` mock (lines 15–18) fixes `state.activeIndex: 0` and makes `setActiveIndex` an inert `vi.fn()`, and the sheet counter is `state.activeIndex + 1`, so under this mock it can only read `1/2`. With the real composer (`brief171.test.tsx`, "tapping photo 2 opens its media sheet") the same tap reads `2/3` and passes.
- Nothing changed after the failure. Shards and reconciliation held.

## Fourth ruling applied — complete
- `wizardFixes134.test.tsx` ruled case: `expect(screen.queryByRole('dialog')).toBeNull()` before the tap, `expect(screen.getByRole('dialog')).toBeInTheDocument()` after (commit `23cbfc37bc`, in `test-edits.diff`).
- Related, 60 files: **1,188/1,188** (`related-pass.json`, commit `4972884bba`). Build check: build OK.

### Full suite — `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json`
| Shard | Tests | Files | Commit |
|---|---|---|---|
| 1 | 3,261/3,261 | 282 | 1756f21e80 |
| 2 | 3,323/3,323 | 282 | 11d8e8d648 |
| 3 | 3,549/3,549 | 282 | b1667feec9 |
| 4 | 3,649/3,649 | 282 | 04586b7431 |

### Reconciliation by name against brief170 (`reconciliation.json`)
**13,745 / 1,127 → 13,782 / 1,128** (+37 tests, +1 file).
- Sole count delta: `src/test/brief171.test.tsx` 0 → 37.
- Renamed one-out/one-in, counts unchanged, no test deleted:
  - `postCardCaption.test.tsx`: "renders a tagged member as their name, not the storage markup" → "shows no caption or storage markup on the photo card (Brief 171)". Old: `expect(container.textContent).toBe('Great round with Ben Smith')`; new: not to contain `'@['` nor `'Great round'`. Why: the signed-off photo card carries no caption.
  - `postPhase3.test.ts`: "draws the hero and islands…" → "draws the head and islands…". `toContain('<WizardHero')` → `toContain('<WizardHead')`. Why: §1 replaces the photo hero.
  - `wizardFixes134.test.tsx`: "Ben ruling (Brief 134 Option B): … changes the photo at the top and opens no dialog" → "Ben ruling (Brief 171, replaces Brief 134 Option B now the photo hero is gone): … opens that shot's media sheet". Old: `[data-hero-shown]` a → b and dialog count unchanged; new: `.pw-hero` null, no dialog before the tap, dialog present after. Why: a tile tap now opens the media sheet.
- Rewritten without rename (same names): `brief23PostStrip.test.tsx` (§7, five lines), `pf3aVideoComposerMounted.test.tsx` line 67 ('Edit first slide' → 'Edit video 1'), `postWizard128.test.tsx` four cases (five `.toBe('uppercase')` → `.toBe('none')`). All in `test-edits.diff`.

### Not verified
No browser frames were captured for the six designs; live signed-in screens and a real phone were not checked.
