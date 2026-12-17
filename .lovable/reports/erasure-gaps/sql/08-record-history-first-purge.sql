-- 08 FIRST PURGE, by hand, once. Run 7c immediately before and compare.
-- One transaction: the indexes, the run log, the holding schema, the purge.
-- Either self-check failing rolls ALL of it back.
BEGIN;

-- Indexes the rule needs (no-ops if these names already exist).
CREATE INDEX IF NOT EXISTS gam_legend_pulse_events_created_at_idx
  ON public.gam_legend_pulse_events (created_at);
CREATE INDEX IF NOT EXISTS gam_legend_pulse_events_win_origin_idx
  ON public.gam_legend_pulse_events (course_id, category, user_id, created_at, id)
  WHERE kind = 'win';
CREATE INDEX IF NOT EXISTS gam_course_legends_standing_idx
  ON public.gam_course_legends (course_id, category, user_id)
  WHERE is_current AND rank = 1;

-- The run log: one row per run, counts only, kept indefinitely.
CREATE TABLE public.gam_record_history_retention_log (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ran_at        timestamptz NOT NULL DEFAULT now(),
  cutoff        timestamptz NOT NULL,
  rows_removed  bigint      NOT NULL,
  source        text        NOT NULL DEFAULT 'nightly'
);
ALTER TABLE public.gam_record_history_retention_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.gam_record_history_retention_log FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE public.gam_record_history_retention_log IS
  'Evidence that the 90-day rule on gam_legend_pulse_events ran: one row per run (when, cut-off used, rows removed). Counts only, no personal data. Kept indefinitely.';

-- The holding area, outside the API schema. No app role can read it.
-- DROP IT BY 24 DECEMBER 2026 (see the foot of this statement).
CREATE SCHEMA record_history_undo_20261217;
REVOKE ALL ON SCHEMA record_history_undo_20261217 FROM PUBLIC;

CREATE TABLE record_history_undo_20261217.gam_legend_pulse_events AS
SELECT e.*
  FROM public.gam_legend_pulse_events e
 WHERE e.created_at < now() - interval '90 days'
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
                                AND (n.created_at, n.id) > (e.created_at, e.id)) );

DO $$
DECLARE
  v_copied   bigint;
  v_removed  bigint;
  v_before   bigint;
  v_after    bigint;
BEGIN
  SELECT count(*) INTO v_copied FROM record_history_undo_20261217.gam_legend_pulse_events;

  SELECT count(*) INTO v_before
    FROM public.gam_course_legends l
   WHERE l.is_current AND l.rank = 1
     AND EXISTS (SELECT 1 FROM public.gam_legend_pulse_events e
                  WHERE e.kind = 'win' AND e.course_id = l.course_id
                    AND e.category = l.category AND e.user_id = l.user_id);

  DELETE FROM public.gam_legend_pulse_events e
   USING record_history_undo_20261217.gam_legend_pulse_events b
   WHERE e.id = b.id;
  GET DIAGNOSTICS v_removed = ROW_COUNT;

  SELECT count(*) INTO v_after
    FROM public.gam_course_legends l
   WHERE l.is_current AND l.rank = 1
     AND EXISTS (SELECT 1 FROM public.gam_legend_pulse_events e
                  WHERE e.kind = 'win' AND e.course_id = l.course_id
                    AND e.category = l.category AND e.user_id = l.user_id);

  IF v_removed <> v_copied THEN
    RAISE EXCEPTION 'removed % but copied %: nothing changed', v_removed, v_copied;
  END IF;
  IF v_after <> v_before THEN
    RAISE EXCEPTION 'standing records with an origin went from % to %: nothing changed', v_before, v_after;
  END IF;

  INSERT INTO public.gam_record_history_retention_log (cutoff, rows_removed, source)
  VALUES (now() - interval '90 days', v_removed, 'first purge');

  RAISE NOTICE 'record history: removed %, standing records with an origin still %', v_removed, v_after;
END $$;

COMMIT;

-- UNDO (puts every removed event back; leaves the log row as the record of the run):
--   INSERT INTO public.gam_legend_pulse_events
--   SELECT * FROM record_history_undo_20261217.gam_legend_pulse_events
--   ON CONFLICT (id) DO NOTHING;
-- BY 24 DECEMBER 2026, once satisfied, remove the holding area. It holds the
-- purged events until then, and must not outlive that date:
--   DROP SCHEMA record_history_undo_20261217 CASCADE;
