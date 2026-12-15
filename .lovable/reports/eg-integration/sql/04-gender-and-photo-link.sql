-- Gender and England Golf's photo link: clear what is stored, for every friend, member or not.
-- The app no longer writes or reads either. Run after 02-delete-non-members.sql.
--
-- Not included on purpose: dropping the two columns. C9 has to come back first, because the
-- whs_friend_matches view and get_friend_leaderboard both name friend_thumbnail_url, and the view
-- may name friend_gender; dropping a column they use fails or breaks them. The drop follows once
-- those two definitions are rewritten.
--
-- Read C3 first: if an update trigger on whs_friends writes handicap history whatever changed,
-- this update would add one history row per friend.

begin;

create table eg_undo_20261215.whs_friends_gender_photo as
  select id, friend_gender, friend_thumbnail_url
  from public.whs_friends
  where friend_gender is not null or friend_thumbnail_url is not null;

do $$
declare v_expected bigint; v_done bigint; v_left bigint;
begin
  select count(*) into v_expected from eg_undo_20261215.whs_friends_gender_photo;

  update public.whs_friends
     set friend_gender = null, friend_thumbnail_url = null
   where friend_gender is not null or friend_thumbnail_url is not null;
  get diagnostics v_done = row_count;

  select count(*) into v_left from public.whs_friends
   where friend_gender is not null or friend_thumbnail_url is not null;

  raise notice 'whs_friends gender/photo link: expected %, cleared %, left %', v_expected, v_done, v_left;
  if v_done <> v_expected or v_left <> 0 then
    raise exception 'Gender/photo-link figures do not agree. Rolled back.';
  end if;
end $$;

commit;

-- Undo (until 05-finish.sql):
--   update public.whs_friends f
--      set friend_gender = u.friend_gender, friend_thumbnail_url = u.friend_thumbnail_url
--     from eg_undo_20261215.whs_friends_gender_photo u where u.id = f.id;
