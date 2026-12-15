-- 06-vault-read-only.sql
-- READ ONLY. Changes nothing. Ben runs it; nothing here has been run.
-- Never selects vault.secrets.secret or anything from vault.decrypted_secrets:
-- every statement returns counts, dates, names of roles and function text only.
--
-- Answers two questions:
--   A. Who can decrypt a stored England Golf password?  (V1 - V5)
--      The "who can decrypt" sentence in the legal drafts waits on this.
--   B. Are there stored passwords that nothing refers to?  (V6 - V8)

-- V1. The three wrapper functions the app calls. They are not in the project's
--     files, so this is the only place their text and owner can be read.
select n.nspname as schema, p.proname as function,
       pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as runs_as_owner, o.rolname as owner, p.proacl as grants,
       pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_roles o on o.oid = p.proowner
where p.proname in ('vault_decrypt_secret', 'vault_create_secret', 'vault_delete_secret')
order by 1, 2;

-- V2. Which roles may call each of them.
select p.proname as function, r.rolname as role,
       has_function_privilege(r.oid, p.oid, 'EXECUTE') as can_call
from pg_proc p
cross join pg_roles r
where p.proname in ('vault_decrypt_secret', 'vault_create_secret', 'vault_delete_secret')
  and r.rolname not like 'pg\_%'
order by 1, 3 desc, 2;

-- V3. Which roles can read the vault directly, without the wrappers.
select r.rolname as role,
       has_schema_privilege(r.oid, 'vault', 'USAGE') as vault_schema,
       has_table_privilege(r.oid, 'vault.secrets', 'SELECT') as read_encrypted_rows,
       has_table_privilege(r.oid, 'vault.decrypted_secrets', 'SELECT') as read_decrypted_view,
       has_table_privilege(r.oid, 'vault.secrets', 'DELETE') as delete_rows,
       r.rolsuper as superuser, r.rolbypassrls as bypasses_rls, r.rolcanlogin as can_log_in
from pg_roles r
where r.rolname not like 'pg\_%'
order by read_decrypted_view desc, role;

-- V4. Every other database function that mentions the vault, so nothing
--     decrypts by a route the app's code does not show.
select n.nspname as schema, p.proname as function, o.rolname as owner,
       p.prosecdef as runs_as_owner
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_roles o on o.oid = p.proowner
where n.nspname not in ('vault', 'pg_catalog', 'information_schema')
  and (p.prosrc ilike '%decrypted_secrets%' or p.prosrc ilike '%vault.%')
order by 1, 2;

-- V5. Whether statement-level auditing is available on this database at all.
select name, default_version, installed_version
from pg_available_extensions
where name in ('pgaudit', 'supabase_vault', 'pgsodium');

-- V6. Stored England Golf passwords and how many nothing refers to.
--     An "orphan" is a vault entry written by connect-whs whose id is on no
--     connection. Counts and dates only.
select count(*) as whs_passwords_stored,
       count(*) filter (where c.id is null) as orphaned,
       min(s.created_at) filter (where c.id is null) as oldest_orphan,
       max(s.created_at) filter (where c.id is null) as newest_orphan
from vault.secrets s
left join public.whs_connections c on c.vault_secret_id = s.id
where s.description like 'WHS credential for Clbhouz user %';

-- V7. The reverse and the neighbours: connections with no password, with a
--     password that no longer exists, and disconnected connections that still
--     hold one (disconnect is meant to clear it).
select count(*) filter (where c.deleted_at is null and c.vault_secret_id is null) as live_without_password,
       count(*) filter (where c.vault_secret_id is not null and s.id is null) as pointing_at_missing_password,
       count(*) filter (where c.deleted_at is not null and c.vault_secret_id is not null) as disconnected_still_holding_one,
       count(*) filter (where c.deleted_at is null) as live_connections,
       count(*) as all_connections
from public.whs_connections c
left join vault.secrets s on s.id = c.vault_secret_id;

-- V8. Orphans whose clbhouz account no longer exists (left by an account
--     deletion) against those whose account does (left by a disconnect or a
--     data deletion). The member id is read from the entry's own label.
select count(*) filter (where u.id is null) as orphaned_account_gone,
       count(*) filter (where u.id is not null) as orphaned_account_exists
from vault.secrets s
left join public.whs_connections c on c.vault_secret_id = s.id
left join auth.users u
  on u.id::text = substring(s.description from 'Clbhouz user ([0-9a-f-]{36})')
where s.description like 'WHS credential for Clbhouz user %'
  and c.id is null;
