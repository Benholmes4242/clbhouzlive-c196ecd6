-- 07 READ-ONLY. Dry run for the 90-day rule on record-history events.
-- Ben's ruling, 17 Dec 2026: the clock is the event's own created_at, never the
-- round date. Carve-out: the most recent 'win' event of a board row that is
-- still is_current = true is never purged, whatever its age.
-- Changes nothing. Run it, read the figures, then decide on 08.
WITH old AS (
  SELECT e.*,
         ( e.kind = 'win'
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
