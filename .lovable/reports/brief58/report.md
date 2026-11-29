# Brief 58 report — CLOSED under final rulings

## Historical stop — resolved by the latest ruling
`src/test/ms1MessagesHeadToHead.test.tsx` — 4 failures, all from §4.3's mandated copy:
- :320 `expect(line.record).toBe('you lead 2–1')` → received `'you lead 2–1 on gross'`
- :325 `toBe('Danny leads 2–1')` → `'Danny leads 2–1 on gross'`
- :330 `toBe('all square 1–1')` → `'all square 1–1 on gross'`
- :353 `expect(em.textContent).toBe('you lead 2–1')` → `'you lead 2–1 on gross'`
The latest ruling expressly approves the four inbox expectations. They now append "on gross"; all four exact changes are quoted below. The original gross inbox regression remains in brief58HeadToHeadGross.test.tsx.
Original attempt stopped before the shards. The combined final run stopped in shard 1; baseline 11,054 tests / 981 files.

## Original tests added (+32 tests, +6 files; historical inventory)
brief58Profile (7), messageThreadNotch (3), brief58HeadToHeadGross (4), brief58AvatarPinch (4), brief58CompareTop100 (1), pushTitleLength (15 = 14 producers + Someone).
Original inventory-derived total: 11,086 / 987. The prior handoff’s 11,090 was not supported by this checked-in inventory; final reconciliation is in ../brief58-60-rulings/report.md.

## Tests changed
ms1MessagesHeadToHead.test.tsx (§4.1 authorised; diff in ms1-test.diff):
- dedupe: removed `expect(rec.points).toEqual({ w: 1, l: 1, h: 0 })`
- "tallies points and gross independently" → "tallies gross only"; `expect(rec.points)...` → `expect(rec).not.toHaveProperty('points')`
- tie: removed `expect(rec.points).toEqual({ w: 0, l: 0, h: 1 })`
- lastFive order + tile tests: fixtures `stableford_outcome` → `gross_outcome`
- `'You lead on points'`/`'{name} leads on points'`/`'All square on points'` → "on gross"; rival fixture `stableford_outcome:'L'` → `gross_outcome:'L'`
- `getByTestId('h2h-points')` → `getByTestId('h2h-gross')`
brief50Reminders.test.ts:19–20 (implicitly authorised by §8 reminder rule change): title `'Royal Portrush, how was it?'` → `'How was it?'`; bodies now "You ticked off Royal Portrush this week…" / "You ticked off Muirfield on clbhouz…".

## Notes
- §6: `countTop100Played` lives in `src/hooks/countTop100Played.ts`, re-exported from useUserCourseActivity.ts, because existing tests mock useUserCourseActivity with only the hook.
- §7: also fixed `usePinchZoomPointer.reset` being a new function each render; the lightbox's reset effect therefore snapped every pinch back to 1x (likely part of the device fault).
- §8.5: root AGENTS.md was over its budget; the line is in `supabase/functions/AGENTS.md`.
- §8.2 fallback is now label-free for unknown categories: "{taker} took your {course} record.", "Someone took your {course} record.", or "Someone took your course record." Known-category bodies stay unchanged.

## §6.3 Top 100 played surfaces
- ProfileCoursesTab record/chip/legacy card — countTop100Played.
- Compare sheet "Top 100 courses played" (HeadToHeadDetail via useCompareStats) — switched to countTop100Played.
- useTop100ProgressForUser.total_played_top100 (global list; Courses tab globalPlayed, useProfileAchievements tiers) — global-list figure, not switched under ruling 9.
- useFriendsTop100Progress / useTop100FriendsSnapshot / useFastClimbers total_top100_played — unchanged under ruling 9; full label/source/played-set audit in ../brief58-60-rulings/report.md.
- admin useUsers.top100_played — counts user_courses played (not Top 100); not displayed anywhere.

## §7.5
MediaPreviewViewer retains its default rest touch-action (`pan-x pan-y pinch-zoom`). Phone gesture behaviour is unverified. Ruling 10 explicitly makes no change and delegates the device check to Ben. No mock-only pinch renderer fix was introduced.

## §8.3 SQL titles with interpolation (latest definitions)
- notify_business_team_added — 20251218121500…:44 — `'Added to ' || v_business_name`
- notify_reviewer_on_response — 20260209180350…:35 — `v_business_name || ' responded to your review'`
- comments_v2_notify — 20260918143942…:168 (82–84) — `v_actor_name || v_title`; top_ten_comment v_title includes v_course_name
Previously unlisted rival_played now has the fixed "🎯 Your rival just played" title. The final outgoing guard in process-push-queue covers interpolated database titles without changing SQL or Activity rows; deployment confirmed below.

## §8.6 Deploys
All five deployed: gam-weekly-digest af6c8ada…, gam-evaluator d3af9b35…, sync-whs-due ef613d7e…, played-rating-reminders 41e7d274…, gam-notifications-dispatcher cf9fb564…. Live push not verified.

## Screenshots
Delegated to Ben under ruling 20. The exact 390px signed-in phone checklist for all three briefs is in ../brief58-60-rulings/report.md.

## Final authorized assertion changes and deploy
- `expect(line.record).toBe('you lead 2–1')` → `expect(line.record).toBe('you lead 2–1 on gross')`.
- `expect(inboxRecordLine(g, 'Danny', t).record).toBe('Danny leads 2–1')` → `...toBe('Danny leads 2–1 on gross')`.
- `expect(inboxRecordLine(g, 'Danny', t).record).toBe('all square 1–1')` → `...toBe('all square 1–1 on gross')`.
- `expect(em.textContent).toBe('you lead 2–1')` → `expect(em.textContent).toBe('you lead 2–1 on gross')`.
Reason for each: ruling 1 authorises the exact §4.3 gross suffix. No other assertion in that file changed in this continuation. The two previously disputed fixture sets already have the correct gross outcomes in this checkout, so they were not changed again.

Reminders changes at lines 19–20 are accepted under ruling 2:
- Original `{ title: 'Royal Portrush, how was it?', body: "You ticked it off this week. Rate it in a minute and it counts towards the golfers' order." }` → `{ title: 'How was it?', body: "You ticked off Royal Portrush this week. Rate it in a minute and it counts towards the golfers' order." }`.
- Original `"You ticked it off on clbhouz. Rate it in a minute and it counts towards the golfers' order."` → `"You ticked off Muirfield on clbhouz. Rate it in a minute and it counts towards the golfers' order."`.
Reason: §8 transfers the named course from title to body; no further reminders test edits.

Historical MS1 rewrites under §4.1 (complete diff in ../brief58-60-rulings/historical-test-changes.diff):
- `dedupes on (play_date, course) before tallying`: removed `expect(rec.points).toEqual({ w: 1, l: 1, h: 0 })`; gross assertion retained.
- `tallies points and gross independently` renamed `tallies gross only (Brief 58: points removed)`; `expect(rec.points).toEqual({ w: 1, l: 1, h: 0 })` becomes `expect(rec).not.toHaveProperty('points')`.
- `reads a tie as a half`: removed `expect(rec.points).toEqual({ w: 0, l: 0, h: 1 })`; gross/lastFive assertions retained.
Reason for these three: points are removed by §4.1, never fabricated.
- `orders lastFive newest first and caps at five`: fixture outcomes become `gross_outcome`; `expect(headToHead(rounds)!.lastFive).toEqual(['W', 'L', 'H', 'W', 'L'])` remains.
- `draws one tile per result, W filled and L/H outlined`: fixture outcomes become `gross_outcome`; W/L/H assertions remain.
Reason for both: §4.1 makes lastFive gross-owned.
- The three lead cases were renamed from points to gross: `toContain('You lead on points')` → `toContain('You lead on gross')`; `toContain('Thomas leads on points')` → `toContain('Thomas leads on gross')`; `toContain('All square on points')` → `toContain('All square on gross')`. Rival fixture now uses `gross_outcome: 'L'`.
- `expect(screen.getByTestId('h2h-points').textContent).toBe('1–0')` → `expect(screen.getByTestId('h2h-gross').textContent).toBe('1–0')`.
Reason for each: §4.1 authorises the gross-only lead/readout. Case counts are unchanged; no test files deleted or renamed.

These rulings add 6 cases to pushTitleLength (15 → 21) and 13 cases in new brief58PushQueueGuard.test.ts. All tests/counts for 58–60 are reconciled from 11,054/981 in the combined report.

process-push-queue and gam-notifications-dispatcher redeployed successfully. Full submitted source SHA-256 values and the actual outgoing mapping/legacy reply treatment are in the combined report. Native receipt is not verified.

## Final closeout — 29 November 2026
Ben approved serving the existing pending, empty and error search fixtures through `search_coaches`, with every assertion unchanged. Applied only this mock edit in `src/test/ep52SheetsCropperCoach.test.tsx:12`:

```diff
-  rpc: async () => ({ data: null, error: null }),
+  rpc: async (name: string) => name === 'search_coaches' ? s.search : { data: null, error: null },
```

Reason: the existing fixtures must reach the server-authoritative coach search instead of the obsolete table-search path. All eight cases and all assertions in the file remain unchanged. No other existing coach test required a new fix: cb116 and brief59 already serve search_coaches; ob1 checks source structure and proStatusSurfaceCoverage substitutes the row without exercising search.

Command:
```text
bunx vitest run src/test/brief58Profile.test.tsx src/test/messageThreadNotch.test.ts src/test/brief58HeadToHeadGross.test.tsx src/test/brief58AvatarPinch.test.tsx src/test/brief58CompareTop100.test.tsx src/test/pushTitleLength.test.ts src/test/brief59EditProfile.test.tsx src/test/brief60CoachPros.test.tsx src/test/brief58PushQueueGuard.test.ts src/test/brief59ClubConfirmation.test.tsx src/test/ep52SheetsCropperCoach.test.tsx src/test/cb116NameCoach.test.tsx src/test/ep3EditProfileGolf.test.tsx src/test/ms1MessagesHeadToHead.test.tsx src/test/brief50Reminders.test.ts --maxWorkers=2
```
Result: **15 files / 188 tests passed**, zero failures, 19.52s. Log: `../brief58-60-rulings/focused-closeout.log` (relative from individual brief reports). Existing React act warnings were emitted; no failing assertion or worker error occurred.

Suite inventory before and after this fix: **11,131 tests / 991 files → 11,131 / 991**, delta **0 / 0**. This is inventory, not a new full-suite passing result. Against the accepted 57–57E baseline of 11,054/981, the historical +77/+10 remains reconciled by named file in the combined report. No tests were added, removed, renamed, or assertions changed in this closeout.

No four-shard rerun or screenshot capture was attempted, per Ben's latest instruction. The earlier shard-1 failure is retained as history, now resolved by the authorized mock fix and focused run. Briefs **58, 59 and 60 are CLOSED for implementation, tests and reports** under the final ruling; absent phone captures do not block closeout. Ben owns signed-in phone and real-device pinch validation. No real push receipt, live server-definition verification or physical-device gesture result is claimed. No push/notification/queue rows were generated for testing. Protected global-list readers and MediaPreviewViewer/touch-action rules were not changed.

Preview build signal: `2026-11-29T23:08:32Z: build OK`; `git diff --check` passed. Preview telemetry also contains an earlier module-load error (`TypeError: Importing a module script failed`, Vite dependency chunk); this test-only closeout does not establish a live-browser resolution and no screenshot/browser capture was attempted. No SQL, migrations, application source edits, deployments or protected configuration changes occurred in this closeout.
