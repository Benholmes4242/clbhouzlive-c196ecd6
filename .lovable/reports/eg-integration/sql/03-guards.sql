-- Database-side guard, so the ruling holds even if a future code path forgets it.
-- Run after 02-delete-non-members.sql. Read C3 first; these add two triggers and change no existing one.
--
-- A friend row, or a friend handicap-history row, for a passport id with no live clbhouz connection
-- is silently not written. This is also what stops the existing history trigger
-- (log_friend_handicap_snapshot, body not in the repo) from ever recording a non-member.

begin;

create or replace function public.eg_skip_non_member_friend()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.whs_connections c
    where c.passport_id = new.friend_passport_id and c.deleted_at is null
  ) then
    return null;  -- skip the write
  end if;
  return new;
end $$;

create trigger eg_members_only_friends
  before insert or update on public.whs_friends
  for each row execute function public.eg_skip_non_member_friend();

create trigger eg_members_only_friend_history
  before insert or update on public.whs_friend_handicap_snapshots
  for each row execute function public.eg_skip_non_member_friend();

commit;

-- Undo:
--   drop trigger eg_members_only_friends on public.whs_friends;
--   drop trigger eg_members_only_friend_history on public.whs_friend_handicap_snapshots;
--   drop function public.eg_skip_non_member_friend();
