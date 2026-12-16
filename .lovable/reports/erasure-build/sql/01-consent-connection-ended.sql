-- 01-consent-connection-ended.sql   CHANGES THE DATABASE. Ben runs this by hand.
--
-- Adds the day a connection ended to its consent records, and writes the
-- retention reason against the table so the next reader knows why these rows
-- survive an erasure request. Changes no existing value: the column starts
-- empty on every row and is filled by the app when a connection ends
-- (disconnect, delete my handicap data, delete account). Rows are purged by
-- the sync job six years after that date. A row with no end date is never purged.

begin;

alter table public.whs_connection_consents
  add column connection_ended_at timestamptz;

create index whs_connection_consents_ended
  on public.whs_connection_consents (connection_ended_at)
  where connection_ended_at is not null;

comment on table public.whs_connection_consents is
  'Evidence that handicap processing was lawful while it happened. Deliberately survives "delete my handicap data" and account deletion: deleting it would destroy the only proof clbhouz had a basis at the time. Holds the fact, the basis, the date and the document versions, and no personal data beyond the two ids. Retained for six years from connection_ended_at, then purged by the sync job (Ben''s ruling, 16 Dec 2026).';

comment on column public.whs_connection_consents.connection_ended_at is
  'When the connection this consent covered ended. Empty while it is live. Rows are purged six years after this.';

-- Self-check: stops and undoes everything if the column is not there or any row was given a value.
do $$
declare filled bigint;
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'whs_connection_consents'
                   and column_name = 'connection_ended_at') then
    raise exception 'connection_ended_at was not added';
  end if;
  select count(*) into filled from public.whs_connection_consents where connection_ended_at is not null;
  if filled <> 0 then raise exception 'expected no row to carry an end date, found %', filled; end if;
end $$;

commit;

-- LOOK AFTERWARDS (read-only):
--   select count(*) as records, count(connection_ended_at) as ended from public.whs_connection_consents;
--   select obj_description('public.whs_connection_consents'::regclass);

-- UNDO:
--   begin;
--   drop index public.whs_connection_consents_ended;
--   alter table public.whs_connection_consents drop column connection_ended_at;
--   comment on table public.whs_connection_consents is null;
--   commit;
