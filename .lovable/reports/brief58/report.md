# Brief 58 report — STOPPED at §4 clause conflict

## Stop
`src/test/ms1MessagesHeadToHead.test.tsx` — 4 failures, all from §4.3's mandated copy:
- :320 `expect(line.record).toBe('you lead 2–1')` → received `'you lead 2–1 on gross'`
- :325 `toBe('Danny leads 2–1')` → `'Danny leads 2–1 on gross'`
- :330 `toBe('all square 1–1')` → `'all square 1–1 on gross'`
- :353 `expect(em.textContent).toBe('you lead 2–1')` → `'you lead 2–1 on gross'`
§4.3 requires "on gross"; §4.1 authorises only the listed assertions "and nothing else in that file". Not edited. Ruling needed. The new gross inbox assertion lives in brief58HeadToHeadGross.test.tsx.
Full four shards NOT run (known failure). Baseline 11,054 tests / 981 files.

## Tests added (+32 tests, +6 files, focused runs pass)
brief58Profile (7), messageThreadNotch (3), brief58HeadToHeadGross (4), brief58AvatarPinch (4), brief58CompareTop100 (1), pushTitleLength (15 = 14 producers + Someone).
Expected after: 11,086 / 987 (unverified by shards).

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
- §8.2 legend_lost fallback category label is "course record", so the exact body reads "…your X course record record." Ruling welcome.

## §6.3 Top 100 played surfaces
- ProfileCoursesTab record/chip/legacy card — countTop100Played.
- Compare sheet "Top 100 courses played" (HeadToHeadDetail via useCompareStats) — switched to countTop100Played.
- useTop100ProgressForUser.total_played_top100 (global list; Courses tab globalPlayed, useProfileAchievements tiers) — global-list figure, not switched.
- useFriendsTop100Progress / useTop100FriendsSnapshot / useFastClimbers total_top100_played — server global-list race figures, not switched; ruling needed.
- admin useUsers.top100_played — counts user_courses played (not Top 100); not displayed anywhere.

## §7.5
MediaPreviewViewer uses the default rest touch-action (`pan-x pan-y pinch-zoom`), so on device the browser takes the pinch the same way. A jsdom two-pointer test cannot show that. Not changed.

## §8.3 SQL titles with interpolation (latest definitions)
- notify_business_team_added — 20251218121500…:44 — `'Added to ' || v_business_name`
- notify_reviewer_on_response — 20260209180350…:35 — `v_business_name || ' responded to your review'`
- comments_v2_notify — 20260918143942…:168 (82–84) — `v_actor_name || v_title`; top_ten_comment v_title includes v_course_name
Unlisted edge title also interpolating: dispatcher rival_played `🎯 {rivalName} just posted a round` (unchanged).

## §8.6 Deploys
All five deployed: gam-weekly-digest af6c8ada…, gam-evaluator d3af9b35…, sync-whs-due ef613d7e…, played-rating-reminders 41e7d274…, gam-notifications-dispatcher cf9fb564…. Live push not verified.

## Screenshots
Not taken. They need signed-in data (Ben's threads, courses, lightbox).
