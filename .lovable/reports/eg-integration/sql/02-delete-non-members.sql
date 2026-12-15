-- England Golf non-member friend data: the delete (15 Dec 2026). Ben runs this by hand.
--
-- Run 01-read-only.sql first and read C2, C3 and C9: if they show a store, a view or a delete
-- trigger this file does not cover, stop and say so before running it.
--
-- How it checks itself. Nothing in this file carries a figure. Each step counts its own rows
-- immediately before it acts, copies exactly those rows to the undo schema, acts, and then
-- compares four numbers. Any mismatch raises an error and the whole transaction rolls back,
-- so either every store is cleared or nothing has changed. Each step prints its figures.
--
-- Run it as one piece, in one go. The final statement is COMMIT.
--
-- "Connected member": a whs_connections row with the same passport id and deleted_at is null.
-- The set is fixed once, at the top, and used by every step.

begin;

create temporary table _eg_members on commit drop as
  select distinct passport_id
  from public.whs_connections
  where deleted_at is null and passport_id is not null;

do $$
begin
  if (select count(*) from _eg_members) = 0 then
    raise exception 'No connected members found. Refusing to run: every friend would be deleted.';
  end if;
end $$;

-- Undo copies live here until 05-finish.sql drops them. No app role can read this schema.
create schema eg_undo_20261215;
revoke all on schema eg_undo_20261215 from public;

-- 1. friend_rivalry: rivals that point at a non-member friend row (or at a friend row that no longer exists).
do $$
declare v_total_before bigint; v_expected bigint; v_copied bigint; v_done bigint; v_total_after bigint; v_left bigint;
begin
  select count(*) into v_total_before from public.friend_rivalry;

  create table eg_undo_20261215.friend_rivalry as
    select r.* from public.friend_rivalry r
    where r.rival_friend_row_id is not null
      and not exists (select 1 from public.whs_friends f
                      join _eg_members m on m.passport_id = f.friend_passport_id
                      where f.id = r.rival_friend_row_id);
  select count(*) into v_copied from eg_undo_20261215.friend_rivalry;
  v_expected := v_copied;

  delete from public.friend_rivalry r
    where r.rival_friend_row_id is not null
      and not exists (select 1 from public.whs_friends f
                      join _eg_members m on m.passport_id = f.friend_passport_id
                      where f.id = r.rival_friend_row_id);
  get diagnostics v_done = row_count;

  select count(*) into v_total_after from public.friend_rivalry;
  select count(*) into v_left from public.friend_rivalry r
    where r.rival_friend_row_id is not null
      and not exists (select 1 from public.whs_friends f
                      join _eg_members m on m.passport_id = f.friend_passport_id
                      where f.id = r.rival_friend_row_id);

  raise notice 'friend_rivalry: before %, expected %, deleted %, after %, non-member left %',
    v_total_before, v_expected, v_done, v_total_after, v_left;
  if v_done <> v_expected or v_total_after <> v_total_before - v_expected or v_left <> 0 then
    raise exception 'friend_rivalry figures do not agree. Rolled back.';
  end if;
end $$;

-- 2. whs_friend_leaderboard_snapshots: nightly handicap and rank rows for anyone who is not a connected member.
--    The member's own rows (is_self) are never touched.
do $$
declare v_total_before bigint; v_expected bigint; v_done bigint; v_total_after bigint; v_left bigint;
begin
  select count(*) into v_total_before from public.whs_friend_leaderboard_snapshots;

  create table eg_undo_20261215.whs_friend_leaderboard_snapshots as
    select s.* from public.whs_friend_leaderboard_snapshots s
    where s.is_self = false
      and not exists (select 1 from public.whs_friends f
                      join _eg_members m on m.passport_id = f.friend_passport_id
                      where f.id = s.friend_row_id);
  select count(*) into v_expected from eg_undo_20261215.whs_friend_leaderboard_snapshots;

  delete from public.whs_friend_leaderboard_snapshots s
    where s.is_self = false
      and not exists (select 1 from public.whs_friends f
                      join _eg_members m on m.passport_id = f.friend_passport_id
                      where f.id = s.friend_row_id);
  get diagnostics v_done = row_count;

  select count(*) into v_total_after from public.whs_friend_leaderboard_snapshots;
  select count(*) into v_left from public.whs_friend_leaderboard_snapshots s
    where s.is_self = false
      and not exists (select 1 from public.whs_friends f
                      join _eg_members m on m.passport_id = f.friend_passport_id
                      where f.id = s.friend_row_id);

  raise notice 'whs_friend_leaderboard_snapshots: before %, expected %, deleted %, after %, non-member left %',
    v_total_before, v_expected, v_done, v_total_after, v_left;
  if v_done <> v_expected or v_total_after <> v_total_before - v_expected or v_left <> 0 then
    raise exception 'whs_friend_leaderboard_snapshots figures do not agree. Rolled back.';
  end if;
end $$;

-- 3. whs_friend_handicap_snapshots: handicap history for anyone who is not a connected member.
do $$
declare v_total_before bigint; v_expected bigint; v_done bigint; v_total_after bigint; v_left bigint;
begin
  select count(*) into v_total_before from public.whs_friend_handicap_snapshots;

  create table eg_undo_20261215.whs_friend_handicap_snapshots as
    select s.* from public.whs_friend_handicap_snapshots s
    where not exists (select 1 from _eg_members m where m.passport_id = s.friend_passport_id);
  select count(*) into v_expected from eg_undo_20261215.whs_friend_handicap_snapshots;

  delete from public.whs_friend_handicap_snapshots s
    where not exists (select 1 from _eg_members m where m.passport_id = s.friend_passport_id);
  get diagnostics v_done = row_count;

  select count(*) into v_total_after from public.whs_friend_handicap_snapshots;
  select count(*) into v_left from public.whs_friend_handicap_snapshots s
    where not exists (select 1 from _eg_members m where m.passport_id = s.friend_passport_id);

  raise notice 'whs_friend_handicap_snapshots: before %, expected %, deleted %, after %, non-member left %',
    v_total_before, v_expected, v_done, v_total_after, v_left;
  if v_done <> v_expected or v_total_after <> v_total_before - v_expected or v_left <> 0 then
    raise exception 'whs_friend_handicap_snapshots figures do not agree. Rolled back.';
  end if;
end $$;

-- 4. whs_invites: invitations never taken up, sent to someone who is not a connected member
--    (their name, club and passport id). Redeemed invitations belong to people who joined and stay.
do $$
declare v_total_before bigint; v_expected bigint; v_done bigint; v_total_after bigint; v_left bigint;
begin
  select count(*) into v_total_before from public.whs_invites;

  create table eg_undo_20261215.whs_invites as
    select i.* from public.whs_invites i
    where i.redeemed_at is null
      and not exists (select 1 from _eg_members m where m.passport_id = i.invitee_passport_id);
  select count(*) into v_expected from eg_undo_20261215.whs_invites;

  delete from public.whs_invites i
    where i.redeemed_at is null
      and not exists (select 1 from _eg_members m where m.passport_id = i.invitee_passport_id);
  get diagnostics v_done = row_count;

  select count(*) into v_total_after from public.whs_invites;
  select count(*) into v_left from public.whs_invites i
    where i.redeemed_at is null
      and not exists (select 1 from _eg_members m where m.passport_id = i.invitee_passport_id);

  raise notice 'whs_invites: before %, expected %, deleted %, after %, non-member left %',
    v_total_before, v_expected, v_done, v_total_after, v_left;
  if v_done <> v_expected or v_total_after <> v_total_before - v_expected or v_left <> 0 then
    raise exception 'whs_invites figures do not agree. Rolled back.';
  end if;
end $$;

-- 5. whs_ai_insights: the friend sentence is free text and can name a non-member, their gap and
--    their last course. It cannot be told apart row by row, so every stored friend sentence is
--    blanked. Rows are kept; the sentence is written again, from members only, on the next insight.
do $$
declare v_total_before bigint; v_expected bigint; v_done bigint; v_total_after bigint; v_left bigint;
begin
  select count(*) into v_total_before from public.whs_ai_insights;

  create table eg_undo_20261215.whs_ai_insights as
    select i.connection_id, i.date_key, i.generated_at, i.friend_narrative
    from public.whs_ai_insights i
    where i.friend_narrative <> '';
  select count(*) into v_expected from eg_undo_20261215.whs_ai_insights;

  update public.whs_ai_insights set friend_narrative = '' where friend_narrative <> '';
  get diagnostics v_done = row_count;

  select count(*) into v_total_after from public.whs_ai_insights;
  select count(*) into v_left from public.whs_ai_insights where friend_narrative <> '';

  raise notice 'whs_ai_insights: rows %, expected to blank %, blanked %, rows after %, friend text left %',
    v_total_before, v_expected, v_done, v_total_after, v_left;
  if v_done <> v_expected or v_total_after <> v_total_before or v_left <> 0 then
    raise exception 'whs_ai_insights figures do not agree. Rolled back.';
  end if;
end $$;

-- 6. whs_friends: the friends list itself. Last, because steps 1 and 2 are keyed on its rows.
do $$
declare v_total_before bigint; v_expected bigint; v_done bigint; v_total_after bigint; v_left bigint;
        v_members_before bigint; v_members_after bigint;
begin
  select count(*) into v_total_before from public.whs_friends;
  select count(*) into v_members_before from public.whs_friends f
    where exists (select 1 from _eg_members m where m.passport_id = f.friend_passport_id);

  create table eg_undo_20261215.whs_friends as
    select f.* from public.whs_friends f
    where not exists (select 1 from _eg_members m where m.passport_id = f.friend_passport_id);
  select count(*) into v_expected from eg_undo_20261215.whs_friends;

  delete from public.whs_friends f
    where not exists (select 1 from _eg_members m where m.passport_id = f.friend_passport_id);
  get diagnostics v_done = row_count;

  select count(*) into v_total_after from public.whs_friends;
  select count(*) into v_left from public.whs_friends f
    where not exists (select 1 from _eg_members m where m.passport_id = f.friend_passport_id);
  select count(*) into v_members_after from public.whs_friends f
    where exists (select 1 from _eg_members m where m.passport_id = f.friend_passport_id);

  raise notice 'whs_friends: before %, expected %, deleted %, after %, non-member left %, member rows % -> %',
    v_total_before, v_expected, v_done, v_total_after, v_left, v_members_before, v_members_after;
  if v_done <> v_expected or v_total_after <> v_total_before - v_expected or v_left <> 0
     or v_members_after <> v_members_before or v_total_after <> v_members_after then
    raise exception 'whs_friends figures do not agree. Rolled back.';
  end if;
end $$;

commit;
