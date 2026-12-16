-- 02-account-link-check-read-only.sql   READ-ONLY. Changes nothing.
-- Answers whether a link from whs_connections / user_profiles to the account
-- row could be added at all, and what it would meet.

-- A1. Connections whose account no longer exists (a link cannot be added while any exist).
select count(*) as connections_without_account
from public.whs_connections c
where not exists (select 1 from auth.users u where u.id = c.user_id);

-- A2. The same for profiles.
select count(*) as profiles_without_account
from public.user_profiles p
where not exists (select 1 from auth.users u where u.id = p.id);

-- A3. Of A1, how many still hold a stored password, and how many rounds hang off them.
select count(*) filter (where c.vault_secret_id is not null) as still_hold_password,
       (select count(*) from public.whs_scores s where s.connection_id in
          (select c2.id from public.whs_connections c2
           where not exists (select 1 from auth.users u where u.id = c2.user_id))) as rounds
from public.whs_connections c
where not exists (select 1 from auth.users u where u.id = c.user_id);

-- A4. Every table that already links to user_profiles, and what each does on delete.
select conrelid::regclass as table_name, conname, confdeltype as on_delete
from pg_constraint
where contype = 'f' and confrelid = 'public.user_profiles'::regclass
order by 1;

-- A5. The body of the flag sync, so the disconnect behaviour can be confirmed.
select p.proname, pg_get_functiondef(p.oid)
from pg_trigger t join pg_proc p on p.oid = t.tgfoid
where t.tgrelid = 'public.whs_connections'::regclass and not t.tgisinternal;
