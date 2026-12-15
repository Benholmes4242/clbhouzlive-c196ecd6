-- Undo for 02-delete-non-members.sql. Only works until 05-finish.sql has dropped the undo schema.
-- Puts back exactly the rows the delete copied. Parents first, so links resolve.
-- Read C3 first: if whs_friends has an insert trigger that writes handicap history, restoring the
-- friends list will write a fresh history row per friend; the history restore below follows it.
-- If 03-guards.sql has been run, drop its two triggers first (its last lines say how): they would
-- silently skip every non-member row this file tries to put back.

begin;

insert into public.whs_friends                       select * from eg_undo_20261215.whs_friends;
insert into public.whs_friend_handicap_snapshots     select * from eg_undo_20261215.whs_friend_handicap_snapshots
  on conflict do nothing;
insert into public.whs_friend_leaderboard_snapshots  select * from eg_undo_20261215.whs_friend_leaderboard_snapshots;
insert into public.friend_rivalry                    select * from eg_undo_20261215.friend_rivalry;
insert into public.whs_invites                       select * from eg_undo_20261215.whs_invites;

update public.whs_ai_insights i
   set friend_narrative = u.friend_narrative
  from eg_undo_20261215.whs_ai_insights u
 where i.connection_id = u.connection_id
   and i.date_key is not distinct from u.date_key
   and i.generated_at = u.generated_at
   and i.friend_narrative = '';

commit;
