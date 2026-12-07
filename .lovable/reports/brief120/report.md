# Brief 120 — final verified report

## Baseline and outcome

Ben explicitly approved starting from Brief 118's verified **12,492 tests / 1,068 files**, overriding the Brief 119 prerequisite. Brief 119 follows and must use Brief 120's eventual final verified after-total, not the provisional figure below.

Implementation and authorized test corrections completed. Latest preview signal: **build OK**, 2026-12-07T17:40:56Z. The corrected affected gate passed **2,551/2,551 across 153 files**. Final full-suite verification passed **12,538/12,538 across 1,069/1,069 files**, with no failing tests or unhandled errors in accepted evidence.

- Before: **12,492 tests / 1,068 files**.
- Final after: **12,538 tests / 1,069 files**; Brief 119 uses this verified baseline.
- Sole inventory delta: `src/test/switchesCoachCopy120.test.tsx` **+46 tests / +1 file**.
- All existing file counts preserved; no missing, duplicate, unexpected or count-mismatched files. Every file is named in `full-suite/final-reconciliation-by-file.json`.
- No app or test edits during shard recovery, splitting or final reporting.

## Exact commands and accepted evidence

Affected gate:
```sh
bunx vitest run $(cat .lovable/reports/brief120/focused/affected-files.txt) --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief120/focused/affected.json
```

Each accepted shard ran as its own sequential call (N = 1, 2, 3, 4a, 4b):
```sh
bunx vitest run $(cat .lovable/reports/brief120/full-suite/shard-N-files.txt) --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief120/full-suite/shard-N.json
```

| Shard | Passing tests | Passing files | Status |
| --- | ---: | ---: | --- |
| 1 | 2,997 | 268 | Clean |
| 2 fresh rerun | 2,766 | 267 | Clean |
| 3 | 3,755 | 267 | Clean |
| 4a | 1,439 | 134 | Clean |
| 4b | 1,581 | 133 | Clean |
| Total | **12,538** | **1,069** | **No unhandled errors** |

Original shard 2 passed its assertions but had a post-teardown `ReferenceError: window is not defined` at `src/lib/routeChrome.ts:95:20`. Exact error and stack, original JSON/log, three separate clean 3/3 isolated runs and the clean shard 2 rerun are saved under `full-suite/shard-2-unhandled.md` and companion evidence. Original errored output is not accepted clean evidence. Commits: `418cb864d3`, `6cfaa10562`; shard 3: `cd9e26dd8c`.

Shard 4 hit the waiting limit previously and again on the requested unchanged 600-second rerun, with no final JSON; neither timeout counts as a result. Per Ben’s ruling, its original ordered 267-file list was split contiguously into **4a first 134 files / 4b remaining 133 files**, each file exactly once. Halves ran sequentially and their ordered union equals shard 4’s original list. Evidence and final reconciliation commit: `dc1dcaf488`. Partial timeout log is retained separately, never reused as result evidence.

## Built

- The shared Switch owns semantic track/thumb tokens, 44×26 track, 20×20 circular thumb at left 3px/21px, white on/neutral off, .4 disabled opacity, no border/shadow and identical compatibility variants. Internal geometry utilities take precedence over legacy caller geometry so caller hit areas/layout/behaviour remain intact.
- Removed only caller colour/border overrides from SettingsToggleRow and NotificationsPage, and colour rules from pro-profile, amateur-ranking and video creator switches. Retained those callers' geometry/layout rules; the shared component controls its own internal dimensions/positions.
- Updated exactly the five requested English strings; added `coach.showSubPro`; naming passes target kind to CoachOptions. Other locales unchanged.
- Partially measured headlines show measured/current counts for visitor and own voice; equal/greater/unknown totals and hidden/unmeasured wording remain unchanged. No extra reads, writes or measurement changes.
- ComposerGolf actually declares a local hand-built Switch, not the shared import; it is therefore explicitly excluded and unchanged.

## Historical initial affected-run stop — subsequently resolved

1. `src/test/coach108.test.tsx:70:400` — **Brief 108 pure voice and count rules measured headline 'Thomas\'s golfer is down 0.6'**
   ```text
   AssertionError: expected '1 of Thomas\'s 14 golfers is down 0.6' to be 'Thomas\'s golfer is down 0.6' // Object.is equality
   ```
2. `src/test/coach108.test.tsx:70:400` — **Brief 108 pure voice and count rules measured headline 'Thomas\'s golfers are up 0.6 on avera…'**
   ```text
   AssertionError: expected '2 of Thomas\'s 14 golfers are up 0.6 …' to be 'Thomas\'s golfers are up 0.6 on avera…' // Object.is equality
   ```
3. `src/test/coach108.test.tsx:70:400` — **Brief 108 pure voice and count rules measured headline 'Thomas\'s golfer is level'**
   ```text
   AssertionError: expected '1 of Thomas\'s 14 golfers is level' to be 'Thomas\'s golfer is level' // Object.is equality
   ```
4. `src/test/coach108.test.tsx:70:400` — **Brief 108 pure voice and count rules measured headline 'Thomas\'s golfers are level on average'**
   ```text
   AssertionError: expected '2 of Thomas\'s 14 golfers are level o…' to be 'Thomas\'s golfers are level on average' // Object.is equality
   ```
5. `src/test/coach108.test.tsx:72:129` — **Brief 108 pure voice and count rules own titles and waiting lead use you and real counts**
   ```text
   AssertionError: expected '1 of your 14 golfers is down 1.8' to be 'Your golfer is down 1.8' // Object.is equality
   ```
6. `src/test/coach108.test.tsx:111:465` — **Brief 108 card and sheet contracts name sheet has no share and pending result does not claim confirmation**
   ```text
   AssertionError: expected "spy" to be called with arguments: [ Array(1) ][90m
   ```
7. `src/test/switchesCoachCopy120.test.tsx:51:56` — **Brief 120 shared Switch default has no amber, slate, primary or input paint**
   ```text
   AssertionError: expected '<button type="button" role="switch" a…' not to match /amber|slate|bg-primary|bg-input/
   ```
8. `src/test/switchesCoachCopy120.test.tsx:51:56` — **Brief 120 shared Switch slate has no amber, slate, primary or input paint**
   ```text
   AssertionError: expected '<button type="button" role="switch" a…' not to match /amber|slate|bg-primary|bg-input/
   ```
9. `src/test/switchesCoachCopy120.test.tsx:113:17` — **Brief 120 English coach copy CoachOptions selects the subline for pro**
   ```text
   AssertionError: expected "bound t" to be called with arguments: [ 'coach.showSubPro', …(1) ][90m
   ```
10. `src/test/switchesCoachCopy120.test.tsx:113:17` — **Brief 120 English coach copy CoachOptions selects the subline for business**
   ```text
   AssertionError: expected "bound t" to be called with arguments: [ 'coach.showSub', …(1) ][90m
   ```
11. `src/test/switchesCoachCopy120.test.tsx:113:17` — **Brief 120 English coach copy CoachOptions selects the subline for undefined**
   ```text
   AssertionError: expected "bound t" to be called with arguments: [ 'coach.showSub', …(1) ][90m
   ```

## Exactly eleven authorized test-only corrections — applied

Ben approved exactly the following eleven corrections; no case deletions, fixture changes or app changes. Four parameterized coach108 case names change automatically because their name interpolates the corrected expected value; all counts remain unchanged. Each old assertion and its replacement are quoted below.

1. `coach108.test.tsx:70 (singular down)`: replace only expected `"Thomas's golfer is down 0.6"` with `"1 of Thomas's 14 golfers is down 0.6"`. Keep all other assertions and fixtures.
2. `coach108.test.tsx:70 (plural up)`: replace only expected `"Thomas's golfers are up 0.6 on average"` with `"2 of Thomas's 14 golfers are up 0.6 on average"`. Keep all other assertions and fixtures.
3. `coach108.test.tsx:70 (singular level)`: replace only expected `"Thomas's golfer is level"` with `"1 of Thomas's 14 golfers is level"`. Keep all other assertions and fixtures.
4. `coach108.test.tsx:70 (plural level)`: replace only expected `"Thomas's golfers are level on average"` with `"2 of Thomas's 14 golfers are level on average"`. Keep all other assertions and fixtures.
5. `coach108.test.tsx:72 (own headline)`: replace only expected `"Your golfer is down 1.8"` with `"1 of your 14 golfers is down 1.8"`. Keep all other assertions and fixtures.
6. `coach108.test.tsx:111 (pending toast)`: replace only expected `"Thomas will be asked to confirm. Your progress counts from today once they do."` with `"Thomas will be asked to confirm."`. Keep all other assertions and fixtures.
7–8. `switchesCoachCopy120.test.tsx:51`, default/slate “has no amber, slate, primary or input paint”: the current `expect(root.outerHTML).not.toMatch(/amber|slate|bg-primary|bg-input/)` matches **slate inside translate**. Filter root and thumb classes to background utilities before using the same prohibited-colour matcher; retain both cases and the prohibition.

9–11. `switchesCoachCopy120.test.tsx:113`, pro/business/undefined subline cases: replace only the exact second-argument matcher `{ name: 'Jay Kelly' }` with `expect.objectContaining({ name: 'Jay Kelly' })`. Keep the exact expected key, real provider, name and resource assertions; react-i18next adds `ns`, `lng`, `lngs` and `keyPrefix` to its bound call.

## Hand-built switches — unchanged audit

| Control | On state | Source / ruling needed |
| --- | --- | --- |
| Settings privacy `.st3-switch`, notifications `.st4-switch`, handicap/ranking `.st2-switch` | White, `--ep-ink` (#F8FAFC) | Explicitly excluded; unchanged. |
| ComposerGolf attach-round and hole-guide switches | **Green**, `--composer-golf-green` | `composerGolf.css:30`; Ben's ruling needed before any change. |
| Admin Settings local Switch | White `CC3.ink` normally; **red `CC3.bad` when danger** | `SettingsPage.tsx:78`; danger on-state needs Ben's ruling. |
| Admin Analytics Include staff | **Green**, `t.ok` | `analytics/LiveLens.tsx:43`; Ben's ruling needed. |
| Business-create local Switch (including small variant) | White `--bizc-ink` | `business-create.css:119`; unchanged. |
| Business editor notification/name switches and BE4 hours visibility | White `--ep-ink` | `business-edit.css:24,98`; unchanged. |
| Creator/Welcome switches | White `--welcome-ink` | `creator.css:3`; unchanged. |
| Review sharing switch | White `--score-white` | `index.css`, `.review-score-switch[data-on=true]`; unchanged. |
| Coach results-public switch | White `--coach-ink` | `coach.css:158`; unchanged. |
| Coach Manage Show on my profile / team visibility rows | No track: text On/Off or selected menu row | Not the shared Switch; unchanged. |
| Board filter options with role=switch | **14% white wash**, not a white track | `BoardFilterPanel.tsx:205`; choice chips, unchanged; Ben may rule separately. |

## Screenshots — access limitation, not verified

Signed-in access was retried with `lovable auth-session --json --self`. The tool refused: `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it; check the pages that need no sign-in, tell the user signed-in checks are not available for this project, and do not ask them for credentials`.

The requested 390px and 320px states therefore remain unverified: Name your coach with Show on my profile on/off; date sheet with still-coaches on/off; Settings notifications; Thomas Muchmore Coaching owner/visitor. No screenshot success, substituted demo data or manufactured session is claimed. Ben checks these on device after publishing. No new public-page captures were taken in this test-recovery request.

## Assertion-change accounting

`coach108.test.tsx`: six approved expectations changed, quoted in corrections 1–6 above; the first four parameterized names interpolate those same expected strings and thus change by exactly the quoted replacements. Reason: the brief changes partial-cohort headlines and confirmation copy. No tests deleted; no count delta.

`switchesCoachCopy120.test.tsx`: five approved assertions changed, corrections 7–11 above. The two variant tests still reject any amber, slate, bg-primary or bg-input background class on root or thumb; they no longer mistake translate for slate. The three subline checks retain their exact key and name, accepting only additional bound-i18next options via `expect.objectContaining({ name: 'Jay Kelly' })`. No names or counts changed. All 46 new tests remain.

No other tests were edited during approved corrections or recovery. Historical initial failures remain above for audit, not as current failures.

No SQL, migrations, feed_config or round_pool_cap changes. No deployment or publishing. Ben publishes after the final passing gate lands.
