-- 07 READ-ONLY. Three parts, run each on its own. Changes nothing.
-- Rule (Ben, 17 Dec 2026): an event goes 90 days after it was WRITTEN
-- (created_at). Kept whatever its age: the most recent 'win' event of the
-- STANDING record, i.e. a board row that is is_current AND rank = 1.

-- 7a. The columns the rule uses, with their types, on both tables.
--     Expect: course_id, category, user_id the same type on both tables.
--     If any differs, or a column is missing, STOP and send me this output.
SELECT table_name, column_name, data_type, udt_name, is_nullable
  FROM information_schema.columns
 WHERE table_schema = 'public'
   AND ( (table_name = 'gam_legend_pulse_events'
          AND column_name IN ('id','kind','course_id','category','user_id','created_at','occurred_at'))
      OR (table_name = 'gam_course_legends'
          AND column_name IN ('course_id','category','user_id','is_current','rank')) )
 ORDER BY table_name, column_name;

-- 7b. The indexes on both tables today.
SELECT tablename, indexname, indexdef
  FROM pg_indexes
 WHERE schemaname = 'public'
   AND tablename IN ('gam_legend_pulse_events', 'gam_course_legends')
 ORDER BY tablename, indexname;

-- 7c. The dry run.
WITH old AS (
  SELECT e.*,
         ( e.kind = 'win'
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
                              AND (n.created_at, n.id) > (e.created_at, e.id))
         ) AS kept_as_origin
    FROM public.gam_legend_pulse_events e
   WHERE e.created_at < now() - interval '90 days'
)
SELECT (SELECT count(*) FROM public.gam_legend_pulse_events)            AS events_in_all,
       count(*)                                                         AS older_than_90_days,
       count(*) FILTER (WHERE kept_as_origin)                           AS kept_as_standing_origin,
       count(*) FILTER (WHERE NOT kept_as_origin)                       AS would_be_removed,
       count(*) FILTER (WHERE NOT kept_as_origin AND kind = 'win')      AS removed_win,
       count(*) FILTER (WHERE NOT kept_as_origin AND kind = 'threat')   AS removed_threat,
       count(*) FILTER (WHERE NOT kept_as_origin AND kind NOT IN ('win','threat')) AS removed_other_kind,
       min(created_at)                                                  AS oldest_event_written
  FROM old;
