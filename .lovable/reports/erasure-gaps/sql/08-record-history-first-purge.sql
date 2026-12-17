-- 08 FIRST PURGE, by hand, once. Run 07 immediately before and compare.
-- Same rule as 07. Copies what it removes to a holding table first, checks the
-- two counts agree and that every current board row with a 'win' event still
-- has one, and rolls everything back if either check fails.
BEGIN;

CREATE TABLE public._record_history_purge_20261217 AS
SELECT e.*
  FROM public.gam_legend_pulse_events e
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
                                AND (n.created_at, n.id) > (e.created_at, e.id)) );

ALTER TABLE public._record_history_purge_20261217 ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  v_copied   bigint;
  v_removed  bigint;
  v_before   bigint;
  v_after    bigint;
BEGIN
  SELECT count(*) INTO v_copied FROM public._record_history_purge_20261217;

  SELECT count(*) INTO v_before
    FROM public.gam_course_legends l
   WHERE l.is_current
     AND EXISTS (SELECT 1 FROM public.gam_legend_pulse_events e
                  WHERE e.kind = 'win' AND e.course_id = l.course_id
                    AND e.category = l.category AND e.user_id = l.user_id);

  DELETE FROM public.gam_legend_pulse_events e
   USING public._record_history_purge_20261217 b
   WHERE e.id = b.id;
  GET DIAGNOSTICS v_removed = ROW_COUNT;

  SELECT count(*) INTO v_after
    FROM public.gam_course_legends l
   WHERE l.is_current
     AND EXISTS (SELECT 1 FROM public.gam_legend_pulse_events e
                  WHERE e.kind = 'win' AND e.course_id = l.course_id
                    AND e.category = l.category AND e.user_id = l.user_id);

  IF v_removed <> v_copied THEN
    RAISE EXCEPTION 'removed % but copied %: nothing changed', v_removed, v_copied;
  END IF;
  IF v_after <> v_before THEN
    RAISE EXCEPTION 'current board rows with an origin went from % to %: nothing changed', v_before, v_after;
  END IF;
  RAISE NOTICE 'record history: removed %, current board rows with an origin still %', v_removed, v_after;
END $$;

COMMIT;

-- UNDO (puts every removed event back):
--   INSERT INTO public.gam_legend_pulse_events
--   SELECT * FROM public._record_history_purge_20261217
--   ON CONFLICT (id) DO NOTHING;
-- When satisfied, remove the holding table (it holds the purged events until then):
--   DROP TABLE public._record_history_purge_20261217;
