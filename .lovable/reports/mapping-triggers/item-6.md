# Item 6: divergence ledger and Health check (proposed, 10 Dec 2026 18:15 UTC)
Requirements (Ben): one automatic re-check before amber; first_seen_at so the panel shows age; >50 open mismatches, or >5 courses with >10 each, collapse into one red systemic line.
Schema proposed here and pasted in chat as 6.0 (read-only type check), 6.1 table, 6.2 read RPC; undo alongside each.
Design points:
- One open row per score (partial unique index). first_seen_at is kept while the score stays diverged, even if either course id changes; last_seen_at moves each pass.
- "Retry once" is a re-check of the mismatch, never a fix: a new row is unconfirmed; one re-check >=5 min later sets confirmed_at or clears it with cleared_by='recheck'. Only confirmed rows count toward amber or systemic. Nothing is auto-fixed.
- Grouping course for counts: effective course, else stored course.
- No direct client grants; read only through get_admin_course_divergence (definer, existing admin guard pattern from whsPipeline15).
- Writer (daily reconciliation + re-check) and the panel are item 7 / app work; this batch creates no job and writes no rows.

## Ruling 18:38 UTC
- R1 replaced by Ben's post-condition version (no placeholders; asserts all ten ids exist, none has a course, each reads its intended method). R0 unchanged, is the undo. Rule: never hand over a runnable statement with a placeholder in an executable position; never assert row_count against a count from the same predicate.
- 6.2 keeps unqualified `drop table if exists _open` (pg_temp suggestion withdrawn). 6.1/6.2 approved; double-call verify reads the last result set.
- Open for item 7: echo_review rows (Carnoustie Burnside, Dale Hill-The Old Course, Royal Ashdown West) are re-attempted every pass at fixed 0.300, no suggestion — decide a retry cap.

## Post-00:00 check (read-only, run after the 11 Dec 00:00 UTC pass)
```sql
select c.name, w.match_method, w.golf_course_id, w.echo_attempted_at,
       (w.echo_attempted_at >= '2026-12-11 00:00:00+00') as touched_after_fix
from public.whs_to_golf_course_map w
join public.whs_courses c on c.id = w.whs_course_id
where w.whs_course_id in (
  '141a6f7e-4165-45c6-8282-bcebc346987a','cff119a9-147a-455b-8c06-ad84768d2457',
  '562c1cda-fa57-4758-9629-ce2aebc3869c','733a1f05-8cb1-45f4-93ac-bf324c954672',
  'e469e51c-ecb7-4722-b88b-157caf549ed5','e622ef83-c910-4c6e-bee6-b790e447416d',
  '30ac6b01-581c-4418-9d59-5cce16bd83cb','7bf44fc9-da6e-4f0f-82a2-c5e56408b38c',
  '7e66dc1b-fdd0-4b1e-8e8f-edde82f17f63','c0b824de-3a75-41fd-9d19-d6fb4fc19003')
order by c.name;
```
Pass: 10 rows; nine `create_new_course_suggested`, International Course `not_a_venue`; all courses null; every `touched_after_fix` false or null.
Fail: any row true or relabelled → the fix has not held; do not repeat the restore until selection is corrected.
Under-count risk: none for a pass/fail — a missing row (fewer than 10) is itself a failure. Caveat: if the 00:00 pass has not finished when this runs, a pass means "not yet touched", so run it after the orchestrator's run completes.
