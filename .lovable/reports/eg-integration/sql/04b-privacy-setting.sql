-- England Golf's privacy setting: clear what is stored, for every friend, member or not.
-- Ruling, 15 Dec 2026: the setting does not carry across to clbhouz and is stored for no one.
-- The app no longer writes it and nothing has ever read it. Run after 04-gender-and-photo-link.sql.
--
-- C8 in 01-read-only.sql is no longer needed to decide anything; run it only if a record of the
-- values held is wanted before they go.
--
-- Not included on purpose: dropping the column, for the same reason as in 04 (C9 first).
-- Read C3 first: if an update trigger on whs_friends writes handicap history whatever changed,
-- this update would add one history row per friend.

begin;

create table eg_undo_20261215.whs_friends_privacy as
  select id, friend_privacy_mode
  from public.whs_friends
  where friend_privacy_mode is not null;

do $$
declare v_expected bigint; v_done bigint; v_left bigint;
begin
  select count(*) into v_expected from eg_undo_20261215.whs_friends_privacy;

  update public.whs_friends
     set friend_privacy_mode = null
   where friend_privacy_mode is not null;
  get diagnostics v_done = row_count;

  select count(*) into v_left from public.whs_friends where friend_privacy_mode is not null;

  raise notice 'whs_friends privacy setting: expected %, cleared %, left %', v_expected, v_done, v_left;
  if v_done <> v_expected or v_left <> 0 then
    raise exception 'Privacy-setting figures do not agree. Rolled back.';
  end if;
end $$;

commit;

-- Undo (until 05-finish.sql):
--   update public.whs_friends f
--      set friend_privacy_mode = u.friend_privacy_mode
--     from eg_undo_20261215.whs_friends_privacy u where u.id = f.id;
