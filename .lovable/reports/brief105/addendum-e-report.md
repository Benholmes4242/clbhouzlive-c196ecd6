# Brief 105 addendum E — report

## AA (built)
- One exported `scoring` (= `isFullEighteen(r) && r.gross_score != null`) in `rounds/useProfileRounds.ts`.
- Deleted the copies in `roundsTab101Rules.ts:23` and `roundsDerivations.ts:14`; both import it.
- `courseStats` now counts `scoring` rows, so Where you play rows, bars, % and title share the head/average population.
- Sweep: a third inline copy existed in `ProfileRoundsTab.tsx:120` (Lowest-first log ordering, `isFullEighteen(r) && r.gross_score != null`) — replaced with `scoring`. No other definition of the predicate exists. `ProfileHero.tsx:169` inlines the `isFullEighteen` test itself (not `scoring`) — reported, not changed (outside the tab; needs a ruling).
- Side effect to know: the "by course, most played first" log order ranks courses by `courseStats`, so it now ranks by scored full-18 count too.

## AE (built, rides along — final shards had to rerun anyway after AA)
- No scored full 18 in the selected period: Average/Best/Vs handicap tiles and the year chart are hidden. Head, nine-hole line, year chips and full log stay. No new copy or component.

## AC/AD — where `whs_joined` comes from
`whs_joined` is not a database column. The client sets it in `fetchProfileRounds`:
`whs_joined = is_nine_hole != null || total_holes != null`.
Per `docs/sql/2026-09-23-get-profile-rounds.sql` (verify against live `pg_get_functiondef` first — the README warns this folder has been stale), `get_profile_rounds` reads `gam_round_stats g LEFT JOIN whs_scores s ON s.id = g.whs_score_id`, and `is_nine_hole`/`total_holes` come from `s`. Both are NOT NULL on `whs_scores`, and the function is SECURITY DEFINER, so row-level security cannot hide the join.
Plain terms: a round fails `whs_joined` only when its `gam_round_stats` row has no matching `whs_scores` row — a null `whs_score_id`, or a score deleted/replaced upstream (e.g. re-sync with a new id) while the stats row survived. Yes, a member can have such rows: they appear in the log as "Not a full 18" and count nowhere else. Size unknown until Ben runs the query.
Because both columns are NOT NULL in `whs_scores`, the "total_holes null" bucket can only arise from non-joined rows; it is reported separately anyway.

## Query for Ben (read-only; nothing was run)
```sql
with r as (
  select g.user_id, g.whs_score_id, g.gross_score,
         s.id is not null as whs_joined, s.is_nine_hole, s.total_holes
  from public.gam_round_stats g
  left join public.whs_scores s on s.id = g.whs_score_id
), b as (
  select user_id, case
    when not whs_joined then '5 not whs_joined'
    when total_holes is null then '4 total_holes null'
    when (is_nine_hole and total_holes <> 9) or (not is_nine_hole and total_holes = 9) then '2 nine flag vs total_holes mismatch'
    when total_holes not in (9, 18) then '3 total_holes neither 9 nor 18'
    when total_holes = 18 and not is_nine_hole and gross_score is null then '1 unscored full 18'
    else null end as reason
  from r
)
select reason, count(*) as rows, count(distinct user_id) as members
from b where reason is not null group by reason order by reason;
```
Buckets are exclusive in the order shown (first match wins), so totals add up. Add `select count(*), count(distinct user_id) from public.gam_round_stats;` for scale.
