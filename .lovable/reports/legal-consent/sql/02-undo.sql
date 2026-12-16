-- 02-undo.sql  Removes everything 02-legal-document-versions.sql created.
-- legal_documents itself is not touched. Any history recorded in between is lost,
-- so copy legal_document_versions out first if any save has happened since.

begin;
drop trigger if exists legal_documents_record_version on public.legal_documents;
drop function if exists public.legal_documents_record_version();
drop table if exists public.legal_document_history_gaps;
drop table if exists public.legal_document_versions;
drop function if exists public.legal_document_versions_guard();
commit;
