# Whole-day brief, 19 Dec 2026: statements for Ben

Nothing here has been run. Every statement is also pasted in chat in full; this
file is the copy of record only. No statement prints a secret, a vault entry's
content or a function definition that carries a key.

## V-1. The two sets, counted (read-only)

```sql
select
  (select count(*) from vault.secrets where name is null) as unnamed_entries,
  (select count(*) from vault.secrets where name is null
      and description like 'WHS credential for Clbhouz user %') as labelled_handicap_password,
  (select count(*) from vault.secrets where name is null
      and (description is null or description not like 'WHS credential for Clbhouz user %')) as unnamed_other,
  (select count(*) from public.whs_connections) as connections,
  (select count(*) from public.whs_connections where deleted_at is null) as live_connections,
  (select count(*) from public.whs_connections where vault_secret_id is not null) as connections_holding_an_entry,
  (select count(*) from public.whs_connections
    where deleted_at is null and vault_secret_id is null) as live_without_an_entry,
  (select count(*) from public.whs_connections
    where deleted_at is not null and vault_secret_id is not null) as disconnected_still_holding_one,
  (select count(*) from public.whs_connections c
    where c.vault_secret_id is not null
      and not exists (select 1 from vault.secrets s where s.id = c.vault_secret_id)) as pointing_at_a_missing_entry,
  (select count(*) from vault.secrets s
    where s.name is null
      and not exists (select 1 from public.whs_connections c where c.vault_secret_id = s.id)) as entries_nothing_refers_to,
  (select count(*) from public.whs_connections where deleted_at is not null) as disconnected_ever,
  (select count(*) from public.whs_connections where deleted_at >= '2026-12-16') as disconnected_since_16_dec;
```

## V-2. Every entry nothing refers to, and every member holding more than one (read-only)

Ids, dates and the member id from the entry's own label. Never the label itself
(it carries the England Golf passport number) and never the content.

```sql
with e as (
  select s.id, s.created_at,
         substring(s.description from 'Clbhouz user ([0-9a-f-]{36})') as member_id,
         exists (select 1 from public.whs_connections c where c.vault_secret_id = s.id) as in_use
  from vault.secrets s
  where s.name is null
), w as (
  select e.*,
         count(*) over (partition by e.member_id) as entries_for_member,
         round(extract(epoch from e.created_at
               - lag(e.created_at) over (partition by e.member_id order by e.created_at))) as seconds_after_previous
  from e
)
select w.id as vault_entry_id, w.created_at, w.in_use, w.member_id,
       (u.id is not null) as account_exists,
       case when c.id is null then 'no connection row'
            when c.deleted_at is null then 'connected'
            else 'disconnected' end as members_connection,
       c.created_at as connection_created_at, c.deleted_at as disconnected_at,
       w.entries_for_member, w.seconds_after_previous
from w
left join auth.users u on u.id::text = w.member_id
left join public.whs_connections c on c.user_id::text = w.member_id and c.provider = 'england_golf'
where not w.in_use or w.entries_for_member > 1
order by w.member_id nulls first, w.created_at;
```

## V-3. What the connect attempt said when each unreferenced entry was written (read-only)

```sql
select s.id as vault_entry_id, s.created_at as entry_written,
       a.created_at as attempt_started, a.outcome, a.error_code, a.eg_status,
       left(regexp_replace(coalesce(a.failure_reason, ''), '[0-9]{6,}', '#', 'g'), 160) as failure_reason
from vault.secrets s
left join lateral (
  select a.* from public.whs_connect_attempts a
  where a.user_id::text = substring(s.description from 'Clbhouz user ([0-9a-f-]{36})')
    and a.created_at between s.created_at - interval '2 minutes' and s.created_at + interval '5 seconds'
  order by a.created_at desc limit 1
) a on true
where s.name is null
  and not exists (select 1 from public.whs_connections c where c.vault_secret_id = s.id)
order by s.created_at;
```

## V-4. The three vault wrappers: who may call them, and their text (read-only, key guard)

```sql
select p.oid::regprocedure as wrapper, p.prosecdef as runs_as_owner, o.rolname as owner,
       has_function_privilege('service_role', p.oid, 'EXECUTE') as service_role_may_call,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_may_call,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_may_call,
       case when pg_get_functiondef(p.oid) ~ 'eyJ[A-Za-z0-9_-]{10,}'
            then 'WITHHELD - CONTAINS A KEY LITERAL'
            else pg_get_functiondef(p.oid) end as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_roles o on o.oid = p.proowner
where n.nspname = 'public'
  and p.proname in ('vault_create_secret', 'vault_delete_secret', 'vault_decrypt_secret', 'whs_vault_secret_exists')
order by 1;
```

## NF-1. Delete notify_friend_content_recompute (dry run as pasted; no undo, the function is gone)

```sql
do $$
declare
  v_dry_run boolean := true;
  v_n int; v_oid oid; v_trg int; v_fns int; v_jobs int; v_msg text;
begin
  select count(*), min(p.oid) into v_n, v_oid
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'notify_friend_content_recompute';
  if v_n <> 1 then
    v_msg := format('REFUSED: expected exactly one function of that name, found %s.', v_n);
    raise exception '%', v_msg;
  end if;

  select count(*) into v_trg from pg_trigger where tgfoid = v_oid;
  select count(*) into v_fns from pg_proc
   where oid <> v_oid and prosrc ilike '%notify_friend_content_recompute%';
  select count(*) into v_jobs from cron.job
   where command ilike '%notify_friend_content_recompute%'
      or command ilike '%friend-content-recompute%';
  if v_trg > 0 or v_fns > 0 or v_jobs > 0 then
    v_msg := format('REFUSED: %s triggers, %s other functions and %s jobs still name it.', v_trg, v_fns, v_jobs);
    raise exception '%', v_msg;
  end if;

  execute format('drop function %s', v_oid::regprocedure);

  if v_dry_run then
    raise exception '%', 'DRY RUN, nothing changed. The function would be dropped.';
  end if;
  raise notice '%', 'NF-1 DONE. Function dropped.';
end $$;
```

## MB-1. Both blurb callers send the internal secret (dry run as pasted)

Reads each function's own text, adds the header after the key it already sends
and puts the function back. It prints no definition. It refuses, changing
nothing in either function, unless each holds exactly one key and one request.

```sql
do $$
declare
  v_dry_run boolean := true;
  v_fn text; v_def text; v_new text; v_keys int; v_posts int; v_n int; v_msg text;
  v_pat constant text := '(eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+'')';
  v_add constant text := '\1, ''x-internal-secret'', (select decrypted_secret from vault.decrypted_secrets where name = ''INTERNAL_FN_SECRET'')';
begin
  if not exists (select 1 from vault.decrypted_secrets where name = 'INTERNAL_FN_SECRET') then
    raise exception '%', 'REFUSED: INTERNAL_FN_SECRET is not in the vault.';
  end if;

  foreach v_fn in array array['refresh_expired_course_mood_blurbs', 'trigger_watch_editorial_blurb_refresh'] loop
    select count(*), min(pg_get_functiondef(p.oid)) into v_n, v_def
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = v_fn;
    if v_n <> 1 then
      v_msg := format('REFUSED: expected exactly one %s, found %s.', v_fn, v_n);
      raise exception '%', v_msg;
    end if;
    if v_def ilike '%x-internal-secret%' then
      v_msg := format('REFUSED: %s already sends the internal secret.', v_fn);
      raise exception '%', v_msg;
    end if;
    select count(*) into v_keys from regexp_matches(v_def, v_pat, 'g');
    select count(*) into v_posts from regexp_matches(v_def, 'http_post', 'g');
    if v_keys <> 1 or v_posts <> 1 or v_def not ilike '%generate-course-mood-blurb%' then
      v_msg := format('REFUSED: %s holds %s keys and %s requests, expected one of each to the blurb function.', v_fn, v_keys, v_posts);
      raise exception '%', v_msg;
    end if;

    v_new := regexp_replace(v_def, v_pat, v_add);
    execute v_new;

    select count(*) into v_n
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = v_fn
       and p.prosrc ilike '%x-internal-secret%' and p.prosrc ilike '%INTERNAL_FN_SECRET%';
    if v_n <> 1 then
      v_msg := format('REFUSED: %s does not carry the header after the change.', v_fn);
      raise exception '%', v_msg;
    end if;
  end loop;

  if v_dry_run then
    raise exception '%', 'DRY RUN, nothing changed. Both functions would send the internal secret.';
  end if;
  raise notice '%', 'MB-1 DONE. Both functions send the internal secret.';
end $$;
```

## CCR-1. One question the app may ask about a club's claim (dry run as pasted)

Three screens today learn "this club has a claim under review" from the open
read. This answers that and nothing else, so the read can then be narrowed.
The function's text is in chat only.

## CRM-1. Review media policies, with the two corrections (dry run as pasted)

```sql
do $$
declare
  v_dry_run boolean := true;
  v_tourniquet text[] := array[]::text[];
  v_expected text[] := array['Users can create media for their own reviews',
    'Users can delete media from their own reviews',
    'crm_insert_own_unattached','crm_delete_own_unattached','crm_update_own'];
  p text; v_bad int; v_list text; v_msg text;
begin
  if not exists (select 1 from pg_policies where schemaname = 'public'
                   and tablename = 'course_review_media'
                   and policyname = 'Users can create media for their own reviews')
     or not exists (select 1 from pg_policies where schemaname = 'public'
                   and tablename = 'course_review_media'
                   and policyname = 'Users can delete media from their own reviews') then
    raise exception '%', 'REFUSED: the original pair is missing; the replacements lean on it.';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public'
                   and tablename = 'course_review_media'
                   and policyname = 'Anyone can view review media' and qual = 'true')
     or not exists (select 1 from pg_policies where schemaname = 'public'
                   and tablename = 'course_review_media'
                   and policyname = 'Users can view all course review media' and qual = 'true') then
    raise exception '%', 'REFUSED: the two open read policies are not both present as described.';
  end if;

  drop policy if exists "Users can insert their own pending media" on public.course_review_media;
  drop policy if exists "Users can delete their own pending media" on public.course_review_media;
  drop policy if exists "Users can update their own pending media" on public.course_review_media;
  foreach p in array v_tourniquet loop
    execute format('drop policy if exists %I on public.course_review_media', p);
  end loop;
  drop policy "Users can view all course review media" on public.course_review_media;

  create policy "crm_insert_own_unattached" on public.course_review_media
    for insert to authenticated
    with check (owner_user_id = auth.uid() and review_id is null);

  create policy "crm_delete_own_unattached" on public.course_review_media
    for delete to authenticated
    using (owner_user_id = auth.uid() and review_id is null);

  create policy "crm_update_own" on public.course_review_media
    for update to authenticated
    using (owner_user_id = auth.uid())
    with check (owner_user_id = auth.uid()
                and (review_id is null
                     or exists (select 1 from public.course_ratings r
                                 where r.id = course_review_media.review_id
                                   and r.user_id = auth.uid())));

  revoke insert, update, delete on public.course_review_media from anon;

  select string_agg(policyname, ', ') into v_list
    from pg_policies
   where schemaname = 'public' and tablename = 'course_review_media'
     and cmd <> 'SELECT' and policyname <> all (v_expected);
  if v_list is not null then
    v_msg := format('REFUSED: unexpected write policies remain: %s', v_list);
    raise exception '%', v_msg;
  end if;

  select count(*) into v_bad
    from pg_policies
   where schemaname = 'public' and tablename = 'course_review_media'
     and cmd <> 'SELECT'
     and coalesce(qual, '') || coalesce(with_check, '') not like '%auth.uid()%';
  if v_bad > 0 then
    v_msg := format('REFUSED: %s write policies carry no identity test.', v_bad);
    raise exception '%', v_msg;
  end if;

  select count(*) into v_bad
    from pg_policies
   where schemaname = 'public' and tablename = 'course_review_media' and cmd = 'SELECT';
  if v_bad <> 1 then
    v_msg := format('REFUSED: %s read policies remain, expected one.', v_bad);
    raise exception '%', v_msg;
  end if;

  if has_table_privilege('anon', 'public.course_review_media', 'insert')
     or has_table_privilege('anon', 'public.course_review_media', 'update')
     or has_table_privilege('anon', 'public.course_review_media', 'delete')
     or not has_table_privilege('anon', 'public.course_review_media', 'select') then
    raise exception '%', 'REFUSED: anon still holds a write privilege, or lost its read. If a write survives, it is held through PUBLIC.';
  end if;

  select string_agg(format('%s | %s | %s | %s | using %s | check %s',
           policyname, permissive, cmd, roles, coalesce(qual, '-'), coalesce(with_check, '-')),
           E'\n' order by cmd, policyname)
    into v_list
    from pg_policies
   where schemaname = 'public' and tablename = 'course_review_media';

  if v_dry_run then
    raise exception 'DRY RUN, nothing changed. %', E'\n' || v_list;
  end if;
  raise notice 'CRM-1 DONE. %', E'\n' || v_list;
end $$;
```

## AN-1. Analytics attribution across all three policies (dry run as pasted)

```sql
do $$
declare
  v_dry_run boolean := true;
  r record; v_n int := 0; v_list text; v_msg text;
begin
  for r in select tablename, policyname from pg_policies
            where schemaname = 'public'
              and tablename in ('analytics_events','business_analytics_events')
              and cmd = 'INSERT' and permissive = 'PERMISSIVE' and with_check = 'true' loop
    execute format('alter policy %I on public.%I with check (user_id is null or user_id = auth.uid())',
                   r.policyname, r.tablename);
    v_n := v_n + 1;
  end loop;
  if v_n <> 3 then
    v_msg := format('REFUSED: found %s open insert policies, expected three.', v_n);
    raise exception '%', v_msg;
  end if;

  select count(*) into v_n
    from pg_policies
   where schemaname = 'public'
     and tablename in ('analytics_events','business_analytics_events')
     and cmd in ('INSERT','ALL') and with_check = 'true';
  if v_n > 0 then
    v_msg := format('REFUSED: %s open insert policies remain.', v_n);
    raise exception '%', v_msg;
  end if;

  select string_agg(format('%s | %s | %s | %s | %s | check %s',
           tablename, policyname, permissive, cmd, roles, coalesce(with_check, '-')),
           E'\n' order by tablename, policyname)
    into v_list
    from pg_policies
   where schemaname = 'public'
     and tablename in ('analytics_events','business_analytics_events')
     and cmd in ('INSERT','ALL');

  if v_dry_run then
    raise exception 'DRY RUN, nothing changed. %', E'\n' || v_list;
  end if;
  raise notice 'AN-1 DONE. %', E'\n' || v_list;
end $$;
```

Undo for AN-1:

```sql
do $$
declare r record;
begin
  for r in select tablename, policyname from pg_policies
            where schemaname = 'public'
              and tablename in ('analytics_events','business_analytics_events')
              and cmd = 'INSERT'
              and with_check ilike '%user_id IS NULL%' and with_check ilike '%auth.uid()%' loop
    execute format('alter policy %I on public.%I with check (true)', r.policyname, r.tablename);
    raise notice 'restored % on %', r.policyname, r.tablename;
  end loop;
end $$;
```

## WL-1. Close the waiting list: policy, grants and the seven rows (dry run as pasted; no undo, the rows are gone)

```sql
do $$
declare
  v_dry_run boolean := true;
  r record; v_pol int := 0; v_rows bigint; v_newest date; v_left bigint; v_msg text;
begin
  select count(*), max(created_at)::date into v_rows, v_newest from public.beta_waitlist;
  if v_rows <> 7 or v_newest > date '2026-07-01' then
    v_msg := format('REFUSED: %s rows, newest %s; expected 7 with nothing after 1 July.', v_rows, v_newest);
    raise exception '%', v_msg;
  end if;

  for r in select policyname from pg_policies
            where schemaname = 'public' and tablename = 'beta_waitlist' and cmd = 'INSERT' loop
    execute format('drop policy %I on public.beta_waitlist', r.policyname);
    v_pol := v_pol + 1;
  end loop;
  if v_pol = 0 then
    raise exception '%', 'REFUSED: no insert policy found on beta_waitlist.';
  end if;

  revoke all on public.beta_waitlist from anon;
  if has_table_privilege('anon', 'public.beta_waitlist', 'select')
     or has_table_privilege('anon', 'public.beta_waitlist', 'insert')
     or has_table_privilege('anon', 'public.beta_waitlist', 'update')
     or has_table_privilege('anon', 'public.beta_waitlist', 'delete') then
    raise exception '%', 'REFUSED: anon still holds a privilege, so it is held through PUBLIC.';
  end if;

  delete from public.beta_waitlist where created_at <= timestamptz '2026-07-02';
  select count(*) into v_left from public.beta_waitlist;
  if v_left <> 0 then
    v_msg := format('REFUSED: %s rows remain after the delete.', v_left);
    raise exception '%', v_msg;
  end if;

  v_msg := format('%s insert policies dropped, anon revoked, %s rows deleted.', v_pol, v_rows);
  if v_dry_run then
    raise exception 'DRY RUN, nothing changed. %', v_msg;
  end if;
  raise notice 'WL-1 DONE. %', v_msg;
end $$;
```

## REV-1. The revoke, with public added (dry run as pasted)

```sql
do $$
declare
  v_dry_run boolean := true;
  v_tables text[] := array['admin_email_notifications','invite_requests','leaderboard_snapshots',
    'legal_document_history_gaps','legal_document_versions','page_path_map','page_route_manifest',
    'push_drain_debounce','site_gate_attempts','system_state_daily','system_state_history',
    'top100_golfer_rank_snapshots','username_history','web_vitals','welcome_messages',
    'whs_connection_consents','whs_friend_leaderboard_snapshots','whs_sync_config',
    'whs_sync_queue','whs_vault_deletions'];
  t text; v_bad int; v_msg text;
begin
  select count(*) into v_bad
    from unnest(v_tables) x(name)
    left join pg_class c on c.relname = x.name and c.relnamespace = 'public'::regnamespace
   where c.oid is null or not c.relrowsecurity
      or exists (select 1 from pg_policies p
                  where p.schemaname = 'public' and p.tablename = x.name);
  if v_bad > 0 then
    v_msg := format('REFUSED: %s tables are missing, have RLS off, or have gained a policy.', v_bad);
    raise exception '%', v_msg;
  end if;

  foreach t in array v_tables loop
    execute format('revoke all on public.%I from anon, authenticated, public', t);
  end loop;

  select count(*) into v_bad
    from unnest(v_tables) x(name), unnest(array['anon','authenticated','public']) r(role),
         unnest(array['select','insert','update','delete']) p(priv)
   where has_table_privilege(r.role, format('public.%I', x.name), p.priv);
  if v_bad > 0 then
    v_msg := format('REFUSED: %s privileges remain after the revoke.', v_bad);
    raise exception '%', v_msg;
  end if;

  v_msg := format('%s tables revoked from anon, authenticated and public.', cardinality(v_tables));
  if v_dry_run then
    raise exception 'DRY RUN, nothing changed. %', v_msg;
  end if;
  raise notice 'REV-1 DONE. %', v_msg;
end $$;
```

## LG-1. Drop the legends backup (dry run as pasted; no undo, the table is gone)

```sql
do $$
declare
  v_dry_run boolean := true;
  v_rows bigint; v_fns int; v_msg text;
begin
  if to_regclass('public.gam_course_legends_pre_purge') is null then
    raise exception '%', 'REFUSED: the table does not exist.';
  end if;
  execute 'select count(*) from public.gam_course_legends_pre_purge' into v_rows;
  select count(*) into v_fns from pg_proc where prosrc ilike '%gam_course_legends_pre_purge%';
  if v_fns > 0 then
    v_msg := format('REFUSED: %s database functions still name the table.', v_fns);
    raise exception '%', v_msg;
  end if;
  drop table public.gam_course_legends_pre_purge;
  v_msg := format('%s rows.', v_rows);
  if v_dry_run then
    raise exception 'DRY RUN, nothing changed. The table would be dropped: %', v_msg;
  end if;
  raise notice 'LG-1 DONE. Table dropped: %', v_msg;
end $$;
```

## PW-0. Do the tag tables already inherit their parent's visibility (read-only)

```sql
do $$
declare
  v_post_ids uuid[]; v_review_ids uuid[];
  v_pw bigint; v_rw bigint; v_pw_anon bigint; v_rw_anon bigint; v_p_anon bigint; v_r_anon bigint;
begin
  select array_agg(post_id) into v_post_ids from public.post_with;
  select array_agg(review_id) into v_review_ids from public.review_with;
  v_pw := coalesce(cardinality(v_post_ids), 0);
  v_rw := coalesce(cardinality(v_review_ids), 0);

  set local role anon;
  select count(*) into v_pw_anon from public.post_with;
  select count(*) into v_rw_anon from public.review_with;
  select count(*) into v_p_anon from unnest(v_post_ids) x(id)
   where exists (select 1 from public.posts p where p.id = x.id);
  select count(*) into v_r_anon from unnest(v_review_ids) x(id)
   where exists (select 1 from public.course_ratings r where r.id = x.id);
  reset role;

  raise exception 'READ ONLY, nothing changed. post_with: % rows, a signed-out caller reads %, and % sit on posts that caller can read. review_with: % rows, reads %, and % sit on reviews that caller can read.',
    v_pw, v_pw_anon, v_p_anon, v_rw, v_rw_anon, v_r_anon;
end $$;
```

## VIS-0. The two visibility helpers (read-only, key guard)

```sql
select p.oid::regprocedure as helper,
       case when pg_get_functiondef(p.oid) ~ 'eyJ[A-Za-z0-9_-]{10,}'
            then 'WITHHELD - CONTAINS A KEY LITERAL'
            else pg_get_functiondef(p.oid) end as definition
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('can_view_played_courses', 'whs_connection_publicly_visible')
order by 1;
```
