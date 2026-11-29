# Brief 51 — final report

## Status
Brief 51 implementation and requested public-screen checks are complete. Ben ruled that the doubled flag/name is an app accessibility fault; area-option flags are now decorative only inside StatBrowse. CountryFlag defaults and the Texas assertion are unchanged. The existing case adds `expect(within(groups[0]).getByRole('option', { name: 'England' })).toHaveAccessibleName('England')`; no case-count change. All four sequential shards passed, and real public Courses captures are saved. Security findings are reported, not changed.

## Original stop — retained history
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

The original failure exposed the doubled accessible name. Ben rejected changing the Texas expectation; the correction wraps only area-option flags in `aria-hidden="true"`. The Texas expectation remains exactly as quoted, and England now has one exact accessible name too.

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

Full-suite after total: **10,913 tests / 967 files, all passed**, a delta of **+13 tests / +2 files**:
- `brief51EveryPlayedCourse.test.tsx`: +9 cases (all passed in shard 1; original focused failure retained above).
- `brief51PlayedReads.test.tsx`: +4 cases (all passed).
- Existing files: no count delta. No tests deleted. One case display name changed as listed below; the parameterized Top 100 case name interpolates the newly authorized value.

Four sequential shards, run one after another with `bunx vitest run --shard=N/4`:

| Shard | Passed files | Passed tests |
|---|---:|---:|
| 1/4 | 242 | 2,610 |
| 2/4 | 242 | 2,589 |
| 3/4 | 242 | 2,773 |
| 4/4 | 241 | 2,941 |
| Total | 967 | 10,913 |

Zero failures. Complete logs: `shards/s1.log` through `shards/s4.log`. Latest preview telemetry: **build OK**, 2026-11-29T09:07:50Z. No manual build/typecheck was run.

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

## Real public browser verification and screenshots
- No fixture session, no stubbed reads, no guest minting, no SQL. Real public Courses data at localhost:8080.
- Exact England and Texas option names each found once at 390 and 320.
- `screenshots/area-dropdown-390.png` and `area-dropdown-320.png`; six supplemental `area-group-N-390.png` captures cover all macro-group endpoints. Actual groups: Britain & Ireland, Continental Europe, USA, Middle East, Oceania, Rest of World. The dropdown scrolls; no layout change was made to flatten every option into one screenshot.
- `portugal-played-390.png`: Quinta do Lago (South), 36 rounds. Live side count is **11 members**, not the brief's two-member example; the regression fixture separately asserts 36 rounds / 2 members.
- `portugal-toughest-390.png`: “No scored rounds in Portugal yet.”; existing Most played switch was clicked and returned to the played lens.
- `texas-rated-390.png`: Big Easy Ranch, rating 8.6, one rating.
- `all-areas-header-390.png`: 561 courses, 6,920 rounds, 124,560 holes (live capture, not hardcoded copy).
- Screenshots were inspected; final Portugal/Texas captures wait for settled real results. Signed-in checks are unavailable: `lovable auth-session --json --self` refused with `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`. Public captures do not claim signed-in verification.

## Security — read only
Ben reports four critical findings in the UI. `security.get_scan_results(force=true)` returned **38 `error`-level database findings**, 96 warnings and 108 informational findings, not an identifiable four-item set. All 38 are enumerated below by title, table/function and scanner statement rather than guessing which four Ben sees. No Fix all, ignore, security mutation, SQL or migration was used. The database scanner is marked complete/up to date; the separate agent security scan is unknown/not up to date, so this is not a comprehensive clean-security claim. Ben was asked which four UI titles are shown; that identification remains outstanding.

### 1. Any user or guest can add any record to business_profile_events
- **Table/function or storage rule:** `public|business_profile_events`
- **What it says:** An access rule on business_profile_events only checks that someone is signed in, and guest sign-ins are on, so any user or guest can add any record to it.

### 2. Any user or guest can add any record to business_accounts
- **Table/function or storage rule:** `public|business_accounts`
- **What it says:** An access rule on business_accounts only checks that someone is signed in, and guest sign-ins are on, so any user or guest can add any record to it.

### 3. Anyone can read, change and delete all of major_tournaments
- **Table/function or storage rule:** `public|major_tournaments`
- **What it says:** No access rules protect major_tournaments, so anyone using your app can read, change and delete every record in it, and add new ones.

### 4. Anyone can read, change and delete all of geo_region_aliases
- **Table/function or storage rule:** `public|geo_region_aliases`
- **What it says:** No access rules protect geo_region_aliases, so anyone using your app can read, change and delete every record in it, and add new ones.

### 5. Anyone can read, change and delete all of _fn_backup_20261117
- **Table/function or storage rule:** `public|_fn_backup_20261117`
- **What it says:** No access rules protect _fn_backup_20261117, so anyone using your app can read, change and delete every record in it, and add new ones.

### 6. Anyone can read, change and delete all of tour_push_rotation
- **Table/function or storage rule:** `public|tour_push_rotation`
- **What it says:** No access rules protect tour_push_rotation, so anyone using your app can read, change and delete every record in it, and add new ones.

### 7. Anyone can read, change and delete all of this table
- **Table/function or storage rule:** `public|_feed_v3_backup_20261126`
- **What it says:** No access rules protect _feed_v3_backup_20261126, so anyone using your app can read, change and delete every record in it, and add new ones.

### 8. Anyone can read, change and delete all of this table
- **Table/function or storage rule:** `public|_new_post_notif_backup_20261125`
- **What it says:** No access rules protect _new_post_notif_backup_20261125, so anyone using your app can read, change and delete every record in it, and add new ones.

### 9. Anyone can read, change and delete all of spatial_ref_sys
- **Table/function or storage rule:** `public|spatial_ref_sys`
- **What it says:** No access rules protect spatial_ref_sys, so anyone using your app can read, change and delete every record in it, and add new ones.

### 10. Anyone can read every record in user_badge_pins
- **Table/function or storage rule:** `public|user_badge_pins`
- **What it says:** An access rule on user_badge_pins lets anyone read every record in it, with no limit on which ones they can see.

### 11. Anyone can read every record in prediction_audit_log
- **Table/function or storage rule:** `public|prediction_audit_log`
- **What it says:** An access rule on prediction_audit_log lets anyone read every record in it, with no limit on which ones they can see.

### 12. Anyone can read every record in sr_player_statistics_snapshots
- **Table/function or storage rule:** `public|sr_player_statistics_snapshots`
- **What it says:** An access rule on sr_player_statistics_snapshots lets anyone read every record in it, with no limit on which ones they can see.

### 13. Anyone can read every record in sr_player_profiles
- **Table/function or storage rule:** `public|sr_player_profiles`
- **What it says:** An access rule on sr_player_profiles lets anyone read every record in it, with no limit on which ones they can see.

### 14. Anyone can read every record in user_presence
- **Table/function or storage rule:** `public|user_presence`
- **What it says:** An access rule on user_presence lets anyone read every record in it, with no limit on which ones they can see.

### 15. Anyone can read every record in user_relationships
- **Table/function or storage rule:** `public|user_relationships`
- **What it says:** An access rule on user_relationships lets anyone read every record in it, with no limit on which ones they can see.

### 16. Anyone can read every record in user_exploration_stats
- **Table/function or storage rule:** `public|user_exploration_stats`
- **What it says:** An access rule on user_exploration_stats lets anyone read every record in it, with no limit on which ones they can see.

### 17. Any user or guest can read every record in this table
- **Table/function or storage rule:** `public|whs_friend_handicap_snapshots`
- **What it says:** An access rule on whs_friend_handicap_snapshots lets any user or guest read every record in it, with no limit on which ones they can see.

### 18. Any user or guest can read every record in mentions
- **Table/function or storage rule:** `public|mentions`
- **What it says:** An access rule on mentions lets any user or guest read every record in it, with no limit on which ones they can see.

### 19. Anyone can read every record in user_badges
- **Table/function or storage rule:** `public|user_badges`
- **What it says:** An access rule on user_badges lets anyone read every record in it, with no limit on which ones they can see.

### 20. Anyone can read every record in sr_scorecards
- **Table/function or storage rule:** `public|sr_scorecards`
- **What it says:** An access rule on sr_scorecards lets anyone read every record in it, with no limit on which ones they can see.

### 21. Anyone can read every record in business_team_members
- **Table/function or storage rule:** `public|business_team_members`
- **What it says:** An access rule on business_team_members lets anyone read every record in it, with no limit on which ones they can see.

### 22. Anyone can change any record in ai_predictions
- **Table/function or storage rule:** `public|ai_predictions`
- **What it says:** An access rule on ai_predictions lets anyone change any record in it, including ones they did not create. The technical details list 2 more.

### 23. Anyone can read every record in sr_player_statistics
- **Table/function or storage rule:** `public|sr_player_statistics`
- **What it says:** An access rule on sr_player_statistics lets anyone read every record in it, with no limit on which ones they can see.

### 24. Any user or guest can read every record in user_friends
- **Table/function or storage rule:** `public|user_friends`
- **What it says:** An access rule on user_friends lets any user or guest read every record in it, with no limit on which ones they can see.

### 25. Any user or guest can read every record in pickem_picks
- **Table/function or storage rule:** `public|pickem_picks`
- **What it says:** An access rule on pickem_picks lets any user or guest read every record in it, with no limit on which ones they can see.

### 26. Anyone can change any record in player_ratings
- **Table/function or storage rule:** `public|player_ratings`
- **What it says:** An access rule on player_ratings lets anyone change any record in it, including ones they did not create. The technical details list 3 more.

### 27. Anyone can read every record in sr_tee_times
- **Table/function or storage rule:** `public|sr_tee_times`
- **What it says:** An access rule on sr_tee_times lets anyone read every record in it, with no limit on which ones they can see.

### 28. Anyone can read every record in sr_players
- **Table/function or storage rule:** `public|sr_players`
- **What it says:** An access rule on sr_players lets anyone read every record in it, with no limit on which ones they can see.

### 29. Anyone can add any record to ping_matches
- **Table/function or storage rule:** `public|ping_matches`
- **What it says:** An access rule on ping_matches lets anyone add any record to it without any check on what it contains.

### 30. Anyone can read every record in sr_tee_time_players
- **Table/function or storage rule:** `public|sr_tee_time_players`
- **What it says:** An access rule on sr_tee_time_players lets anyone read every record in it, with no limit on which ones they can see.

### 31. A file storage rule does not tie files to who uploaded them
- **Table/function or storage rule:** `storage|objects|Authenticated users can update course images`
- **What it says:** This file storage rule does not tie the files it covers in course-images to whoever uploaded them, but other limits on it decide what the people it covers can actually reach.

### 32. A rule lets anyone delete files in avatars
- **Table/function or storage rule:** `storage|objects|Anyone can delete images in avatars`
- **What it says:** On its own, this file storage rule lets anyone delete the files it covers in avatars regardless of who uploaded them.

### 33. A rule lets anyone replace files in avatars
- **Table/function or storage rule:** `storage|objects|Anyone can update images in avatars`
- **What it says:** On its own, this file storage rule lets anyone replace the files it covers in avatars regardless of who uploaded them.

### 34. A file storage rule does not tie files to who uploaded them
- **Table/function or storage rule:** `storage|objects|Authenticated users can delete course images`
- **What it says:** This file storage rule does not tie the files it covers in course-images to whoever uploaded them, but other limits on it decide what the people it covers can actually reach.

### 35. A rule lets anyone replace files in player-headshots
- **Table/function or storage rule:** `storage|objects|Service role can update player headshots`
- **What it says:** On its own, this file storage rule lets anyone replace the files it covers in player-headshots regardless of who uploaded them.

### 36. A rule lets anyone delete files in player-headshots
- **Table/function or storage rule:** `storage|objects|Service role can delete player headshots`
- **What it says:** On its own, this file storage rule lets anyone delete the files it covers in player-headshots regardless of who uploaded them.

### 37. A rule lets anyone download files in comment-images
- **Table/function or storage rule:** `storage|objects|Anyone can view comment images`
- **What it says:** On its own, this file storage rule lets anyone download the files it covers in comment-images regardless of who uploaded them.

### 38. A rule lets anyone download files in message-media
- **Table/function or storage rule:** `storage|objects|Anyone can view message media`
- **What it says:** On its own, this file storage rule lets anyone download the files it covers in message-media regardless of who uploaded them.

