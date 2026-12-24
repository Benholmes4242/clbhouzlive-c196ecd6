# Security and messaging follow-up — statement 1 results

24 Dec 2026, 22:17 UTC. Analysis only. No live SQL, app changes, deployments or database function bodies in this report. Production facts below were supplied by Ben; source references were checked in this turn.

## Confirmed production results

- user_blocks: zero rows, no minimum or maximum date. No recorded blocks; the broken legacy block_user affected zero members according to Ben's result. Its archive repair is non-urgent, not damage recovery. This does not establish historical attempts or deleted rows.
- A database function, get_friend_rounds_since_last_visit(integer), names one of the functions in the dependency check. Exact dependency awaits its definition. Statement 6 is held; do not change the leaderboard return shape underneath it.
- typing_indicators policy “Users can view typing in their conversations” names one of the three legacy helpers. Exact helper awaits the policy definition. Statement 4 is held; do not drop its dependency or use CASCADE.
- Trigger and cron dependency checks were empty.
- whs_friend_matches filters internally by the caller; whs_friend_window_rankings inherits that filter. The passport projection cleanup was not a cross-member leak repair. Passport removal from the leaderboard remains justified separately.
- public_profiles filters public/deleted/suspended/email-confirmed state and gates handicap. user_top100_progress_view checks Top 100 visibility. No change recommended to those four views on this evidence.
- user_course_activity has no internal caller or visibility filter, lacks security_invoker, and is selectable by authenticated. Ben's supplied definition combines ratings, round stats, pro course events and played ticks. Its unrestricted direct read bypasses played-course visibility. The table row count supplied for blocks is not evidence about exposure from this view.
- Job 83 cleanup_open_to_play_every_5_min was unscheduled and verified absent by Ben. Statement 9 is complete. Edge-function/database cleanup remains separate. onboarding-nudge-sequence's hardcoded command secret remains outstanding.

## Every direct app and edge read of user_course_activity

Search: all src and supabase/functions, excluding generated types and test fixtures. Eight browser query sites in six files; one edge query site. User-id filters select a subject, not authorize access to that subject.

| Source | Filter | Purpose / effect |
| --- | --- | --- |
| src/hooks/useUserCourseActivity.ts:25–28 | user_id = supplied userId | Member course archive; also visitor comparison and compare-sheet reads through fetchUserCourseActivity. |
| src/hooks/useUserCourseSummary.ts:94–96 | user_id = supplied userId | Course count on the viewed profile. |
| src/hooks/useUserCourseSummary.ts:111–113 | user_id = supplied userId | Countries, map points and names for the viewed profile. |
| src/hooks/useTop100ProgressForUser.ts:122–124 | user_id = supplied userId | Played IDs, recent/year activity and list metadata for the viewed member or viewer. |
| src/hooks/useFriendsTop100Progress.ts:46–49 | user_id in followed IDs; course_id in selected list | Followed members' list progress; following is not proof of permission under a friends-only visibility rule. No non-test invocation of this hook found. |
| src/hooks/useFriendsTop100Progress.ts:80–83 | user_id in followed IDs; course_id in active lists | Followed members' distinct Top 100 totals; same authorization caveat and invocation finding. |
| src/hooks/top100/useTop100Enrichment.ts:116–119 | user_id = supplied viewer ID; course_id in screenful | Viewer-owned played state in Top 100 rows. |
| src/components/courses/browse/useFeaturedSignals.ts:44 | user_id = supplied viewer ID; has_played = true | Viewer-owned course recommendation signals. |
| supabase/functions/geocode-played-clubs/index.ts:50–51 | Non-null course_id only; paged | All-member course/club coverage and distinct-member counts for geocoding. Service-role client created at :148–150, :164–166 and :175–177; authorized operator entry, intentionally not member-scoped. |

Verified consumers include ProfilePageV2:799, ProfileCoursesTab:55–60 and :90, compare/useCompareStats:148, Top100CoursesHubPanel:254, TheChaseSection:38, AllCoursesList:236 and AddCourseModal:199. Source comments are not additional queries. Saved migrations also name the view in database functions and other views; they are historical evidence, not a current production dependency inventory.

## Typing: current app is not a table consumer

No src or edge source reads, writes or subscribes to typing_indicators (generated types excluded). Current ThreadV2Page:342 calls useTypingPresence. That hook subscribes to a typing:{conversationId} broadcast channel (useTypingPresence.ts:35–41) and sends broadcast events (:67), not table changes. ThreadV2Page:724–739 renders the face and dots when typers exist.

The broken table policy could fail a direct table read when it reaches the missing-table helper, but that is not evidence of app-wide typing failure in this implementation. If broadcast typing fails, no typing face/dots appear; the hook treats typing as best-effort and has no user-facing error. No signed-in runtime typing test was performed this turn. The table's policy must still be safely repointed or retired before the legacy helper is dropped; wait for the exact definition.

## Recommended course-history fix

Recommend an explicit server-side visibility filter on the complete user_course_activity result using the existing can_view_played_courses authority, preserving own access and permitted public/friend visits. Do not filter to owner-only: visitor course archives and compare sheets intentionally read other members. Do not let the caller-supplied userId stand in for the authenticated viewer. Preserve all columns, joins and activity/date semantics.

Prefer this to security_invoker alone because table RLS may deliberately allow public reviews while played history is private; RLS over the four sources need not express the single played-course visibility rule. This is a recommendation, not a claim about unread live policies. security_invoker also requires caller access to every underlying source and can change which source contributes to a full join, altering counts and timestamps or causing permission failures.

A caller-aware filter will remove forbidden members from visitor archives, summaries and compare data as intended. Existing browser queries throw on read errors; summary hooks return unknown figures on failures, while an empty successful result can become zero/empty content. Review visibility-specific empty states when implementing; do not describe a private member as having played no courses.

An unconditional auth.uid-based filter may empty the service-role geocoding read (no member session) and any trusted database consumers. Keep all-member operator reads in a separate service-role-only function/read path, not a client-selectable bypass. Preserve geocoding coverage before shipping the view change. Check live dependent views/functions too, particularly totals calculated through user_top100_progress_view; preserving its own gate does not guarantee unchanged counts after its underlying read changes.

## Holds and required evidence

1. Statement 4: typing policy definition and safe replacement before legacy helper deletion.
2. Statement 6: get_friend_rounds_since_last_visit definition and compatibility before leaderboard output changes.
3. Course view: full live view, can_view_played_courses signature/body, source table RLS/grants and current dependent views/functions. No view modification authorized this turn.
4. Nightly snapshot switch: Ben's confirmation of the dedicated service-role function.
5. Dead open-to-play endpoint/matrix removal requires separate approval; cron removal is already complete.
6. Remaining report-only aggregate views have not all been evaluated from live definitions. The four supplied safe views do not settle the full original fourteen-view list.

## Checks

No tests added, deleted or changed this turn; no suite rerun for analysis-only work. Last completed suite: 16,829 tests / 1,246 files / 0 failed, +8 tests and +1 file from securityMessaging24Dec.test.tsx. No current app behaviour was exercised. No SQL or publishing occurred.