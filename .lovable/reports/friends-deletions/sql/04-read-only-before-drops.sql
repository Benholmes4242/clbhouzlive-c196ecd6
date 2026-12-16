-- Read-only. For Ben to run by hand. Nothing here changes data.
-- Guard: any definition containing a key literal comes back as WITHHELD, never printed.

-- P1. (Item 2) Everything in the database that names the four recompute functions.
--     Run this BEFORE the trigger is dropped.
select 'function' as kind, p.proname as name, f.fn as names
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  cross join (values ('notify_friend_content_recompute'), ('compute_friend_rivalries'),
                     ('compute_friend_featured_round'), ('find_users_featuring_poster')) as f(fn)
 where n.nspname not in ('pg_catalog', 'information_schema')
   and p.proname <> f.fn
   and p.prosrc ilike '%' || f.fn || '%'
union all
select 'trigger on ' || c.relname, tg.tgname, p.proname
  from pg_trigger tg
  join pg_class c on c.oid = tg.tgrelid
  join pg_proc p on p.oid = tg.tgfoid
 where not tg.tgisinternal
   and p.proname in ('notify_friend_content_recompute', 'compute_friend_rivalries',
                     'compute_friend_featured_round', 'find_users_featuring_poster')
union all
select 'scheduled job', j.jobname, j.schedule
  from cron.job j
 where j.command ~* '(notify_friend_content_recompute|compute_friend_rivalries|compute_friend_featured_round|find_users_featuring_poster|friend-content-recompute)'
 order by 1, 2;

-- P2. (Item 4) Rival overrides that can no longer resolve.
select count(*) as overrides,
       count(*) filter (where o.rival_friend_row_id is not null
                          and not exists (select 1 from whs_friends f where f.id = o.rival_friend_row_id))
         as friend_row_gone,
       count(*) filter (where o.rival_user_id is not null
                          and not exists (select 1 from user_profiles up where up.id = o.rival_user_id))
         as rival_account_gone,
       count(*) filter (where o.rival_user_id is not null
                          and exists (select 1 from user_profiles up where up.id = o.rival_user_id)
                          and not exists (select 1 from whs_friend_matches m
                                           where m.owner_user_id = o.user_id
                                             and m.friend_user_id = o.rival_user_id))
         as rival_no_longer_a_friend,
       count(*) filter (where o.rival_user_id is null and o.rival_friend_row_id is null)
         as points_at_nothing
  from user_rival_overrides o;

-- P3. (Item 5) Every function, view and trigger function that names any of the three columns.
select 'function' as kind, n.nspname, p.proname as name, pg_get_function_identity_arguments(p.oid) as args, c.col
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  cross join (values ('friend_gender'), ('friend_thumbnail_url'), ('friend_privacy_mode')) as c(col)
 where n.nspname not in ('pg_catalog', 'information_schema')
   and p.prosrc ilike '%' || c.col || '%'
union all
select case v.relkind when 'm' then 'materialised view' else 'view' end, n.nspname, v.relname, '', c.col
  from pg_class v
  join pg_namespace n on n.oid = v.relnamespace
  cross join (values ('friend_gender'), ('friend_thumbnail_url'), ('friend_privacy_mode')) as c(col)
 where v.relkind in ('v', 'm')
   and n.nspname not in ('pg_catalog', 'information_schema')
   and pg_get_viewdef(v.oid) ilike '%' || c.col || '%'
 order by 1, 3, 5;

-- P4. (Item 5) Anything else hanging off the three columns: indexes, constraints, access rules, generated columns.
select 'index' as kind, indexname as name, indexdef as detail
  from pg_indexes
 where tablename = 'whs_friends' and indexdef ~* '(friend_gender|friend_thumbnail_url|friend_privacy_mode)'
union all
select 'constraint', conname, pg_get_constraintdef(oid)
  from pg_constraint
 where conrelid = 'public.whs_friends'::regclass
   and pg_get_constraintdef(oid) ~* '(friend_gender|friend_thumbnail_url|friend_privacy_mode)'
union all
select 'access rule', policyname, coalesce(qual, '') || ' ' || coalesce(with_check, '')
  from pg_policies
 where coalesce(qual, '') || coalesce(with_check, '') ~* '(friend_gender|friend_thumbnail_url|friend_privacy_mode)';

-- P5. (Item 5) What depends on the view, and how it is set up, so a rewrite can restore it exactly.
select 'depends on view' as what, dc.relname as detail
  from pg_depend d
  join pg_rewrite r on r.oid = d.objid
  join pg_class dc on dc.oid = r.ev_class
 where d.refobjid = 'public.whs_friend_matches'::regclass and dc.oid <> 'public.whs_friend_matches'::regclass
 group by dc.relname
union all
select 'view options', coalesce(array_to_string(reloptions, ', '), '(none)')
  from pg_class where oid = 'public.whs_friend_matches'::regclass
union all
select 'view owner', pg_get_userbyid(relowner)
  from pg_class where oid = 'public.whs_friend_matches'::regclass
union all
select 'view grant', grantee || ': ' || string_agg(privilege_type, ', ' order by privilege_type)
  from information_schema.role_table_grants
 where table_schema = 'public' and table_name = 'whs_friend_matches'
 group by grantee
union all
select 'function grant', routine_name || ' -> ' || grantee
  from information_schema.role_routine_grants
 where routine_schema = 'public' and routine_name in ('get_friend_leaderboard', 'refresh_discover_feats');

-- P6. (Item 5) The definitions the rewrite has to start from. Paste these back.
select 'view whs_friend_matches' as object,
       case when pg_get_viewdef('public.whs_friend_matches'::regclass) ~ 'eyJ[A-Za-z0-9_-]{10,}'
            then 'WITHHELD - CONTAINS A KEY LITERAL'
            else pg_get_viewdef('public.whs_friend_matches'::regclass) end as definition
union all
select 'function ' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')',
       case when pg_get_functiondef(p.oid) ~ 'eyJ[A-Za-z0-9_-]{10,}'
            then 'WITHHELD - CONTAINS A KEY LITERAL'
            else pg_get_functiondef(p.oid) end
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prokind = 'f'
   and (p.proname = 'get_friend_leaderboard'
        or p.prosrc ~* '(friend_gender|friend_thumbnail_url|friend_privacy_mode)');
