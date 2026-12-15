-- England Golf friend data: read-only statements (15 Dec 2026).
-- Nothing here changes anything. Run each, keep each result.
-- "Connected member" throughout: a whs_connections row with the same passport id and deleted_at is null.

-- C1. Every column anywhere whose name suggests a friend or passport key.
select table_schema, table_name, column_name, data_type
from information_schema.columns
where table_schema not in ('pg_catalog','information_schema')
  and column_name ~* '(friend|passport|invitee|rival|membership_number)'
order by 1,2,3;

-- C2. Every matview, and every view/matview/function whose body mentions the friend stores.
select schemaname, matviewname from pg_matviews;

select c.relkind, n.nspname, c.relname
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where c.relkind in ('v','m') and pg_get_viewdef(c.oid) ~* 'whs_friend';

select n.nspname, p.proname
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prosrc ~* '(whs_friends|whs_friend_matches|whs_friend_handicap_snapshots|whs_friend_leaderboard_snapshots|friend_passport_id)';

-- C3. Triggers on the friend stores (finds history and audit writers, and anything that fires on delete).
select event_object_table, trigger_name, action_timing, event_manipulation, action_statement
from information_schema.triggers
where event_object_table in ('whs_friends','whs_friend_handicap_snapshots','whs_friend_leaderboard_snapshots',
                             'friend_rivalry','whs_invites','whs_ai_insights','whs_connections');

-- C4. JSON columns that could carry friend names (caches).
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public' and data_type in ('jsonb','json')
  and table_name ~* '(cache|insight|whs|friend|rival|leaderboard|snapshot)';

-- C5. Row counts, total and non-member, per store.
with m as (select distinct passport_id from whs_connections where deleted_at is null)
select 'whs_friends' t, count(*) total,
       count(*) filter (where m.passport_id is null) non_member_rows,
       count(distinct f.friend_passport_id) filter (where m.passport_id is null) non_member_people
from whs_friends f left join m on m.passport_id = f.friend_passport_id
union all
select 'whs_friend_handicap_snapshots', count(*), count(*) filter (where m.passport_id is null),
       count(distinct s.friend_passport_id) filter (where m.passport_id is null)
from whs_friend_handicap_snapshots s left join m on m.passport_id = s.friend_passport_id
union all
select 'whs_friend_leaderboard_snapshots', count(*), count(*) filter (where m.passport_id is null),
       count(distinct f.friend_passport_id) filter (where m.passport_id is null)
from whs_friend_leaderboard_snapshots s
left join whs_friends f on f.id = s.friend_row_id left join m on m.passport_id = f.friend_passport_id
union all
select 'friend_rivalry (friend-row rivals)', count(*), count(*) filter (where m.passport_id is null),
       count(distinct f.friend_passport_id) filter (where m.passport_id is null)
from friend_rivalry r join whs_friends f on f.id = r.rival_friend_row_id
left join m on m.passport_id = f.friend_passport_id
union all
select 'whs_invites', count(*), count(*) filter (where m.passport_id is null),
       count(distinct i.invitee_passport_id) filter (where m.passport_id is null)
from whs_invites i left join m on m.passport_id = i.invitee_passport_id;

-- C6. Orphans: nightly rows whose friend row no longer exists; friends not seen recently.
select count(*) from whs_friend_leaderboard_snapshots s
where not exists (select 1 from whs_friends f where f.id = s.friend_row_id);

select count(*) filter (where last_seen_at < now() - interval '30 days') not_seen_30d, count(*) total
from whs_friends;

-- C7. Insight text rows.
select count(*) total, count(distinct connection_id) members,
       count(*) filter (where friend_narrative <> '') with_friend_text
from whs_ai_insights;

-- C8. England Golf's privacy flag: which values arrive, and how many golfers carry each.
--     Split by member / non-member, because the flag still matters for member friends after the deletes.
with m as (select distinct passport_id from whs_connections where deleted_at is null)
select f.friend_privacy_mode,
       (m.passport_id is not null) as is_connected_member,
       count(*) as rows,
       count(distinct f.friend_passport_id) as golfers
from whs_friends f left join m on m.passport_id = f.friend_passport_id
group by 1, 2 order by 1, 2;

-- C9. The definitions the repo does not hold. Needed before the server functions and columns are changed.
select pg_get_viewdef('public.whs_friend_matches'::regclass, true);
select p.proname, pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('log_friend_handicap_snapshot','get_friend_leaderboard','compute_friend_rivalries');

-- C10. How much gender and England Golf photo-link data is held today.
select count(*) total,
       count(friend_gender) with_gender,
       count(friend_thumbnail_url) with_photo_link
from whs_friends;
