# Brief 115 — final test report

Date: 6 December 2026  
Baseline from Brief 114: **12,336 tests / 1,064 files** at report commit `9ba11fcd34`.

## Final result — all four shards passed

**12,375 tests passed across 1,065 unique files; zero failed, skipped or pending tests.** The complete file-by-file comparison against the retained Brief 114 baseline confirms exactly one inventory change: `src/test/club115.test.tsx`, **+39 tests / +1 file**. All **1,064 existing files retain their baseline test counts**; no test file was deleted or renamed.

The requested club group passed **389/389 tests in 21 files**; businessProfile110 and cb112–cb119 passed **338/338 tests in 9 files** after the five approved updates. Every approved case rewrite/rename and its before/after assertions are retained in `authorised-case-ledger.md`, with the matching reasons and approval chronology below. Non-club assertions outside the expressly approved source-placement checks were not changed.

| Sequential shard | Passing tests | Passing files | Evidence commit |
|---|---:|---:|---|
| 1/4 | 3,018 | 267 | `609185e23a` |
| 2/4 | 3,041 | 267 | `778f78bbce` |
| 3/4 | 3,159 | 267 | `59d21b3711` |
| 4/4 | 3,157 | 264 | `075d4e935c` |
| **Total** | **12,375** | **1,065** | |

Each shard ran once for this final suite, sequentially with two workers, in one execution call per shard. No unexpected failure occurred; no test was changed between shards. A conversation pause occurred after shard 3, and shard 4 resumed on Ben's instruction without rerunning any prior shard.

Exact commands, for N = 1, 2, 3, 4 in order:

```sh
bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief115/full-suite/shard-1.json
bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief115/full-suite/shard-2.json
bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief115/full-suite/shard-3.json
bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief115/full-suite/shard-4.json
```

Evidence is retained in `full-suite/shard-{1,2,3,4}.json`, matching `.log` and `-summary.json` files. `full-suite/reconciliation-all-files.csv` names every baseline/current file and its count delta; `full-suite/after-by-file.json` is the final 1,065-file inventory. `full-suite/reconciliation.json` records the verified totals, sole addition and absence of removed or changed existing-file counts.

### Delivery and limitations

The club-only rebuild and its approved corrections retain the shared hero system, separate member-profile/review controls and canonical server-owned reads. The approved row-key fix uses the actual member identifier `user_profile_id`, falling back to member row id. This final continuation changed only test evidence, reconciliation and reporting; no app or test source changed after the passing business gate.

Latest preview signal: **2026-12-06T22:02:35Z — build OK**. No SQL, migrations, feed_config changes, deployment or publishing occurred; round_pool_cap was not changed. Signed-in named-club 390px/320px visual checks remain unverified; automated tests are not claimed as real signed-in visual verification. All requested test/report work is complete, with that visual limitation retained explicitly.

## Historical stop reports and approval chronology

The following sections preserve earlier failures verbatim for audit. Their statements about pending approvals, unrun shards and blockers describe those earlier runs, not the final passing result above.

### Initial stop status

Ben approved exactly three edits in `src/test/club115.test.tsx`, keeping its count at **39 tests**. Those edits alone were applied:

1. In `same scoring uses the rounds-weighted signed average`, East is now `avg_over_par: 1.78` with one round and West `avg_over_par: 1.8` with three rounds; the expected string was not changed by that approval.
2. In `byPar weights each par and signs one decimal`, the par-4 fixture is now `avg_to_par: -.28`; its `−0.3` expectation passed.
3. In `team page keeps Edit as the first menu item rather than an action cell`, the More trigger now uses the approved `fireEvent.pointerDown(..., { button: 0, ctrlKey: false, pointerType: 'mouse' })`; all menu assertions are unchanged.

The standalone rerun completed **37 passed / 2 failed (39 total)**. Per the brief, every club test named in section 12 and every additional directly club-covering/shared test found by source search was then run before this single consolidated stop. The selected run covered **21 files / 389 tests: 360 passed, 29 failed, 0 pending**. No existing test was edited. No further test, app, style or source change was made after the failures.

Commands:

```sh
bunx vitest run src/test/club115.test.tsx --reporter=verbose
```

```sh
bunx vitest run src/test/brief18EyebrowInk.test.tsx src/test/brief24bPendingClub.test.tsx src/test/businessHeadingCanon.test.tsx src/test/cb103ClubHero.test.tsx src/test/cb104ClubYou.test.tsx src/test/cb105ClubHowItPlays.test.tsx src/test/cb106ClubWhatGolfersSay.test.tsx src/test/cb107ClubVisiting.test.tsx src/test/cb108ClubFeed.test.tsx src/test/club115.test.tsx src/test/profileHeroClubWhite.test.tsx src/test/allHeroesMatch.test.tsx src/test/avatarFallbackCanonical.test.tsx src/test/brief25PendingFollowUps.test.tsx src/test/cb109MediaFirstEverywhere.test.tsx src/test/eyebrowColourCanon.test.tsx src/test/hb6Group1.test.tsx src/test/heroStartLine.test.tsx src/test/proLabelCoverage.test.ts src/test/profileCoverFallback.test.tsx src/test/profileRailFollowup.test.tsx --reporter=json --outputFile=/tmp/brief115-club-tests.json
```

Evidence: `/tmp/brief115-club-tests.log`, `/tmp/brief115-club-tests.json`, and extracted failures `/tmp/brief115-failures.txt`.

The non-club-only files and full four-shard suite have not run. No SQL, migration, `feed_config` change, deployment or publishing occurred.

## Every failure and proposed change

### `src/test/club115.test.tsx` — 2 failures

1. **`clubFormat pure rules > same scoring uses the rounds-weighted signed average`** — Brief section 2.
   - Exact error: `AssertionError: expected 'The West and the East play the same, …' to be 'The East and the West play the same, …' // Object.is equality`
   - Expected: `"The East and the West play the same, +1.8 over par on average."`
   - Received: `"The West and the East play the same, +1.8 over par on average."`
   - Proposal (new test only): change only the expected order to `"The West and the East play the same, +1.8 over par on average."` The approved fixture makes West A (1.8) and East B (1.78), exactly as section 2 defines them; the implementation and weighted `+1.8` are correct. Keep 39 tests.

2. **`hero glass, actions and tiles > team page keeps Edit as the first menu item rather than an action cell`** — Brief section 1.
   - Exact error: `Error: Edit is not first` from the `waitFor` callback; rendered evidence retains `aria-expanded="false"` and has no menu items.
   - Proposal (new test only): replace the approved pointer-down dispatch with the repository's proven Radix keyboard sequence: assign the More trigger to `trigger`, call `trigger.focus()`, then `fireEvent.keyDown(trigger, { key: 'Enter' })`. Keep Edit-first, activation and `/business/biz/edit` assertions unchanged. Keep 39 tests.

### `src/test/brief18EyebrowInk.test.tsx` and fixture — 1 failing case; all sibling stale entries included

3. **`every Part 1 eyebrow declaration computes to rgb(248, 250, 252)`** — Brief sections 3–5 and 9.
   - Exact error: `AssertionError: src/components/business/ClubHowItPlays.tsx [club-how-it-plays-1] is found exactly once: expected +0 to be 1 // Object.is equality`
   - Proposal: remove the obsolete `ClubHowItPlays.tsx / club-how-it-plays-1` fixture entry and, in the same category audit, remove the two now-absent `ClubWhatGolfersSay.tsx / club-what-golfers-say-1` and `club-what-golfers-say-2` entries. All three now use `Head86`; leaving the latter two would only reproduce this same failing case on the next run. Change `expect(sites).toHaveLength(98)` to `95` and extend the comment with `Brief 115: How it plays and both What golfers say headings moved to Head86.` Retain `ClubFromTheClub` and `.club-you-kicker`: their declarations still exist and serve legacy/shared callers. One test before and after.

### `src/test/businessHeadingCanon.test.tsx` — 1 failure

4. **`Brief 12 close-out > the What golfers say empty-state title spreads SECTION_TITLE`** — Brief section 5.
   - Exact error: `AssertionError: expected '/** Brief 115 — shared business secti…' to match /<h2 style=\{\{ \.\.\.SECTION_TITLE, c…/`
   - Proposal: replace the obsolete inline-`<h2>` source-pattern assertion with an assertion that the empty state uses `<Head86 kicker="What golfers say" title={\`No one has reviewed …\`} />`; rename the case to `the What golfers say empty-state title uses Head86`. Head86 owns the canonical title tokens now. One test before and after.

### `src/test/cb103ClubHero.test.tsx` — 3 failures

5. **`CB103 crest row > the page menu omits Share profile for the club hero`** — Brief section 1.
   - Exact error: `AssertionError: expected '/**\n * BusinessProfilePage - Phase 1…' to contain 'renderMore={(trigger) => renderMenu(t…'`
   - Proposal: rename to `the club page menu retains Share and supplies team Edit`; replace the old `renderMenu(trigger, false)` assertion with the new exact call `renderMore={trigger => renderMenu(trigger, true, { edit: clubTeam?.onEdit, locked: listingLocked, team: !!clubTeam })}`, and update the `{withShare && (` count from 2 to 3 for the added club-team branch. Share is no longer a separate club crest action.

6. **`CB103 non-club hero unchanged > the page picks the club hero only under isClub`** — Brief scope and section 1.
   - Exact error: `AssertionError: expected '/**\n * BusinessProfilePage - Phase 1…' to match /\{isClub \? \(\s*<ClubProfileHero/`
   - Proposal: replace only `<ClubProfileHero` in that source regex with `<BusinessProfileHero`; retain the existing `isClub` assertion. This checks the new club branch without changing the non-club expectation.

7. **`CB103.1 promoted action on a club profile > club with a promoted book action shows no Book button`** — Brief section 1.
   - Exact error: `TypeError: Cannot read properties of null (reading 'contains')` at line 322.
   - Proposal: replace only the obsolete `[data-club-hero]` page selector with `[data-biz110-hero]`; keep every Book, tee-time, toast and external-URL assertion unchanged.

### `src/test/cb104ClubYou.test.tsx` — 3 failures

8. **`CB104 card visibility and existing reads > kicker uses the trimmed club name and the second sentence sits beneath the title as body`** — Brief section 3.
   - Exact error: `AssertionError: expected undefined to be 'You and Sundridge Park' // Object.is equality`
   - Proposal: replace `.club-you-kicker` with `[data-club-you] .ov48-kicker`; retain the exact expected kicker and the `h2 + [data-club-you-body]` assertion.

9. **`CB104 card visibility and existing reads > faces render as SquircleAvatar with each player's userId and src, at most four`** — Brief section 3.
   - Exact error: `AssertionError: expected [] to have a length of 4 but got +0`
   - Proposal: rename to `faces render at most four player photos with their ids and sources`; query `[data-face]`, assert ids `a,b,c,d` and each nested image's `src`, replacing the retired `SquircleAvatar` mock assertions. Keep the no-links/buttons assertion. The signed-off club faces are 30px photo/initial tiles, not `SquircleAvatar` instances.

10. **`CB104 card visibility and existing reads > faces render as SquircleAvatar with hairlineRing`** — Brief section 3.
    - Exact error: `AssertionError: expected 0 to be greater than 0`
    - Proposal: rename to `faces use the signed-off club ring`; assert the `.club115-face` rule in `src/styles/business-profile-110.css` contains `border:2px solid #16161A` and `border-radius:10px`. Replace the obsolete `hairlineRing` mock property assertion; do not change the component to satisfy the retired mock.

### `src/test/cb105ClubHowItPlays.test.tsx` — 8 failures

11. **`CB105 How it plays > header totals rounds across courses with locale grouping, and is singular at one`** — Brief sections 2 and 4.
    - Exact error: `AssertionError: expected undefined to be '1,764 rounds' // Object.is equality`
    - Proposal: rename to `Head86 title totals rounds with grouping and singular fallback`; asynchronously query `[data-club-how-it-plays] .cp86-title`. Expect `Two courses, 1,764 rounds` for two courses. For the one-course fallback, set `harder_than_pct: null` and expect `1 round logged here`; otherwise the brief-correct title is the percentile.

12. **`CB105 How it plays > shows short course names and per-course round counts`** — Brief section 4.
    - Exact error: `TypeError: Cannot read properties of null (reading 'querySelector')` at line 40.
    - Proposal: await the selected East card, retain its name/count assertions, then click the second `[data-club115-switch] button` and assert West's count. Only one course card exists at a time now.

13. **`CB105 How it plays > Early data tag at 1–9 rounds, not at 10`** — Brief section 4.
    - Exact error: `TypeError: Cannot read properties of null (reading 'querySelector')` at line 47.
    - Proposal: await East's 9-round card and its tag; select West before asserting that its 10-round card has no tag. Await the later one-round card before its final assertion.

14. **`CB105 How it plays > loading shows the head row name only`** — Brief section 11.
    - Exact error: `TypeError: Cannot read properties of null (reading 'querySelector')` at line 64.
    - Proposal: rename to `loading shows Shell87 before the first course settles`; assert `[data-shell87="club-how-it-plays"]` exists and no `[data-club-plays-course]` exists. This replaces the old loading head row deliberately.

15. **`CB105 How it plays > cells adapt to two columns when harder_than_pct is null`** — Brief section 4.
    - Exact error: `TypeError: Cannot read properties of null (reading 'querySelector')` at line 75.
    - Proposal: await East's selected card and retain its two-cell/grid assertions; select West before its three-cell and figure assertions.

16. **`CB105 How it plays > strip has one bar per hole (18 and 9), proportional heights, 8% floor and one red bar`** — Brief section 4.
    - Exact error: `TypeError: Cannot read properties of null (reading 'querySelectorAll')` at line 92.
    - Proposal: await East and retain all 18-bar measurements; select West before the 9-bar assertions. Replace retired `Over par by hole9` copy with the signed-off `Over par, hole by hole` axis plus last-hole `9`.

17. **`CB105 How it plays > block tap calls the open handler with id and position`** — Brief section 4.
    - Exact error: `Error: Unable to fire a "click" event - please provide a DOM element.` at line 121.
    - Proposal: select West, then click its `.club115-course-head` native button rather than the article. Retain `onOpen('west', 1)` exactly.

18. **`CB105 How it plays > easiest hole takes the green bar while hardest keeps red and others stay neutral`** — Brief section 4/design rules.
    - Exact error: `AssertionError: expected 'rgb(61, 220, 151)' to be 'rgb(47, 163, 90)' // Object.is equality`
    - Proposal: expect `norm('#3DDC97')` for easiest and `norm('#F0544A')` for hardest, including the two neutral exclusions; remove the now-unused `A` import. Updating only green would expose the same stale-token failure for red next.

### `src/test/cb106ClubWhatGolfersSay.test.tsx` — 8 failures

19. **`CB106 count, rating and sub-scores > shows the average to one decimal with "out of 10"`** — Brief section 5.
    - Exact error: `TestingLibraryElementError: Unable to find an element with the text: 8.2. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.`
    - Proposal: replace the two separate text queries with `.cp86-title` equal to `Rated 8.2 out of 10`.

20. **`CB106 count, rating and sub-scores > renders sub-score bars in the fixed order with white fills at score×10%`** — Brief section 5.
    - Exact error: `AssertionError: expected '' to be 'rgb(248, 250, 252)' // Object.is equality`
    - Proposal: retain order, width and value assertions; replace the inline `fill.style.background` assertion with a stylesheet assertion that `.club115-subratings u` owns `background:rgba(248,250,252,.78)`. The signed-off fill is 78% white in CSS, not an inline solid colour.

21. **`CB106 latest review > renders a squircle avatar with userId and the score chip`** — Brief section 5.
    - Exact error: `AssertionError: expected '' to be 'rgb(248, 250, 252)' // Object.is equality`
    - Proposal: retain avatar, hairline and `8.5` assertions; replace the chip's inline-colour assertion with stylesheet assertions that `.club115-rating-chip` uses `color:var(--biz110-ink)` and `--biz110-ink:#F8FAFC`.

22. **`CB106 latest review > tapping the quoted review opens the course Reviews tab with highlight=ratingId`** — Brief section 5.
    - Exact error: `AssertionError: expected '/' to be '/courses/east?tab=reviews&highlight=r1' // Object.is equality`
    - Proposal: click `[data-club-say-review-open]`, the actual native button, rather than the wrapping `[data-club-say-review]` div; retain the exact destination.

23. **`CB106 foot > single-course Read all opens the course Reviews tab at the first review beside Rate it`** — Brief section 5.
    - Exact error: `TestingLibraryElementError: Unable to find an element with the text: Read all 12 reviews ›. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.`
    - Proposal: query `[data-club-say-read-all]`, assert signed-off copy `All 12 reviews` and activate it; retain `/courses/east?tab=reviews&at=reviews` and Rate assertions. Rename `Read all` in the case name to `All reviews`.

24. **`CB106 no reviews > invites signed-in non-team viewers to be first`** — Brief section 5.
    - Exact error: `TestingLibraryElementError: Unable to find an element with the text: No one has reviewed Sundridge Park yet.. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.`
    - Proposal: remove the final full stop from the expected title: `No one has reviewed Sundridge Park yet`; retain lead and Rate assertions.

25. **`CB106 no reviews > renders no card for team members`** — Brief sections 5 and 10.
    - Exact error: `AssertionError: expected <span class="ov48-kicker"></span> to be null`
    - Proposal: rename to `renders the empty head without a card or Rate for team members`; assert the section/kicker exists, `.biz110-card` is absent and Rate is absent. The new brief intentionally shows the empty invitation head to team and guests while gating only its action.

26. **`CB106 no reviews > renders no card for signed-out viewers`** — Brief sections 5 and 10.
    - Exact error: `AssertionError: expected <span class="ov48-kicker"></span> to be null`
    - Proposal: rename to `renders the empty head without a card or Rate for signed-out viewers`; assert the section/kicker exists, `.biz110-card` is absent and Rate is absent.

### `src/test/cb107ClubVisiting.test.tsx` — 2 failures

27. **`CB107 page integration > no tab bar when only Posts remains; Posts content renders directly`** — Brief sections 8 and 9.
    - Exact error: `AssertionError: expected null to be truthy` while waiting for `[data-club-visiting]`.
    - Proposal: wait for `[data-posts-content]` instead. This fixture has no verified/contact/hours/team/amenity/social content, so the shared 110 Visiting card is correctly absent; retain no-tablist and direct-Posts assertions.

28. **`CB107 page integration > Team stays conditional and moves into Visiting as Meet the team`** — Brief sections 7 and 8.
    - Exact error: `AssertionError: expected null to be truthy` while waiting for `[data-club-visiting]`.
    - Proposal: rename to `Team stays conditional in its own section and leaves Visiting`; wait for `[data-club115-team]`, assert it exists and `[data-club-visiting] [data-visiting-row="team"]` is absent, retaining the no-tablist assertion.

### `src/test/cb108ClubFeed.test.tsx` — 1 failure

29. **`CB108 club page tabs > a club has no tab bar; From the club is last and follows Visiting`** — Brief sections 8 and 9.
    - Exact error: `TypeError: Cannot read properties of null (reading 'compareDocumentPosition')` at line 200.
    - Proposal: render this ordering case with `page({ website: 'club.example' })` so the shared 110 Visiting card has content and is present; retain every no-tab and Visiting-before-Posts assertion.

## Count reconciliation

- New `club115.test.tsx`: **39 before / 39 after** the approved edits; all proposed further corrections also retain 39.
- Selected club run: **389 tests / 21 files**, with **29 failed cases in 9 files**. Other selected files passed unchanged.
- Full-suite baseline remains **12,336 / 1,064** pending the authorised corrections and final run. No test file has been added, removed or renamed in this stop step. Proposed case renames are explicitly listed above; no test-count delta is proposed.

## Outstanding

1. Ben's approval of the exact corrections above; no legacy test edit is currently authorised.
2. Rerun all selected club files, then unchanged non-club and focused coverage.
3. Verify 390px and 320px layouts where preview access permits; signed-in and named-club checks remain unverified.
4. Run four sequential full-suite JSON shards against 12,336 / 1,064, committing evidence per shard and reconciling every file by name.
5. Complete the final rule-by-rule report and report commit. No publishing.

## Approved continuation — 6 December 2026, 21:03 UTC

Ben approved exactly all 29 numbered corrections above, with no count change, conditional on correction 22 making `[data-club-say-review-open]` a native button containing the whole review (avatar, name, chip, text and meta), with `[data-club-say-review]` retained outside. The approved test edits have been applied; exact before/after diffs for every rewritten/renamed case appear in `authorised-case-ledger.md`. No tests have been run in this continuation yet.

The inspected app currently has a separate avatar/name profile button and the review-open button contains only text/meta. Its existing `club115.test.tsx > What golfers say > with reviews renders head, subratings, latest review, course rows and Rate` asserts `fireEvent.click(node('[data-club-say-profile]')); expect(node('[data-loc]').textContent).toBe('/profile/ben')`. This conflicts with the new anywhere-on-review destination. Asked Ben to approve changing that assertion to `/courses/east?tab=reviews&highlight=r` (same 39-case inventory). The whole-review app edit and test execution are held until that answer; no nested buttons or silent assertion changes introduced.

Full-suite baseline remains 12,336 tests / 1,064 files. Expected final inventory is 12,375 / 1,065, solely `src/test/club115.test.tsx` +39 / +1 from the original Brief 115 implementation. All 29 approved corrections retain case counts; no file rename/deletion. No SQL, migration, deployment or publishing.

### Narrowed correction 22 — 21:07 UTC ruling

Ben explicitly retained club115's `/profile/ben` assertion unchanged. Avatar/name remain a separate native profile button; the sibling native `[data-club-say-review-open]` now contains the rating chip, text and meta. `[data-club-say-review]` remains outside. No nested buttons. The approved correction 22 case asserts native button structure and taps each of chip/text/meta, keeping its count at one. Club115 remains 39 cases. The earlier whole-review condition is superseded, and no approval is pending.

## Consolidated unexpected-failure STOP — narrowed-condition rerun

Applied all 29 approved corrections and Ben's narrowed correction 22. The member profile assertion is unchanged; chip/text/meta are inside the sibling native review button and all three destinations pass. **club115: 39/39 passed.** Complete selected club rerun: **387 passed / 2 failed / 389 executed across 21 files**, plus **one unhandled missing-export error**. Command is the earlier 21-file club command with `--maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief115/focused/club.json`; full log and JSON are retained there. Preview build at 21:09:22 UTC: `build OK`.

### Every surviving failed case and proposed correction

1. `src/test/cb104ClubYou.test.tsx:143:70` — **CB104 card visibility and existing reads > kicker uses the trimmed club name and the second sentence sits beneath the title as body**.
   - Exact error: `AssertionError: expected null not to be null`.
   - Failing assertion retained as requested in correction 8: `expect(container.querySelector('h2 + [data-club-you-body]')).not.toBeNull();`.
   - Cause: Head86 wraps its h2 in `[data-ov48-head]`; the body follows that entire head, not h2 directly. Kicker assertion passed.
   - Proposed test-only correction: replace only `h2 + [data-club-you-body]` with `[data-ov48-head] + [data-club-you-body]`. Keep the case name, non-null assertion, kicker text and case count unchanged. No app change.

2. `src/test/cb107ClubVisiting.test.tsx:271:80` — **CB107 page integration > Team stays conditional in its own section and leaves Visiting**.
   - Exact case error: `AssertionError: expected null to be truthy`.
   - Exact underlying unhandled error: `Error: [vitest] No "BUSINESS_ROLE_LABELS" export is defined on the "@/hooks/useBusinessTeam" mock. Did you forget to return it from "vi.mock"?`.
   - Tool stack: `TeamRow src/components/business/club/ClubTeamSection.tsx:40:252`.
   - Cause: the existing mock exports only `useBusinessTeam`; the new real team row needs the module's existing `BUSINESS_ROLE_LABELS`. Its existing fixture also has only `{ is_public: true }`, rather than the member fields the real row consumes.
   - Proposed test-only correction: preserve the actual exports with `vi.mock('@/hooks/useBusinessTeam', async original => ({ ...(await original<Record<string, unknown>>()), useBusinessTeam: () => ({ data: team }) }));`; type `team` as `BusinessMember[]`; replace only this case's team fixture with one complete public member: `{ id: 'm1', user_profile_id: 'u1', role: 'editor', created_at: '2026-12-06T00:00:00Z', is_public: true, job_title: null, user_profile: { id: 'u1', display_name: 'Team member', username: 'team-member', profile_photo_url: null } }`. Keep every section, no-tab and no-Visiting-team assertion unchanged. No app change; no count delta.

### Execution and inventory

- Selected count before/after approved corrections: **389 / 389**, **21 / 21 files**. New `club115.test.tsx`: **39 / 39**, all passing.
- Full-suite baseline: **12,336 / 1,064** at Brief 114 report `9ba11fcd34`; full suite has not been run for Brief 115. Expected final sole delta remains **club115 +39 / +1**, yielding **12,375 / 1,065**; this is not claimed verified.
- No test file deleted or renamed, no case deleted/added in this continuation. Every approved case rename/rewrite is quoted before/after in `authorised-case-ledger.md`.
- STOP respected: no non-club-only run, full shard, browser measurement, deployment or publishing after this unexpected failure. No further app or test corrections made. No SQL, migrations or feed_config changes.

## Approved continuation and unexpected-failure STOP — 21:12 UTC approval

Applied exactly the two approved test-only corrections; their complete before/after diff is in `authorised-case-ledger.md`. CB104 keeps every other assertion unchanged. CB107 preserves the module's real exports with `importOriginal`, types `team` as `BusinessMember[]`, and changes only the one public-member fixture. No tests added, deleted or renamed in this continuation.

Applied the approved app key fix: `TeamRow key={member.id}` becomes `key={member.user_profile_id || member.id}`. The existing `BusinessMember` contract names the member user identifier `user_profile_id`, not `user_id`; the fallback is the member row id. Neither focused run logged the unique-key warning from TeamRow. No member read, ordering, privacy or navigation change.

### Requested execution

1. All 21 club files rerun: **389/389 passed, 21/21 files**, 0 failed. club115 remains **39/39**. Same 21-file command listed earlier, using `--maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief115/focused/club-approved.json`. Evidence: `focused/club-approved.json` and `focused/club-approved.log`.
2. Unchanged business group: **333 passed / 5 failed / 338 total**, **4 passed / 5 failed / 9 files**. None of these nine files was edited. Command:

```sh
bunx vitest run src/test/businessProfile110.test.tsx src/test/cb112BusinessHero.test.tsx src/test/cb113BusinessYouCard.test.tsx src/test/cb114BusinessNearby.test.tsx src/test/cb115BusinessFollowers.test.tsx src/test/cb116NameCoach.test.tsx src/test/cb117BusinessMentions.test.tsx src/test/cb118BusinessVisiting.test.tsx src/test/cb119BusinessPosts.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief115/focused/business-unchanged.json
```

Evidence: `focused/business-unchanged.json` and `focused/business-unchanged.log`. **STOP** on these five unexpected failures. No rerun, new test/app correction, browser check or full-suite shard performed after failure.

### Every unexpected failed case

1. `src/test/cb112BusinessHero.test.tsx:410:97` — **CB112 clubs unchanged > club keeps the tee-time pill, Your courses white and its own cells**.
   - Exact error: `AssertionError: expected  to have a length of 4 but got +0`.
   - Assertion: `expect(container.querySelectorAll('[data-club-actions="team"] button')).toHaveLength(4)`.
   - The case targets the retired club hero and its inline paint/tee selectors. Brief 115 renders `[data-club115-actions="team"]` with canonical CSS; reverting the app to satisfy this case would undo the approved club rebuild. Proposed next step, requiring approval: update only this club-specific case for the signed-off Brief 115 team/visitor actions, preserving its count. No change applied.

2. `src/test/cb113BusinessYouCard.test.tsx:212:17` — **CB113 club separation > the page renders ClubYouCard unchanged and BusinessYouCard after it**.
   - Exact error: `AssertionError: expected '/**\n * BusinessProfilePage - Phase 1…' to contain '<ClubYouCard isClub={isClub} viewerId…'`.
   - Assertion: `expect(src).toContain('<ClubYouCard isClub={isClub} viewerId={user?.id} courses={courses} businessName={business.name} />')`.
   - The club-only branch passes shorthand `isClub` and the approved team flag. Proposed next step, requiring approval: update only the source-call assertion to the current club-only call; keep the BusinessYouCard-after assertion. No change applied.

3. `src/test/cb115BusinessFollowers.test.tsx:194:17` — **CB115 placement > after the nearby card and the You card, before How it plays/tabs**.
   - Exact error: `AssertionError: expected 30151 to be greater than 31533`.
   - Assertion: `expect(fol).toBeGreaterThan(near)`.
   - Global `indexOf` now finds the club followers card before the non-club Nearby card. Proposed next step, requiring approval: scope this non-club order assertion to the non-club branch rather than the first club occurrence; keep the approved club section order. No change applied.

4. `src/test/cb117BusinessMentions.test.tsx:41:422` — **CB117 business mentions > page places nonclub rail after followers and before Visiting using membership capability**.
   - Exact error: `AssertionError: expected '/**\n * BusinessProfilePage - Phase 1…' to contain '{!isClub && <BusinessMentionsRail'`.
   - Assertion: `expect(page).toContain('{!isClub && <BusinessMentionsRail')`.
   - The outer non-club branch now owns this guard and the rail receives `isClub={false}`. Proposed next step, requiring approval: assert branch-local non-club placement and explicit false flag, retaining the capability assertion. No change applied.

5. `src/test/cb119BusinessPosts.test.tsx:175:45` — **CB119 club page unchanged > From the club, its empty sentence and last position after Visiting**.
   - Exact error: `AssertionError: expected 'From Test Golf Club' to be 'From the club' // Object.is equality`.
   - Expected: `From the club`; received: `From Test Golf Club`.
   - Assertion: `expect(feed.getAttribute('aria-label')).toBe('From the club')`.
   - Brief 115 intentionally uses Posts / From {business name}. Proposed next step, requiring approval: update this club-only case to the signed-off heading and empty-state copy while retaining Visiting-before-Posts and its count. No change applied.

These proposed test updates are **not authorised**: the current instruction requires businessProfile110 and cb112–cb119 to pass unchanged. No such file was modified; the requested unchanged-pass gate is not met.

### File-by-file counts

| File | Baseline | Current | Passed | Failed |
|---|---:|---:|---:|---:|
| `src/test/allHeroesMatch.test.tsx` | 20 | 20 | 20 | 0 |
| `src/test/avatarFallbackCanonical.test.tsx` | 6 | 6 | 6 | 0 |
| `src/test/brief18EyebrowInk.test.tsx` | 1 | 1 | 1 | 0 |
| `src/test/brief24bPendingClub.test.tsx` | 16 | 16 | 16 | 0 |
| `src/test/brief25PendingFollowUps.test.tsx` | 9 | 9 | 9 | 0 |
| `src/test/businessHeadingCanon.test.tsx` | 11 | 11 | 11 | 0 |
| `src/test/businessProfile110.test.tsx` | 126 | 126 | 126 | 0 |
| `src/test/cb103ClubHero.test.tsx` | 24 | 24 | 24 | 0 |
| `src/test/cb104ClubYou.test.tsx` | 31 | 31 | 31 | 0 |
| `src/test/cb105ClubHowItPlays.test.tsx` | 13 | 13 | 13 | 0 |
| `src/test/cb106ClubWhatGolfersSay.test.tsx` | 22 | 22 | 22 | 0 |
| `src/test/cb107ClubVisiting.test.tsx` | 22 | 22 | 22 | 0 |
| `src/test/cb108ClubFeed.test.tsx` | 12 | 12 | 12 | 0 |
| `src/test/cb109MediaFirstEverywhere.test.tsx` | 9 | 9 | 9 | 0 |
| `src/test/cb112BusinessHero.test.tsx` | 38 | 38 | 37 | 1 |
| `src/test/cb113BusinessYouCard.test.tsx` | 20 | 20 | 19 | 1 |
| `src/test/cb114BusinessNearby.test.tsx` | 19 | 19 | 19 | 0 |
| `src/test/cb115BusinessFollowers.test.tsx` | 16 | 16 | 15 | 1 |
| `src/test/cb116NameCoach.test.tsx` | 44 | 44 | 44 | 0 |
| `src/test/cb117BusinessMentions.test.tsx` | 22 | 22 | 21 | 1 |
| `src/test/cb118BusinessVisiting.test.tsx` | 37 | 37 | 37 | 0 |
| `src/test/cb119BusinessPosts.test.tsx` | 16 | 16 | 15 | 1 |
| `src/test/club115.test.tsx` | 0 | 39 | 39 | 0 |
| `src/test/eyebrowColourCanon.test.tsx` | 10 | 10 | 10 | 0 |
| `src/test/hb6Group1.test.tsx` | 27 | 27 | 27 | 0 |
| `src/test/heroStartLine.test.tsx` | 4 | 4 | 4 | 0 |
| `src/test/proLabelCoverage.test.ts` | 73 | 73 | 73 | 0 |
| `src/test/profileCoverFallback.test.tsx` | 24 | 24 | 24 | 0 |
| `src/test/profileHeroClubWhite.test.tsx` | 2 | 2 | 2 | 0 |
| `src/test/profileRailFollowup.test.tsx` | 14 | 14 | 14 | 0 |

The baseline file ledger contains exactly **12,336 tests / 1,064 files**. The sole intended Brief 115 inventory change is `src/test/club115.test.tsx`, **+39 tests / +1 file**, yielding expected **12,375 / 1,065**. Full-suite executed totals remain unverified because the unchanged-business gate failed before shard 1. Focused runs cover **727 unique tests / 30 files**, 722 passed and 5 failed. All other focused file counts match baseline. No full-suite passing result or completed four-shard reconciliation is claimed; no shard evidence commit exists.

Preview build log latest checked: **2026-12-06T21:14:29Z — build OK**. No SQL, migrations, feed_config changes, deployment or publishing. Signed-in and 390px/320px visual checks remain unverified; no browser work continued after the unexpected failure. Final completion is blocked by the five named unchanged-business test cases above.

## Five updates approved at 21:19 UTC — business gate passed

The five approved test-only updates are quoted before/after in `authorised-case-ledger.md`. No app change, test-count delta or unrelated non-club assertion change. All nine requested business files now pass: **338/338 tests, 9/9 files**. Same command as the prior business group with output `focused/business-approved.json`; full log is retained alongside. Earlier stop outcomes remain historical evidence, not current blockers. Proceeding to four sequential JSON shards with two workers, against **12,336 / 1,064**, expected **12,375 / 1,065**, solely club115 +39/+1.
