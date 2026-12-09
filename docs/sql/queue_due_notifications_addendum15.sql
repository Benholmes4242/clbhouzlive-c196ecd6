-- HAND-RUN ONLY. General send_after sweep for Ben's updated notification trigger.
-- This is not a migration and the agent has not run it.
-- Schedule after applying: every five minutes, SELECT public.queue_due_notifications();
-- Null send_after is untouched. Due rows queue once, then become ordinary ledger rows.

CREATE OR REPLACE FUNCTION public.queue_due_notifications()
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  queued integer := 0;
BEGIN
  IF NOT (auth.uid() IS NULL AND session_user <> 'authenticator') THEN
    RAISE EXCEPTION 'not authorised';
  END IF;

  WITH due AS (
    SELECT n.*
    FROM public.notifications n
    WHERE n.send_after IS NOT NULL
      AND n.send_after <= now()
    ORDER BY n.send_after, n.id
    FOR UPDATE SKIP LOCKED
  ), inserted AS (
    INSERT INTO public.push_notification_queue
      (user_id, device_id, title, body, data)
    SELECT d.user_id,
           device.onesignal_external_id,
           d.title,
           d.message,
           coalesce(d.data, '{}'::jsonb) || jsonb_build_object(
             'type', d.type,
             'notification_id', d.id,
             'entity_type', d.entity_type,
             'entity_id', d.entity_id,
             'actor_user_id', d.actor_id
           )
    FROM due d
    JOIN public.user_push_devices device
      ON device.user_id = d.user_id AND device.enabled = true
    LEFT JOIN public.notification_preferences prefs
      ON prefs.user_id = d.user_id
    WHERE NOT (d.type = ANY(coalesce(prefs.muted_types, '{}'::text[])))
      AND NOT EXISTS (
        SELECT 1 FROM public.push_notification_queue q
        WHERE q.device_id = device.onesignal_external_id
          AND q.data->>'notification_id' = d.id::text
      )
    RETURNING id
  ), cleared AS (
    UPDATE public.notifications n
    SET send_after = NULL
    FROM due d
    WHERE n.id = d.id
    RETURNING n.id
  )
  SELECT count(*) INTO queued FROM inserted;

  RETURN queued;
END;
$$;

REVOKE ALL ON FUNCTION public.queue_due_notifications() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.queue_due_notifications() TO service_role;

-- Verification for Ben after applying:
-- SELECT public.queue_due_notifications();
-- Cron requested: every five minutes. No more frequent schedule is needed.
