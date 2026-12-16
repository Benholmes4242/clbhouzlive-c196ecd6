-- 04-existing-members-verbal-consent.sql  CHANGES THE DATABASE. Ben runs this by hand, after 03.
--
-- Marks every live connection as consented on the basis
-- "verbal, obtained before connection", dated to the connection's created_at.
-- Document versions, the tick time and the tick sentence are left empty for
-- this group, because none of those happened.
--
-- RUN THIS BEFORE THE TICK BOX GOES LIVE. It refuses to run once any in-app
-- consent exists, because from that point a live connection without a record
-- would be a fault to investigate, not a member to mark as verbally consented.
--
-- Disconnected-but-kept rows (deleted_at set) are NOT marked: the note covers
-- "existing connections". 01-look-first.sql L5 shows how many there are.
--
-- Every figure is counted here, immediately before it is used. One transaction.

begin;

do $$
declare
  n_live     int;
  n_in_app   int;
  n_already  int;
  n_inserted int;
  n_missing  int;
  n_wrong    int;
begin
  select count(*) into n_in_app
    from public.whs_connection_consents where basis = 'in-app tick box';
  if n_in_app > 0 then
    raise exception 'refusing to run: % in-app consent record(s) already exist, so the tick box is live', n_in_app;
  end if;

  select count(*) into n_live
    from public.whs_connections where deleted_at is null;
  select count(*) into n_already
    from public.whs_connections w
   where w.deleted_at is null
     and exists (select 1 from public.whs_connection_consents c where c.connection_id = w.id);

  insert into public.whs_connection_consents
    (user_id, connection_id, provider, basis, consented_at, ticked_at, documents_shown, statement_shown)
  select w.user_id, w.id, w.provider::text, 'verbal, obtained before connection', w.created_at, null, null, null
    from public.whs_connections w
   where w.deleted_at is null
     and not exists (select 1 from public.whs_connection_consents c where c.connection_id = w.id);
  get diagnostics n_inserted = row_count;

  raise notice 'live connections: %, already recorded: %, marked now: %', n_live, n_already, n_inserted;

  if n_inserted <> n_live - n_already then
    raise exception 'marked % but expected % (live % minus already recorded %)',
      n_inserted, n_live - n_already, n_live, n_already;
  end if;

  select count(*) into n_missing
    from public.whs_connections w
   where w.deleted_at is null
     and not exists (select 1 from public.whs_connection_consents c where c.connection_id = w.id);
  if n_missing <> 0 then
    raise exception '% live connection(s) still have no consent record', n_missing;
  end if;

  select count(*) into n_wrong
    from public.whs_connection_consents c
    join public.whs_connections w on w.id = c.connection_id
   where c.basis = 'verbal, obtained before connection'
     and (c.consented_at is distinct from w.created_at
          or c.ticked_at is not null
          or c.documents_shown is not null
          or c.statement_shown is not null);
  if n_wrong <> 0 then
    raise exception '% verbal record(s) are not dated to the connection or carry tick details', n_wrong;
  end if;
end;
$$;

commit;

-- UNDO: removes only this group, and says how many.
--   begin;
--   do $$
--   declare n int;
--   begin
--     delete from public.whs_connection_consents where basis = 'verbal, obtained before connection';
--     get diagnostics n = row_count;
--     raise notice 'removed % verbal consent record(s)', n;
--   end;
--   $$;
--   commit;
