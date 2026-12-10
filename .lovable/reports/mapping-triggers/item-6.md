# Item 6: divergence ledger and Health check (proposed, 10 Dec 2026 18:15 UTC)
Requirements (Ben): one automatic re-check before amber; first_seen_at so the panel shows age; >50 open mismatches, or >5 courses with >10 each, collapse into one red systemic line.
Schema proposed here and pasted in chat as 6.0 (read-only type check), 6.1 table, 6.2 read RPC; undo alongside each.
Design points:
- One open row per score (partial unique index). first_seen_at is kept while the score stays diverged, even if either course id changes; last_seen_at moves each pass.
- "Retry once" is a re-check of the mismatch, never a fix: a new row is unconfirmed; one re-check >=5 min later sets confirmed_at or clears it with cleared_by='recheck'. Only confirmed rows count toward amber or systemic. Nothing is auto-fixed.
- Grouping course for counts: effective course, else stored course.
- No direct client grants; read only through get_admin_course_divergence (definer, existing admin guard pattern from whsPipeline15).
- Writer (daily reconciliation + re-check) and the panel are item 7 / app work; this batch creates no job and writes no rows.
