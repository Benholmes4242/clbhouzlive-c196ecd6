-- 01-consent-before-connection.sql   CHANGES THE DATABASE. Ben runs this by hand.
--
-- The signed-off consent screen records the consent row when Connect is
-- tapped, before any connection exists. The table requires a connection id on
-- every row, so that write cannot succeed today. This lets a row start without
-- one; the connect function fills it in when the connection is made.
-- Changes no existing row.

begin;

alter table public.whs_connection_consents
  alter column connection_id drop not null;

comment on column public.whs_connection_consents.connection_id is
  'The connection this consent covers. Empty from the moment Connect is tapped until a connection is made; stays empty if none ever is.';

-- Self-check: stops and undoes everything if the column still refuses empty values.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'whs_connection_consents'
               and column_name = 'connection_id' and is_nullable = 'NO') then
    raise exception 'connection_id still refuses empty values';
  end if;
end $$;

commit;

-- UNDO (only possible while no row has an empty connection id):
-- alter table public.whs_connection_consents alter column connection_id set not null;
