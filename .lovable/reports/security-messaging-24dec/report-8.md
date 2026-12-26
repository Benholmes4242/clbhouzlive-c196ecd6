# Report 8 — approved decisions and remaining evidence

26 December 2026. Documentation only: no app code, SQL, function bodies, deployment or publishing changes. No tests changed or reran.

## Approved rules

- Subject comes from auth.uid(); refuse a missing session; null subject parameter means caller, a different non-null id is refused using get_friend_leaderboard's error-code shape. Keep parameters for published clients.
- Personal actor is caller; business actors use the canonical messaging team-membership resolution. Reuse a compatible helper or extract one used by both; no independent implementation.
- Repair all fourteen now. Every execute revoke includes public, anon, authenticated, followed by authenticated grant and privilege verification. No anon discovery variant is required; anonymous sign-ins have their own authenticated identity.
- Superseded by Ben's 09:16 correction: leave _get_user_friend_set unchanged (accepted friends in both directions plus one-way follows). Apply can_view_played_courses(friend, caller) at each use, excluding invisible members before names, counts and rating averages, and preserve block exclusions. Public history is visible to a follower; friends-only history requires an accepted friendship. Do not change get_user_passport's friends_courses_to_try as a side effect.

## Sequencing gate

11a, 11b and _get_user_friend_set are supplied in Ben's 09:16 upload. Three known inner calls remain; the fourth caller is trigger_watch_editorial_blurb_refresh → get_watch_of_the_week (group A). 11b reports no jobs naming the fourteen directly; that does not exclude a job calling the wrapper. Read the live wrapper and its attachments before SQL. Report 9 records the saved void/cron definition and the unresolved live trigger claim. Groups B and C have no additional caller reported by 11a; group C follows the corrected per-member visibility rule above.

Generated types list is_business_team_member, but its live definition has not been inspected here. Existence alone does not establish equivalence to msg_is_member's business_members resolution. Obtain its guarded live definition before selecting reuse or extraction.

## Friend sample thresholds — approved 26 December, 09:14 UTC; not implemented

No minimum for friend-name attribution: one eligible connection's name is accurate attribution, subject to that member's visibility setting and block exclusions. Rating averages require three distinct eligible members with qualifying ratings per course; multiple rows from one person count once. Below three, return null, not zero. This applies to friend_rating_avg and raises get_friend_course_activity's network_rating_avg floor from two to three. Apply permissions and blocks before attribution, counts and averages. The member's own state and unrelated course counts remain unchanged. SQL remains held for the sequencing evidence above.

## Older builds and retirement

Clarification to report 7: three functions have live app invocation paths, one has a dormant hook containing an RPC call (get_friend_course_activity), and ten have no direct app/edge call site. Eleven therefore have no live app invocation path, not ten. get_friend_played_recommendations nevertheless has known current inner database callers. No direct browser call is not a drop authorization.

| Function among the ten without direct app/edge call sites | Oldest active build calling it |
|---|---|
| get_friend_played_recommendations | Unknown; known inner database calls also prevent dropping |
| get_explore_recommendations | Unknown |
| get_explore_feed_v2 | Unknown |
| get_watch_mixed_grid | Unknown |
| get_watch_shorts | Unknown |
| get_watch_most_loved_this_week | Unknown |
| get_watch_of_the_week | Unknown |
| get_user_course_anchored_content | Unknown |
| get_user_top100_intent | Unknown |
| get_top100_season_stats | Unknown |

Evidence: analyticsEvents.ts writes a build field on its analytics_events envelope; errorTracking.ts records builds on errors. Neither is an RPC-by-build usage inventory. buildFreshness.ts prompts on resume, allows dismissal, and never silently reloads: not an enforced minimum supported version. Visitor event schemas expose no RPC/build inventory; event-types returned no custom names for 19 December 2026 08:59:36 UTC through 26 December 2026 08:59:36 UTC. This does not establish no visits, no old clients or no RPC usage. Live analytics_events rows were not queried: Ben runs all live SQL.

Recommended retirement condition, separately for each function: remove/replace all current database and cron dependencies, identify the last supported build requiring it from a release-to-call-site inventory, then enforce a minimum supported build excluding it with an update path before affected requests. A calendar date or zero observed calls alone cannot exclude dormant clients. If using telemetry instead, first establish reliable function-plus-build request coverage (including requests with no build id) and agree a bounded support policy. Missing telemetry is not zero use. Until compatibility is established, keep the repaired authenticated-only functions, not PUBLIC grants.

## Typing and outstanding work

Fresh exact-name search found clear_typing_indicator, cleanup_stale_typing_indicators and set_typing_indicator only in generated types, not runtime app/edge consumers. This is not drop execution confirmation; Ben's prior empty-table/dependency evidence governs the order.

Statement 5 → nightly switch/test/deploy → statement 6 remains outstanding. View filter secondary. Hardcoded onboarding-nudge-sequence secret, report-only missing objects, separate aggregate-limit bug, non-urgent anon grants and dead open-to-play endpoint/matrix cleanup unchanged.

Last reported full-suite baseline: 16,829 tests / 1,246 files / 0 failed. Documentation-only request; no test delta.