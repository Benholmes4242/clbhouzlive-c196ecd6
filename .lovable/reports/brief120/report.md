# Brief 120 — affected-test STOP

## Baseline and outcome

Ben explicitly approved starting from Brief 118's verified **12,492 tests / 1,068 files**, overriding the Brief 119 prerequisite. Brief 119 follows and must use Brief 120's eventual final verified after-total, not the provisional figure below.

Implementation completed; latest preview signal: **build OK**, 2026-12-07T16:00:00Z. The complete affected run passed **2,540/2,551 tests across 153 files**; 151 files passed, 2 failed. Six old expectations and five new-test assertion mistakes failed. Per the stop rule, no reruns, existing-test changes, full-suite shards or screenshots followed.

- Before full suite: **12,492 / 1,068**, previously verified.
- Expected after inventory: **12,538 / 1,069**, NOT full-suite verified.
- Sole delta: `src/test/switchesCoachCopy120.test.tsx` **+46 tests / +1 file** (41 passed, 5 failed).
- Existing affected files: **2,499/2,505** passed across **152 files**, all case counts unchanged against the prior every-file map.
- Existing tests deleted, renamed or rewritten: **none**. No changes to any existing test file or KNOWN guard list.
- Inventory: no missing/unexpected files; affected counts reconcile by file in `focused/reconciliation.json`, which also records all 1,069 expected file counts.

## Exact command and evidence

```text
bunx vitest run $(cat .lovable/reports/brief120/focused/affected-files.txt) --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief120/focused/affected.json
```

Elapsed: 407.47 seconds; exit 1. Affected files include reverse-import consumers of all edited app files, tests reading edited source paths, and the press/button guards. Evidence: `focused/affected.json`, `focused/affected-files.txt`, `focused/reconciliation.json`, `focused/failures.json`, `focused/failures.md`. Exact runner errors and locations for **all eleven cases**, including full stack traces, are retained without shortening in `focused/failures.md` and the JSON.

## Built

- The shared Switch owns semantic track/thumb tokens, 44×26 track, 20×20 circular thumb at left 3px/21px, white on/neutral off, .4 disabled opacity, no border/shadow and identical compatibility variants. Internal geometry utilities take precedence over legacy caller geometry so caller hit areas/layout/behaviour remain intact.
- Removed only caller colour/border overrides from SettingsToggleRow and NotificationsPage, and colour rules from pro-profile, amateur-ranking and video creator switches. Retained those callers' geometry/layout rules; the shared component controls its own internal dimensions/positions.
- Updated exactly the five requested English strings; added `coach.showSubPro`; naming passes target kind to CoachOptions. Other locales unchanged.
- Partially measured headlines show measured/current counts for visitor and own voice; equal/greater/unknown totals and hidden/unmeasured wording remain unchanged. No extra reads, writes or measurement changes.
- ComposerGolf actually declares a local hand-built Switch, not the shared import; it is therefore explicitly excluded and unchanged.

## All failures together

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

## Proposed corrections — not applied

Exactly eleven failing cases; no renames, deletions, fixture changes or app changes proposed.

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

## Verification still pending

The affected gate blocks the four sequential full-suite JSON shards, per-shard evidence commits, final every-file verification, and requested screenshots at 390px/320px: Name your coach on/off, still-coaches date sheet on/off, Settings notifications, Thomas owner/visitor. No signed-in or 320px success is claimed. The prior session refusal for user-managed Supabase remains a known access limitation; this continuation did not retry or manufacture a session.

No SQL, migrations, feed_config or round_pool_cap changes. No deployment or publishing. Ben publishes after the final passing gate lands.
