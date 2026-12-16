-- For Ben to run by hand. Stops whs_scores calling friend-content-recompute on every insert and update.
-- Drops the trigger only. The function notify_friend_content_recompute and the three
-- compute/find functions are left in place.

-- Step 1. Look first, and KEEP THIS OUTPUT: the definition is the undo.
select c.relname as on_table, tg.tgname, tg.tgenabled, pg_get_triggerdef(tg.oid) as definition
  from pg_trigger tg
  join pg_class c on c.oid = tg.tgrelid
  join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and not tg.tgisinternal
   and tg.tgname = 'trg_notify_friend_content_recompute';

-- Step 2. Drop it, and fail loudly if it is not exactly one trigger on public.whs_scores,
-- or if it is still there afterwards.
do $$
declare
  n int;
  on_scores int;
begin
  select count(*), count(*) filter (where c.relname = 'whs_scores' and ns.nspname = 'public')
    into n, on_scores
    from pg_trigger tg
    join pg_class c on c.oid = tg.tgrelid
    join pg_namespace ns on ns.oid = c.relnamespace
   where not tg.tgisinternal and tg.tgname = 'trg_notify_friend_content_recompute';
  if n <> 1 or on_scores <> 1 then
    raise exception 'expected one trg_notify_friend_content_recompute on public.whs_scores, found % (% on whs_scores)', n, on_scores;
  end if;
  drop trigger trg_notify_friend_content_recompute on public.whs_scores;
  select count(*) into n from pg_trigger where not tgisinternal and tgname = 'trg_notify_friend_content_recompute';
  if n <> 0 then
    raise exception 'trigger still present after drop';
  end if;
end
$$;

-- Step 3. Confirm: expect no rows.
select tgname from pg_trigger where not tgisinternal and tgname = 'trg_notify_friend_content_recompute';

-- Undo: run the "definition" text from step 1 exactly as printed.
