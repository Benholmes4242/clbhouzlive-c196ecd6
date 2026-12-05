# Addendum 5 — reader audit before any change (stop point four)

Status: STOPPED before code. Nothing written, deployed or run. No SQL.

## Precondition check
- Generated types show `released_at` on `whs_sync_queue` and `claim_whs_release_batch` only. `public.whs_scores` has NO `released_at` yet, so Ben's DDL (column + trigger guards + `released_at = created_at` backfill) has not reached this database. Per the addendum, no writer or reader change ships until Ben confirms that backfill ran.
- Writers waiting on that column: the nightly worker (insert with null), `connect-whs` and `sync-whs-one` (insert with `now()`), and the release job's `UPDATE ... SET released_at = now()`.

## Direct `whs_scores` readers in app code
| Reader | Surface | Class | Proposed |
|---|---|---|---|
| `src/hooks/feed/usePostRounds.ts:260` | feed round cards, by score ids from posts | Social | filter `released_at is not null` |
| `src/lib/whs/api.ts:925` `fetchFriendFeaturedRound` | friend featured round | Social | filter |
| `src/hooks/profile/useMemberFirstRoundYear.ts:22` | profile "since" year, any member | Mixed (own and visitor) | ruling needed: filter only when viewer ≠ owner? |
| `CourseMatchingPage.tsx`, `useHolePhotoQueue.ts` | admin | Out of scope | none |
| edge functions (sync, evaluator, insights, share card, delete, weather, backfill) | writers/own/admin | Own or pipeline | none; evaluator/share card run after release via the trigger |

## Server readers named by the addendum — definitions not in the repo
No migration defines: `get_suggested_feed_v3`, `get_board_page`, `get_board_course_players`, `get_board_facets`, `get_competition_boards`, `get_personal_bests`, `get_course_net_board`, `board_qualifies`, standout rounds, compare sheet. `get_board_courses` and `get_course_leaderboard` exist only in old migrations that may not match production.
Migrations also show these reading `whs_scores` (live versions unverified): `get_friend_leaderboard`, `count_shared_rounds_batch`, `get_week_in_golf`, `get_rival_crowns`, `get_under_threat`, `get_course_hole_analysis`, `get_course_meta`, `get_courses_by_round_volume`, `get_notable_difficult_courses`, `get_notable_friendly_courses`, `get_my_course_scoring_breakdown`, `get_stroke_index_verdict`, `get_share_prompt_candidates`, `refresh_discover_feats`, `refresh_eagle_leaders`, `refresh_hardest_holes_cache`, `refresh_hero_stories`, `refresh_latest_records_cache`, `refresh_legendary_leaders`, `refresh_toughest_courses_cache`, views `whs_friend_course_bests`, `whs_friend_window_rankings`.
These can't be classified own versus social from here, and the no-SQL rule stops me pulling them.

## Needed from Ben
1. Confirmation that the `whs_scores` DDL and backfill ran.
2. Deployed definitions of the server readers above (as for Addendum 5's trigger export).
3. Ruling on `useMemberFirstRoundYear` for visitors.
4. Still open from the preflight: rate-course prompts only fire 08:00–20:59 local, so rounds released at 07:00 would never get one.
