# Brief 110 — current report: stopped at full-suite shard 3

**The app and focused verification are complete; full-suite verification is NOT complete.** Two unexpected failures require Ben's ruling. No failed test was edited or rerun; shard 4 did not run. Nothing published or deployed; no SQL or migration, no feed_config change, no buttonBaseClassGuard KNOWN additions.

## Results and exact commands

Baseline: **12,055 tests / 1,058 files**, latest committed full run in Brief 109 (`d56659bfa3`). No intervening full-run baseline was adopted.

Every focused file ran individually with `bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/focused/<file>.json`. Latest passing evidence covers **781/781 tests in 43 distinct files**; `focused-summary.csv` names each file. This total excludes superseded failed attempts, which remain archived.

Full commands: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/full-suite/shard-N.json` (N = 1, 2, 3).

| Shard | Passed | Failed | Executed | Files | Evidence commit |
|---|---:|---:|---:|---:|---|
| 1 | 2,934 | 0 | 2,934 | 265 | `c1b7440426` |
| 2 | 2,981 | 0 | 2,981 | 265 | JSON in `c1b7440426`; log in `ec3550bee2` |
| 3 | 3,100 | 2 | 3,102 | 265 | `234645b20f` |
| 4 | — | — | Not run: stop rule | — | — |

**Partial executed total: 9,015 passed / 2 failed / 9,017 executed across 795 files.** A passing full-suite after-total cannot be claimed. Expected complete scope is **12,181 / 1,059**, solely +126/+1 from `src/test/businessProfile110.test.tsx`; all executed baseline files retain their counts. `partial-per-file-reconciliation.csv` names every baseline/new file; 264 baseline files are explicitly not executed, not deleted. No existing case was deleted.

Orchestration disclosure: the earlier turn started shards in one sequential shell loop rather than one call per shard. The first two commit attempts rejected ignored logs; those logs were explicitly staged and saved above (the already-staged shard-2 JSON landed with shard 1). The outer loop alone was paused while shard 3 finished uninterrupted, then terminated before shard 4. The task's signal-15 end notice is outer-loop termination, not an interrupted shard-3 test; shard-3 JSON and its complete runner summary show both failures. No shard ran concurrently.

## Exact unexpected failures

### `src/test/brief18EyebrowInk.test.tsx` — every Part 1 eyebrow declaration computes to rgb(248, 250, 252)

```text
AssertionError: src/components/business/BusinessFollowersCard.tsx [business.followers.kicker] is found exactly once: expected +0 to be 1 // Object.is equality
    at /dev-server/src/test/brief18EyebrowInk.test.tsx:180:68
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runFiles (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1787:3)
```

### `src/test/businessHeadingCanon.test.tsx` — Brief 12 close-out a remaining card eyebrow (followers) takes SECTION_EYEBROW at 11px / 0.16em

```text
AssertionError: expected '/**\n * CB115 — "Their followers" for…' to match /<span style=\{\{ \.\.\.SECTION_EYEBRO…/
    at /dev-server/src/test/businessHeadingCanon.test.tsx:78:71
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## Proposed corrections — NOT applied

1. `brief18EyebrowInk.test.tsx:180:68`: section 5 now uses `<Head86 kicker={t('business.followers.kicker', ...)} ... />`, so the fixture's old local inline-colour locator finds zero declarations. Section 4's Nearby entry uses the same moved ownership and should be covered in the same narrowly authorised locator update, not removed. Proposed test/fixture update: retain the 101-site inventory, the exactly-one/resolved-colour checks and the `rgb(248, 250, 252)` assertion, but explicitly follow these two Head86 consumers to their real scoped `.ov48-kicker` CSS. No other site or assertion change.
2. Source tracing also shows the shared `.ov48-kicker` currently inherits `--ov48-soft: rgba(248,250,252,.7)`; the non-club scope supplies no colour override. Proposed APP-only correction: set `.biz110-section .ov48-kicker` to the existing `--biz110-ink` token (opaque #F8FAFC), scoped only to Brief 110 sections. This preserves the standing ink rule without restoring the obsolete inline span or changing club/shared headings. No colour fix has been applied after the stop.
3. `businessHeadingCanon.test.tsx:78:71`: section 5 intentionally replaces the inline `<span style={{ ...SECTION_EYEBROW, color: T.ink }}>` with Head86. Proposed test-only change to this one case: retain its `[11, '0.16em']` token assertion, replace only the obsolete inline-span regex with assertions for the actual Head86 use and canonical kicker 11px/700/.16em ownership; name the case for the shared heading. All 11 cases stay. No app restoration to the old heading.

These require an explicit ruling before any edit or further test run. The colour concern is source-traced, not a claimed authenticated browser measurement.

## Authorised follow-ups completed

- cb107's sole non-club case, **“a non-club adds Visiting contacts with no tabs; From {name} follows Visiting”**: old hero lookup `'[data-club-hero]'` became `'[data-biz110-hero]'`; old `fireEvent.click(within(hero).getByRole('button', { name: 'Book' }))` became a click on `'[data-biz110-action="business"]'`. Reason: Brief 110 replaced only the non-club hero. Every URL, Website, tab/About and feed-after-Visiting assertion, the name and all 22 cases remain unchanged; **22/22 pass**. Recorded in ledger and committed `f48f08ff42`.
- The cb103 fixture proposal was rejected and never applied. Its original 24 cases pass unchanged after the approved APP correction making the business's own action public; Follow and Message still require sign-in.
- `businessProfile110` remains 126/126 after moving only its business-entry sign-in assumption into the approved public-booking case. All seven ruled non-club files retain counts 38/20/19/16/22/37/16 and pass. cb117 remained APP-only, with no test edit.
- The 63-case ruling and old assertion blocks are preserved in `authorised-case-ledger.md`; the original combined 105-pass/63-fail stop, exact logs and subsequent resolved stops remain below as historical evidence, not current status.

## Added and changed files

A = added, M = modified against the baseline:

```text
M	AGENTS.md
M	roadmap.md
M	src/components/business/BusinessFollowersCard.tsx
M	src/components/business/BusinessMentionsRail.tsx
M	src/components/business/BusinessNearbyCourses.tsx
M	src/components/business/BusinessYouCard.tsx
M	src/components/business/ClubFromTheClub.tsx
M	src/components/business/ClubVisiting.tsx
M	src/components/business/businessMentions.css
A	src/components/business/hero/BusinessProfileHero.tsx
M	src/components/business/verification/evidenceLine.ts
M	src/components/business/verification/useVerificationEvidence.ts
M	src/components/posts-tab/PostsTabContent.tsx
M	src/components/profile/hero/ProfileCoverBand.tsx
A	src/components/skeletons/BusinessProfileSkeleton.tsx
M	src/index.css
A	src/lib/business/businessFormat.ts
M	src/pages/BusinessProfilePage.tsx
A	src/test/businessProfile110.test.tsx
M	src/test/cb107ClubVisiting.test.tsx
M	src/test/cb112BusinessHero.test.tsx
M	src/test/cb113BusinessYouCard.test.tsx
M	src/test/cb114BusinessNearby.test.tsx
M	src/test/cb115BusinessFollowers.test.tsx
M	src/test/cb118BusinessVisiting.test.tsx
M	src/test/cb119BusinessPosts.test.tsx
```

Existing edited test files are exactly cb107, cb112, cb113, cb114, cb115, cb118 and cb119, only under their recorded rulings. Their old assertion blocks/reasons are in the ledger; no case retired/deleted. `brief18EyebrowInk`, its fixture and `businessHeadingCanon` remain untouched.

## Preview and remaining limitations

Earlier 320×844/390×844 captures show the new loading skeleton. Fresh captures in `screenshots/final/` show the settled `/business/mastergolf` business-not-found state at both widths, no page errors and no horizontal overflow. Signed-in verification is unavailable: the session tool refuses to mint a token for this user-managed Supabase backend. Business content, the narrow Message menu, bio expansion, Follow/Message, team controls and live readback are **not verified**. No fabricated fixture is represented as real preview evidence.

Latest harness entry: **build OK, 2026-12-06 11:55:25 UTC**. No manual app build/typecheck run. Pending: the exact ruling above, failed focused files, remaining shard/full reconciliation and signed-in real-page verification. This is the current stop report, not a completion claim.

---

# Historical reports and resolved stops

The remainder is archived chronology; its pending statements are superseded by the current status above.

# Brief 110 — focused stop in cb107 club safety

**Status: incomplete, stopped immediately on the unexpected cb107 failure. No test correction, app change, rerun or further focused/shard check has been attempted for this failure.**

## Approved signed-out business-action correction

Ben rejected the proposed cb103 fixture change and ruled that Brief 110 never added a sign-in wall to the business's own action. The APP correction is applied exactly: `BusinessProfilePage.tsx` now passes `secondAction={bizSecond}` directly, removing only its `!user?.id → /auth` wrapper. Follow, hero Message and menu Message retain their `/auth` guards. Signed-out booking therefore uses the existing link, tracking and external-open behavior with the existing nullable viewer id.

The sole new-file case change is in `businessProfile110.test.tsx`, case group `page hero booking ownership`: the `'business'` entry moved out of `signed-out %s opens sign-in without sending or booking` into `signed-out business action opens booking without sign-in`. Its new assertions are `expect(openExternalUrl).toHaveBeenCalledWith('https://booking.test')` and `expect(node('[data-test-location]').textContent).not.toBe('/auth')`. The follow/message parameterized case and all other cases are unchanged; the file still has **126** cases and passes **126/126**. This replaces the old business-entry assertion that location was `/auth` and neither external opening nor tracking occurred, because Ben ruled that the business action must remain public.

The unchanged `cb103ClubHero.test.tsx` now passes **24/24**, including its original signed-out `non-club promoted book still works` assertion `expect(openExternalUrl).toHaveBeenCalledWith('https://tees.example/sundridge')`. No cb103 test change was made.

## Focused passes before this stop

Each file ran on its own with `--maxWorkers=2` and default plus JSON reporters:

- businessProfile110 **126/126**; cb103 **24/24**.
- The seven ruled non-club files: cb112 **38/38**, cb113 **20/20**, cb114 **19/19**, cb115 **16/16**, cb117 **22/22**, cb118 **37/37**, cb119 **16/16**.
- Additional club files completed before the stop: cb104 **31/31**, cb105 **13/13**, cb106 **22/22**.

## Exact cb107 stop and proposed change

Command: `bunx vitest run src/test/cb107ClubVisiting.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/focused/cb107ClubVisiting.json`.

Result: **21 passed / 1 failed / 22 executed, one file**. These are focused counts, not a full-suite after-total.

- File and case: `src/test/cb107ClubVisiting.test.tsx:279:22` — `CB107 page integration > a non-club adds Visiting contacts with no tabs; From {name} follows Visiting`.
- Exact tool error: `Error: Missing hero`.
- Exact failed assertion setup: `const hero = container.querySelector<HTMLElement>('[data-club-hero]'); if (!hero) throw new Error('Missing hero');`.
- Brief section 1 deliberately replaces the non-club ClubProfileHero with `BusinessProfileHero`; all 21 club/contact/hours cases in this file passed unchanged. The failing case is explicitly non-club and still queries the removed `[data-club-hero]`.
- Proposed TEST-only correction, not applied and requiring Ben's ruling: in this one non-club case, change the hero selector from `[data-club-hero]` to `[data-biz110-hero]`, and change the Book click from `within(hero).getByRole('button', { name: 'Book' })` to `hero.querySelector('[data-biz110-action="business"]')`. Retain the case name, exact `https://book.example` open assertion, Visiting Website row, no hero Website button, no tabs/About, From `{name}` adjacency and all **22** cases. No APP change is proposed.

The remaining club/golfer safety files, coach108/109 and buttonBaseClassGuard have **not** run after this stop. No full-suite shard was started; there are no shard evidence commits or after-run reconciliation to claim.

## Counts

Latest committed full-suite baseline remains **12,055 tests / 1,058 files**, Brief 109 report `d56659bfa3`. No other full run has landed. The sole new file adds **126 tests / 1 file**, so projected scope remains **12,181 / 1,059**, not a verified after-total.

The earlier September and authorised cb112 case-13 corrections remain resolved as recorded below and in `authorised-case-ledger.md`. No KNOWN-list additions, SQL, migration, deployment or publish. Pending: Ben's cb107 selector ruling; then the failed file and every remaining focused file individually, four sequential JSON shards with evidence commits, per-file reconciliation and final report completion. Signed-in 320/390 full-page/action readback remains unverified.

---

# Archived initial draft and single-stop report

The material below is historical evidence from before the ruling, not current completion status.

# Brief 110 — business profile report (draft / stopped)

Draft implementation and single-stop report commit: `4fbd1a04f6`. The report-evidence follow-up also preserves all seven default-runner logs, which are intentionally force-staged because the repository ignores `*.log`.

## Built in the draft

- Non-club business hero composed from canonical ProfileCoverBand/pf98, explicit business tick, initials/logo, social counts, visitor/team actions, narrow Message menu, biography expansion and coaching tiles.
- Pure place/address/phone/website/date/follower-headline/nearby-lead/opening-status rules.
- Team-hidden You section with three following-golfer rows, follow dates, visible indexes and profile navigation; the existing read now retains created_at and requests handicaps from one golfer upwards.
- Nearby section with nearest three, count/lead, existing ratings and All sheet; follower section with headline and largest-band-normalized bars, separate course card and rounds columns.
- Non-club Visiting/Contact with verified evidence, formatted address/contact/hour rows, existing team/social/amenity controls and no duplicated booking row.
- Mentions headline and 132×176 tiles; Posts head, six-item preview with paging disabled, See all restoring the full list; type-agnostic business skeleton.
- New tests written, not executed yet; all existing tests remain unchanged.

## Added files

- `src/components/business/hero/BusinessProfileHero.tsx`
- `src/lib/business/businessFormat.ts`
- `src/components/skeletons/BusinessProfileSkeleton.tsx`
- `src/test/businessProfile110.test.tsx`

## Changed files

- `src/pages/BusinessProfilePage.tsx`
- `src/components/profile/hero/ProfileCoverBand.tsx`
- `src/components/business/BusinessYouCard.tsx`
- `src/components/business/BusinessNearbyCourses.tsx`
- `src/components/business/BusinessFollowersCard.tsx`
- `src/components/business/BusinessMentionsRail.tsx`
- `src/components/business/businessMentions.css`
- `src/components/business/ClubVisiting.tsx`
- `src/components/business/ClubFromTheClub.tsx`
- `src/components/posts-tab/PostsTabContent.tsx`
- `src/components/business/verification/useVerificationEvidence.ts`
- `src/components/business/verification/evidenceLine.ts`
- `src/index.css`
- `AGENTS.md`
- `roadmap.md`

The two verification helper changes expose the same confirmed signal list/phrases without altering the legacy evidence line; global CSS adds semantic tokens and non-club selectors only. AGENTS replaces the superseded all-business ClubProfileHero ownership note; local headers document dispatch and optional preview ownership.

Inputs, screenshots, JSON/logs and this report are archived in `.lovable/reports/brief110/`. No locale/generated-type/SQL/migration/club-hero file was changed.

## Completion and ruling status

Part-done: app draft is built, planned seven-file run has stopped for a ruling, and no existing test edit is authorized. Full-suite completion is not claimed. The full single-stop record follows.

---

# Brief 110 — planned single-stop report

**Status: draft, incomplete; stopped for Ben’s ruling. No existing test has been edited, deleted or renamed. No SQL, migrations, deployment or publication.**

## Baseline and commands

Latest committed full run: **12,055 tests / 1,058 files**, Brief 109 report commit `d56659bfa3`. Nothing else landed before this draft. This is the full-suite baseline, not the seven-file result.

`bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/one-stop/<file>.json` — each of the seven files ran individually, once.

| File | Passed | Failed | Executed |
|---|---:|---:|---:|
| `src/test/cb112BusinessHero.test.tsx` | 24 | 14 | 38 |
| `src/test/cb113BusinessYouCard.test.tsx` | 12 | 8 | 20 |
| `src/test/cb114BusinessNearby.test.tsx` | 15 | 4 | 19 |
| `src/test/cb115BusinessFollowers.test.tsx` | 12 | 4 | 16 |
| `src/test/cb117BusinessMentions.test.tsx` | 21 | 1 | 22 |
| `src/test/cb118BusinessVisiting.test.tsx` | 6 | 31 | 37 |
| `src/test/cb119BusinessPosts.test.tsx` | 15 | 1 | 16 |

**Combined: 105 passed / 63 failed / 168 executed, seven files.** `cb113BusinessYouCard` additionally logged eight unhandled Router errors; these are not eight extra test cases. No reruns, new-file tests, remaining focused files, club-only files or full-suite shards were run after the planned stop.

All seven existing files retain their baseline counts (38, 20, 19, 16, 22, 37, 16). The draft adds only `businessProfile110.test.tsx`; its executed count is pending. A full after-total and all-file reconciliation cannot be claimed until the ruling and full run.

## Hero dimension ruling (09:49 UTC, 6 December 2026)

Ben: **Reuse the built golfer dimensions. ProfileCoverBand and pf98 classes govern the avatar (56px), cover height, kicker position, name size, and action cells (44px / radius 14). No non-club dimension overrides. The mock governs content/order, responsive Message move, bio/More/tiles, and sections below.**

The draft retains the canonical hero geometry and uses a two-line name clamp only.

## Club safety

`ClubProfileHero.tsx` is unchanged. Club hero calls, settled Visiting markup and club feed markup retain their previous defaults; non-club Visiting dispatches to a separate child. The club cases embedded in cb112/cb113/cb119 and the settled club-course transition in cb118 passed unchanged.

**One club-loading assertion failed:** `cb118BusinessVisiting.test.tsx:253:62`, case “CB118.1 club courses loading identity club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections”: `AssertionError: expected null not to be null`. It pins `.clb-shimmer-dark`, replaced by the section 9 loading exception. No change to this test is authorized or applied. This is explicitly included in the stop and needs a ruling. Club-only files have not run yet.

## All failing cases and proposed changes

Every entry below quotes the tool’s exact error headline. Original JSON/default logs and complete stacks (including DOM dumps) are retained in `one-stop/` and `one-stop/exact-errors.txt`. Proposals are not applied authorizations.

### 1. `src/test/cb112BusinessHero.test.tsx` — CB112 shared hero on the non-club page renders the shared hero; old hero, bio block and action rows are absent

- **Location:** 121:81
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace the non-club ClubProfileHero assertions with data-biz110-hero, ProfileCoverBand identity, pf98 bio/actions and the new kicker. Preserve the contact-handler and no-legacy-controls checks.

### 2. `src/test/cb112BusinessHero.test.tsx` — CB112 category word and place line neither word nor place renders no line

- **Location:** 156:81
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert the non-club hero exists and its kicker has no content when both category word and place are absent; stop targeting data-club-hero/data-club-place.

### 3. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules hotel with a booking link: Book a stay with arrow opens it

- **Location:** 189:22
- **Exact error:** `Error: Missing hero`
- **Brief section:** 1
- **Proposed change:** Target data-biz110-hero and data-biz110-action="business"; assert the ↗ glyph rather than the old data-arrow marker. Use a signed-in viewer for the existing external-action assertion, and retain a separate signed-out sign-in check.

### 4. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules academy without a link: Book a lesson + Soon toasts

- **Location:** 200:22
- **Exact error:** `Error: Missing hero`
- **Brief section:** 1
- **Proposed change:** Target the new hero/business action; replace the removed Soon tag assertion with absence of ↗. Use a signed-in fixture to retain the same lesson-coming-soon toast assertion.

### 5. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules brand with primary website: Website + arrow; none renders no second pill

- **Location:** 211:22
- **Exact error:** `Error: Missing hero`
- **Brief section:** 1
- **Proposed change:** Target the new hero, business action and ↗ glyph; retain the absence check when no business action is available.

### 6. `src/test/cb112BusinessHero.test.tsx` — CB112 team row Insights white with Post and Edit; no Follow, Message or Your courses

- **Location:** 227:91
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert the team action order Insights/Post/Edit/More, pf98 solid Insights, text Post/Edit cells, no Follow/business action/Message and unchanged Insights navigation.

### 7. `src/test/cb112BusinessHero.test.tsx` — CB112 team row an editor without insights sees the Post and Edit circles alone

- **Location:** 244:91
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert Post/Edit/More text cells, no Insights/Follow/business action; retire the two-circle/icon-only expectation.

### 8. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip hotel with 6 near and 1 Top 100 still shows Followers · Posts only

- **Location:** 265:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

### 9. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip no pin shows Followers · Posts; zero values give no strip

- **Location:** 273:84
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

### 10. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip Followers tap navigates; Posts tap scrolls to From {name}

- **Location:** 288:15
- **Exact error:** `Error: Unable to fire a "click" event - please provide a DOM element.`
- **Brief section:** 1
- **Proposed change:** Move both taps from data-cell to data-biz110-stat; keep the exact followers route and scrollToBusinessFeed destination assertions.

### 11. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement Follow + Message with no second pill puts 1–2 figures beside, inside the action row

- **Location:** 315:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

### 12. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement a second pill puts the figures underneath

- **Location:** 326:83
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

### 13. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement the coach strip caps at three keys, below

- **Location:** 372:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace the strip expectation with the three tiles Golfers/Avg change/Posts, plus followers-only social line; retain both coaching scroll targets.

### 14. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement coach results without avg change show followers and posts, below

- **Location:** 381:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert no coaching tiles for coached=0 and the followers/posts social line; retire the old below-strip placement check.

### 15. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states A: nearby played with faces (up to three)

- **Location:** 121:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 16. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states B: nothing played but followed golfers → card, no second sentence

- **Location:** 131:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 17. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: other category, F ≥ 3 with average and faces row

- **Location:** 144:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 18. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: average hidden with only two handicaps

- **Location:** 152:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 19. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states D: F = 1 or 2 → title only, no faces row

- **Location:** 158:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 20. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states a failed batch drops the nearby sentences and keeps the faces logic

- **Location:** 169:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 21. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the circle read uses fetchCircleIds, then personal follows of this business

- **Location:** 182:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 22. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the nearby read shares the hero key

- **Location:** 191:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 23. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet first four nearest first; All row above 4 with N matching the hero; sheet lists all; row opens course

- **Location:** 111:117
- **Exact error:** `AssertionError: expected [ 'c0', 'c1', 'c2' ] to deeply equal [ 'c0', 'c1', 'c2', 'c3' ]`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Assert c0/c1/c2 (three rows), All above three, and retain the same count, six-row sheet and /courses/c5 navigation assertions.

### 24. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet no All row at exactly 4

- **Location:** 126:56
- **Exact error:** `AssertionError: expected <button type="button" …(2)>…(2)</button> to be null`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Change this boundary case to assert the All row is present at four; keep a no-All boundary at three in the same case or new Brief 110 coverage.

### 25. `src/test/cb114BusinessNearby.test.tsx` — CB114 rating column and Top 100 chip rating with review_count ≥ 1 in INK, absent at 0

- **Location:** 175:46
- **Exact error:** `AssertionError: expected '' to be 'rgb(248,250,252)' // Object.is equality`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Keep rating value 8.2 and absent-at-zero assertions; replace the raw inline rgb assertion with the semantic biz110 ink token/CSS ownership check.

### 26. `src/test/cb114BusinessNearby.test.tsx` — CB114 shared reads BusinessYouCard's output is unchanged (no nearby card markup inside it)

- **Location:** 206:54
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Replace .club-you-title with the new Head86 title selector; retain the absence of data-nearby-row inside the You section.

### 27. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix count shown only when handicap_count is non-null

- **Location:** 117:65
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 5
- **Proposed change:** Replace the removed caps data-followers-count expectation with the public-handicap count in the Head86 lead when the mix is shown, and the courses-only lead when it is not.

### 28. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix five bands in order; 3/11 is 27% and fill width is count ÷ total

- **Location:** 129:80
- **Exact error:** `AssertionError: expected '100%' to be '27.27272727272727%' // Object.is equality`
- **Brief section:** 5
- **Proposed change:** Keep band order and 27% percentage; change only the fill denominator from total 11 to largest band 3, so b10 fills 100%.

### 29. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot first-row meta differs from later rows; rows navigate

- **Location:** 160:30
- **Exact error:** `AssertionError: expected 8 to be greater than 8`
- **Brief section:** 5
- **Proposed change:** Replace unequal descriptive-meta lengths with identical right-column structure, concrete rounds 41 and 12, ROUNDS labels, and no name subline/chevron; retain /courses/c2 navigation.

### 30. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot foot copy has two forms

- **Location:** 170:43
- **Exact error:** `TypeError: Cannot read properties of null (reading 'textContent')`
- **Brief section:** 5
- **Proposed change:** Replace the removed mix-only footer expectation with the public-handicap lead and no course card; test the two specified footer forms on mix+courses and courses-only states.

### 31. `src/test/cb117BusinessMentions.test.tsx` — CB117 business mentions omits zero visible count while retaining hidden team rows

- **Location:** 30:282
- **Exact error:** `AssertionError: expected <span …(2)></span> to be null`
- **Brief section:** 7
- **Proposed change:** Proposed APP correction, not a test rewrite: retain the old zero-count omission rule for data-mentions-count while keeping the hidden team row and Hidden/manage state. The current draft emits a hidden count marker at zero. No test edit is proposed for this case.

### 32. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting address location offers Directions and Visiting

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 33. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting poi location offers Directions and Visiting

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 34. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting postcode location offers Directions and Visiting

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 35. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting pin uses Bromley and ignores the address label

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep all place, omitted coarse address and maps URL assertions; only the heading selector changes. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 36. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting precise location without address uses place and omits empty subtitle

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Preserve CB107.2 precision behaviour: propose APP fallback to businessPlace for a precise row with no readable address, not a test change to erase the place expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 37. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse city location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 38. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse region location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 39. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse country location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 40. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse null location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 41. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting hours create Visiting and expand the same seven-day week

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Target the Head86 kicker and the new week presentation; preserve aria-expanded and all seven days. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 42. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting clbhouz city-only Contact retains website email public team and five socials

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old card kicker/social classes with Head86/biz110-socials while preserving five circles, website, email, no Directions and team row. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 43. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Hotel / Accommodation booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 44. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Resort booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 45. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Restaurant / Cafe booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 46. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Bar / Pub booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 47. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 48. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 49. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 50. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 51. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy without link offers Soon and the hero toast

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 52. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor without link offers Soon and the hero toast

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 53. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range without link offers Soon and the hero toast

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 54. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting brand without booking has no booking row

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 55. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Call and Email invoke existing handlers with non-club titles

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 56. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy team row opens the existing team sheet with matching title

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep the coaches/team wording and sheet opening; propose APP restoration of the existing club-team-sheet-title identifier rather than changing the established title expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 57. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor team row opens the existing team sheet with matching title

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep the coaches/team wording and sheet opening; propose APP restoration of the existing club-team-sheet-title identifier rather than changing the established title expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 58. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer team row opens the existing team sheet with matching title

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep the coaches/team wording and sheet opening; propose APP restoration of the existing club-team-sheet-title identifier rather than changing the established title expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 59. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting empty non-club card is absent

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 60. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting unusable hours and an incomplete pin cannot create a card

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 61. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting amenities alone retain a Contact card in stored order

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old kicker/amenity classes with Head86/biz110-amenities; keep stored chip order. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 62. `src/test/cb118BusinessVisiting.test.tsx` — CB118.1 club courses loading identity club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections

- **Location:** 253:62
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Section 9 explicitly replaces the loading shape before the business type is known. Replace only the .clb-shimmer-dark assertion with data-business-profile-skeleton/new visible-line shape; retain aria-hidden and every no-Visiting/no-tab/no-nonclub assertion. This is a club-loading case and needs an explicit ruling; no settled club-page test failed.

### 63. `src/test/cb119BusinessPosts.test.tsx` — CB119 non-club page hero Posts figure scrolls to the section

- **Location:** 163:84
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1 / 8
- **Proposed change:** Change the hero Posts tap selector from data-cell="posts" to data-biz110-stat="posts"; retain the exact scrollToBusinessFeed destination assertion.

## Important preservation points before a ruling

- Thirty cb118 failures and eight cb113 unhandled errors are missing-Router failures, not proof that their later assertions passed. The report states the masked layout assertions rather than pretending that provider fixes alone finish verification.
- cb117’s zero-count marker is proposed as an app-only correction, because its hidden-state behaviour is frozen.
- The precise-address fallback and existing team-sheet identifier are proposed app preservation fixes; do not erase their existing checks to fit the draft.
- Pure category/action functions and their passing tests are untouched. ClubProfileHero-only tests inside cb112 stay unchanged.
- No authorization is inferred for deleting a case, changing a name, changing a count, adding an i18n default to satisfy a mock, or extending buttonBaseClassGuard’s KNOWN list.

## Build and preview evidence

Latest harness entry at 10:00:00 UTC: **build OK**. No manual app build/typecheck was run.

Real-preview captures at 320×844 and 390×844 are in `screenshots/`. The fresh `/business/mastergolf` contexts showed loading only; the settled recheck found the new business skeleton at both widths, with no page errors. No authenticated business content, narrow Message menu, live Follow/Message/action flow, bio expansion, tiles or switch/removal readback has been verified. No simulated business state is represented as real-device evidence.

## Remaining work after the ruling

Apply only Ben’s authorized test changes and/or app preservation fixes; run the new Brief 110 file and every focused file individually; stop on any unexpected failure. Then run four full JSON shards sequentially, commit evidence per shard, reconcile every file against 12,055 / 1,058, finish this report and provide its report commit. Nothing is published.
