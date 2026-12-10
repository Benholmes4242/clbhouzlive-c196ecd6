# Nine-hole aggregation audit — investigation report (no code changed)

Ran: file reads and ripgrep over src/, supabase/ and docs/ only. No SQL, no queries, no tests (nothing changed).

## Blocker: the live server definitions are not in the repo
The course-detail figures come from RPCs whose current bodies exist only in the database:
`get_course_stats_detail` (header ROUNDS, TheVerdict "+x over par, on average", HowItPlays, You tab field figure),
`get_course_stats_batch` (club/business pages, clubFormat difficulty), `get_course_record_holders`, `get_hero_course_fact`,
`get_course_hole_ranks`, `get_stat_browse_courses`/`_facets`, `get_top_ten_chart`, `explore_courses_by_rating`, and the
gam_* tables they may read (`gam_round_stats`, `gam_member_unit_bests`, `gam_course_legends`). None has a CREATE in
supabase/migrations or docs/sql. Under the never-run-SQL rule I cannot read pg_get_functiondef, so items 1 and 3 cannot
be answered for these from here. Proposed read-only dump for Ben (SELECT on the catalogue only):

    SELECT p.proname, pg_get_functiondef(p.oid)
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND pg_get_functiondef(p.oid) ILIKE '%whs_score%'
      AND p.prokind = 'f';

plus `SELECT matviewname, definition FROM pg_matviews WHERE schemaname='public';`

## 1. What the repo does show
| Surface | Source | Nine-hole rounds |
|---|---|---|
| How it defends par (DefendsPar.tsx) | `get_course_hole_analysis` (last repo version 20260624211559) | Per-hole: **included correctly** — each hole averages only `whs_score_holes` rows with `played = true`, and returns its own `rounds` per hole. Caption: **included** — `total_rounds` = distinct scores with ≥1 played hole, so a nine-hole round counts as a whole round. |
| Header ROUNDS, "Best of N rounds", verdict band | `get_course_stats_detail.rounds_tracked` / `avg_over_par` | Unknown (live-only). |
| Club pages, clubFormat weighted average and hardest/easiest | `get_course_stats_batch.avg_over_par` × `rounds_tracked` | Unknown (live-only); inherits whatever the RPC does. |
| You tab field comparison (youDerivations.ts:217) | per-hole `avg_gross - par` from hole analysis | Per-hole, played holes only — correct. |
| Client round lists (lastFive, roundsTab101Rules, api.ts) | whs_scores direct | Explicitly flagged/excluded via `is_nine_hole \|\| total_holes === 9`. |

The repo version of `get_course_hole_analysis` may itself be stale against live.

## 2. Etchinghill 16 vs 25
The 25 is `get_course_hole_analysis.total_rounds`: every round with at least one played hole, nine-hole rounds included. The 16 comes from `get_course_stats_detail.rounds_tracked` (header and HeroCourseRecord "Best of"). Your figures (25 − 8 nine-hole = 17, not 16) do not reconcile exactly, so the stats RPC also drops at least one more round by some other rule (no hole-by-hole detail, a mapping-confidence filter, or a dedupe). Its definition is needed to name it.

## 3. "+x over par, on average"
TheVerdict reads `get_course_stats_detail.avg_over_par`; the client does no par arithmetic. Whether nine-hole grosses are compared with an eighteen-hole par is decided inside that RPC, which I cannot read. If they are, a nine-hole gross of ~45 against par 70–72 counts as about −25, which would *lower* the average rather than raise it. The size of the effect on the 34 courses needs the definition and a per-course count.

## D. Admin unmatched lists
Two lists exist. `CourseMatchingPage.fetchQueue` reads `whs_to_golf_course_map` where `golf_course_id IS NULL`, with no `match_method` filter, so the two `not_a_venue` rows (2725, 2726) show there. `useUnmatchedCourses` (Inbox) reads `whs_unmatched_courses` by status and does not consult the map. The fix is a client filter `.neq('match_method','not_a_venue')` on the first list, and the same filter (by id lookup) on the Inbox if those two rows appear there.

## E. create_new_course_suggested with a course attached
I can't count them without a query. Code branching: no client surface branches on `match_method` for behaviour. CourseMatchingPage uses it only for a label/tone pill, and every list gates on `golf_course_id IS NULL`. The mapping orchestrator and echo functions write it. So West Kent's 60 rounds are treated as mapped everywhere the client can see. Server RPCs filter by `golf_course_id` + `reviewed_at`/`match_confidence >= 0.70` in hole analysis. A row with low confidence and no `reviewed_at` would be dropped there, which is worth checking for West Kent.
