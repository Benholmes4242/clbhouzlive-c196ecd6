-- 01-look-first.sql  READ ONLY. Run before anything else and paste the output.
-- The legal_documents table was created outside the project, so its exact
-- column types, rules and triggers are not visible from the code.

-- L1. Column names and types of legal_documents.
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'legal_documents'
order by ordinal_position;

-- L2. Triggers already on legal_documents (a second history trigger must not be added on top of one).
select tgname, pg_get_triggerdef(oid) as definition
from pg_trigger
where tgrelid = 'public.legal_documents'::regclass and not tgisinternal;

-- L3. The documents as they stand now: what the first recorded version will be.
select id, slug, title, is_published, effective_date, updated_at, length(body) as body_characters
from public.legal_documents
order by sort_order;

-- L4. Names this work will create. Every row must say false.
select n as name, to_regclass('public.' || n) is not null as already_exists
from unnest(array['legal_document_versions','legal_document_history_gaps','whs_connection_consents']) n;

-- L5. Connections: live, and disconnected-but-kept.
select count(*) filter (where deleted_at is null)     as live_connections,
       count(*) filter (where deleted_at is not null) as disconnected_rows_kept,
       min(created_at) as earliest_created,
       max(created_at) as latest_created
from public.whs_connections;
