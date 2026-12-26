# Report 7 — the fourteen functions that read user_course_activity (26 Dec 2026)

Report only. No app code changed, no SQL written or run, nothing deployed. No function body is stored in this file.

## 1. Does the app ever pass an id other than the caller's own?

No. Every live call passes the signed-in member's own id (`user?.id` from the session). Ten of the fourteen have no call from the app or any edge function at all.

| Function | App caller | Id passed | Reads other members? |
|---|---|---|---|
| get_explore_hero | `useExploreHero.ts:33` ← `CoursesPageHero.tsx:66` | own (`user?.id`) | Only through its inner call to get_friend_played_recommendations (one row) |
| get_watch_shorts_v2 | `useHubQuickClips.ts:13` ← `HubClipsRow.tsx:187`; `useWatchClips.ts:32` ← `WatchFeed.tsx:236` ← `ExploreMagazine` ← `AmateurPage.tsx:116` | own | Posts only; like/follow/friend flags computed for the supplied id |
| get_watch_mixed_grid_v2 | `useHubMixedGrid.ts:31` ← `HubMixedGrid.tsx:66` | own | Posts only; same flags |
| get_friend_course_activity | `useFriendCourseActivity.ts:37` — the hook is never invoked (only its type is imported by `LoopCard.tsx:35`) | none live | Yes: friends' names, photos, played courses, ratings |
| get_friend_played_recommendations | none direct; called inside get_explore_hero and get_explore_recommendations | own, via hero | Yes: friends' names, 90-day play history, ratings |
| get_explore_recommendations | none | — | Via the two above |
| get_explore_feed_v2 | none (comments only) | — | Posts and flags |
| get_watch_mixed_grid | none (comment only) | — | Posts and flags |
| get_watch_shorts | none (comments only) | — | Posts and flags |
| get_watch_most_loved_this_week | none | — | Subject's played courses and follows shape output |
| get_watch_of_the_week | none | — | Same |
| get_user_course_anchored_content | none | — | Subject's played and shortlisted courses |
| get_user_top100_intent | none | — | Subject only |
| get_top100_season_stats | none | — | Subject only |

No edge function names any of the fourteen. No existing test names them.

## 2. The two friend functions: what gates the read today

Nothing gates it except membership of the subject's connection set.

- get_friend_course_activity builds the set itself: accepted friends in either direction plus everyone the subject follows one-way.
- get_friend_played_recommendations takes the set from `_get_user_friend_set`.
- Neither calls `can_view_played_courses`, checks a private profile, or checks blocks.
- So a one-way follow is enough to be shown a member's played courses by name, whatever that member's played-course setting.
- Names are shown from a count of one. The network rating in get_friend_course_activity needs two ratings; friend_rating_avg in get_friend_played_recommendations has no minimum, so one friend's rating is shown as-is.

These need two things, not one: the subject taken from the session, and each friend filtered by `can_view_played_courses(friend, caller)` (and blocks) before their name, play or rating counts.

## 3. A second supplied id the brief did not name

Five functions (get_explore_feed_v2, get_watch_mixed_grid, get_watch_mixed_grid_v2, get_watch_shorts, get_watch_shorts_v2) also take `p_viewer_actor_type` and `p_viewer_actor_id`, unchecked, and compute is_liked_by_me from them. Fixing only p_user_id leaves any personal or business actor's likes readable. The app never passes either parameter today. Recommended: a personal actor is always the caller; a business actor is honoured only when the caller is on that business's team.

## 4. Fix shape, by group

- A. Subject only (derive from session, keep the parameter, refuse a different id, treat null as the caller): get_explore_hero, get_explore_recommendations, get_user_top100_intent, get_top100_season_stats, get_user_course_anchored_content, get_watch_most_loved_this_week, get_watch_of_the_week.
- B. Subject plus actor check (section 3): get_explore_feed_v2, get_watch_mixed_grid, get_watch_mixed_grid_v2, get_watch_shorts, get_watch_shorts_v2.
- C. Subject plus per-friend visibility: get_friend_course_activity, get_friend_played_recommendations.

Inner calls (hero → friend recommendations; recommendations → hero and friend recommendations) keep working: the session id is the same all the way down and the owner keeps execute after the revokes.

Ten have no caller. Dropping them is smaller than repairing them, but published app builds may still call the older ones (get_watch_shorts, get_watch_mixed_grid, get_explore_feed_v2 are the predecessors of live reads), so repair is the safe default and a drop is Ben's decision.

## 5. Should any stay reachable by anon?

None. Guests are not the anon role: a guest browses on an anonymous sign-in (`guestSession.ts:66`), which is the authenticated role with its own id. Every hook that calls these is disabled until an id exists. So "auth.uid() is not null" plus a grant to authenticated only keeps guest browsing working, with the guest's own id. No separate no-id guest version is needed.

## 6. Before any statement is written

- The scheduled-job and function-dependency check for the fourteen names (statement 11, chat). A job or database function calling one with no session would be refused after the fix.
- Ben's word on: refuse versus silently ignore a mismatched id; the business-actor rule; repair or drop the ten uncalled; the friend visibility rule (follow-only connections included or not).

## 7. Unchanged

View fix secondary. Statement 5 → nightly switch → statement 6. Typing drop (the three names have no caller, reported in report-6). onboarding-nudge-sequence hardcoded secret. Missing-object list. get_friend_rounds_since_last_visit limit bug. anon grants on course_ratings and gam_round_stats.
