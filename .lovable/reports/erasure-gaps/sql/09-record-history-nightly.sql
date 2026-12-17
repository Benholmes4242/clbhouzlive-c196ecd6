-- 09 THE NIGHTLY JOB. Run only after 08 has been run and checked.
-- One run a day at 03:23 UTC. Removes and writes its own evidence in ONE
-- statement: a row in public.gam_record_history_retention_log every night,
-- including nights when nothing was due (rows_removed = 0).
-- No holding table: what the nightly run removes is gone.
SELECT cron.schedule(
  'gam-record-history-retention',
  '23 3 * * *',
  $job$
  WITH cut AS (
    SELECT now() - interval '90 days' AS cutoff
  ),
  gone AS (
    DELETE FROM public.gam_legend_pulse_events e
     USING cut c
     WHERE e.created_at < c.cutoff
       AND NOT ( e.kind = 'win'
                 AND EXISTS (SELECT 1 FROM public.gam_course_legends l
                              WHERE l.is_current
                                AND l.rank = 1
                                AND l.course_id = e.course_id
                                AND l.category  = e.category
                                AND l.user_id   = e.user_id)
                 AND NOT EXISTS (SELECT 1 FROM public.gam_legend_pulse_events n
                                  WHERE n.kind = 'win'
                                    AND n.course_id = e.course_id
                                    AND n.category  = e.category
                                    AND n.user_id   = e.user_id
                                    AND (n.created_at, n.id) > (e.created_at, e.id)) )
    RETURNING 1
  )
  INSERT INTO public.gam_record_history_retention_log (cutoff, rows_removed)
  SELECT c.cutoff, (SELECT count(*) FROM gone) FROM cut c
  $job$
);

-- CHECK it is there:
--   SELECT jobname, schedule, active FROM cron.job WHERE jobname = 'gam-record-history-retention';
-- CHECK it ran (the morning after):
--   SELECT * FROM public.gam_record_history_retention_log ORDER BY id DESC LIMIT 5;
-- UNDO (stops the job; it does not bring back anything already removed):
--   SELECT cron.unschedule('gam-record-history-retention');
