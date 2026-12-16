-- For Ben to run by hand. Stops the nightly friends leaderboard snapshot (01:15 UTC).
-- Touches the schedule only. The table whs_friend_leaderboard_snapshots and its rows are left alone.

-- Step 1. Look first: expect one row, active.
select jobid, jobname, schedule, active
  from cron.job
 where jobname = 'snapshot-friend-leaderboard-daily';

-- Step 2. Unschedule, and fail loudly if the job is not there or is still there afterwards.
do $$
declare
  n int;
begin
  select count(*) into n from cron.job where jobname = 'snapshot-friend-leaderboard-daily';
  if n <> 1 then
    raise exception 'expected exactly one job named snapshot-friend-leaderboard-daily, found %', n;
  end if;
  perform cron.unschedule('snapshot-friend-leaderboard-daily');
  select count(*) into n from cron.job where jobname = 'snapshot-friend-leaderboard-daily';
  if n <> 0 then
    raise exception 'job still scheduled after unschedule';
  end if;
end
$$;

-- Step 3. Confirm: expect no rows.
select jobid, jobname from cron.job where jobname = 'snapshot-friend-leaderboard-daily';

-- Undo: run section "3.6 snapshot-friend-leaderboard-daily" of
-- supabase/migrations/20260717110846_38b3b2fb-37e6-4379-a6f7-14d570111fd2.sql (lines 126-141)
-- exactly as written. It re-creates the same job at the same time with the same request.
