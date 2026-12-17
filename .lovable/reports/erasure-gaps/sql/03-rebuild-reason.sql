-- A record board rebuilt because a member's data went is marked with its
-- reason, and the trigger that writes record-history events and the "beat
-- your record" notice skips marked rows. Run ONLY if 02 shows the trigger
-- gam_legend_pulse_emit exactly as: AFTER INSERT, FOR EACH ROW,
-- WHEN (new.rank = 1 AND new.is_current = true). If it differs, stop.
BEGIN;
ALTER TABLE public.gam_course_legends ADD COLUMN IF NOT EXISTS rebuild_reason text;
ALTER TABLE public.gam_course_legends DROP CONSTRAINT IF EXISTS gam_course_legends_rebuild_reason_check;
ALTER TABLE public.gam_course_legends ADD CONSTRAINT gam_course_legends_rebuild_reason_check
  CHECK (rebuild_reason IS NULL OR rebuild_reason IN ('erasure','deletion'));
COMMENT ON COLUMN public.gam_course_legends.rebuild_reason IS
  'Set only when the board was rebuilt because a member''s data went. Marked rows write no history event and no notice.';
DROP TRIGGER IF EXISTS gam_legend_pulse_emit ON public.gam_course_legends;
CREATE TRIGGER gam_legend_pulse_emit
AFTER INSERT ON public.gam_course_legends
FOR EACH ROW
WHEN (NEW.rank = 1 AND NEW.is_current = true AND NEW.rebuild_reason IS NULL)
EXECUTE FUNCTION public.gam_emit_legend_pulse_event();
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public'
                 AND table_name='gam_course_legends' AND column_name='rebuild_reason') THEN
    RAISE EXCEPTION 'reason column missing';
  END IF;
  IF (SELECT pg_get_triggerdef(oid) FROM pg_trigger WHERE tgrelid='public.gam_course_legends'::regclass
      AND tgname='gam_legend_pulse_emit') NOT LIKE '%rebuild_reason IS NULL%' THEN
    RAISE EXCEPTION 'trigger does not skip marked rows';
  END IF;
  IF EXISTS (SELECT 1 FROM public.gam_course_legends WHERE rebuild_reason IS NOT NULL) THEN
    RAISE EXCEPTION 'unexpected marked rows: nothing is backfilled';
  END IF;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';

-- UNDO
-- BEGIN;
-- DROP TRIGGER IF EXISTS gam_legend_pulse_emit ON public.gam_course_legends;
-- CREATE TRIGGER gam_legend_pulse_emit AFTER INSERT ON public.gam_course_legends
--   FOR EACH ROW WHEN (NEW.rank = 1 AND NEW.is_current = true)
--   EXECUTE FUNCTION public.gam_emit_legend_pulse_event();
-- ALTER TABLE public.gam_course_legends DROP CONSTRAINT IF EXISTS gam_course_legends_rebuild_reason_check;
-- ALTER TABLE public.gam_course_legends DROP COLUMN IF EXISTS rebuild_reason;
-- COMMIT;
-- NOTIFY pgrst, 'reload schema';
