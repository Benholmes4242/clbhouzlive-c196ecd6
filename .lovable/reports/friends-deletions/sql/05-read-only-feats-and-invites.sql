-- Read-only. For Ben to run by hand. Nothing here changes data.

-- F1. Does the live refresh_discover_feats match the project's copy? Expect: avatar_from_profile = true.
--     reads_eg_column = true only means the column is still named (it is fetched and thrown away).
select p.proname,
       p.prosrc ~* 'up\.profile_photo_url\s+AS\s+friend_thumbnail_url' as avatar_from_profile,
       p.prosrc ~* 'SELECT\s+friend_user_id,\s*friend_name,\s*friend_thumbnail_url' as reads_eg_column
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname = 'refresh_discover_feats';

-- F2. Feats stored right now: how many name a holder, and how many of those have no photo.
select c.rail_key,
       count(*) as feats,
       count(*) filter (where e->>'user_id' is not null) as with_holder,
       count(*) filter (where e->>'user_id' is not null and e->>'holder_avatar' is null) as holder_without_photo,
       count(*) filter (where e->>'holder_avatar' is not null
                          and e->>'holder_avatar' is distinct from up.profile_photo_url) as photo_differs_from_profile
  from discover_rail_cache c
  cross join lateral jsonb_array_elements(c.payload) e
  left join user_profiles up on up.id::text = e->>'user_id'
 where c.rail_key like 'feats%'
 group by c.rail_key
 order by c.rail_key;

-- I1. whs_invites: which columns may be empty, and what happens to a row when its connection is deleted.
select 'column' as kind, column_name as name, 'nullable: ' || is_nullable as detail
  from information_schema.columns
 where table_schema = 'public' and table_name in ('whs_invites', 'whs_invite_completions')
   and column_name in ('invitee_passport_id', 'invitee_name', 'invitee_home_club', 'inviter_connection_id', 'invite_id')
union all
select 'constraint on ' || c.relname, con.conname, pg_get_constraintdef(con.oid)
  from pg_constraint con
  join pg_class c on c.oid = con.conrelid
 where c.relname in ('whs_invites', 'whs_invite_completions') and con.contype in ('f', 'u', 'c')
 order by 1, 2;

-- I2. How many rows the ruling touches.
select count(*) as invites,
       count(*) filter (where redeemed_by_user_id is not null) as redeemed,
       count(*) filter (where redeemed_by_user_id is null) as unredeemed
  from whs_invites;
