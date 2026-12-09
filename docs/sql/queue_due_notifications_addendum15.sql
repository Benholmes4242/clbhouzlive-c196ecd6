-- HAND-RUN ONLY. Not a migration; the agent has not run it.
-- Ben applied the authoritative version on 9 Dec 2026. This file mirrors his
-- description of it; if the two ever differ, the applied function wins.
--
-- Releasing a row is the job's only business. Setting send_after to NULL fires
-- on_notification_queue_push_when_due (AFTER UPDATE OF send_after), which calls
-- auto_queue_push_notification and queues the push with its mutes, business
-- recipient branch and title/body fallbacks. Never insert into
-- push_notification_queue here: the superseded draft did, which would have
-- queued every deferred notification twice.
--
-- Schedule: every five minutes, SELECT public.queue_due_notifications();

CREATE OR REPLACE FUNCTION public.queue_due_notifications()
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  released integer := 0;
BEGIN
  IF NOT (auth.uid() IS NULL AND session_user <> 'authenticator') THEN
    RAISE EXCEPTION 'not authorised';
  END IF;

  WITH due AS (
    SELECT n.id
    FROM public.notifications n
    WHERE n.send_after IS NOT NULL
      AND n.send_after <= now()
    ORDER BY n.send_after, n.id
    LIMIT 500
    FOR UPDATE SKIP LOCKED
  )
  UPDATE public.notifications n
  SET send_after = NULL
  FROM due d
  WHERE n.id = d.id;

  GET DIAGNOSTICS released = ROW_COUNT;
  RETURN released;
END;
$$;

REVOKE ALL ON FUNCTION public.queue_due_notifications() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.queue_due_notifications() TO service_role;
