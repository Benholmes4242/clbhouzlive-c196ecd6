-- READ ONLY. Storage scale and orphans, bucket by bucket.
-- An object is checked against every column that can hold a file address
-- (listed in "refs" below, table.column each), in three ways:
--   direct : a row holds this storage address (bucket + path), or the bare path
--   moved  : no row holds the storage address, but a row holds the SAME path at
--            media.clbhouz.co.uk (the row was repointed at Cloudflare; this
--            object is the copy left behind)
--   none   : no row holds it in any form
-- Two buckets have their own join instead:
--   share-cards   : round/<post id>.png  against  posts.id
--   message-media : the path inside messages.attachments, or message_media_trash.path
-- Empty buckets are listed too, so a bucket that exists with no objects shows 0.
-- Limit: a path stored with %-escapes that differ from the object name reads as "none".
WITH refs AS (
  SELECT 'post_media.media_url' AS src, media_url::text AS v FROM public.post_media WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'post_media.poster_url' AS src, poster_url::text AS v FROM public.post_media WHERE poster_url IS NOT NULL
  UNION ALL
  SELECT 'post_media.original_media_url' AS src, original_media_url::text AS v FROM public.post_media WHERE original_media_url IS NOT NULL
  UNION ALL
  SELECT 'post_media.hls_url' AS src, hls_url::text AS v FROM public.post_media WHERE hls_url IS NOT NULL
  UNION ALL
  SELECT 'post_draft_media.media_url' AS src, media_url::text AS v FROM public.post_draft_media WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'post_draft_media.poster_url' AS src, poster_url::text AS v FROM public.post_draft_media WHERE poster_url IS NOT NULL
  UNION ALL
  SELECT 'course_hole_media.media_url' AS src, media_url::text AS v FROM public.course_hole_media WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'course_hole_media.poster_url' AS src, poster_url::text AS v FROM public.course_hole_media WHERE poster_url IS NOT NULL
  UNION ALL
  SELECT 'course_place_media.media_url' AS src, media_url::text AS v FROM public.course_place_media WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'course_place_media.poster_url' AS src, poster_url::text AS v FROM public.course_place_media WHERE poster_url IS NOT NULL
  UNION ALL
  SELECT 'course_review_media.media_url' AS src, media_url::text AS v FROM public.course_review_media WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'course_review_media.poster_url' AS src, poster_url::text AS v FROM public.course_review_media WHERE poster_url IS NOT NULL
  UNION ALL
  SELECT 'course_media.media_url' AS src, media_url::text AS v FROM public.course_media WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'profile_media.media_url' AS src, media_url::text AS v FROM public.profile_media WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'profile_media.thumbnail_url' AS src, thumbnail_url::text AS v FROM public.profile_media WHERE thumbnail_url IS NOT NULL
  UNION ALL
  SELECT 'profile_media.header_extended_url' AS src, header_extended_url::text AS v FROM public.profile_media WHERE header_extended_url IS NOT NULL
  UNION ALL
  SELECT 'profile_media.header_strip_url' AS src, header_strip_url::text AS v FROM public.profile_media WHERE header_strip_url IS NOT NULL
  UNION ALL
  SELECT 'comments_v2.media_url' AS src, media_url::text AS v FROM public.comments_v2 WHERE media_url IS NOT NULL
  UNION ALL
  SELECT 'user_profiles.profile_photo_url' AS src, profile_photo_url::text AS v FROM public.user_profiles WHERE profile_photo_url IS NOT NULL
  UNION ALL
  SELECT 'user_profiles.background_image_url' AS src, background_image_url::text AS v FROM public.user_profiles WHERE background_image_url IS NOT NULL
  UNION ALL
  SELECT 'user_profiles.cover_photo_url' AS src, cover_photo_url::text AS v FROM public.user_profiles WHERE cover_photo_url IS NOT NULL
  UNION ALL
  SELECT 'user_profiles.header_photo_url' AS src, header_photo_url::text AS v FROM public.user_profiles WHERE header_photo_url IS NOT NULL
  UNION ALL
  SELECT 'user_profiles.logo_url' AS src, logo_url::text AS v FROM public.user_profiles WHERE logo_url IS NOT NULL
  UNION ALL
  SELECT 'user_profiles.profile_video_url' AS src, profile_video_url::text AS v FROM public.user_profiles WHERE profile_video_url IS NOT NULL
  UNION ALL
  SELECT 'user_profiles.profile_video_thumbnail_url' AS src, profile_video_thumbnail_url::text AS v FROM public.user_profiles WHERE profile_video_thumbnail_url IS NOT NULL
  UNION ALL
  SELECT 'business_accounts.logo_url' AS src, logo_url::text AS v FROM public.business_accounts WHERE logo_url IS NOT NULL
  UNION ALL
  SELECT 'business_accounts.cover_image_url' AS src, cover_image_url::text AS v FROM public.business_accounts WHERE cover_image_url IS NOT NULL
  UNION ALL
  SELECT 'business_verification_requests.proof_document_url' AS src, proof_document_url::text AS v FROM public.business_verification_requests WHERE proof_document_url IS NOT NULL
  UNION ALL
  SELECT 'golfer_verification_requests.evidence_url' AS src, evidence_url::text AS v FROM public.golfer_verification_requests WHERE evidence_url IS NOT NULL
  UNION ALL
  SELECT 'logos.file_url' AS src, file_url::text AS v FROM public.logos WHERE file_url IS NOT NULL
  UNION ALL
  SELECT 'conversations.avatar_url' AS src, avatar_url::text AS v FROM public.conversations WHERE avatar_url IS NOT NULL
  UNION ALL
  SELECT 'events.cover_image_url' AS src, cover_image_url::text AS v FROM public.events WHERE cover_image_url IS NOT NULL
  UNION ALL
  SELECT 'golf_courses.thumbnail_image' AS src, thumbnail_image::text AS v FROM public.golf_courses WHERE thumbnail_image IS NOT NULL
  UNION ALL
  SELECT 'explore_featured_courses.card_media_url' AS src, card_media_url::text AS v FROM public.explore_featured_courses WHERE card_media_url IS NOT NULL
  UNION ALL
  SELECT 'explore_regions.hero_image_url' AS src, hero_image_url::text AS v FROM public.explore_regions WHERE hero_image_url IS NOT NULL
  UNION ALL
  SELECT 'news_articles.image_url' AS src, image_url::text AS v FROM public.news_articles WHERE image_url IS NOT NULL
  UNION ALL
  SELECT 'tour_stories.image_url' AS src, image_url::text AS v FROM public.tour_stories WHERE image_url IS NOT NULL
  UNION ALL
  SELECT 'amateur_stories.image_url' AS src, image_url::text AS v FROM public.amateur_stories WHERE image_url IS NOT NULL
  UNION ALL
  SELECT 'user_bag.image_url' AS src, image_url::text AS v FROM public.user_bag WHERE image_url IS NOT NULL
  UNION ALL
  SELECT 'user_courses.photo_url' AS src, photo_url::text AS v FROM public.user_courses WHERE photo_url IS NOT NULL
  UNION ALL
  SELECT 'caddie_logs.audio_url' AS src, audio_url::text AS v FROM public.caddie_logs WHERE audio_url IS NOT NULL
  UNION ALL
  SELECT 'swing_sessions.video_url' AS src, video_url::text AS v FROM public.swing_sessions WHERE video_url IS NOT NULL
  UNION ALL
  SELECT 'swing_visuals.url' AS src, url::text AS v FROM public.swing_visuals WHERE url IS NOT NULL
  UNION ALL
  SELECT 'pro_ai_analyses.video_url' AS src, video_url::text AS v FROM public.pro_ai_analyses WHERE video_url IS NOT NULL
  UNION ALL
  SELECT 'college_media.logo_url' AS src, logo_url::text AS v FROM public.college_media WHERE logo_url IS NOT NULL
  UNION ALL
  SELECT 'country_flags.flag_url' AS src, flag_url::text AS v FROM public.country_flags WHERE flag_url IS NOT NULL
  UNION ALL
  SELECT 'player_media.headshot_url' AS src, headshot_url::text AS v FROM public.player_media WHERE headshot_url IS NOT NULL
  UNION ALL
  SELECT 'tournament_result_meta.course_image_url' AS src, course_image_url::text AS v FROM public.tournament_result_meta WHERE course_image_url IS NOT NULL
  UNION ALL
  SELECT 'tournament_result_meta.winner_photo_url' AS src, winner_photo_url::text AS v FROM public.tournament_result_meta WHERE winner_photo_url IS NOT NULL
  UNION ALL
  SELECT 'championship_seasons.sponsor_logo_url' AS src, sponsor_logo_url::text AS v FROM public.championship_seasons WHERE sponsor_logo_url IS NOT NULL
  UNION ALL
  SELECT 'division_config.icon_url' AS src, icon_url::text AS v FROM public.division_config WHERE icon_url IS NOT NULL
  UNION ALL
  SELECT 'season_shop_items.icon_url' AS src, icon_url::text AS v FROM public.season_shop_items WHERE icon_url IS NOT NULL
  UNION ALL
  SELECT 'season_shop_items.preview_url' AS src, preview_url::text AS v FROM public.season_shop_items WHERE preview_url IS NOT NULL
  UNION ALL
  SELECT 'message_media_trash.path' AS src, path::text AS v FROM public.message_media_trash WHERE path IS NOT NULL
),
keys AS (
  SELECT DISTINCT CASE
    WHEN v ~ '/storage/v1/(object|render/image)/' THEN
      'sb:' || split_part(regexp_replace(v, '^.*/storage/v1/(object|render/image)/(public|sign|authenticated)/', ''), '?', 1)
    WHEN v ~ '^https?://media\.clbhouz\.co\.uk/' THEN
      'r2:' || split_part(regexp_replace(v, '^https?://media\.clbhouz\.co\.uk/(cdn-cgi/image/[^/]+/)?', ''), '?', 1)
    WHEN v !~ '^https?://' THEN 'bare:' || ltrim(v, '/')
  END AS k
  FROM refs
),
obj AS (
  SELECT o.bucket_id, o.name, coalesce((o.metadata->>'size')::bigint, 0) AS bytes,
    CASE
      WHEN o.bucket_id = 'share-cards' THEN
        CASE WHEN EXISTS (SELECT 1 FROM public.posts p
                          WHERE p.id::text = substring(o.name from '^round/([0-9a-f-]{36})\.png$'))
             THEN 'direct' ELSE 'none' END
      WHEN o.bucket_id = 'message-media' THEN
        CASE WHEN EXISTS (SELECT 1 FROM public.messages m WHERE m.attachments::text LIKE '%' || o.name || '%')
               OR EXISTS (SELECT 1 FROM public.message_media_trash t WHERE t.path = o.name)
             THEN 'direct' ELSE 'none' END
      WHEN EXISTS (SELECT 1 FROM keys WHERE k IN ('sb:' || o.bucket_id || '/' || o.name,
                                                  'bare:' || o.name,
                                                  'bare:' || o.bucket_id || '/' || o.name)) THEN 'direct'
      WHEN EXISTS (SELECT 1 FROM keys WHERE k = 'r2:' || o.name) THEN 'moved'
      ELSE 'none'
    END AS state
  FROM storage.objects o
)
SELECT b.id AS bucket, b.public,
  count(obj.name)                                             AS objects,
  coalesce(sum(obj.bytes), 0)                                 AS bytes,
  count(*) FILTER (WHERE obj.state = 'direct')                AS direct_objects,
  coalesce(sum(obj.bytes) FILTER (WHERE obj.state = 'direct'), 0) AS direct_bytes,
  count(*) FILTER (WHERE obj.state = 'moved')                 AS moved_objects,
  coalesce(sum(obj.bytes) FILTER (WHERE obj.state = 'moved'), 0)  AS moved_bytes,
  count(*) FILTER (WHERE obj.state = 'none')                  AS none_objects,
  coalesce(sum(obj.bytes) FILTER (WHERE obj.state = 'none'), 0)   AS none_bytes
FROM storage.buckets b
LEFT JOIN obj ON obj.bucket_id = b.id
GROUP BY b.id, b.public
ORDER BY bytes DESC, b.id;
