# Course-history consumer classification and typing cleanup

25 Dec 2026. Analysis only: no application code, live SQL, deployment or replacement view. This report supersedes report-5's recommendation to filter the shared view before auditing its dependent functions.

## Evidence boundary

Ben supplied sixteen live function dependencies, no dependent views, an empty typing table and no cron references to the three typing functions. The full live function/view definitions were not included. Repository migrations are historical evidence only, not a production classification. All sixteen are listed below; unresolved entries must not be inferred from their names. Complete live definitions, including overloads, are requested with key literals withheld.

## Provisional classification of all sixteen

Classification is by use of activity history, not by whether the output happens to rank posts. A function can rank public posts while consulting only one member's played-course set. Mixed functions belong in the cross-member group for risk review.

| Function | Historical evidence | Effect of an activity visibility filter; assessment pending live confirmation |
| --- | --- | --- |
| get_top100_season_stats | Named-member activity only | Hides that member's counts/dates from an unauthorized viewer. Intended for history; self stays visible. |
| get_user_passport | Mixed: named member plus friends' played courses | Own statistics and friends-courses-to-try differ in scope. Friend evidence should obey visibility; output needs field-level review. Ben previously reported this function dropped, but the new dependency list names it: live existence needs reconciling. |
| get_user_top100_intent | Mixed: named-member counts plus worldwide rank from activity grouped by user | A global rank would become relative to the histories the viewer can see. Do not silently retain a worldwide label with a viewer-dependent population. |
| get_friend_course_activity | Cross-member network: friends/following counts and names, plus self activity | Visible played counts/names should shrink when friends hide history. Ratings are separately sourced and need separate treatment, not assumed to be hidden with history. |
| get_friend_played_recommendations | Cross-member network: ranks courses by friends' play counts | Changes count, explanation and course order. Acceptable for an explicitly visible-network recommendation; not a fixed community popularity measure. |
| get_watch_most_loved_this_week | Named-member activity supplies a played-courses filter; likes/comments rank posts separately | In the saved version, ordinary mode does not aggregate members' histories. Played-courses mode changes if the named subject is unauthorized; self mode remains. Do not claim its general engagement ranking becomes viewer-dependent from this view alone. |
| get_explore_hero | Named-member direct activity; mixed through friend-recommendation branch | Own played/style signals remain for self; friends mood changes with permitted network evidence. Other shared ranking inputs come from separate sources. Audit branch by branch. |
| get_explore_recommendations | Named-member direct activity; mixed through friend-recommendation branch | Same distinction as hero. Saved worldwide wishlist/rating inputs are not activity-view aggregates. Do not assume all recommendation scores change. |
| get_watch_mixed_grid | No saved definition found | Unclassified; current body required. |
| get_user_course_anchored_content | Named-member activity selects courses; posts are counted/ranked within that set | History controls the anchor, not a cross-member played total. Self anchors remain; unauthorized named-member anchors should not reveal history. Post visibility remains a separate concern. |
| get_watch_mixed_grid_v2 | No saved definition found | Unclassified; current body required. |
| get_watch_of_the_week | Named-member played-course filter, independent post engagement ranking | Saved ordinary mode does not rank from cross-member activity. Played-courses mode follows authorized subject history. |
| get_watch_shorts_v2 | Named-member played-course CTE/filter in saved September definition | Personal affinity/candidates can change if reading another member; self history remains. Current score formula/body required before claiming exact output invariance. |
| get_explore_feed_v2 | No saved definition found | Unclassified; current body required. |
| get_watch_shorts | Latest located saved definition has no activity-view read | Conflicts with live dependency list; historical body is insufficient to classify production. |
| get_watch_course_videos | No saved definition found; current app invokes without subject id | Current caller suggests session-owned course selection, but a call signature does not prove internals. Unclassified pending body. |

Historical source locations: get_top100_season_stats (20251130064242); get_user_passport (20260421221913); get_user_top100_intent (20260116202608); get_friend_course_activity (20260421193843); get_friend_played_recommendations (20260421210252); get_watch_most_loved_this_week (20260422195345); get_explore_hero (20260531213930); get_explore_recommendations (20260608095722); get_user_course_anchored_content (20260625160125); get_watch_of_the_week (20260422180458); get_watch_shorts_v2 (20260906201526); get_watch_shorts (20260424161017). These are repository migration timestamps, never assertions of deployed version. No function body is copied here.

## Architecture comparison — recommendation held, provisional preference B

A is simpler and places one mandatory check on direct readers. It also changes every dependent definer function's activity input, including global ranks if the historical intent function still does that. A must not be chosen by assuming every consumer is a named-member read.

B separates internal joined activity from member-visible history. Move direct application reads behind guarded RPCs before revoking their view access; preserve response shapes, dates, pagination and counts. Revoke PUBLIC as well as explicit anon/authenticated access so inherited access cannot bypass that boundary. Verify effective privileges. Audit each of the sixteen definer functions: revoking view SELECT does not restrict a definer's returned data. Subject/history outputs must check the real caller; network evidence must obey member history choices; any retained aggregate requires an explicit approved privacy rule. B is not permission to expose raw activity indirectly or to preserve private contributions merely to keep a ranking fixed.

Provisional preference: B, because mixed field/branch behavior is already visible historically and a future direct view read should not inherit the bypass. Final choice waits for production classification, not a blanket change. Neither shape has been implemented or supplied as replacement SQL.

Geocoding remains an explicit consumer: use public/caller-permitted history by default, no extra privileged private-history path. Under B the service-role reader needs an explicit filtered read contract; its existing raw-view permission is not itself a privacy decision.

## FULL JOIN preservation and required checks

A final predicate is not inherently an inner join. The risk is testing a nullable branch-specific owner or moving a predicate into a branch/join incorrectly. Preserve the full existing join result first and evaluate permission against its canonical coalesced owner. B can retain the raw join result unchanged and apply the same owner check in guarded readers. Neither option may select ownership solely from the rated branch.

Required pre-release fixtures: rated-only, played-only, tour-only, ticked-only; all four overlapping for one member/course; combinations with null dates/flags; different members sharing a course; owner/public/friends/private/missing/deleted-owner cases; null viewer; accepted/non-accepted friendship. Compare authorized output tuples, duplicates, date precedence, aggregates and cursors against the unfiltered result. Explicitly measure global-rank and network-recommendation behavior separately. These checks have not run: the live view definition is still missing, so its canonical owner expression and date semantics cannot be certified.

## Typing cleanup: final source-name check passed

Exact search of src and supabase/functions for cleanup_stale_typing_indicators, clear_typing_indicator and set_typing_indicator returned no matches, including tests/generated source. Previous table and broadcast audit remains valid. This proves no repository caller, not absence of external/old clients or unreported database dependencies.

On Ben's empty-table and dependency evidence, proceed with his order: drop the three unused typing functions, drop typing_indicators WITHOUT CASCADE (removing its four policies), then drop user_is_conversation_participant. A dependency error is a stop, never permission for CASCADE. Verify functions/table are absent and msg_is_member/msg_mark_read remain present. No SQL has been run and statement 4 is not marked executed.

## Open items and checks

- Statement 5 still awaits Ben, then the nightly caller switch/test/deploy, then statement 6.
- The hardcoded secret in onboarding-nudge-sequence remains outstanding; no value recorded.
- Missing-object sweep remains report-only and incomplete without live dependency evidence.
- Aggregate LIMIT bug remains deferred to its own brief.
- Ben's anon arwdDxtm grants on course_ratings and gam_round_stats are logged, non-urgent, unchanged.
- Job 83 remains verified unscheduled. Dead open-to-play endpoint and matrix-test cleanup still await explicit approval.
- No tests changed/reran. Last completed suite: 16,829 tests / 1,246 files / 0 failed. No browser or live database check this turn.
