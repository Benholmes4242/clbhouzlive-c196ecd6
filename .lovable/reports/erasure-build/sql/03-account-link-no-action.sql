-- 03-account-link-no-action.sql   CHANGES THE DATABASE. Ben runs this by hand.
--
-- Links whs_connections.user_id to the account, with NO ACTION on delete
-- (Ben's ruling, 16 Dec 2026). An account removed outside the app while a
-- connection row still exists now FAILS, loudly, instead of leaving an
-- ownerless connection. Never CASCADE: that would delete the rounds before
-- the rows derived from them could be found (the ordering trap).
-- Changes no row. Added NOT VALID first so the table is locked only briefly,
-- then validated against the existing rows.

begin;

-- Self-check before: stops if any connection is already ownerless.
do $$
declare orphans bigint;
begin
  select count(*) into orphans from public.whs_connections c
  where not exists (select 1 from auth.users u where u.id = c.user_id);
  if orphans <> 0 then raise exception 'found % connection(s) without an account; nothing added', orphans; end if;
end $$;

alter table public.whs_connections
  add constraint whs_connections_user_id_account_fkey
  foreign key (user_id) references auth.users (id) on delete no action not valid;

alter table public.whs_connections
  validate constraint whs_connections_user_id_account_fkey;

-- Self-check after: the link exists, is validated, and is NO ACTION ('a').
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'whs_connections_user_id_account_fkey'
      and conrelid = 'public.whs_connections'::regclass
      and confrelid = 'auth.users'::regclass
      and confdeltype = 'a' and convalidated
  ) then raise exception 'the account link is missing, unvalidated or not NO ACTION'; end if;
end $$;

commit;

-- LOOK AFTERWARDS (read-only):
--   select conname, confdeltype, convalidated from pg_constraint
--   where conrelid = 'public.whs_connections'::regclass and contype = 'f';

-- UNDO:
--   alter table public.whs_connections drop constraint whs_connections_user_id_account_fkey;
