-- READ ONLY. Six short questions. Run each on its own.

-- A. Where do the rows point? One line per table, column and store.
SELECT src, store, count(*) AS n FROM (
  SELECT 'course_hole_media.media_url' AS src, media_url AS v FROM public.course_hole_media
  UNION ALL SELECT 'course_place_media.media_url', media_url FROM public.course_place_media
  UNION ALL SELECT 'course_media.media_url', media_url FROM public.course_media
  UNION ALL SELECT 'course_review_media.media_url', media_url FROM public.course_review_media
  UNION ALL SELECT 'post_media.media_url', media_url FROM public.post_media
  UNION ALL SELECT 'post_media.poster_url', poster_url FROM public.post_media
  UNION ALL SELECT 'profile_media.media_url', media_url FROM public.profile_media
  UNION ALL SELECT 'comments_v2.media_url', media_url FROM public.comments_v2
  UNION ALL SELECT 'user_profiles.profile_photo_url', profile_photo_url FROM public.user_profiles
) r
CROSS JOIN LATERAL (SELECT CASE
  WHEN r.v IS NULL THEN 'empty'
  WHEN r.v ~ '/storage/v1/' THEN 'database storage: ' || substring(r.v from '/storage/v1/(?:object|render/image)/(?:public|sign|authenticated)/([^/]+)/')
  WHEN r.v ~ '^https?://media\.clbhouz\.co\.uk/' THEN 'media.clbhouz.co.uk: ' || coalesce(substring(r.v from 'clbhouz\.co\.uk/[0-9a-f-]{36}/([^/]+)/'), 'other')
  WHEN r.v ~ 'cloudflarestream\.com|videodelivery\.net' THEN 'video service'
  WHEN r.v !~ '^https?://' THEN 'bare path'
  ELSE 'other host: ' || substring(r.v from '^https?://([^/]+)')
END AS store) s
GROUP BY src, store ORDER BY src, n DESC;

-- B. The small buckets, object by object.
SELECT bucket_id, name, owner, created_at, (metadata->>'size')::bigint AS bytes, metadata->>'mimetype' AS type
FROM storage.objects
WHERE bucket_id IN ('documents', 'public-assets', 'logos', 'profile-images', 'message-media')
ORDER BY bucket_id, created_at;

-- C. Share images: how many belong to a post that still exists, and to a round post.
SELECT count(*) AS cards,
  count(*) FILTER (WHERE p.id IS NOT NULL) AS post_exists,
  count(*) FILTER (WHERE p.id IS NOT NULL AND coalesce(p.whs_score_id, p.attached_score_id) IS NOT NULL) AS post_has_round,
  count(*) FILTER (WHERE p.id IS NULL) AS post_gone
FROM storage.objects o
LEFT JOIN public.posts p ON p.id::text = substring(o.name from '^round/([0-9a-f-]{36})\.png$')
WHERE o.bucket_id = 'share-cards';

-- D. Database functions that write the record boards (names and facts only).
SELECT p.proname,
  p.prosrc ~* 'update\s+(public\.)?gam_course_legends' AS updates_board,
  p.prosrc ~* 'insert\s+into\s+(public\.)?gam_course_legends' AS inserts_board,
  p.prosrc ~* 'set[^;]*\mrank\M\s*=' AS sets_rank
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.prosrc ~* 'gam_course_legends'
  AND (p.prosrc ~* 'update\s+(public\.)?gam_course_legends' OR p.prosrc ~* 'insert\s+into\s+(public\.)?gam_course_legends')
ORDER BY p.proname;

-- E. get_legend_pulse: how it is guarded, what it reads, who may call it, what calls it.
SELECT p.proname, p.prosecdef AS runs_as_owner, l.lanname,
  p.prosrc ~* 'auth\.uid\(\)' AS checks_caller,
  (SELECT string_agg(DISTINCT m[1], ', ') FROM regexp_matches(p.prosrc, '(?:from|join)\s+(?:public\.)?([a-z_0-9]+)', 'gi') m) AS reads,
  (SELECT string_agg(grantee || ':' || privilege_type, ', ') FROM information_schema.routine_privileges rp
     WHERE rp.routine_schema = 'public' AND rp.routine_name = p.proname) AS may_call,
  (SELECT string_agg(q.proname, ', ') FROM pg_proc q JOIN pg_namespace qn ON qn.oid = q.pronamespace
     WHERE qn.nspname = 'public' AND q.oid <> p.oid AND q.prosrc ~* 'get_legend_pulse') AS called_by_functions,
  (SELECT count(*) FROM cron.job j WHERE j.command ~* 'get_legend_pulse') AS scheduled_jobs
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace JOIN pg_language l ON l.oid = p.prolang
WHERE n.nspname = 'public' AND p.proname = 'get_legend_pulse';

-- F. Record-history events by age, on both dates, for the 90-day rule.
SELECT kind,
  count(*) AS events,
  count(*) FILTER (WHERE created_at  < now() - interval '90 days') AS written_over_90_days_ago,
  count(*) FILTER (WHERE occurred_at < now() - interval '90 days') AS round_played_over_90_days_ago,
  min(created_at) AS first_written, max(created_at) AS last_written
FROM public.gam_legend_pulse_events
GROUP BY kind ORDER BY kind;
