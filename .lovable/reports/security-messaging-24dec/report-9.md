# Report 9 — statement 11 and corrected visibility rule

26 December 2026, 09:16 UTC upload. Documentation only. No live SQL, app changes, function bodies, deployment or publishing. No tests changed or reran.

## Evidence supplied

11a reports four callers: get_explore_recommendations → get_explore_hero and get_friend_played_recommendations; get_explore_hero → get_friend_played_recommendations; trigger_watch_editorial_blurb_refresh → get_watch_of_the_week. 11b reports no scheduled job naming any of the fourteen directly. It does not establish that no job calls the editorial wrapper.

The supplied _get_user_friend_set is SECURITY DEFINER and executable only by postgres/service_role. Its set includes accepted user_friends in both directions and one-way user_follows. Preserve it: get_user_passport also uses it, and changing friends_courses_to_try is not authorised.

## Corrected rule

Apply can_view_played_courses(member, caller) per considered connection before any identifying attribution, counts or averages; exclude invisible members entirely, not just their names. Public history can be visible through a one-way follow; friends-only visibility requires an accepted friendship. Keep block exclusions. No minimum for names. Rating averages require three distinct eligible members with qualifying ratings per course, with null below the floor; raise network_rating_avg from two to three. This supersedes the accepted-friends-only decision, including that wording in the preceding sample ruling.

## Editorial evidence boundary

The latest saved definition found is supabase/migrations/20260422174809_9cfa52b8-4a75-4619-8c44-05594c6efd9f.sql:446–500. It returns void, not trigger; no table attachment is present. It is scheduled as refresh-watch-editorial-picks-weekly, Monday 03:00 UTC. The name alone does not establish that it is a table trigger. Ben's live dependency result establishes a caller but does not provide its live body, return type or table attachments. Do not assume the saved cron arrangement is still live or declare any affected table without the live result.

Saved path: weekly job → wrapper → Watch/Clip/Video picks → check fresh course_mood_blurbs by post/mood → HTTP request to generate-course-mood-blurb. Repository edge source requires an internal secret before reads (index.ts:41–45); post-scoped cache writes delete the matching stale entry then insert a row with user_id null (index.ts:223–249). This is source evidence, not deployed verification. The saved wrapper's request does not show the required internal-secret header; the live wrapper must be checked before concluding delivery works or fails. No credential value is recorded here.

Prefer the separate service-role-only editorial selector, as Ben proposes, rather than allowing a null session in the member-facing function. First confirm the live wrapper, attachment/write path, selector overload and outputs, then route that existing mechanism through the separate selector. Preserve the member function's authenticated-only grant and caller checks. Do not close it first and break editorial work.

## Fix groups and holds

- A, seven subject-only: known inner calls retained; get_watch_of_the_week now has the additional editorial caller and needs the separate privileged path before closure.
- B, five subject-plus-actor: no additional caller reported by 11a. Preserve subject validation and canonical business membership resolution; the shared helper's live definition still needs confirmation before reuse/extraction.
- C, two subject-plus-visibility: helper supplied, do not narrow it; filter each eligible connection at use, with the corrected attribution and common average floor.

All fourteen repairs remain required; their SQL is held for the live editorial evidence and shared membership resolution, not for 11a/11b or the connection helper anymore. Existing compatibility-based retirement condition remains; the editorial caller adds a dependency to clear before dropping get_watch_of_the_week.

Statement 5 → nightly switch → statement 6 remains unchanged. Typing source-name check complete, drops unconfirmed. Hardcoded onboarding-nudge-sequence secret, missing-object report, separate aggregate-limit bug, non-urgent anon grants and remaining dead open-to-play cleanup remain open. View fix stays secondary.

Last completed full suite: 16,829 tests / 1,246 files / 0 failed. This report introduces no test delta.