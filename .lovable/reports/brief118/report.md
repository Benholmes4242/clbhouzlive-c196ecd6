# Brief 118 — Courses tab: final joint verification

## Final joint verification — Briefs 117 and 118

**12,492/12,492 tests passed across 1,068/1,068 distinct files.** All four completed JSON shards reconcile by name; no duplicate, missing, unexpected or count-mismatched files. Current continuation before/after: **12,492 tests / 1,068 files → 12,492 / 1,068**, unchanged. Shard 4 completed in **689.24s** (single call, 3,600-second allowance); no shard-4 timeout or rerun occurred. The separate 590-second JSON waiting command ended before the run finished; it did not interrupt the run and no partial output was used.

| Shard | Passed / executed tests | Files | Evidence commit |
| --- | ---: | ---: | --- |
| 1 | 3,055 / 3,055 | 267 | 5ea66d0f7c |
| 2 | 3,067 / 3,067 | 267 | 50d2d363c3 |
| 3 | 3,163 / 3,163 | 267 | daac3ca3bb |
| 4 | 3,207 / 3,207 | 267 | a98f408e6d |

Full commands (the `.log` alongside each JSON retains runner output):

```sh
bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/full-suite/shard-1.json
bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/full-suite/shard-2.json
bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/full-suite/shard-3.json
bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/full-suite/shard-4.json
```

Shards ran sequentially. Shards 1 and 2 retain their previously completed passing JSON; shard 2's discarded timeout was not reused and no 2a/2b split occurred. Fresh shard 3 initially exhausted the 600-second foreground window without final JSON; that partial output was not a result and was not reused. The subsequent fresh single-call shard 3 and single-call shard 4 used 3,600-second allowances and their final JSON only. Earlier failed shard-3 evidence and the non-result partial log are retained separately in `full-suite/prior-failed-shard-3/`.

### Every-file count reconciliation

- Incoming verified Brief 116 baseline: **12,413 / 1,066**.
- `src/test/fullBoard117.test.tsx`: **0 → 41**, **+41 tests / +1 file**. Brief 117-only expected inventory: **12,454 / 1,067**, now verified as part of the joint final tree, not a separate historical full-suite run.
- `src/test/coursesTab118.test.tsx`: **0 → 38**, **+38 tests / +1 file**.
- Final joint total: **12,492 / 1,068**. All **1,066 pre-existing files** retain their baseline counts. No files or cases deleted.
- Named evidence: `../brief118/full-suite/final-reconciliation-by-file.json` lists all 1,068 files with baseline/expected/executed/passed counts and shard ownership; `shard-N-verified-by-file.json` supplies individual shard accounting. Original before/after maps remain in `verification/expected-by-file.json`.
- This continuation changed no test. Brief 118's previously approved rewritten assertions and the three renamed cases (#14/#20/#21) are quoted and explained in `approved/correction-ledger.md`, `approved/affected-reconciliation.json` and `final-focused/approved-two-corrections.md`. Those changes preserved counts; no additional rename/rewrite occurred here.

### Only approved app correction

`FullBoardSheet.tsx:177` adds only `gridTemplateColumns: 'minmax(0, 1fr)'` next to search-button `display: 'grid'`. No guard exception or test change. Confirmation command:

```sh
bunx vitest run src/test/fixOverflowSource.test.ts src/test/fullBoard117.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/approved-grid/focused.json
```

**50/50 passed across 2/2 files**: `fixOverflowSource.test.ts` 9/9 and `fullBoard117.test.tsx` 41/41; before/after 50/50, unchanged. Exact approval and waiting-limit handling: `approved-grid/approval.md`.

### Screenshots and access limits

A fresh `lovable auth-session --json --self` refused with: `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`.

The real app was opened at **390×855 and 320×855** for `/courses`, `/courses?tab=top100` and `/tourhub`. Initial and settled screenshots are retained under `verification/final-screenshots/`; per-page results, final paths and runtime errors are in `verification/final-browser-evidence.json`. These are access-attempt evidence, not mock screenshots or signed-in UI verification. No credentials were requested, no guest account created, no session fabricated and no app access gate bypassed.

- 390px `/courses` → `/courses`: course hero False, loading hero True, switcher True, full-board sheet False; runtime errors: none.
- 390px `/courses?tab=top100` → `/courses?tab=top100`: course hero False, loading hero True, switcher True, full-board sheet False; runtime errors: none.
- 390px `/tourhub` → `/tourhub`: course hero False, loading hero False, switcher False, full-board sheet False; runtime errors: none.
- 320px `/courses` → `/courses`: course hero False, loading hero True, switcher True, full-board sheet False; runtime errors: none.
- 320px `/courses?tab=top100` → `/courses?tab=top100`: course hero False, loading hero True, switcher True, full-board sheet False; runtime errors: none.
- 320px `/tourhub` → `/tourhub`: course hero False, loading hero False, switcher False, full-board sheet False; runtime errors: none.

Actual anonymous pages were accessible, despite the signed-in-session refusal. Additional screenshots at both widths verify the clbhouz ten, Latest holes, Latest reviews, Every course played/Best rated, its Fewer than 2 ratings divider after real in-memory reveals, Lowest rounds in list view, and the Top 100 switcher. Detail outcomes are in `verification/final-detail-evidence.json`.

For Brief 117 the reachable DP World overview selected **Capital.com Australian Open**, not Nedbank. Both widths show its finished full-board sheet, no THRU header, and the field-average row (FIELD AVG at 320px). Search was exercised with Puig (0 of 156 in this event) and zzznomatch117, producing the no-match state and suppressing the field row. Closing search removed the textbox and restored the field row. Screenshots show the actual state at each step. No live event was selected; Nedbank-specific and live-event captures remain unverified, not replaced by this Australian Open evidence. No runtime page errors were recorded.

The Courses hero remained its loading bones in the real anonymous capture; a settled hero, hardest-hole fact, Recently played and signed-in viewer-owned amber cannot be claimed verified. Ben checks those remaining states on device. A screenshot-script selector timeout was an apparatus error (the sorting control is an existing RailChips tab, not the guessed combobox); only the script was corrected, and its fresh run completed without app or test edits.

### Remaining live figures and shared scope

- All areas rated-row fetch returned **270 rows: 70 ranked (2+ ratings), 200 unranked**. The actual anonymous RPC returned HTTP 200 with p_lens rated, null country/region, p_limit 1000 and p_offset 0; evidence: `verification/final-rated-count.json`. These are real response counts, not fixture values.
- Switcher-to-Top-100 gap: **source-derived 8px before / 8px after**, preserving the active-Top-100 wrapper reserve. The current wrapper reserve was browser-confirmed as **8px at both widths**. An attempted next-sibling bounding measurement picked an overlapping container and returned a negative number; it is discarded as a measurement of the content gap, not claimed as before/after proof. The visual captures show the current switcher and first Top 100 controls; the actual element-to-element before/after gap remains unverified.
- Shared record-color changes outside Courses: Top 100 **card view** via `BrowseCourseCard` and **list view** via `CourseListRow`, using existing viewer ownership. The shared switcher deliberately affects both tabs; Top 100 content remains unchanged.
- All four approved spacing assertions (**adjacent ranked cards 10px; last-ranked margin 0px; divider top 22px; first unranked card top 12px**) and the existing flush-list case remain unchanged and passed in the final suite.

No SQL, migrations, `feed_config`, `round_pool_cap`, deployment or publishing changes. The latest preview build is recorded in `verification/final-build-check.txt`.

## Historical reports (superseded; retained as evidence)

# Brief 118 — Courses tab: joint-suite shard 3 STOP

## Latest continuation — full-suite shard 3 STOP

**Unexpected failure: shard 3 passed 3,162/3,163 tests across 267 files (266 passed files / 1 failed file).** Shard 4 and browser screenshots were not started. No app code or test was changed during this verification continuation, and the failing test was not rerun or edited.

### Verified runs and counts

| Run | Passed / executed tests | Files | Evidence commit |
| --- | ---: | ---: | --- |
| All affected files after the two authorized corrections | 841 / 841 | 73 | `6e871c9aac` |
| Joint shard 1 | 3,055 / 3,055 | 267 | `5ea66d0f7c` |
| Fresh joint shard 2 | 3,067 / 3,067 | 267 | `50d2d363c3` |
| Joint shard 3 | 3,162 / 3,163 | 267 | Committed with this stop report |
| Joint shard 4 | Not run | 267 expected | Blocked by the unexpected failure |

- Executed joint-suite subset: **9,285 tests / 801 distinct files**, **9,284 passed / 1 failed**. These are not the full-suite total.
- Full target remains **12,492 / 1,068**, reconciled against Brief 116 **12,413 / 1,066**, then `fullBoard117.test.tsx` **+41 / +1** and `coursesTab118.test.tsx` **+38 / +1**. Derived Brief 117 standalone after-total: **12,454 / 1,067**, not claimed as an independently executed complete suite.
- Every executed file matches its expected case count; no duplicates, missing cases or unexpected new files in the executed subset. `full-suite/reconciliation.json` names all **267 unverified files** and all **801 verified file counts**; each shard has its own file-by-file reconciliation.
- No count change from either subsequent test-only approval. All four #13 spacing assertions (**10px / 0px / 22px / 12px**) and the existing flush-list case passed in the 73-file run. Both authorized before/after edits are quoted in `final-focused/approved-two-corrections.md` and the exact diff; all affected-file counts reconcile in `final-focused/reconciliation.json`.
- Existing cases deleted: **none**. Only the previously approved #14, #20, #21 case renames occurred; their complete old/new names remain in `approved/affected-reconciliation.json`. Every initial authorized assertion change remains quoted in `approved/correction-ledger.md`.

### Shard 2 timeout handling

The earlier foreground waiting timeout produced **no result**. Its partial output was deleted and not reused. Shard 2 was rerun from scratch with exactly the same Vitest arguments, in one call allowed to finish, and produced final passing JSON after **570.58 seconds**. **No 2a/2b split was needed.** The longer-running command used a 3,600-second execution allowance; a background task's final notice supplied its result, not intermediate output. Shard 3 likewise ran once and produced final JSON (709.56 seconds), with the unexpected failure below.

### Exact unexpected failure and proposed correction (not applied)

`src/test/fixOverflowSource.test.ts:66:24` — **FIX_OVERFLOW_1 scoped source contracts all non-test inline grids declare columns except the three wizard-owned files**.

Tool's words:

```text
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "src/features/tourhub/tournament-v2/sections/FullBoardSheet.tsx: {
+         width: 28,
+         height: 28,
+         borderRadius: 9,
+         border: '1px solid rgba(255,255,255,0.14)',
+         background: 'transparent',
+         color: 'rgba(248,250,252,0.75)',
+         display: 'grid',
+         placeItems: 'center',
+         padding: 0,
+         cursor: 'pointer',
+       }",
+ ]
```

Failing assertion: `expect(violations).toEqual([])`; complete stack and runner output are in `full-suite/shard-3-failures.json`, `shard-3.json` and `shard-3.log`.

Source cause: the native 28px search button at `FullBoardSheet.tsx:169–180` declares `display: 'grid'` at line **176** without an explicit grid column. The app-wide source guard requires every non-exempt inline grid to declare its columns; this button is not one of its three authorized exceptions.

**Proposed app-only correction:** add only `gridTemplateColumns: 'minmax(0, 1fr)'` next to `display: 'grid'` in that button's style. This preserves the 28×28 size, centered icon, search behavior and every test assertion/count. Do not edit the guard or add an exception. No correction has been applied because the unexpected failure requires stopping.

### Exact commands

```sh
bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/full-suite/shard-1.json
bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/full-suite/shard-2.json
bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/full-suite/shard-3.json
```

Each run's stdout/stderr is retained in the matching `.log`; only completed JSON counts as evidence. The final affected command is the same 73-file array command, with output saved in `final-focused/affected.json` / `affected.log`.

### Screenshots and remaining report items

- Required screenshots for both briefs were not started, because the joint suite failed before the requested screenshot stage.
- A fresh `lovable auth-session --json --self` access check refused: `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`. No credentials were requested and no guest account was created; the exact refusal is saved in `verification/access-check.txt`.
- All areas live rated-row count remains **not read**, not invented from fixtures. Top 100 gap remains **source-derived 8px before / 8px after**, not browser-measured. Required Courses states and Nedbank/live full-board captures remain unverified.
- Shared record-color changes outside the Courses tab remain the **Top 100 card view (`BrowseCourseCard`) and list view (`CourseListRow`)**; the existing Top 100 session supplies viewer ownership. The shared switcher also deliberately changes both tabs; no Top 100 content was changed.
- Latest preview build: **2026-12-07T08:50:21Z — build OK**. No SQL, migrations, `feed_config`, `round_pool_cap`, deployment or publishing changes.

Approval of the one-line app-only grid correction is required to continue: fix it without touching tests, verify the guard and affected coverage, rerun shard 3 and then shard 4 sequentially with evidence commits, complete all-file reconciliation, attempt both briefs' screenshots and finalize both reports. The full **12,492 / 1,068** total is still unverified.

## Historical affected-gate stops (superseded by the passing affected run above)

## Historical approved continuation — 7 December 2026

**STOP: 839 passed / 2 failed of 841 tests across all 73 affected files.** No full-suite shards or screenshots were started. Every test count is unchanged in this continuation. The only case renames are #14, #20 and #21, reconciled by file and full case name in `approved/affected-reconciliation.json`. New `coursesTab118.test.tsx` remains **38/38**.

- Applied exactly the authorized correction scope in the ten files below; every before/after declaration and assertion is quoted in `approved/correction-ledger.md`.
- #13 still asserts **10px** between the two ranked cards, then **0px** on the last ranked card, **22px** divider top and **12px** unranked top. The first 10px assertion passed, but an additional adjacency check used the wrong DOM level and failed before reaching the boundary assertions; those remaining assertions are therefore not verified in this run. The existing flush-list test passed unchanged.
- Existing cases deleted: **none**. Files deleted or renamed: **none**. Existing case counts before/after: **841/841** in **73/73 files**. Assertions outside the authorized scope were not rewritten.
- Full-suite baseline: last verified **12,413 / 1,066** (Brief 116); Brief 117 contributes `fullBoard117.test.tsx` **+41 / +1**, giving **12,454 / 1,067**; Brief 118 contributes `coursesTab118.test.tsx` **+38 / +1**, giving the requested expected **12,492 / 1,068**. The final after-total is **not verified** because this gate stopped the joint suite. Brief 117's report now exists and explains its saved evidence and THRU root cause.
- Latest preview build: **2026-12-07T07:53:50Z — build OK**.
- No app code changed in this continuation; no SQL, migration, `feed_config`, `round_pool_cap`, deployment or publishing changes.

### Exact new failures and proposed corrections (not applied)

1. `src/test/coursesHeroPlaceScrim.test.tsx:121:36` — **Courses-only place line layers the shared photo-band fade beneath the text**
   - Tool's words: `AssertionError: expected '' to be '1' // Object.is equality`.
   - Preserved assertion: `expect(layers[1].style.zIndex).toBe('1')`.
   - Cause: `.cp82-hero` now owns `z-index:1` in `src/components/courses/course-detail/coursePageTop82.css:4`, not the element's inline style. The approved #11 provider-only correction intentionally retained this old assertion, revealing the mismatch.
   - Proposed test-only correction: replace only this inline-style assertion with `expect(layers[1].classList.contains('cp82-hero')).toBe(true)` plus a source-rule assertion `/\.cp82-hero\s*\{[^}]*z-index:1/` against that shared CSS. Keep every fade, layer position/inset, text-containment and token assertion unchanged. No app change or count change.

2. `src/test/coursesListPhotoCards.test.tsx:242:55` — **courses list photo cards — the card body browse cards sit 10px apart in card view**
   - Tool's words: `AssertionError: expected <div class="mt-6 p-4" …(1)>…(3)</div> to be <div class="mt-4 -mx-4">…(4)</div> // Object.is equality`.
   - Failing added adjacency assertion: `expect(first.parentElement?.nextElementSibling).toBe(second.parentElement)`.
   - Cause: React fragments place both ranked-card wrappers directly in the same list container; stepping up to their parent compares the following directory notice with the list itself.
   - Proposed test-only correction: change only that assertion to `expect(first.nextElementSibling).toBe(second)`. Preserve the same test's **10px**, **0px**, **22px** and **12px** assertions and the existing flush-list case unchanged. No count change.

Both errors and full stacks are saved in `approved/failures.json`, `approved/affected.json` and `approved/affected.log`. No rerun or further test correction was attempted after this unexpected failure.

### Exact continuation command

```sh
mapfile -t tests < .lovable/reports/brief118/focused/affected-files.txt
bunx vitest run "${tests[@]}" --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/approved/affected.json > .lovable/reports/brief118/approved/affected.log 2>&1
```

### Remaining required verification

Approval of the two proposed test-only corrections is required before rerunning all 73 files. If clean, run the four full-suite JSON shards sequentially, one call per shard, committing evidence individually and reconciling every file against **12,492 / 1,068** as joint verification for both briefs. Required screenshots, live All areas rated-row count and measured Top 100 gap remain blocked by this stop, not claimed as completed.

## Historical initial stop (superseded by the continuation above)

## Status

Implementation and the new test file are present. **The affected gate failed: 820 passed / 21 failed of 841 tests across 73 files, with failures in 10 existing files.** Per the brief, this is the single consolidated stop. No existing test was edited, no full-suite shard or browser screenshot run started, and no deployment or publishing occurred.

- New `src/test/coursesTab118.test.tsx`: **38/38 passing**, before **38**, after **38**.
- Initial standalone development runs were 35/38 and 37/38. Three code-only corrections (region caption precedence, digit-run grouping and uppercase hero kicker text) produced the final 38/38; the test file was not changed after creation.
- Typecheck: `oj typecheck -b --noEmit` passed after making the tile-helper input readonly.
- Latest preview signal: **2026-12-07T07:05:25Z — build OK**.
- Existing tests deleted, renamed or rewritten: **none**.
- No SQL, migration, `feed_config` or `round_pool_cap` change.

## Baseline and expected inventory

Brief 116's verified total is **12,413 tests / 1,066 files**. Brief 117 adds 41 tests in one file, giving a derived expected Brief 117 after-total of **12,454 / 1,067**. However, Brief 117's saved full-suite evidence contains only shard 1, so its final after-total is **not independently verified here**. Brief 118 adds 38 tests in one file, making the next expected inventory **12,492 / 1,068**. No Brief 118 shard has run and no final total is claimed.

## Affected command

```sh
bunx vitest run "${tests[@]}" --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief118/focused/affected.json
```

The 73-file list is in `focused/affected-files.txt`. Complete output and JSON are in `focused/affected.log` and `focused/affected.json`; every failing case with its complete failure messages is also in `focused/failures.json`.

## All 21 failures and proposed corrections

The 21 corrections below were subsequently approved and applied; see the before/after ledger and the new stop above. Each proposal preserves the file's existing test count unless explicitly described as a rename; no assertion outside the Brief 118 change is intended to change.

### `src/test/brief18EyebrowInk.test.tsx` — 1

1. **every Part 1 eyebrow declaration computes to rgb(248, 250, 252)**  
   Exact error: `AssertionError: src/components/courses/browse/ListScopeHeader.tsx [CAPTION] is found exactly once: expected +0 to be 1 // Object.is equality`  
   Proposed: replace the retired local `CAPTION` source probe with the new Head86/`ov48-kicker` probe, retaining the canonical ink assertion.

### `src/test/brief32ClbhouzTen.test.tsx` — 2

2. **Brief 32 chart rules consumes canonical heading roles without a week stamp**  
   Exact error: `TypeError: Cannot read properties of null (reading 'style')` at `src/test/brief32ClbhouzTen.test.tsx:41:18`.  
   Proposed: select Head86's `.ov48-kicker` and `.cp86-title` instead of the removed `.clb-ten-eyebrow`/inline-style head; assert the shared classes and retain the no-week-stamp assertion.
3. **Brief 32 chart rules binds up and down movement pills to the signed-off colors**  
   Exact error: `AssertionError: expected '/* Brief 32 signed-off surface tokens…' to contain '--ten-up:#5BD38A'` at `src/test/brief32ClbhouzTen.test.tsx:61:15`.  
   Proposed: update only the expected tokens to `--ten-up:#3DDC97` and `--ten-down:#F0544A`; retain the movement binding assertions.

### `src/test/coursesHeroPlaceScrim.test.tsx` — 8

All eight currently fail with the exact error **`Error: No QueryClient set, use QueryClientProvider to set one`**, originating at `CoursesPageHero.tsx:69:17`. Each proposed update first wraps the existing real-provider render in `QueryClientProvider`, supplies the new place read plus `useCourseRecordSummary`/`useCourseStatsDetail` mocks, and then changes only the expectation named below.

4. **puts the full location and round tail under the name with no kicker** — replace the old location/round-tail assertion with the new canonical kicker and `ov48-venue`; assert no rounds fallback.
5. **retains list order and rating formatting in preference to rounds** — assert variant plus `Rated 8.4`; `list_label` and rounds no longer appear.
6. **drops absent location parts (null, Essex)** — drive the new place-query fixture rather than `location_primary`/`location_secondary`; assert the resulting canonical kicker and absent venue parts.
7. **drops absent location parts (Britain & Ireland, null)** — same provider/place fixture correction; assert no grouping fallback.
8. **drops absent location parts (null, null)** — assert no kicker when the place read has no usable parts and no venue when variant/rating are absent.
9. **starts with the list when both locations are absent** — assert the h1 rank lead; remove `list_label` and the rounds tail from the expected venue.
10. **keeps the existing one-line place style, in ink and no uppercase or tracking** — replace the retired 12.5px/600 masthead-style assertions with `ov48-venue` 13px ellipsis and the separately ink-600 variant; keep the photo-only uppercase kicker outside this assertion.
11. **layers the shared photo-band fade beneath the text** — provider/mocks only; preserve the existing fade and layer assertions.

### `src/test/coursesListPhotoCards.test.tsx` — 2

12. **a region scope counts all rounds while retaining the region tile scored average**  
    Exact error: `AssertionError: expected 'Every course in KentRated by golfers2…' not to contain '−1.6'` at `src/test/coursesListPhotoCards.test.tsx:143:70`.  
    Proposed: reverse only this absence assertion: Brief 118 now renders the tile's `−1.6 to par` Rounds caption. Retain every figure and `browseFiguresForScope` assertion.
13. **browse cards sit 10px apart in card view**  
    Exact error: `AssertionError: expected '0px' to be '10px' // Object.is equality` at `src/test/coursesListPhotoCards.test.tsx:234:41`.  
    Proposed: for this ranked-to-unranked boundary, assert 0px card bottom margin followed by the divider's 22px top and the unranked card's 12px top. Keep ordinary adjacent-card 10px spacing covered with a ranked pair and retain the flush list-view case, without changing the file's test count.

### `src/test/coursesRecentlyPlayed79A.test.tsx` — 1

14. **the section head carries Recently played and Picked for you without the old subline**  
    Exact error: `AssertionError: expected 'Recently playedPicked for youThe last…' to contain 'RECENTLY PLAYED'`.  
    Proposed rename: **the Head86 section carries Recently played, Picked for you and the signed-off lead**. Assert structure rather than CSS-transformed uppercase and expect `The last 30 days, nearest first.`

### `src/test/coursesTrim80C.test.tsx` — 1

15. **80C In golfers' words shows only complete reviews a complete review appears**  
    Exact error: `AssertionError: expected null not to be null` at `src/test/coursesTrim80C.test.tsx:47:58`.  
    Proposed: replace the obsolete `SectionHead` mock/`[data-head]` query with a complete `Head86` mock and `[data-ov48-head]`; retain review eligibility assertions.

### `src/test/latestHolesSection.test.tsx` — 1

16. **BRIEF_COURSES_LATEST_HOLES the kicker reads "Through members' eyes"**  
    Exact error: `TestingLibraryElementError: Unable to find an element with the text: Through members' eyes.` at `src/test/latestHolesSection.test.tsx:126:32`.  
    Proposed: assert the Head86 kicker structurally with the signed-off curly apostrophe, `Through members’ eyes`; keep the Latest holes title assertion.

### `src/test/latestReviewHeroLoading.test.tsx` — 1

17. **Latest reviews hero record waiting shows only the record-shaped placeholder until settled, even with cached matching data**  
    Exact error: `Error: No QueryClient set, use QueryClientProvider to set one`.  
    Proposed: provide the new query/record-summary/stats mocks and replace the removed record-row skeleton assertions with Brief 118's rule: no glass bone while unsettled, then `HeroCourseRecord` only after visible holders and matching gross settle.

### `src/test/latestReviewsTwoReads.test.tsx` — 1

18. **(a) 80 newer score-only ratings never crowd out older media and text reviews**  
    Exact error: `AssertionError: expected null not to be null` at `src/test/latestReviewsTwoReads.test.tsx:47:58`.  
    Proposed: replace the obsolete `SectionHead` mock/`[data-head]` query with Head86/`[data-ov48-head]`; retain the two-read and rail assertions.

### `src/test/whatsBeenPlayedHero.test.tsx` — 3

All three currently fail with the exact error **`Error: No QueryClient set, use QueryClientProvider to set one`**. Proposed common setup: add the real query provider and mock the new place, `useCourseRecordSummary` and `useCourseStatsDetail` reads.

19. **shows the list card row: face, COURSE RECORD, name and gross** — assert the shared `HeroCourseRecord` glass (`data-hero-course-record`), holder name, gross and rounds; remove the retired course-list-row selector expectations.
20. **keeps the crown line when the holder gross differs or is missing** — rename to **hides the record glass when gross differs or holders are missing**; assert no record glass and no crown/fact fallback in both cases.
21. **hardest hole is unchanged: no record row** — rename to **hardest hole uses HeroFactGlass, not the record glass**; assert no record glass and the new `data-ct118-fact="hardest_hole"` glass.

## Reporting items deferred by the stop

- **Live All areas rated-row count:** not read; test fixtures cover 12 and 205 rows, not production data.
- **Switcher-to-Top-100 gap:** source-derived before **8px**, after **8px** via the preserved active-Top-100 wrapper reserve; not browser-measured.
- **Record colour outside this tab:** the shared `BrowseCourseCard` affects Top 100 card view and the shared `CourseListRow` affects Top 100 list view; viewer-owned amber is passed from the existing Top 100 session. No other surface was intentionally changed.
- Required 390px/320px screenshots, signed-out/loading/hardest-hole captures and live visual checks remain unverified because the brief requires stopping after these failures.

The initial corrections above have been approved and applied. Await approval only for the two new failures in the continuation section. Then rerun all 73 affected files; only after a clean gate should the four sequential JSON shards, evidence commits, complete reconciliation, visual checks and final report follow.
