-- 04-podium-and-history-readers-read-only.sql   READ-ONLY. Changes nothing.

-- P1. How many podium rows exist, and how many name a member at all.
select count(*) as podium_rows,
       count(*) filter (where first_place_user_id is not null
                           or second_place_user_id is not null
                           or third_place_user_id is not null) as rows_naming_a_member
from public.season_podium_archive;

-- P2. Does deleting an account delete the profile row? ('c' = cascade, 'a' = no action, no row = no link)
select conname, confdeltype as on_delete
from pg_constraint
where contype = 'f' and conrelid = 'public.user_profiles'::regclass
  and confrelid = 'auth.users'::regclass;

-- P3. Profiles the app has marked deleted that still exist, and whether their account is gone.
select count(*) as deleted_profiles_still_present,
       count(*) filter (where not exists (select 1 from auth.users u where u.id = p.id)) as of_which_account_gone
from public.user_profiles p
where p.deleted_at is not null;

-- P4. Podium rows naming a member whose profile is marked deleted.
select count(*) as podium_rows_naming_a_deleted_member
from public.season_podium_archive a
where exists (select 1 from public.user_profiles p
              where p.deleted_at is not null
                and p.id in (a.first_place_user_id, a.second_place_user_id, a.third_place_user_id));

-- H1. Everything in the database that reads the crown history table.
select n.nspname, p.proname
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prosrc ilike '%gam_legend_pulse_events%'
order by 1, 2;

select schemaname, viewname from pg_views where definition ilike '%gam_legend_pulse_events%'
union all
select schemaname, matviewname from pg_matviews where definition ilike '%gam_legend_pulse_events%';

-- H2. The live body of the rule that writes the history row.
select pg_get_functiondef('public.gam_emit_legend_pulse_event()'::regprocedure);

-- H3. The kinds the history table actually holds.
select kind, count(*) from public.gam_legend_pulse_events group by 1 order by 2 desc;
