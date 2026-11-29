# Brief 51 — STOP report

## Status
Implementation is saved but Brief 51 is **not closed**. Work stopped on the first unexpected failure, in a newly added regression test. The failing assertion has not been changed or rerun. Four shards and browser captures have not been run.

## Exact failure
`src/test/brief51EveryPlayedCourse.test.tsx:66:30`

Case: `Brief 51 every played course > groups Portugal, Spain and Texas after Britain & Ireland by course counts`

```text
TestingLibraryElementError: Unable to find an accessible element with the role "option" and name "Texas"
Here are the accessible roles:
  option:
  Name "Texas Texas":
```

Assertion:
```ts
expect(within(groups[2]).getByRole('option', { name: 'Texas' })).toBeInTheDocument();
```

The existing CountryFlag adds an accessible Texas label to the option's visible Texas label. The dropdown grouping/order assertions before this line passed, but the case as a whole failed. No component was changed to accommodate the test. Proposed narrowly scoped correction, awaiting Ben: change this new assertion's accessible name to `Texas Texas`, preserving its role and USA-group scope.

Full original output: `focused.log`.

## Implemented
- StatBrowseRow and StatBrowseBaseRow include all_rounds and played_members; list normalization coerces numeric responses.
- Facets retain scored_total separately from played_total.
- Truth read selects the two appended base fields and removes the rounds > 0 filter, retaining rated-only, ticked and unscored courses.
- Most played card lead uses all_rounds; its side count uses played_members. Zero rounds leads with member(s) played and no side count. Compact ROUNDS column uses all_rounds or an en dash.
- Other lens leads, side counts and missing-stat fallbacks continue to use scored rounds/members.
- The played sample derivation reads played_members.
- Top 100 card and row no-round gating reads all_rounds. Its existing enrichment batch adds one stat_browse_base read for the two new figures without replacing scored context statistics or changing other enrichment consumers.
- Scope header rounds sum all_rounds; holes = rounds × 18; to-par weighting uses scored rounds only. Region tiles remain scored statistics and comments explain the distinction.
- Played areas with an empty scored lens show `No scored rounds in <area> yet.` and retain the existing Most played switch.
- Area groups retain the existing largest-area-count ordering, with Britain & Ireland explicitly first; areas are sorted by course count within each group. Existing menu geometry/scroll controls are unchanged and remain unverified at 320.
- No layout or CSS edits; no SQL, migrations, backend changes, schedules or deployment. feed_config untouched; round_pool_cap unchanged.

## Tests and counts
Last completed full-suite baseline: **10,900 tests / 965 files** (Brief 50).

Executed command:
```text
bunx vitest run src/test/brief51EveryPlayedCourse.test.tsx src/test/brief51PlayedReads.test.tsx src/test/courseListCardV2.test.tsx src/test/courseListViewToggle.test.tsx src/test/courseCardV3.test.tsx src/test/coursesListPhotoCards.test.tsx src/test/brief50Played.test.tsx
```

Focused result: **107 executed, 106 passed, 1 failed; 7 files, 6 passed and 1 failed**. Build telemetry at 2026-11-29T08:38:12Z: **build OK**. Intermediate missing-field errors from the earlier incomplete edit were resolved before the tests ran.

Full-suite after total: **not executed or verified**. Expected scope, based on added cases only: **10,913 / 967**, a delta of **+13 tests / +2 files**:
- `brief51EveryPlayedCourse.test.tsx`: +9 cases (8 passed, 1 failed in focused run).
- `brief51PlayedReads.test.tsx`: +4 cases (all passed).
- Existing files: no count delta. No tests deleted. One case display name changed as listed below; the parameterized Top 100 case name interpolates the newly authorized value.

Four sequential shards: **not started**, per STOP rule; no full-suite pass claim.

## Authorized existing test changes (same case counts)
Brief 51 expressly authorizes old played-lead, scored-head-total and base-row-shape test updates. All modified fixture shapes add distinct all-round/played-member values where needed to distinguish populations. No unrelated assertions were changed.

### courseListCardV2.test.tsx
- `played has the sort figure`: `toMatchObject({ value: '869', label: 'rounds' })` → `toMatchObject({ value: '900', label: 'rounds' })`; new all_rounds lead, with scored rounds still 869.
- `one round and one rating have singular labels`: `courseListLead('played', { ...row, rounds: 1 }).label` → same assertion with `all_rounds: 1`; singularity now follows all rounds. Rating assertion unchanged.
- Parameterized case `Top 100 order with official reference undefined leads with 869` → `... leads with 900`; `.course-list-figure` expected value changes to all_rounds. Official-reference 12 rating case unchanged.
- `zero members suppresses supplied faces and count`: input `members: 0` → `played_members: 0`; `expect(...'.course-list-members').toBeNull()` unchanged, now checks the correct population.
- `Top 100 no rounds suppresses lead, faces and record`: fixture adds `all_rounds: 0`; no-round, absent-lead and absent-record assertions unchanged.
- Shared base fixture adds `all_rounds: 900, played_members: 45`; no other assertions or case counts changed.

### courseListViewToggle.test.tsx
- `played column and figure`: fixture/parameter value 869 → 900; `expect(...'.course-list-row-figure'?.textContent).toBe(value)` and `expect(courseListLead(lens,row,false)?.value).toBe(value)` now assert all_rounds. Other lens values unchanged.
- `Top 100 no rounds has no figure or record`: fixture adds `all_rounds: 0`; `toBe('—')` and `toBeNull()` assertions unchanged.
- Shared fixture adds `all_rounds: 900, played_members: 2`; case counts unchanged.

### courseCardV3.test.tsx
- `played lens shows members on the right, never the rounds again`: `expect(side?.textContent).toBe('5 members')` → `toBe('2 members')`; played_members differs from scored members.
- `shows nothing on the right when the side count is zero`: input `members: 0` → `played_members: 0`; `expect(...'.course-list-members').toBeNull()` unchanged.
- Shared fixture adds `all_rounds: 36, played_members: 2`; scored rounds 27 and members 5 retained, case counts unchanged.

### coursesListPhotoCards.test.tsx
- `shows the scope caption and the three figures, above the control bar and not sticky itself`: header `toContain('57')` → `toContain('67')`, `toContain('1,026')` → `toContain('1,206')`; total now sums all rounds (44+12+8+3).
- Renamed case `a region scope captions the head with the region and figures it exactly like that region tile` → `a region scope counts all rounds while retaining the region tile scored average`. Old assertion `toEqual({ courses: tile.courses, rounds: tile.rounds, holes: tile.rounds * 18, avgToPar: tile.avgToPar })` → `toEqual({ courses: 2, rounds: 56, holes: 1008, avgToPar: tile?.avgToPar })`; header values now 2, 56, 1,008. The scored average remains equal to the unchanged region tile. Replaced the old non-null assertion with a defined guard; no test added or removed.
- `Top 100 replaces its members best-by line and photo height`: `toContain('12 members')` → `toContain('14 members')`; played-member side count.
- Base fixture rows add all_rounds 44/12/8/3 and played_members 2. Shared card fixture adds all_rounds 44 and played_members 14; zero-round card overrides both to zero. No other assertions or counts changed.

### brief50Played.test.tsx
- Fixture-only base-row shape addition: `all_rounds: 0, played_members: 0`. **No assertion, name or case count changed.** All 19 Brief 50 checks passed unchanged.

## Files changed
- roadmap.md
- src/components/courses/useStatBrowse.ts
- src/components/courses/courseListCardRules.ts
- src/components/courses/BrowseCourseCard.tsx
- src/components/courses/CourseListRow.tsx
- src/components/courses/StatBrowse.tsx
- src/components/courses/Top100CoursesHubPanel.tsx
- src/components/courses/browse/ListScopeHeader.tsx
- src/hooks/top100/useTop100Enrichment.ts
- src/test/courseListCardV2.test.tsx
- src/test/courseListViewToggle.test.tsx
- src/test/courseCardV3.test.tsx
- src/test/coursesListPhotoCards.test.tsx
- src/test/brief50Played.test.tsx
- src/test/brief51EveryPlayedCourse.test.tsx (new)
- src/test/brief51PlayedReads.test.tsx (new)
- .lovable/reports/brief51/report.md (new)
- .lovable/reports/brief51/focused.log (new)

## Pending / blockers
- Exact new-test correction awaits Ben's authorization; do not rerun or edit it silently.
- Four sequential shards await that correction.
- All six requested capture states (390 dropdown/all groups, Portugal Most played, Portugal Toughest, Texas Top rated, All areas header; 320 dropdown) remain unverified/not captured.
- No real-user or public browser end-to-end verification has been performed; data-read checks above are jsdom fixtures only.
- No security scan was run; no findings were altered or “Fix all” invoked.
