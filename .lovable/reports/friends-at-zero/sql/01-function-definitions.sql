-- Read-only. For Ben to run by hand. Nothing here changes data.
-- Guard: a definition containing a key literal is withheld, never printed.
-- Paste the output into chat only; no function body goes into a committed file.

-- D1. Function definitions.
select p.proname,
       pg_get_function_identity_arguments(p.oid) as args,
       case when p.prosecdef then 'definer' else 'invoker' end as runs_as,
       case when pg_get_functiondef(p.oid) ~ 'eyJ[A-Za-z0-9_-]{10,}'
            then 'WITHHELD - CONTAINS A KEY LITERAL'
            else pg_get_functiondef(p.oid) end as definition
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.prokind = 'f'
   and p.proname in (
     -- the seven the audit could not see
     'whs_imported_counts',                    -- Friends figure on Manage handicap
     'get_my_handicap_friends_on_clbhouz',     -- first sign-in friends block
     'get_friend_hybrid_snapshot',             -- profile handicap tap
     'get_friend_leaderboard_rank_deltas',
     'get_friend_leaderboard_weekly_banner',
     'get_friend_recent_rounds',
     'compute_friend_rivalries',
     -- needed to answer how friend_rivalry can fill from scratch
     'compute_friend_featured_round',
     'find_users_featuring_poster',
     'notify_friend_content_recompute',
     'get_friend_leaderboard'                  -- live version, to compare with the repo copy
   )
 order by p.proname, args;

-- D2. The view the friends readers sit on.
select c.relname,
       case when pg_get_viewdef(c.oid) ~ 'eyJ[A-Za-z0-9_-]{10,}'
            then 'WITHHELD - CONTAINS A KEY LITERAL'
            else pg_get_viewdef(c.oid) end as definition
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relkind in ('v','m')
   and c.relname = 'whs_friend_matches';

-- D3. What can start a rivalry today.
select 'friend_rivalry' as store, count(*) from friend_rivalry
union all select 'friend_featured_round', count(*) from friend_featured_round
union all select 'user_rivals', count(*) from user_rivals
union all select 'user_rival_overrides', count(*) from user_rival_overrides;

-- D4. Triggers and schedules that call the rivalry or featured-round functions.
select event_object_table, trigger_name, action_timing, event_manipulation
  from information_schema.triggers
 where action_statement ~* '(friend_content_recompute|compute_friend_)';
select jobname, schedule, active
  from cron.job
 where command ~* '(friend-content-recompute|compute_friend_|snapshot-friend-leaderboard)';

-- D5. Is the five-in-a-row rival badge in the catalogue, and has anyone earned it.
select * from gam_badge_catalogue where to_jsonb(gam_badge_catalogue)::text ~* 'rival';
select count(*) as earned from gam_user_badges where to_jsonb(gam_user_badges)::text ~* 'rival_sweep_5';
