# Brief 246 rulings — 22 Dec 2026

## Current result: scoped STOP

The approved scrollIntoView stand-in and separate pro-read first-paint hold are saved. Platform build check after these edits: **build OK, 2026-12-22T08:50:19Z**. The three added qualification checks pass. The full suite is held because the focused run encountered a different setup error; nothing has been changed or rerun to bypass it.

```text
FAIL src/test/brief246.test.ts > pro creator scroll follows the shared default (?tab=null)
FAIL src/test/brief246.test.ts > pro creator scroll follows the shared default (?tab=overview)
FAIL src/test/brief246.test.ts > pro creator scroll follows the shared default (?tab=videos)
TypeError: Cannot redefine property: ResizeObserver
❯ src/test/brief246.test.ts:64:6
vi.stubGlobal('ResizeObserver', class { constructor() { observer(); } observe() {} disconnect() {} });
```

The shared setup defines ResizeObserver as writable but not configurable (`src/test/setup.ts:32–35`). This new stop is at the unchanged ResizeObserver stub in Brief 246. Proposed setup-only correction, **not applied**: replace that stub with assignment to the writable property and restore its previous value in afterEach, in brief246.test.ts only. This requires Ben's approval; no shared setup or assertion needs changing.

## Point 2 — exact locations

- `src/pages/ProfilePageV2.tsx:452–454`: for a viewed personal profile with no explicit tab, proTabPending holds the content decision while useProMembers is loading. The creator read may already have settled.
- `src/features/creator/profileCreator.ts:31–38`: the optional proPending argument returns null before any implicit Overview/Videos decision. Existing `getCurrentContent` (`src/pages/ProfilePageV2.tsx:1039`) maps null to the existing CreatorContentSkeleton. Explicit `?tab=videos` ignores the pro-loading hold and preserves its existing creator-pending behaviour.
- `src/pages/ProfilePageV2.tsx:1359`: the tab bar is omitted while proTabPending; no temporary Videos-first order and no new visual are introduced. Once pro qualification settles, existing profileTabs rules produce Overview/Videos for a pro creator and Videos/Overview for a non-pro creator.

## Every test change

Only `src/test/brief246.test.ts` changed. No existing assertion changed anywhere, no test was deleted or renamed, and no other test file changed.

- Lines 9–16: track whether this test added scrollIntoView; after restoring spies, remove it only when added.
- Lines 59–62: if jsdom lacks scrollIntoView, define a configurable, writable stand-in before spying.
- Lines 76–79: **creator settled, pro loading: implicit tab stays on the skeleton, not Videos** — null content choice, explicit Videos preserved.
- Lines 80–83: **creator settled, pro settles as pro: implicit tab becomes Overview**.
- Lines 84–87: **creator settled, pro settles as non-pro: implicit tab becomes Videos**.

The three new checks exercise the shared content decision, not a full live-profile render. All three passed. The original nineteen cases and their assertions remain unchanged.

## Counts and commands

Last completed full suite: **16,484 tests / 1,232 files / 0 failed** (Brief 245 rulings). Previous Brief 246 focused run: **107 passed / 3 failed / 110 total / 5 files**; Brief 246 contained 19 cases.

Current command:

```text
bunx vitest run src/test/brief246.test.ts src/test/profile98.test.tsx src/test/profileScrollStage2.test.tsx src/test/cr2CreatorProfile.test.tsx src/test/tourPro114.test.tsx --maxWorkers=2
```

Current result: **110 passed / 3 failed / 113 total / 5 files** (4 passed, 1 failed). Brief 246: **19 passed / 3 failed / 22 total**. Four unchanged existing files: **91 passed / 0 failed**. The +3 focused delta is exactly the three newly named qualification checks. Database guard: **0 database requests, 0 realtime connections**.

Full-suite after total is **not measured**. Expected scope against Brief 245 is 16,506 / 1,233 (+22 / +1 solely brief246.test.ts); this is not an executed or passing count. No generated-count difference has been verified.

Requested `bunx vitest run --shard=N/4 --maxWorkers=2` remains held. No part has started for Brief 246; each must be saved and committed before the next starts when the stop is approved.

## Tab-bar screenshots

The requested refresh was attempted with the existing fixture and real ProfileTabSwitcher, shared rules and styles. Browser launch failed before opening a page:

```text
BrowserType.launch: Executable doesn't exist at /nix/store/27ns78r02fs9i181ygsgd1nng4ka060n-playwright-browsers-with-overrides/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell
```

No new screenshots were captured; no browser was installed or substituted. The three previous fixture images below are retained **unchanged, from the previous Brief 246 check**, not proof of today's asynchronous first-paint hold. The browser script and exact failure log are saved alongside this report. Live signed-in first-paint behaviour remains unverified.

![Previous teaching pro creator fixture](teaching-pro-creator.png)

![Previous tour pro creator fixture](tour-pro-creator.png)

![Previous non-pro creator fixture](non-pro-creator.png)

No SQL, database changes, migrations, deployments, publishing, security scan or Fix all action.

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
