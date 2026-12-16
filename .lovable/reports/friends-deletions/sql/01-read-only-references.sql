-- Read-only. For Ben to run by hand. Nothing here changes data.
-- What in the database still refers to whs_friend_leaderboard_snapshots and friend_rivalry.
-- No function body is printed: names only.

-- R1. Functions whose body names either table.
select t.tbl as store, p.proname, pg_get_function_identity_arguments(p.oid) as args
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  cross join (values ('whs_friend_leaderboard_snapshots'), ('friend_rivalry')) as t(tbl)
 where n.nspname not in ('pg_catalog', 'information_schema')
   and p.prokind in ('f', 'p')
   and p.prosrc ilike '%' || t.tbl || '%'
 order by 1, 2;

-- R2. Views and materialised views that read either table.
select t.tbl as store, c.relkind, n.nspname, c.relname
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  cross join (values ('whs_friend_leaderboard_snapshots'), ('friend_rivalry')) as t(tbl)
 where c.relkind in ('v', 'm')
   and n.nspname not in ('pg_catalog', 'information_schema')
   and pg_get_viewdef(c.oid) ilike '%' || t.tbl || '%'
 order by 1, 4;

-- R3. Triggers on either table, and triggers elsewhere whose function names either table.
select c.relname as on_table, tg.tgname, p.proname as runs
  from pg_trigger tg
  join pg_class c on c.oid = tg.tgrelid
  join pg_proc p on p.oid = tg.tgfoid
 where not tg.tgisinternal
   and (c.relname in ('whs_friend_leaderboard_snapshots', 'friend_rivalry')
        or p.prosrc ilike '%whs_friend_leaderboard_snapshots%'
        or p.prosrc ilike '%friend_rivalry%')
 order by 1, 2;

-- R4. Foreign keys pointing at, or out of, either table.
select conrelid::regclass as from_table, confrelid::regclass as to_table, conname
  from pg_constraint
 where contype = 'f'
   and (conrelid::regclass::text in ('whs_friend_leaderboard_snapshots', 'friend_rivalry')
        or confrelid::regclass::text in ('whs_friend_leaderboard_snapshots', 'friend_rivalry'))
 order by 1, 2;

-- R5. Access rules on either table.
select tablename, policyname, cmd, roles
  from pg_policies
 where tablename in ('whs_friend_leaderboard_snapshots', 'friend_rivalry')
 order by 1, 2;

-- R6. Scheduled jobs that name either table, the snapshot job or the refresh job.
select jobid, jobname, schedule, active
  from cron.job
 where command ~* '(whs_friend_leaderboard_snapshots|friend_rivalry|snapshot-friend-leaderboard|friend-content-recompute)'
 order by jobname;

-- R7. Rows held now, and the newest snapshot date.
select 'whs_friend_leaderboard_snapshots' as store, count(*) as rows from whs_friend_leaderboard_snapshots
union all select 'friend_rivalry', count(*) from friend_rivalry
union all select 'whs_invites (kept)', count(*) from whs_invites;
