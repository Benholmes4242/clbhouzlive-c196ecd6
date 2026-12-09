-- HAND-RUN ONLY. Addendum 15 observability; this is not a migration.
-- The agent has not run this statement. Verify the referenced live columns first.
-- Queue identity is (connection_id, run_date, run_hour), supplied by Ben.

CREATE OR REPLACE FUNCTION public.get_admin_whs_pipeline()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  latest_date date;
  latest_hour integer;
  result jsonb;
BEGIN
  IF NOT (public.admin_is_full() OR (auth.uid() IS NULL AND session_user <> 'authenticator')) THEN RAISE EXCEPTION 'not authorised'; END IF;

  SELECT q.run_date, q.run_hour
    INTO latest_date, latest_hour
  FROM public.whs_sync_queue q
  ORDER BY q.run_date DESC, q.run_hour DESC
  LIMIT 1;

  WITH run_rows AS (
    SELECT q.*
    FROM public.whs_sync_queue q
    WHERE q.run_date = latest_date AND q.run_hour = latest_hour
  ), slowest AS (
    SELECT r.user_id,
           coalesce(p.display_name, p.username, 'Member') AS name,
           extract(epoch FROM (r.completed_at - r.claimed_at)) AS seconds,
           r.rounds_new
    FROM run_rows r
    LEFT JOIN public.user_profiles p ON p.id = r.user_id
    WHERE r.claimed_at IS NOT NULL AND r.completed_at IS NOT NULL
    ORDER BY r.completed_at - r.claimed_at DESC
    LIMIT 5
  ), token AS (
    SELECT c.value::jsonb AS payload
    FROM public.app_config c
    WHERE c.key = 'whs_sync_last_enqueue'
  )
  SELECT jsonb_build_object(
    'run_date', latest_date,
    'run_hour', latest_hour,
    'enqueued', (SELECT count(*) FROM run_rows),
    'completed', (SELECT count(*) FROM run_rows WHERE completed_at IS NOT NULL),
    'failed', (SELECT count(*) FROM run_rows WHERE failed_at IS NOT NULL),
    'released', (SELECT count(*) FROM run_rows WHERE released_at IS NOT NULL),
    'drain_seconds', (SELECT extract(epoch FROM (max(completed_at) - min(claimed_at))) FROM run_rows),
    'errors', jsonb_build_object(
      'auth', (SELECT count(*) FROM run_rows WHERE last_error ~* 'auth_failed|\b401\b|\b403\b|unauthori[sz]ed|invalid credentials'),
      'transient', (SELECT count(*) FROM run_rows WHERE last_error ~* '\b5[0-9][0-9]\b|timed? ?out|timeout|AbortError|eg_unavailable|transient_error|unavailable'
                    AND last_error !~* 'auth_failed|\b401\b|\b403\b|unauthori[sz]ed|invalid credentials'),
      'other', (SELECT count(*) FROM run_rows WHERE last_error IS NOT NULL
                    AND last_error !~* 'auth_failed|\b401\b|\b403\b|unauthori[sz]ed|invalid credentials'
                    AND last_error !~* '\b5[0-9][0-9]\b|timed? ?out|timeout|AbortError|eg_unavailable|transient_error|unavailable')
    ),
    'slowest', coalesce((SELECT jsonb_agg(to_jsonb(s)) FROM slowest s), '[]'::jsonb),
    'token', coalesce((SELECT payload FROM token), '{}'::jsonb)
  ) INTO result;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_whs_pipeline() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_whs_pipeline() TO authenticated, service_role;

-- Verification for Ben after applying:
-- SELECT public.get_admin_whs_pipeline();
