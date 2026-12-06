# Brief 108 — final build and suite report

## Status

Implementation and requested test verification complete. **All four sequential shards pass: 12,003 / 12,003 tests across 1,057 files**, against **11,936 / 1,056**. The only inventory delta is `src/test/coach108.test.tsx`: **+67 tests / +1 file**; every baseline file retains its count. No failures, skipped assertions, missing files or duplicate files. The actual after-manifest exactly matches the expected manifest.

All stops below are historical and were resumed only after Ben's explicit ruling. All seven requested optional-data regression files pass unchanged (227/227), and the 37 remaining focused files pass (435/435): **662/662 across 44 individually run files**. No tests changed during optional-data guards or this final verification turn.

**Not published; no functions deployed. No SQL, migrations, feed_config changes or generated-type edits.** Signed-in 320/390 full-layout, focus and live confirmation checks remain unverified; suite completion does not certify those checks. Latest preview build signal: `build OK`, 2026-12-06T07:51:52Z.

## Final sequential full-suite evidence

Command for each N, executed one after another:

```text
bunx vitest run --shard=N/4 --maxWorkers=2 --bail=1 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/full-suite/shard-N.json
```

| Shard | Executed | Passed | Failed | Files | Evidence commit |
|---|---:|---:|---:|---:|---|
| 1 | 2,934 | 2,934 | 0 | 265 | `831548b5ab` |
| 2 | 2,938 | 2,938 | 0 | 265 | `831548b5ab` |
| 3 | 2,988 | 2,988 | 0 | 265 | `5699b2ac5e` |
| 4 | 3,143 | 3,143 | 0 | 262 | `a887c1d9ed` |
| **Combined** | **12,003** | **12,003** | **0** | **1,057** | |

Shards 3 and 4 ran separately, with shard 3 evidence committed before shard 4 began and shard 4 evidence committed before reconciliation. Each JSON and full runner log is retained under `full-suite/`. Console warnings from passing tests remain in the logs; they were not counted as assertion failures or silently removed.

## Every-file reconciliation

- Baseline `before-manifest.json`: **11,936 tests / 1,056 files**, inherited Addendum 14 after-total.
- Actual `full-suite/after-manifest.json`: **12,003 tests / 1,057 files**, derived from every assertion in the four current JSON reports.
- Expected `expected-after-manifest.json`: exact equality with the actual manifest.
- Added file: `src/test/coach108.test.tsx`, **0 → 67** cases. No other added file, missing file, file-count change or case-count change.
- All **1,056 baseline files** retain their count, including the four authorised edited files: `proVerification2Hero.test.tsx` **2 → 2**, `cb116NameCoach.test.tsx` **44 → 44**, `brief60CoachPros.test.tsx` **8 → 8**, `cb112BusinessHero.test.tsx` **38 → 38**.
- Complete every-file before/after/delta table: `full-suite/per-file-reconciliation.md` (1,057 rows); equivalent CSV: `full-suite/per-file-reconciliation.csv`; machine summary: `full-suite/reconciliation.json`.

There is no unexplained difference from the expected **+67 tests / +1 file**. Four authorised existing files were edited, three cases were renamed as listed below, and no test was deleted. Full old → new assertions for the original two files remain below; the later two exact authorised diffs are appended in this report.

## Optional-data ruling — 6 Dec 07:02 UTC, completed

**Rule:** optional coach information must never break an existing row; absent or malformed lists behave as no requests or an empty list, not a delayed editor state.

- `readNormalization.ts` owns the common read-boundary guards. A non-plain object (including null, undefined, arrays or primitives) becomes null. Plain objects accept the normal object or null prototype.
- `requestHooks.ts` normalizes `get_my_coach_requests` inside `queryFn`, before caching: pending must be a plain object with string `link_id` and `name`, otherwise null; invites must be an array and retain only entries meeting the same two-field validation, otherwise `[]`.
- `CoachSheets.tsx` repeats request normalization at the display boundary, reads `requestData?.pending` and maps `(requestData?.invites ?? [])`. Loading, error, undefined/null or malformed request data never delays the established `YourCoachRow` state.
- `hooks.ts` normalizes `get_coach_golfers` before caching: `named`, `requests` and `invites` each become `[]` unless an array. Other returned scalar fields remain untouched.
- `hooks.ts` normalizes `get_coach_results` before caching: `months` becomes `[]` unless an array. Other returned scalar fields remain untouched.
- Consumers checked in the preceding implementation turn: editor naming/manage row (`CoachSheets`); teaching-pro public/owner Coaching section, chart, relationship cards and owner lists (`CoachingSection`); coaching-business results/owner lists (`BusinessCoachCards`); add-golfer existing/requested membership checks (`AddGolferSheet`); teaching-pro hero result reader (`TeachingProHero`); relationship/chart helpers (`coaching108Rules`); Activity response controls (`CoachActivityResponse`). These three normalized RPC boundaries serve the iterable coach data; Activity response controls do not iterate those reads. No server writer, settled notification, permission, setting or stored record was changed by these guards.

No test edited or added for this ruling, as instructed. Suite inventory remains +67/+1 solely coach108. Commands for all seven named files and 37 remaining files were each:

```text
bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/normalization/<name>.json
```

The seven named files ran first, in order: ep2EditProfileYou **21/21**, brief59EditProfile **16/16**, ep1EditProfile **14/14**, ep3EditProfileGolf **26/26**, ep5Completion **39/39**, coach108 **67/67**, cb116NameCoach **44/44**. Remaining focused files ran individually from `normalization/remaining-files.txt`, **435/435 across 37 files**. Full table:

| Evidence file | Executed | Passed | Failed |
|---|---:|---:|---:|
| `brief59EditProfile.json` | 16 | 16 | 0 |
| `cb116NameCoach.json` | 44 | 44 | 0 |
| `coach108.json` | 67 | 67 | 0 |
| `ep1EditProfile.json` | 14 | 14 | 0 |
| `ep2EditProfileYou.json` | 21 | 21 | 0 |
| `ep3EditProfileGolf.json` | 26 | 26 | 0 |
| `ep52SheetsCropperCoach.test.tsx.json` | 8 | 8 | 0 |
| `ep5Completion.json` | 39 | 39 | 0 |
| `eyebrowColourCanon.test.tsx.json` | 10 | 10 | 0 |
| `fixGridClearance.test.ts.json` | 9 | 9 | 0 |
| `fixProfileCompare1.test.tsx.json` | 6 | 6 | 0 |
| `fixProfileCompare1Close.test.tsx.json` | 1 | 1 | 0 |
| `fixTourNotif1.test.tsx.json` | 6 | 6 | 0 |
| `g2fActivityHeader.test.tsx.json` | 9 | 9 | 0 |
| `hb6Group1.test.tsx.json` | 27 | 27 | 0 |
| `heroConnectExample.test.tsx.json` | 16 | 16 | 0 |
| `heroConnectPanel.test.tsx.json` | 5 | 5 | 0 |
| `heroStartLine.test.tsx.json` | 4 | 4 | 0 |
| `hh3EntryGate.test.tsx.json` | 3 | 3 | 0 |
| `linkedHandicapProfile.test.tsx.json` | 6 | 6 | 0 |
| `oneIndexChart.test.tsx.json` | 10 | 10 | 0 |
| `pf3aVideoWrites.test.tsx.json` | 9 | 9 | 0 |
| `photoCropperWholePhoto.test.tsx.json` | 5 | 5 | 0 |
| `postPageFollowup.test.tsx.json` | 3 | 3 | 0 |
| `proAskSection.test.tsx.json` | 35 | 35 | 0 |
| `proLabelCoverage.test.ts.json` | 73 | 73 | 0 |
| `proOwnerClubs.test.tsx.json` | 4 | 4 | 0 |
| `proProfileOwnerMenu.test.tsx.json` | 4 | 4 | 0 |
| `proResultsSwitchPage.test.tsx.json` | 2 | 2 | 0 |
| `proStatusSurfaceCoverage.test.tsx.json` | 13 | 13 | 0 |
| `proVerification1.test.tsx.json` | 43 | 43 | 0 |
| `proVerification2B.test.tsx.json` | 17 | 17 | 0 |
| `proVerification2Hero.test.tsx.json` | 2 | 2 | 0 |
| `profile104.test.tsx.json` | 4 | 4 | 0 |
| `profileBioFull.test.tsx.json` | 6 | 6 | 0 |
| `profileCoverFallback.test.tsx.json` | 24 | 24 | 0 |
| `profileRailFollowup.test.tsx.json` | 14 | 14 | 0 |
| `profileScrollStage2.test.tsx.json` | 7 | 7 | 0 |
| `removeBadges1.test.tsx.json` | 6 | 6 | 0 |
| `reviewPlayedWith.test.tsx.json` | 23 | 23 | 0 |
| `roundNotificationOverlay.test.ts.json` | 5 | 5 | 0 |
| `videoCreditPushRoute.test.ts.json` | 3 | 3 | 0 |
| `wagrProfileLine.test.tsx.json` | 12 | 12 | 0 |
| `wagrProfileLinePage.test.tsx.json` | 1 | 1 | 0 |
| **44 files** | **662** | **662** | **0** |



## Previous stop (resolved by explicit approval)

`src/test/brief60CoachPros.test.tsx:79:37`

Test: `Brief 60 naming > switching between a pro and a business invalidates both coach ids`

```text
AssertionError: expected "invalidateQueries" to be called with arguments: [ { queryKey: [ …(2) ] } ]
```

The asserted call is `invalidateQueries({ queryKey: ['get_coach_golfers', 'pro-1'] })`. The new calls include `['get_coach_results']` and `['get_coach_golfers']`, as permitted by Brief 108 section 5. Target caches now have keys `['get_coach_results', kind, id, viewer]` / `['get_coach_golfers', kind, id, viewer]`; the old two-part id prefix no longer matches them. The full runner message, including all ten received calls and DOM diagnostic, is preserved in `protected-failure.txt` and the JSON report.

**Approved and applied, 6 Dec 04:45 UTC:** replace only this test's obsolete invalidation checks, with setup for those checks before the switch. Old: `expect(spy).toHaveBeenCalledWith({ queryKey: ['get_coach_golfers', 'pro-1'] })` and calls with `[k, id]`. New: seed `['get_coach_results', kind, id, 'me']` and `['get_coach_golfers', kind, id, 'me']` for `pro/pro-1` and `business/biz-1`, run the same switch, assert both `[name]` prefix calls and `client.getQueryState(queryKey)?.isInvalidated === true` for all four entries. Why: target-aware keys must still refresh both coaches after switching. Eight tests before and after; no other case changed, no app invalidations added.

## Work implemented

- Teaching-pro-only kicker, removal of descriptor, settled coached/average/posts tiles, and Overview coaching intent. Tour-pro descriptor and other hero tiles are retained.
- Shared Coaching section, results card, solid monthly chart, conditional visitor relationship cards, owner waiting/golfer lists and add/withdraw sheets.
- Business results from the first measured confirmed golfer, shared owner block, and coached rather than measured strip count.
- Confirmed/pending/invited contracts and target-aware caches; confirmation/cancellation/add RPC helpers and success-only mutation settlement.
- Naming and manage sheets retain Show on my profile, remove share controls, and distinguish pending requests from confirmed return values.
- Activity kind/routing support for all three coach notification types and inline response controls. Push-route source mirrors Activity destinations, but no deployment was requested or performed.
- New English coach step-one, invite-lead and pending-toast copy. Retired locale keys are preserved.

## Ben's Activity wording ruling — 6 Dec 04:36 UTC

In-app rows are composed from the actor and data; **never from the stored message**:

- `coach_invite`: `{Coach name} wants to add you as one of {his|her|their} golfers.`
- `coach_confirmed` to golfer: `{Coach name} confirmed you as one of {his|her|their} golfers.`
- `coach_request`: `{Golfer} named you as their coach.`
- `coach_confirmed` to coach: `{Golfer} is now one of your golfers.`

Male → his, female → her, otherwise their; coaching business → their. The current Activity RPC omits gender, so the application reads only `user_profiles.gender` for the named personal coach in these two pronoun-dependent row kinds, with a viewer-scoped cache. Loading/error suppresses the dependent sentence instead of inventing gender. The stored neutral message is unchanged for push.

## SQL contract used

Ben reported `BRIEF 108 SQL OK`. This build trusts the supplied contract: confirmed-only coach readers; pending/invited requests; server-owned 30-day expiry and permissions; unchanged name_coach signature but pending/null semantics; respond_coach_link, cancel_coach_request, coach_add_golfer and get_my_coach_requests; coached/n/average/count/month result payloads; private owner named/request/invite lists. No SQL was written, changed or run; no schema investigation was performed.

## Historical verification and authorised stop resolutions (each file on its own)

### Native-button app-only ruling, 6 Dec 06:55 UTC — STOP

Replaced only the two new shadcn Button uses with native `button type="button"`: ProfileHero coach tiles and AddGolferSheet search results. Keys, classes, data attribute, disabled state, callbacks and children retained; unused Button imports removed. Scoped search-result CSS explicitly resets side/bottom borders, inherits font, preserves disabled opacity/pointer blocking, and gives opacity-only hover/press feedback. Coach-tile press feedback is opacity only. No test edits; guard KNOWN list unchanged.

Browser style check at 320px and 390px used isolated control markup with the actual app CSS on the local page, not a signed-in profile or live search flow. Tile: 96px high, 13px/8px padding, zero border, existing tile background. Search row: 65.5px high with name/club content, 11px/0 padding, existing top hairline only, transparent background. Both kept identical dimensions and `transform: none` on press, with opacity 1 → .7; no browser outline at rest. Screenshots were inspected. This is a control-style check only, not proof of full mock layout, keyboard-focus parity or live signed-in operation; those remain unverified.

Commands: `bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/native-buttons/<name>.json`. All files ran individually; the first three were buttonBaseClassGuard, coach108 and profile98. Remaining focused files resumed from the previous stop in `native-buttons/remaining-files.txt`.

| File | Executed | Passed | Failed |
|---|---:|---:|---:|
| buttonBaseClassGuard | 2 | 2 | 0 |
| cb103ClubHero.test.tsx | 24 | 24 | 0 |
| cb104ClubYou.test.tsx | 31 | 31 | 0 |
| cb107ClubVisiting.test.tsx | 22 | 22 | 0 |
| cb108ClubFeed.test.tsx | 12 | 12 | 0 |
| cb109MediaFirstEverywhere.test.tsx | 9 | 9 | 0 |
| cb113BusinessYouCard.test.tsx | 20 | 20 | 0 |
| cb114BusinessNearby.test.tsx | 19 | 19 | 0 |
| cb115BusinessFollowers.test.tsx | 16 | 16 | 0 |
| cb117BusinessMentions.test.tsx | 22 | 22 | 0 |
| cb118BusinessVisiting.test.tsx | 37 | 37 | 0 |
| cb119BusinessPosts.test.tsx | 16 | 16 | 0 |
| coach108 | 67 | 67 | 0 |
| cr2CreatorProfile.test.tsx | 13 | 13 | 0 |
| ep1EditProfile.test.tsx | 14 | 14 | 0 |
| ep2EditProfileYou.test.tsx | 21 | 13 | 8 |
| profile98 | 20 | 20 | 0 |
| **17 files** | **365** | **357** | **8** |

Runner also reported **13 unhandled errors**:

```text
TypeError: Cannot read properties of undefined (reading 'map')
 ❯ YourCoachRow src/features/coach/CoachSheets.tsx:98:301
```

First failed assertion: `EP2 Name Save writes the three fields in one partial save and closes`:

```text
TestingLibraryElementError: Unable to find an element by: [data-testid="ep-row-name"]
    at /dev-server/src/test/ep2EditProfileYou.test.tsx:91:19
```

Stopped immediately after ep2EditProfileYou returned failure: **13 passed / 8 failed of 21**. No rerun, test edit, additional app fix, subsequent focused files or full-suite shards. Exact runner evidence is `native-buttons/stop.txt` and the JSON. Latest preview build: `build OK`, 2026-12-06T07:00:30Z. No publishing/deployment/SQL.

Suite inventory unchanged by this ruling: **11,936 tests / 1,056 files before → expected 12,003 / 1,057 after**, +67/+1 solely coach108. The 365-test filtered result is not a full-suite pass. Remaining focused/Activity tests, four sequential shards, final reconciliation and signed-in mobile flow remain blocked/outstanding.

### Resumed fixture verification — STOP

Commands: `bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/fixture-ruling/<name>.json`. cb112BusinessHero ran first on its own and passed **38/38**. Each subsequent focused file ran on its own; the ordered remaining plan is `fixture-ruling/focused-files.txt` and individual JSONs retain the actual results.

| File | Executed | Passed | Failed |
|---|---:|---:|---:|
| ac1ActivityRounds.test.tsx | 28 | 28 | 0 |
| ac2ActivityFold.test.tsx | 26 | 26 | 0 |
| allHeroesMatch.test.tsx | 20 | 20 | 0 |
| avatarFallbackCanonical.test.tsx | 6 | 6 | 0 |
| brief24bPendingClub.test.tsx | 16 | 16 | 0 |
| brief25PendingFollowUps.test.tsx | 9 | 9 | 0 |
| brief31TopTen.test.tsx | 10 | 10 | 0 |
| brief39TopTenAlertPost.test.ts | 6 | 6 | 0 |
| brief49TopTenAlertsPills.test.tsx | 5 | 5 | 0 |
| brief50Played.test.tsx | 20 | 20 | 0 |
| brief53VerifiedTick.test.tsx | 34 | 34 | 0 |
| brief59EditProfile.test.tsx | 16 | 16 | 0 |
| brief60CoachPros.test.tsx | 8 | 8 | 0 |
| brief62CoachRowMedia.test.tsx | 7 | 7 | 0 |
| brief77eWaitlistNotify.test.tsx | 3 | 3 | 0 |
| buttonBaseClassGuard.test.ts | 2 | 1 | 1 |
| cb112BusinessHero | 38 | 38 | 0 |
| cb116NameCoach.test.tsx | 44 | 44 | 0 |
| coach108.test.tsx | 67 | 67 | 0 |
| profile98.test.tsx | 20 | 20 | 0 |
| **20 files** | **385** | **384** | **1** |

First failure: `Button base-class leak guard > no new Button uses a single-class layout rule`.

```text
AssertionError: expected [ …(2) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "src/features/coach/AddGolferSheet.tsx:coach-person-row",
+   "src/components/profile/hero/ProfileHero.tsx:ov48-tile",
+ ]

 ❯ src/test/buttonBaseClassGuard.test.ts:115:56
    expect(found.filter((entry) => !KNOWN.has(entry))).toEqual([]);
```

Stopped immediately after this unchanged file failed; no rerun, app fix, test adjustment, further focused run or full-suite shard. Full evidence is `fixture-ruling/stop.txt`. Latest preview signal is `build OK`, 2026-12-06T06:53:25Z. No publishing or deployment.

Full-suite baseline remains **11,936 tests / 1,056 files**, expected after **12,003 / 1,057** (+67/+1 solely coach108). This ruling changes two fixtures only, no assertion/name/test count; cb112BusinessHero stays 38, coach108 stays 67. The 385 executed results above are filtered, not a full-suite pass. Remaining Activity/focused files, four sequential shards, final reconciliation and signed-in 320/390 device checks remain outstanding.

### Fixture-only approval, 6 Dec 06:48 UTC

Only two `coachState` fixture lines changed in `src/test/cb112BusinessHero.test.tsx`; all assertions, test names and other content remain unchanged, 38 tests before and after:

- Line 369: `data: { n: 12, avg_change: -2.4 }` → `data: { coached: 12, n: 12, avg_change: -2.4 }`. Assertion retained: `expect(cellKeys(container)).toEqual(['coached', 'avgChange', 'followers'])`. Why: use the confirmed-coached count supplied by the Brief 108 payload.
- Line 378: `data: { n: 4, avg_change: null }` → `data: { coached: 0, n: 0, avg_change: null }`. Assertion retained: `expect(cellKeys(container)).toEqual(['followers', 'posts'])`. Why: no coached golfers retains the fallback strip.

The requested coached ≥ 1 / absent average case already exists in unchanged `coach108.test.tsx`: `business strip uses coached rather than measured and retains null average` asserts `coachStrip({ ...results, coached: 3, n: 0, avg_change: null }, 0, 7).map(c => c.value)` equals `['3', '—', '7']`. Its `coach hero average $value` null case also asserts a coached count of 1 yields `['1', '—', '7']`. No added or rewritten case is needed. Suite inventory remains **11,936 tests / 1,056 files before → expected 12,003 / 1,057 after**, +67/+1 solely the existing new coach108 file.

### Request-hook separation ruling, 6 Dec 05:00 UTC — new STOP

- Added `requestHooks.ts`, moving `useMyCoachRequests` and the new request response/cancel/add helpers through `coachRpc` imported from `./hooks`; compatibility re-exports remain in `hooks.ts`. CoachSheets imports the new functions directly from `./requestHooks`.
- `YourCoachRow` retains its previous `useMyCoach` state gating and imperative open behaviour. Requests are supplemental only: loading, error, undefined or null means no waiting/invitation lines; established states render without waiting. Undefined RPC results normalize to null at the request read boundary.
- Before running, checked components rendered by the four editor tests: EditProfile, EditProfileGolf/YourCoachRow, EditProfileCompletion, and their editor feature imports. The only additional new hook access was CoachSheets' request hook; EditProfileCompletion still imports only established `useMyCoach`. CoachSheets' new response/cancel helpers moved too, avoiding new mock exports on their action paths. No test edited.

Each command: `bunx vitest run src/test/<name>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/request-hooks/<name>.json`.

| File (unchanged) | Executed | Passed | Failed |
|---|---:|---:|---:|
| brief59EditProfile.test.tsx | 16 | 16 | 0 |
| ep1EditProfile.test.tsx | 14 | 14 | 0 |
| ep3EditProfileGolf.test.tsx | 26 | 26 | 0 |
| ep5Completion.test.tsx | 39 | 39 | 0 |
| cb112BusinessHero.test.tsx | 38 | 37 | 1 |
| **5 files** | **133** | **132** | **1** |

Stopped immediately; profile98, coach108 and cb116NameCoach were not run in this ruling, nor any further focused/full-suite checks.

Failing case: `CB112 figure placement > the coach strip caps at three keys, below`.

```text
AssertionError: expected [ 'followers', 'posts' ] to deeply equal [ 'coached', 'avgChange', 'followers' ]
 ❯ src/test/cb112BusinessHero.test.tsx:373:33
    expect(cellKeys(container)).toEqual(['coached', 'avgChange', 'followers']);
```

Evidence is `request-hooks-stop.txt` and the five individual JSONs in `request-hooks/`. No test inventory change: baseline **11,936 tests / 1,056 files**, expected after **12,003 / 1,057**, +67/+1 solely coach108. These are filtered-run results, not a full-suite pass. Latest preview signal: `build OK`, 2026-12-06T05:02:46Z.

### App-only isolation ruling, 6 Dec 04:51 UTC — new STOP

Moved coach sentence composition and `useCoachActorGender` into `src/features/coach/CoachActivityBody.tsx`. LedgerRow mounts it only for coach rows; non-coach rows invoke no coach hook. Existing actor-name mark, pending/error null body, meta, response controls and styling are preserved. No test edited. Module ownership is documented in the new component header.

Each command: `bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/isolation/<basename>.json`. Files ran individually in the order below; the loop stopped immediately on the first failing file.

| File | Executed | Passed | Failed |
|---|---:|---:|---:|
| ac1ActivityRounds.test.tsx (unchanged) | 28 | 28 | 0 |
| coach108.test.tsx (unchanged) | 67 | 67 | 0 |
| ac2ActivityFold.test.tsx | 26 | 26 | 0 |
| brief31TopTen.test.tsx | 10 | 10 | 0 |
| brief39TopTenAlertPost.test.ts | 6 | 6 | 0 |
| brief49TopTenAlertsPills.test.tsx | 5 | 5 | 0 |
| brief50Played.test.tsx | 20 | 20 | 0 |
| brief53VerifiedTick.test.tsx | 34 | 34 | 0 |
| brief77eWaitlistNotify.test.tsx | 3 | 3 | 0 |
| ep5Completion.test.tsx (unchanged) | 39 | 19 | 20 |
| **10 files** | **238** | **218** | **20** |

First failing case: `EP5 completion eligibility > editor suppresses its connection chip for a live link with no index or rounds`.

```text
Error: [vitest] No "useMyCoachRequests" export is defined on the "@/features/coach/hooks" mock. Did you forget to return it from "vi.mock"?
If you need to partially mock a module, you can use "importOriginal" helper inside:
    at YourCoachRow (/dev-server/src/features/coach/CoachSheets.tsx:92:84)
```

All twenty failed assertions carry this missing-export error. Evidence: `isolation-stop.txt` and individual JSONs in `isolation/`. No further Activity/focused tests, four-shard suite, or mobile checks ran after this stop. Test inventory unchanged in this ruling: full-suite baseline **11,936 tests / 1,056 files**, expected after **12,003 / 1,057** (+67/+1 solely coach108); not a passing full-suite total. Latest preview build signal: `build OK`, 2026-12-06T04:53:32Z. Existing preview telemetry also records `TypeError: Importing a module script failed.` for the preview's React module URL, with no stack; this is not evidence of a signed-in flow and no such flow is claimed verified.

### Resumed verification, 6 Dec 04:47 UTC — STOP

1. `bunx vitest run src/test/brief60CoachPros.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/brief60CoachPros-approved.json`: **8/8 passed**, one file; eight before and after.
2. `bunx vitest run src/test/ac1ActivityRounds.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief108/focused/ac1ActivityRounds.test.tsx.json`: **28 executed / 12 passed / 16 failed**, one file. This file is unchanged. No subsequent focused files or full-suite shards ran.

First failing case: `AC1 round rows > uses the shortened course sentence and qualified club/average meta without a course thumbnail`.

```text
Error: No QueryClient set, use QueryClientProvider to set one
    at useQueryClient (file:///dev-server/node_modules/@tanstack/react-query/src/QueryClientProvider.tsx:18:11)
    at Module.useCoachActorGender (/dev-server/src/features/coach/hooks.ts:30:10)
    at LedgerRow (/dev-server/src/features/activity-v2/components/LedgerRow.tsx:298:18)
```

The new gender hook is invoked by LedgerRow, while these existing round-row tests render it without a QueryClientProvider. All sixteen failing cases carry the same error. Full runner evidence is `focused-stop.txt`; all failed case names and stacks are in the JSON. No tests changed to address this new stop. Resumed commands total **36 executed / 20 passed / 16 failed across two files**; these are not a full-suite result. Full-suite baseline remains **11,936 / 1,056**, expected after remains **12,003 / 1,057** (+67/+1 solely coach108); no inventory delta from the approved eight-case rewrite.

### Earlier verification (historical stop)

Each command was `bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=<evidence>`.

| File | Before | Executed | Passed | Failed |
|---|---:|---:|---:|---:|
| src/test/coach108.test.tsx | 0 | 67 | 67 | 0 |
| src/test/proVerification2Hero.test.tsx | 2 | 2 | 2 | 0 |
| src/test/cb116NameCoach.test.tsx | 44 | 44 | 44 | 0 |
| src/test/brief60CoachPros.test.tsx (unchanged) | 8 | 8 | 7 | 1 |
| **Focused total** | **54** | **121** | **120** | **1** |

Latest preview signal read after the stopped run: `build OK` at 2026-12-06T04:40:01Z. Earlier errors were intermediate edited states and resolved before testing.

## Full-suite accounting

Brief 107 after-total: **11,912 tests / 1,053 files**.

Intervening WHS work (inherited, not changed by Brief 108):

| File | Delta |
|---|---:|
| src/test/whsQueueRules.test.ts | +11 / +1 file (Addendum 6) |
| src/test/whsReleaseStamp.test.ts | +6 / +1 file (Addendum 6) |
| src/test/whsFetchCore13.test.ts | +5 / +1 file (Addendum 13) |
| src/test/courseMappingOnSync.test.ts | +2 / unchanged file count (authorised Addendum 13) |

Verified the four inherited Addendum 14 JSONs directly: **11,936 tests / 1,056 files**, all passing. Their manifest is `before-manifest.json`. Brief 108 adds only **coach108.test.tsx: +67 tests / +1 file**. All four authorised existing files retain their case counts; no tests deleted. Final current full scope: **12,003 passed tests / 1,057 files** (or +91 / +4 relative to Brief 107). The four after-shards have now passed; `expected-after-manifest.json` exactly matches the actual after-manifest. See the complete file-by-file reconciliation above.

## Authorised existing test edits (every changed line)

`proVerification2Hero.test.tsx`, `cb116NameCoach.test.tsx`, the explicitly approved invalidation checks in `brief60CoachPros.test.tsx`, and the two explicitly approved coachState fixtures in `cb112BusinessHero.test.tsx` were edited. The latter retains all eight cases and the same switching intent, as detailed above. No tests deleted or case counts changed. Renamed cases:

- `defaults to show true and share false; four steps and no write before submit` → `defaults to show true without share; four steps and no write before submit`: share option removed by section 4.
- `public results require ten measured golfers` → `public results show from one measured golfer`: minimum retired by sections 5/7.
- `team progress uses active not measured and list opens golfer` → `team confirmed list opens golfer without progress or anonymous remainder`: progress and anonymous remainder retired by section 7.

The complete line-by-line old/new diff follows. It includes removal of ten-golfer dashed chart expectations and the partial-axis assertion, replacing them with the mandated solid line and complete 0–12 axis. No assertions were silently discarded.

```diff
diff --git a/src/test/cb116NameCoach.test.tsx b/src/test/cb116NameCoach.test.tsx
index 6eb85434de..dad7465561 100644
--- a/src/test/cb116NameCoach.test.tsx
+++ b/src/test/cb116NameCoach.test.tsx
@@ -18,7 +18,7 @@ import { coachSentences } from '@/features/coach/copy';
 import { coachKeys, isCoachCategory, formatCoachChange, type MyCoach } from '@/features/coach/contracts';
 const business = { id: 'academy', name: 'Kestrel', category: 'Golf Academy', slug: 'kestrel' };
 const coach: MyCoach = { business_id: 'academy', link_id: 'link', name: 'Kestrel', logo_url: null, slug: 'kestrel', started_at: '2026-03-10T12:00:00Z', start_index: 12, current_index: 9.6, measured: true, change: -2.4, show_on_profile: true, share_name: false };
-const results = { n: 12, threshold: 10, avg_change: -2.4, down: 8, level: 3, up: 1, months: [{ m: 0, n: 12, avg: 12 }, { m: 3, n: 10, avg: 10 }, { m: 6, n: 7, avg: 9 }] };
+const results = { n: 12, coached: 12, avg_change: -2.4, down: 8, level: 3, up: 1, months: [{ m: 0, n: 12, avg: 12 }, { m: 3, n: 10, avg: 10 }, { m: 6, n: 7, avg: 9 }] };
 let client: QueryClient;
 function Location() { return <div data-location>{useLocation().pathname}</div>; }
 function mount(node: React.ReactNode) { client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); return render(<QueryClientProvider client={client}><MemoryRouter>{node}<Location /></MemoryRouter></QueryClientProvider>); }
@@ -60,24 +60,24 @@ describe('CB116 coach naming', () => {
  it.each([{ label: 'signed out', viewerId: undefined }, { label: 'team', isTeam: true }, { label: 'club', isClub: true }, { label: 'other category', business: { ...business, category: 'Driving Range' } }, { label: 'membership unresolved', membershipReady: false }])('hides invitation for $label', async ({ label, ...props }) => { invite(props); await ready(); expect(document.querySelector('[data-coach-invite]')).toBeNull(); });
  it('hides invitation for this coach', async () => { state.mine = coach; invite(); await ready(); expect(document.querySelector('[data-coach-invite]')).toBeNull(); });
  it('offers a different coach with switching line', async () => { state.mine = { ...coach, business_id: 'old' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-switch-line]')); expect(state.calls.filter(c => c[0] === 'name_coach')).toHaveLength(0); });
- it('defaults to show true and share false; four steps and no write before submit', async () => { mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />); expect(document.querySelectorAll('[data-coach-step]')).toHaveLength(4); expect(el('[data-coach-option=show]')).toHaveAttribute('aria-checked','true'); expect(el('[data-coach-option=share]')).toHaveAttribute('aria-checked','false'); expect(state.calls).toHaveLength(0); });
- it('names with chosen switches and invalidates all dependent reads', async () => { const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); const invalidate = vi.spyOn(client, 'invalidateQueries'); click('[data-coach-option=show]'); click('[data-coach-option=share]'); click('[data-coach-name-action]'); await waitFor(() => expect(close).toHaveBeenCalled()); expect(state.calls).toContainEqual(['name_coach', { p_business_id:'academy', p_show_on_profile:false, p_share_name:true }]); await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['get_coach_results','academy'] })); expect(success).toHaveBeenCalledTimes(1); expect(invalidate).toHaveBeenCalledWith({ queryKey: coachKeys.mine('me') }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['get_member_coach','me'] }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['business-you-followed','me'] }); });
+ it('defaults to show true without share; four steps and no write before submit', async () => { mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />); expect(document.querySelectorAll('[data-coach-step]')).toHaveLength(4); expect(el('[data-coach-option=show]')).toHaveAttribute('aria-checked','true'); expect(document.querySelector('[data-coach-option=share]')).toBeNull(); expect(state.calls).toHaveLength(0); });
+ it('names with chosen switches and invalidates all dependent reads', async () => { const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); const invalidate = vi.spyOn(client, 'invalidateQueries'); click('[data-coach-option=show]'); click('[data-coach-name-action]'); await waitFor(() => expect(close).toHaveBeenCalled()); expect(state.calls).toContainEqual(['name_coach', { p_business_id:'academy', p_show_on_profile:false }]); await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['get_coach_results'] })); expect(success).toHaveBeenCalledTimes(1); expect(invalidate).toHaveBeenCalledWith({ queryKey: coachKeys.mine('me') }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['get_member_coach','me'] }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['business-you-followed','me'] }); });
  it('no handicap opens connect before naming', async () => { state.current = null; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-how]'); await waitFor(() => el('[data-coach-connect]')); click('[data-coach-connect-action]'); expect(el('[data-location]')).toHaveTextContent('/manage/handicap'); expect(state.calls.some(c => c[0] === 'name_coach')).toBe(false); });
  it('server no_handicap opens connect and no success toast', async () => { state.errors.name_coach = { message:'no_handicap' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-name-action]')); click('[data-coach-name-action]'); await waitFor(() => el('[data-coach-connect]')); expect(success).not.toHaveBeenCalled(); });
  it.each(['own_business','not_a_coach','not_signed_in'])('naming refusal %s keeps sheet and reports error', async message => { state.errors.name_coach = { message }; const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); click('[data-coach-name-action]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(close).not.toHaveBeenCalled(); expect(success).not.toHaveBeenCalled(); });
  it('profile coach row navigates to business', async () => { state.member = coach; mount(<CoachProfileLine profileUserId="golfer" viewerId="me" />); await waitFor(() => el('[data-coach-profile]')); click('[data-coach-profile]'); expect(el('[data-location]')).toHaveTextContent('/business/kestrel'); expect(state.calls).toContainEqual(['get_member_coach',{ p_user_id:'golfer' }]); });
  it.each(['null','error'])('profile row absent on %s', async mode => { state.member = mode === 'error' ? coach : null; if (mode === 'error') state.errors.get_member_coach = { message:'denied' }; mount(<CoachProfileLine profileUserId="golfer" viewerId="me" />); await ready(); expect(document.querySelector('[data-coach-profile]')).toBeNull(); });
  it('edit not-set opens find and exact category-filtered search opens name sheet', async () => { state.search=[business]; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); fireEvent.change(el('[data-coach-search]'),{ target:{ value:'Kes' } }); await waitFor(() => el('[data-coach-search-result=academy]')); expect(state.calls).toContainEqual(['search_coaches', { p_query: 'Kes' }]); click('[data-coach-search-result=academy]'); await waitFor(() => el('[data-coach-name]')); });
- it('options write immediately and revert on failure', async () => { state.mine=coach; state.errors.set_coach_options={ message:'denied' }; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-option=share]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(state.calls).toContainEqual(['set_coach_options',{ p_show_on_profile:null,p_share_name:true }]); expect(el('[data-coach-option=share]')).toHaveAttribute('aria-checked','false'); });
+ it('options write immediately and revert on failure', async () => { state.mine=coach; state.errors.set_coach_options={ message:'denied' }; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-option=show]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(state.calls).toContainEqual(['set_coach_options',{ p_show_on_profile:false,p_share_name:null }]); expect(el('[data-coach-option=show]')).toHaveAttribute('aria-checked','true'); });
  it('successful options invalidate the profile read', async () => { state.mine=coach; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); const invalid=vi.spyOn(client,'invalidateQueries'); click('[data-your-coach]'); click('[data-coach-option=show]'); await waitFor(() => expect(invalid).toHaveBeenCalledWith({queryKey:['get_member_coach','me']})); expect(state.calls).toContainEqual(['set_coach_options',{p_show_on_profile:false,p_share_name:null}]); });
  it('stop calls stop_coach, closes and toasts', async () => { state.mine=coach; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-stop]'); await waitFor(() => expect(success).toHaveBeenCalled()); expect(state.calls).toContainEqual(['stop_coach',undefined]); expect(document.querySelector('[data-coach-manage]')).toBeNull(); });
  it('failed stop preserves coach and sheet', async () => { state.mine=coach; state.errors.stop_coach={message:'failed'}; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-stop]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(el('[data-coach-manage]')).toBeInTheDocument(); expect(success).not.toHaveBeenCalled(); });
  it('change opens find without stopping', async () => { state.mine=coach; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-change]'); await waitFor(() => el('[data-coach-find]')); expect(state.calls.some(c=>c[0]==='stop_coach')).toBe(false); });
- it('public results require ten measured golfers', async () => { state.results={n:9,threshold:10}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam={false} />); await ready(); expect(document.querySelector('[data-coach-results]')).toBeNull(); });
- it('public result and chart preserve server figures and support explanation', async () => { state.results=results; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam={false} />); await waitFor(() => el('[data-coach-results]')); expect(el('[data-coach-average]')).toHaveTextContent('−2.4'); expect(document.querySelectorAll('[data-coach-segment]')).toHaveLength(2); expect(el('[data-coach-segment="3"]')).toHaveAttribute('data-dashed','false'); expect(el('[data-coach-segment="6"]')).toHaveAttribute('data-dashed','true'); expect(document.querySelector('[data-coach-axis="9"]')).toBeNull(); click('[data-coach-results-how]'); await waitFor(() => el('[data-coach-results-explanation]')); expect(document.querySelectorAll('[data-coach-step]')).toHaveLength(4); expect(document.querySelector('[data-coach-option]')).toBeNull(); });
- it('team progress uses active not measured and list opens golfer', async () => { state.results={n:3,threshold:10}; state.golfers={active:5,named:[{user_id:'g1',display_name:'Golfer',profile_photo_url:null,started_at:coach.started_at,change:-1}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-team-progress]')); expect(el('[data-coach-more]')).toBeInTheDocument(); click('[data-coach-golfer=g1]'); expect(el('[data-location]')).toHaveTextContent('/profile/g1'); });
- it('team no anonymous remainder omits foot', async () => { state.results=results; state.golfers={active:1,named:[{user_id:'g1',display_name:'G',profile_photo_url:null,started_at:coach.started_at,change:null}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-more]')).toBeNull(); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); });
- it.each(['get_my_coach','get_coach_results','get_coach_golfers'])('read error %s hides dependent card even with stale data', async name => { state.mine=coach; state.results={n:3,threshold:10}; state.golfers={active:5,named:[]}; state.errors[name]={message:'failed'}; if(name==='get_my_coach'){ mount(<YourCoachRow viewerId="me" />); client.setQueryData(coachKeys.mine('me'),coach); await client.refetchQueries({queryKey:coachKeys.mine('me')}); await ready(); expect(document.querySelector('[data-your-coach]')).toBeNull(); } else { mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await ready(); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); if(name==='get_coach_golfers') expect(document.querySelector('[data-coach-golfers]')).toBeNull(); } });
+ it('public results show from one measured golfer', async () => { state.results={n:1,coached:1,avg_change:-.6,down:1,level:0,up:0,months:[]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam={false} />); await ready(); expect(document.querySelector('[data-coach-results]')).not.toBeNull(); });
+ it('public result and chart preserve server figures and support explanation', async () => { state.results=results; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam={false} />); await waitFor(() => el('[data-coach-results]')); expect(el('[data-coach-average]')).toHaveTextContent('−2.4'); expect(document.querySelectorAll('[data-coach-line]')).toHaveLength(1); expect(document.querySelector('[data-dashed=true]')).toBeNull(); expect(document.querySelector('[data-coach-axis="9"]')).not.toBeNull(); click('[data-coach-results-how]'); await waitFor(() => el('[data-coach-results-explanation]')); expect(document.querySelectorAll('[data-coach-step]')).toHaveLength(4); expect(document.querySelector('[data-coach-option]')).toBeNull(); });
+ it('team confirmed list opens golfer without progress or anonymous remainder', async () => { state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[{user_id:'g1',display_name:'Golfer',profile_photo_url:null,started_at:coach.started_at,change:-1}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); expect(document.querySelector('[data-coach-more]')).toBeNull(); click('[data-coach-golfer=g1]'); expect(el('[data-location]')).toHaveTextContent('/profile/g1'); });
+ it('team no anonymous remainder omits foot', async () => { state.results=results; state.golfers={active:1,requests:[],invites:[],named:[{user_id:'g1',display_name:'G',profile_photo_url:null,started_at:coach.started_at,change:null}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-more]')).toBeNull(); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); });
+ it.each(['get_my_coach','get_coach_results','get_coach_golfers'])('read error %s hides dependent card even with stale data', async name => { state.mine=coach; state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[]}; state.errors[name]={message:'failed'}; if(name==='get_my_coach'){ mount(<YourCoachRow viewerId="me" />); client.setQueryData(coachKeys.mine('me'),coach); await client.refetchQueries({queryKey:coachKeys.mine('me')}); await ready(); expect(document.querySelector('[data-your-coach]')).toBeNull(); } else { mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await ready(); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); if(name==='get_coach_golfers') expect(document.querySelector('[data-coach-golfers]')).toBeNull(); } });
  it('failed current coach read hides invitation',async()=>{ state.errors.get_my_coach={message:'failed'};invite();await ready();expect(document.querySelector('[data-coach-invite]')).toBeNull(); });
  it('coach strip includes zero change and caps at three keys, not nearby', () => { expect(coachStrip({...results,avg_change:0},30,7).map(c=>c.key)).toEqual(['coached','avgChange','followers']); expect(coachStrip(null,0,7).map(c=>c.key)).toEqual(['posts']); expect(isCoachCategory('Golf Academy')).toBe(true); expect(isCoachCategory('Coach / Instructor')).toBe(true); expect(isCoachCategory('Golf Club')).toBe(false); });
  it('hero results action scrolls the result target',()=>{mount(<div data-coach-results />); const scroll=vi.fn();el('[data-coach-results]').scrollIntoView=scroll;scrollToCoachResults();expect(scroll).toHaveBeenCalledWith({behavior:'smooth',block:'start'}); });
diff --git a/src/test/proVerification2Hero.test.tsx b/src/test/proVerification2Hero.test.tsx
index d145127531..efddf43fad 100644
--- a/src/test/proVerification2Hero.test.tsx
+++ b/src/test/proVerification2Hero.test.tsx
@@ -22,7 +22,10 @@ const base: ProMember = { user_id: 'pro', pro_kind: 'tour_pro', pro_tour: 'DP Wo
 describe('Brief 2 professional hero figures', () => {
   it.each(['tour_pro', 'teaching_pro'] as const)('%s replaces index and connect content with the professional descriptor', kind => {
     const { container } = render(<MemoryRouter><ProfileHero userId="pro" displayName="Member" isSelf proMember={{ ...base, pro_kind: kind, pro_club: 'Club' }} indexValue={4.2} onStatTap={() => {}} /></MemoryRouter>);
-    expect(container.querySelector('.pro-hero-descriptor')).not.toBeNull();
+    if (kind === 'teaching_pro') {
+      expect(container.querySelector('.pro-hero-descriptor')).toBeNull();
+      expect(container.querySelector('.ov48-kicker')?.textContent).toContain('Teaching pro · Club');
+    } else expect(container.querySelector('.pro-hero-descriptor')).not.toBeNull();
     expect(container.querySelector('.pro-label')?.getAttribute('data-size')).toBe('large');
     expect(container.querySelectorAll('[data-example-index], [data-testid="hero-connect-panel"]')).toHaveLength(0);
     expect(container.textContent).not.toContain('4.2');
```

## Later authorised test edits — exact old → new

`brief60CoachPros.test.tsx`: only the switching test's cache setup/assertions changed; **8 → 8** cases, name and intent retained. Old two-part id calls → both function-prefix calls plus all four seeded `[name, kind, id, viewer]` entries asserted `isInvalidated === true`. Why: switching must refresh both coach kinds under the new target-aware keys; no app invalidations were added to satisfy obsolete keys.

`cb112BusinessHero.test.tsx`: only two fixtures changed; **38 → 38** cases, names and assertions retained. `n:12, avg_change:-2.4` → `coached:12, n:12, avg_change:-2.4`, retaining `['coached','avgChange','followers']`; `n:4, avg_change:null` → `coached:0, n:0, avg_change:null`, retaining `['followers','posts']`. Why: count confirmed coached golfers, not measured golfers; no coached golfers keeps the fallback. Existing coach108 already asserts coached ≥1 / absent average → `—`, so no case was added.

```diff
diff --git a/src/test/brief60CoachPros.test.tsx b/src/test/brief60CoachPros.test.tsx
index 4c6a89079e..a7f1e62974 100644
--- a/src/test/brief60CoachPros.test.tsx
+++ b/src/test/brief60CoachPros.test.tsx
@@ -73,11 +73,18 @@ describe('Brief 60 naming', () => {
   });
   it('switching between a pro and a business invalidates both coach ids', async () => {
     const spy = vi.spyOn(client, 'invalidateQueries');
+    const seededKeys = ['get_coach_results', 'get_coach_golfers'].flatMap(name => [
+      [name, 'pro', 'pro-1', 'me'],
+      [name, 'business', 'biz-1', 'me'],
+    ]);
+    for (const queryKey of seededKeys) client.setQueryData(queryKey, { seeded: true });
     mount(<CoachNameSheet business={{ id: 'biz-1', name: 'CoachTalk' }} current={proCoach} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
     expect(el('[data-coach-switch-line]')).toBeInTheDocument();
     fireEvent.click(el('[data-coach-name-action]'));
-    await waitFor(() => expect(spy).toHaveBeenCalledWith({ queryKey: ['get_coach_golfers', 'pro-1'] }));
-    for (const id of ['biz-1', 'pro-1']) for (const k of ['get_coach_results', 'get_coach_golfers']) expect(spy).toHaveBeenCalledWith({ queryKey: [k, id] });
+    await waitFor(() => {
+      for (const name of ['get_coach_results', 'get_coach_golfers']) expect(spy).toHaveBeenCalledWith({ queryKey: [name] });
+      for (const queryKey of seededKeys) expect(client.getQueryState(queryKey)?.isInvalidated).toBe(true);
+    });
   });
 });
 
diff --git a/src/test/cb112BusinessHero.test.tsx b/src/test/cb112BusinessHero.test.tsx
index 178204bc14..cf81432e05 100644
--- a/src/test/cb112BusinessHero.test.tsx
+++ b/src/test/cb112BusinessHero.test.tsx
@@ -366,7 +366,7 @@ describe('CB112 figure placement', () => {
   });
 
   it('the coach strip caps at three keys, below', async () => {
-    Object.assign(coachState, { data: { n: 12, avg_change: -2.4 }, isSuccess: true, isError: false });
+    Object.assign(coachState, { data: { coached: 12, n: 12, avg_change: -2.4 }, isSuccess: true, isError: false });
     Object.assign(state, { business: fixture({ category: 'Coach / Instructor' }), followers: 3, posts: 2 });
     const { container } = renderPage();
     await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
@@ -375,7 +375,7 @@ describe('CB112 figure placement', () => {
   });
 
   it('coach results without avg change show followers and posts, below', async () => {
-    Object.assign(coachState, { data: { n: 4, avg_change: null }, isSuccess: true, isError: false });
+    Object.assign(coachState, { data: { coached: 0, n: 0, avg_change: null }, isSuccess: true, isError: false });
     Object.assign(state, { business: fixture({ category: 'Coach / Instructor' }), followers: 5, posts: 3 });
     const { container } = renderPage();
     await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
```

## Files changed/added

- `roadmap.md`
- `src/components/profile/hero/ProfileHero.tsx`
- `src/components/profile/overview/ProfileOverviewTab.tsx`
- `src/features/activity-v2/components/LedgerRow.tsx`
- `src/features/activity-v2/components/ledgerKinds.tsx`
- `src/features/activity-v2/utils/activityLinks.ts`
- `src/features/coach/BusinessCoachCards.tsx`
- `src/features/coach/CoachSheets.tsx`
- `src/features/coach/coach.css`
- `src/features/coach/contracts.ts`
- `src/features/coach/hooks.ts`
- `src/index.css`
- `src/lib/profile/profile98Rules.ts`
- `src/locales/en/common.json`
- `src/pages/BusinessProfilePage.tsx`
- `src/pages/ProfilePageV2.tsx`
- `src/test/cb116NameCoach.test.tsx`
- `src/test/proVerification2Hero.test.tsx`
- `supabase/functions/_shared/notifRoute.ts`
- `src/features/coach/AddGolferSheet.tsx`
- `src/features/coach/CoachActivityResponse.tsx`
- `src/features/coach/CoachActivityBody.tsx`
- `src/features/coach/requestHooks.ts`
- `src/features/coach/readNormalization.ts`
- `src/features/coach/CoachingSection.tsx`
- `src/features/coach/TeachingProHero.tsx`
- `src/features/coach/coaching108Rules.ts`
- `src/test/coach108.test.tsx`
- `src/test/brief60CoachPros.test.tsx`
- `src/test/cb112BusinessHero.test.tsx`


## Remaining work / limitations

- All requested focused files and four sequential full-suite shards passed; test accounting and every-file reconciliation are complete. No remaining test stop. Earlier failures and their exact errors remain as historical evidence above; each was resolved only following Ben's explicit ruling.
- All seven rulings are recorded: pronoun wording, Brief 60 cache assertions, CoachActivityBody isolation, requestHooks separation/nonblocking row, cb112 fixtures, native buttons/opacity-only feedback, and optional-data guards. Every authorised existing test edit is documented old → new, with preserved counts and the three authorised renamed cases named.
- Signed-in 320/390 full-layout/focus checks and live-server confirmation (including Thomas confirming Billy) remain with Ben. The prior isolated native-control screenshots/style checks do not certify those flows; no new device or live-server verification is claimed in this suite/report turn.
- No publishing, function deployment, SQL, migration, feed_config or generated-type changes. Publishing remains prohibited; the separate cutover commit inventory still awaits the sweep report and was not included in this request.
