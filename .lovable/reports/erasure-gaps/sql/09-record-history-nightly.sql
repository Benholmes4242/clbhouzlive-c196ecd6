-- 09 THE NIGHTLY JOB. Run only after 08 has been run and checked.
-- One run a day at 03:23 UTC. Same rule as 07 and 08: an event goes 90 days
-- after it was written, except the most recent 'win' of a board row that is
-- still current. No holding table: what the nightly run removes is gone.
SELECT cron.schedule(
  'gam-record-history-retention',
  '23 3 * * *',
  $job$
  DELETE FROM public.gam_legend_pulse_events e
   WHERE e.created_at < now() - interval '90 days'
     AND NOT ( e.kind = 'win'
               AND EXISTS (SELECT 1 FROM public.gam_course_legends l
                            WHERE l.is_current
                              AND l.course_id = e.course_id
                              AND l.category  = e.category
                              AND l.user_id   = e.user_id)
               AND NOT EXISTS (SELECT 1 FROM public.gam_legend_pulse_events n
                                WHERE n.kind = 'win'
                                  AND n.course_id = e.course_id
                                  AND n.category  = e.category
                                  AND n.user_id   = e.user_id
                                  AND (n.created_at, n.id) > (e.created_at, e.id)) )
  $job$
);

-- CHECK it is there:
--   SELECT jobname, schedule, active FROM cron.job WHERE jobname = 'gam-record-history-retention';
-- UNDO (stops the job; it does not bring back anything already removed):
--   SELECT cron.unschedule('gam-record-history-retention');
