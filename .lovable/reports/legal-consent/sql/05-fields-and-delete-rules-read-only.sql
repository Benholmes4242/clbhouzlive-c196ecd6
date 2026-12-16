-- 05-fields-and-delete-rules-read-only.sql  READ ONLY. Changes nothing.
-- Non-object values are skipped rather than failing the statement.
-- Two gaps the code cannot close on its own:
--   (a) each round is stored with England Golf's whole response, so the full
--       field list is whatever England Golf sent, not what the code names;
--   (b) most delete rules between tables were set outside the project.

-- R1. Every field England Golf sends for a round (list-scores), and how many stored rounds carry it.
select k as field, count(*) as rounds
from public.whs_scores s, jsonb_object_keys(case when jsonb_typeof(s.raw_payload) = 'object' then s.raw_payload else '{}'::jsonb end) k
group by k order by k;

-- R2. Fields inside the nested parts of a round (course, tee marker, country).
select part, k as field, count(*) as rounds
from (
  select 'Course' as part, s.raw_payload -> 'Course' as j from public.whs_scores s
  union all select 'Marker', s.raw_payload -> 'Marker' from public.whs_scores s
  union all select 'Course.Country', s.raw_payload -> 'Course' -> 'Country' from public.whs_scores s
) p, jsonb_object_keys(case when jsonb_typeof(p.j) = 'object' then p.j else '{}'::jsonb end) k
group by part, k order by part, k;

-- R3. Top level of a stored scorecard response (score/{id}).
select k as field, count(*) as rounds
from public.whs_scores s, jsonb_object_keys(case when jsonb_typeof(s.raw_holes_payload) = 'object' then s.raw_holes_payload else '{}'::jsonb end) k
group by k order by k;

-- R4. Fields of the scorecard's Score part.
select k as field, count(*) as rounds
from public.whs_scores s, jsonb_object_keys(case when jsonb_typeof(s.raw_holes_payload -> 'Score') = 'object' then s.raw_holes_payload -> 'Score' else '{}'::jsonb end) k
group by k order by k;

-- R5. Fields of one hole, from the 200 most recent stored scorecards.
select k as field, count(*) as holes
from (
  select s.raw_holes_payload -> 'Score' -> 'Holes' as holes
  from public.whs_scores s
  where jsonb_typeof(s.raw_holes_payload -> 'Score' -> 'Holes') = 'array'
  order by s.play_date desc
  limit 200
) x, jsonb_array_elements(x.holes) h, jsonb_object_keys(case when jsonb_typeof(h) = 'object' then h else '{}'::jsonb end) k
group by k order by k;

-- R6. What the database itself does when a connection, a round, a course or an account row is deleted.
select c.conrelid::regclass  as table_holding_the_link,
       a.attname             as link_column,
       c.confrelid::regclass as points_at,
       case c.confdeltype
         when 'c' then 'deleted with it'
         when 'n' then 'link emptied, row kept'
         when 'd' then 'link reset to default, row kept'
         when 'r' then 'blocks the delete'
         when 'a' then 'blocks the delete'
       end                   as when_the_target_is_deleted
from pg_constraint c
join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
where c.contype = 'f'
  and (c.confrelid in ('public.whs_connections'::regclass, 'public.whs_scores'::regclass, 'public.whs_courses'::regclass)
       or (c.confrelid = 'auth.users'::regclass
           and c.conrelid::regclass::text ~ '(whs_|gam_|friend_|user_profiles|posts)'))
order by 3, 1, 2;

-- R7. Triggers that fire when a connection or a round is deleted (they can remove or rewrite other stores).
select tgrelid::regclass as on_table, tgname, pg_get_triggerdef(oid) as definition
from pg_trigger
where not tgisinternal
  and tgrelid in ('public.whs_connections'::regclass, 'public.whs_scores'::regclass)
  and (tgtype & 8) = 8
order by 1, 2;

-- R8. Rows that survive today for members who no longer have any connection row at all
--     (they used "Delete my handicap data", or the row was removed another way).
select 'gam_round_stats' as store, count(*) as rows_without_a_round
from public.gam_round_stats g
where g.whs_score_id is not null
  and not exists (select 1 from public.whs_scores s where s.id = g.whs_score_id)
union all
select 'posts (round posts)', count(*)
from public.posts p
where p.whs_score_id is not null
  and not exists (select 1 from public.whs_scores s where s.id = p.whs_score_id)
union all
select 'whs_connect_attempts', count(*)
from public.whs_connect_attempts t
where not exists (select 1 from public.whs_connections w where w.user_id = t.user_id)
union all
select 'whs_sync_queue', count(*)
from public.whs_sync_queue q
where not exists (select 1 from public.whs_connections w where w.id = q.connection_id);
