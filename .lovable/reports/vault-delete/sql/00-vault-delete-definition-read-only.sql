-- 00-vault-delete-definition-read-only.sql  READ ONLY. Changes nothing.
--
-- Prints the text of the routine clbhouz calls to delete a stored password,
-- so its behaviour on an entry that is already absent can be read rather than
-- assumed. Its definition is not in the repository.
select p.oid::regprocedure as routine, pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'vault_delete_secret';
