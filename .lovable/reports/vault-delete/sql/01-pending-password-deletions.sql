-- 01-pending-password-deletions.sql  CHANGES THE DATABASE. Ben runs this by hand.
--
-- What it does
--   1. Creates whs_vault_secret_exists(secret_id): answers only "is there still
--      a vault entry with this id", true or false. It never reads or returns a
--      secret. The retry uses it so that a password which is already absent
--      counts as done, whatever the vault's delete says about a missing entry,
--      and so that "gone" means the vault has confirmed it, not merely that
--      the delete returned without complaint.
--   2. Creates whs_vault_deletions: one row per stored England Golf password that
--   clbhouz has been asked to destroy. A row is written BEFORE the connection
--   forgets which password it held, so a delete that fails can still be found,
--   retried and reported. It holds the vault entry's id only, never its content.
--
--   Until this has run, disconnect, delete-handicap-data and delete-account
--   still stop syncing and still try the delete three times, but a delete that
--   fails all three has nowhere to be recorded and is only logged.
--
-- What it does not do: it does not look for passwords already left behind.
-- That is sql/06-vault-read-only.sql in the eg-integration folder.
--
-- One transaction. The undo is at the foot.

begin;

create table public.whs_vault_deletions (
  id                  uuid primary key default gen_random_uuid(),
  -- vault.secrets.id. The id only. Never the secret.
  vault_secret_id     uuid not null unique,
  -- Deliberately not a foreign key: the record must outlive a deleted account.
  user_id             uuid,
  source              text not null check (source in
                        ('disconnect', 'delete-handicap-data', 'delete-account')),
  requested_at        timestamptz not null default now(),
  -- Individual delete calls made, across every cycle.
  attempts            integer not null default 0,
  -- Background retry cycles run after the first, inline, try.
  retry_cycles        integer not null default 0,
  last_attempt_at     timestamptz,
  last_error          text,
  -- Set once the vault confirms the password no longer exists.
  gone_at             timestamptz,
  -- True when the member was told at the time that it was not yet removed.
  member_told_pending boolean not null default false,
  -- When the member was told in the app that it is gone.
  member_told_gone_at timestamptz,
  -- When an admin was alerted that a retry cycle had failed.
  admin_alerted_at    timestamptz
);

create index whs_vault_deletions_outstanding
  on public.whs_vault_deletions (requested_at) where gone_at is null;

grant all on public.whs_vault_deletions to service_role;

-- No policies: nobody reads or writes this through the app. Server role and SQL editor only.
alter table public.whs_vault_deletions enable row level security;

-- Existence only. Never the secret, never its name or description.
create function public.whs_vault_secret_exists(secret_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from vault.secrets s where s.id = secret_id);
$$;

revoke all on function public.whs_vault_secret_exists(uuid) from public, anon, authenticated;
grant execute on function public.whs_vault_secret_exists(uuid) to service_role;

do $$
declare n int;
begin
  select count(*) into n from public.whs_vault_deletions;
  raise notice 'whs_vault_deletions created, rows: %', n;
  if n <> 0 then raise exception 'expected an empty table, found % rows', n; end if;
  -- An id that cannot exist must answer false, not null and not an error.
  if public.whs_vault_secret_exists('00000000-0000-0000-0000-000000000000'::uuid) is distinct from false then
    raise exception 'whs_vault_secret_exists did not answer false for an id that cannot exist';
  end if;
end;
$$;

commit;

-- UNDO (only if nothing outstanding matters; check first):
--   select count(*) from public.whs_vault_deletions where gone_at is null;
--   drop table public.whs_vault_deletions;
--   drop function public.whs_vault_secret_exists(uuid);
