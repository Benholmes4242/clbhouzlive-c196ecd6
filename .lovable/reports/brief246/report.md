# Brief 246 rulings 2 — final report, 22 Dec 2026

## Final result

Both approved rulings are applied. The personal-profile tab bar stays mounted and holds its space while pro qualification loads, but is hidden from view and assistive technology and is inert. When the read settles, the same bar becomes visible in place with the settled order. The four-part suite passed completely.

- **Before:** 16,484 tests / 1,232 files / 0 failed (final Brief 245 approved-rulings records).
- **After:** **16,507 tests / 1,233 files / 0 failed**.
- **Delta:** +23 tests / +1 file, solely `src/test/brief246.test.ts`; by-file and test-instance reconciliation found 23 additions and no removals or other count changes.
- Latest focused run: **114 passed / 0 failed / 5 files**; `brief246.test.ts` has **23/23 passing**.
- Latest platform build entry before this report: **build OK, 2026-12-22T09:20:14Z**.
- Screenshots were explicitly not needed this round; none were captured. Older images below are historical only.
- No SQL, migration, database change, deployment, publication, security scan or “Fix all” action.

## Ruling 1 — local ResizeObserver assignment and restoration

Only `src/test/brief246.test.ts` changed. `src/test/setup.ts` and every other test file stayed unchanged.

Before (previous line 64):

```ts
vi.stubGlobal('ResizeObserver', class { constructor() { observer(); } observe() {} disconnect() {} });
```

After (current lines 70–72):

```ts
savedResizeObserver = window.ResizeObserver;
class ResizeObserverProbe { constructor() { observer(); } observe() {} unobserve() {} disconnect() {} }
window.ResizeObserver = ResizeObserverProbe;
```

The saved value is restored in `afterEach` at lines 19–22. `unobserve()` completes the browser observer shape required by TypeScript; it changes no assertion or behaviour under test. The approved `scrollIntoView` stand-in and its cleanup are unchanged.

## Ruling 2 — tab bar holds its space while pending

- `src/pages/ProfilePageV2.tsx:96–124`: `ProfileTabSwitcher` accepts `proTabPending`. While true, its existing `nav` receives `visibility: hidden`, `aria-hidden="true"` and `inert`; while false those properties are absent. Visibility hiding preserves the bar's layout space.
- `src/pages/ProfilePageV2.tsx:1364`: the previous conditional removal was replaced by an always-rendered switcher with `proTabPending={proTabPending}`. Nothing else in the content layout moved.
- `src/features/creator/profileCreator.ts:31–38` remains the content hold from the prior ruling: an implicit tab stays undecided while pro qualification is pending, so the existing CreatorContentSkeleton shows instead of Videos. Explicit `?tab=videos` is unaffected.

Before (previous line 1359):

```tsx
{!proTabPending && <ProfileTabSwitcher … />}
```

After (current line 1364):

```tsx
<ProfileTabSwitcher … proTabPending={proTabPending} />
```

## Test added for ruling 2

`src/test/brief246.test.ts:95–108`, **“pro pending keeps the tab bar rendered, hidden and inert until settled”**, renders the real switcher and asserts:

```ts
expect(bar).not.toBeNull();
expect(bar).not.toBeVisible();
expect(bar).toHaveAttribute('aria-hidden', 'true');
expect(bar).toHaveAttribute('inert');
```

After rerendering settled, the same bar must satisfy:

```ts
expect(bar).toBeVisible();
expect(bar).not.toHaveAttribute('aria-hidden');
expect(bar).not.toHaveAttribute('inert');
```

No existing assertion was added, removed or changed in this round; no test was deleted or renamed. The only edited test file remains Brief 246's own file. An intermediate JSX parse error in this `.ts` file was completed as `React.createElement`, with identical assertions, before the passing focused run.

## Full-suite commands and records

Each command was run separately with two workers. Each JSON and log was committed before the next command started.

| Part | Command | Tests | Files | Failed | Record commit |
|---|---|---:|---:|---:|---|
| 1 | `bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief246-rulings2-shard-1.json` | 3,979 | 309 | 0 | `acb1013365` |
| 2 | `bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief246-rulings2-shard-2.json` | 4,051 | 309 | 0 | `0934a38f98` |
| 3 | `bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief246-rulings2-shard-3.json` | 4,278 | 309 | 0 | `0e33774388` |
| 4 | `bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief246-rulings2-shard-4.json` | 4,199 | 306 | 0 | `0539f27c9d` |
| **Total** | | **16,507** | **1,233** | **0** | |

Source/setup commits: `b2d2b9f11c` (approved behaviour and test setup) and `f0c6f9d3e1` (observer type completion). Focused evidence is `rulings2-focused.log`; the four result files are `rulings2-shard-N.json`; full reconciliation is `rulings2-reconciliation.txt`.

## Rule audit

The rule is that a verified pro creator's personal profile opens on Overview with Videos second, never painting Videos first while pro qualification is unresolved; a non-pro creator retains Videos first.

- Own `/profile` and viewed `/profile/:username` both enter `ProfileWrapped`, which re-exports `ProfilePageV2`; both use the switcher and pending hold above. Teaching pros and tour pros share this path.
- Explicit tab redirects and links, including `?tab=videos`, do not set `proTabPending` and retain their requested destination.
- The production search found no other personal-profile tab bar or caller of `profileTabs`, `defaultProfileTab`, `resolveProfileTab` or `creatorTab`. The shared deep-link scroll hook reads the same default helper.
- Business profiles do not implement this personal-pro rule. No background job or database function paints profile tabs; none was changed.

Live signed-in asynchronous first-paint behaviour remains unverified here; the checks use the real switcher and shared rules in test fixtures, not a real member session.

---

## Previous pre-ruling report (historical)

# Brief 246 — Pros open on Overview, Videos second

## Result and STOP

Profile tab/default changes are written and saved. The three requested fixture tab bars passed browser checks, including Videos and Overview taps. Latest platform build entry after the final source change: **build OK, 2026-12-22T08:26:51Z**.

**STOP: the focused test run failed unexpectedly.** The four-part full suite has not started, and no failing test was edited or rerun.

```
FAIL src/test/brief246.test.ts > pro creator scroll follows the shared default (?tab=null)
FAIL src/test/brief246.test.ts > pro creator scroll follows the shared default (?tab=overview)
FAIL src/test/brief246.test.ts > pro creator scroll follows the shared default (?tab=videos)
Error: scrollIntoView does not exist
❯ src/test/brief246.test.ts:52:6
vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(scroll);
```

These three new tests try to spy on an absent jsdom method. The existing `profileScrollStage2.test.tsx:15` supplies that method before testing the hook. Proposed next step, held for Ben's ruling: supply the same method in the new Brief 246 test setup only, keeping all assertions and existing files unchanged. Then rerun the focused checks and the four sequential suite parts, committing each part before the next starts.

## Changes

1. `src/lib/profile/profile98Rules.ts`: `profileTabs`, `defaultProfileTab`, and `resolveProfileTab` accept `isVerifiedPro`. Verified teaching/tour pro creators have Overview then Videos and default to Overview. Tour pro creators gain Videos. All remaining tabs retain their order. Non-pro creators retain Videos first/default. Explicit `?tab=videos` still resolves to Videos for any creator. A tour pro creator retains Overview even if its other Overview content is empty; non-creator tour profiles retain their existing empty-Overview rule.
2. `src/pages/ProfilePageV2.tsx`: passes `!!proMember` to every tab/default resolver, including deep-link scrolling, fallback navigation and tab taps. The empty tour-Overview redirect does not displace a creator's default. On a no-tab pro arrival, rendering uses the settled URL default immediately rather than waiting for the active-section synchronisation effect.
3. `src/features/creator/profileCreator.ts`: the pending creator-content decision accepts verified-pro identity. With no explicit tab, a verified pro selects Overview even while creator qualification is pending; explicit Videos links retain the pending video skeleton. Non-pro behaviour is unchanged.

No database change, SQL, migration, deployment, publication, security scan or “Fix all” action.

## Every test line changed

**No existing test file or assertion changed. No test was deleted or renamed.** Searches of the tab-rule callers and their tests found no existing assertion for a member who is both a verified pro and a creator that needed the authorised correction. Existing non-pro creator order/default assertions remain intact.

Added `src/test/brief246.test.ts`: **19 cases**:
- Tab order and default for teaching pro creator, tour pro creator, non-pro creator, pro non-creator and golfer: 10.
- Explicit Videos links for teaching/tour pro creators: 2.
- Pro pending default, explicit pending Videos and non-pro pending/default: 3.
- Empty tour-pro creator Overview preservation: 1.
- Deep-link scroll cases for absent tab, Overview and Videos: 3; stopped on the setup error above.

The new test file was not changed after the failure.

## Counts

Last full-suite baseline: **16,484 tests / 1,232 files / 0 failed**, from the completed Brief 245 rulings report.

Command actually run:

```
bunx vitest run src/test/brief246.test.ts src/test/profile98.test.tsx src/test/profileScrollStage2.test.tsx src/test/cr2CreatorProfile.test.tsx src/test/tourPro114.test.tsx --maxWorkers=2
```

Result: **110 executed / 107 passed / 3 failed**, across **5 files (4 passed, 1 failed)**. The new Brief 246 file has **16 passed / 3 failed**; the four unchanged existing files have **91 passed / 0 failed**. The database guard refused **0 database requests and 0 realtime connections**.

Full-suite after count: **not measured**, because the unexpected failure stops the requested run. Expected case scope is 16,503 / 1,233 (+19 / +1 solely from `brief246.test.ts`), not a claimed executed or passing total. No generated-count delta has been verified.

Requested full-suite command remains held:

```
bunx vitest run --shard=N/4 --maxWorkers=2
```

N must be 1, 2, 3, 4 sequentially, each result saved and committed before the next begins. No shard has run for Brief 246.

## Screenshots — fixture data

The fixtures use the real `ProfileTabSwitcher`, shared tab/default rules and existing styles. They do not render a live signed-in member's full profile. Browser context: 1280×1800; captures crop the 390px fixture content.

| Screenshot | Tabs | Default |
|---|---|---|
| `teaching-pro-creator.png` | Overview, Videos, Posts, Courses | Overview |
| `tour-pro-creator.png` | Overview, Videos, Posts, Tour, Courses | Overview |
| `non-pro-creator.png` | Videos, Overview, Posts, Courses, Rounds, Handicap | Videos |

All three checked by role and accessible name; selected states and Videos/Overview taps passed. All three images inspected. The non-pro creator's six-tab strip scrolls horizontally, so Handicap is off the initial crop; the browser asserted the entire order including Handicap. Browser console reported blocked local development WebSocket connections; no page error occurred. These are development connection warnings, not failed tab checks.

![Teaching pro creator](teaching-pro-creator.png)

![Tour pro creator](tour-pro-creator.png)

![Non-pro creator](non-pro-creator.png)

Live signed-in pro profiles, asynchronous first-paint behaviour on a real profile, and the full suite remain unverified. The source-level no-stale-Videos guard is built and build-checked, not proof of a real-member first paint.
