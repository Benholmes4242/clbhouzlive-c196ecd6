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

## Post-00:00 check — one check, two conditions (read-only, run after the 11 Dec 00:00 UTC pass has finished)
Neither half is ever reported without the other: the ten untouched proves the guard; the three touched proves the engine still runs.
```sql
with ids(whs_course_id, role) as (values
  ('141a6f7e-4165-45c6-8282-bcebc346987a'::uuid,'protected'),('cff119a9-147a-455b-8c06-ad84768d2457','protected'),
  ('562c1cda-fa57-4758-9629-ce2aebc3869c','protected'),('733a1f05-8cb1-45f4-93ac-bf324c954672','protected'),
  ('e469e51c-ecb7-4722-b88b-157caf549ed5','protected'),('e622ef83-c910-4c6e-bee6-b790e447416d','protected'),
  ('30ac6b01-581c-4418-9d59-5cce16bd83cb','protected'),('7bf44fc9-da6e-4f0f-82a2-c5e56408b38c','protected'),
  ('7e66dc1b-fdd0-4b1e-8e8f-edde82f17f63','protected'),('c0b824de-3a75-41fd-9d19-d6fb4fc19003','protected'),
  ('8770b007-d23c-4eba-b1af-7f88c38d7d48','control'),('94ffc7ef-0fd6-4f52-a899-0da1419b2569','control'),
  ('acd26d6d-3159-4f92-9751-c2de729614b7','control'))
select i.role, c.name, w.match_method, w.golf_course_id, w.reviewed_at, w.echo_attempted_at,
       coalesce(w.echo_attempted_at >= '2026-12-11 00:00:00+00', false) as attempted_after_fix,
       case i.role
         when 'protected' then w.golf_course_id is null
              and coalesce(w.echo_attempted_at >= '2026-12-11 00:00:00+00', false) = false
              and w.match_method = case when i.whs_course_id = 'c0b824de-3a75-41fd-9d19-d6fb4fc19003'
                                        then 'not_a_venue' else 'create_new_course_suggested' end
         else coalesce(w.echo_attempted_at >= '2026-12-11 00:00:00+00', false)
       end as row_ok
from ids i
left join public.whs_to_golf_course_map w on w.whs_course_id = i.whs_course_id
left join public.whs_courses c on c.id = i.whs_course_id
order by i.role desc, c.name;
```
Pass: exactly 13 rows and every `row_ok` true — ten `protected` untouched with their labels and no course, three `control` attempted at or after 00:00.
Fail, guard: any `protected` row false — fix has not held; do not repeat the restore until selection is corrected.
Fail, engine: protected all true but any `control` false — selection excludes too much (or the pass did not run); a false clean, not a working fix.
False-pass risks: running before the pass finishes (controls false → reads as engine fail, rerun later, not a pass); a missing map row gives null `row_ok`, which is not true, so it cannot pass.

## Amendment 18:52 UTC — engine criterion raised one level
Ben's amended query is authoritative: the control branch reads a table-wide `rows_attempted_in_pass` (rows with `echo_attempted_at >= 2026-12-11 00:00`) > 0. Pass stays 13 rows, `row_ok` all true. Zero attempted = pass not finished, not engine broken. The three control rows stay in the output as evidence for item 7's retry cap (track them at 00:00, 06:00, 12:00: fixed 0.300, no suggestion each time = the loop to cap).

## Finding: orchestrator batch size (from code, gam-course-mapping-orchestrator/index.ts)
- `BATCH_SIZE = 25` (line 27): at most 25 candidates per scheduled pass. `COURSES_MODE_MAX_IDS = 25` for named-list mode.
- Order: whs_courses with no map row first, then retryable map rows, then `.slice(0, 25)`. No ordering on either read, so which retryable rows enter is not deterministic.
- Defect: the two selection reads use `.limit(50000)`, but PostgREST returns at most 1000 rows (the same file's `pageAll` says so and pages correctly elsewhere). If either table exceeds 1000 rows, mapped courses past row 1000 are classed as "no map row", fill the front of the batch, and are then dropped at the pre-tier re-check as `skipped_already_mapped`. That is a candidate explanation for 15 attempted of 23 null rows with a batch of 25; it is an inference, not measured. Logs for the 18:00 run are not retrievable from here.
- Measure (read-only, Ben):
  `select (select count(*) from public.whs_to_golf_course_map) as map_rows, (select count(*) from public.whs_courses) as whs_courses;`
  Either over 1000 confirms the truncation path is live.
- Not fixed tonight: changing selection the night its first post-fix pass runs would confound the 00:00 check. Proposed fix (switch both reads to `pageAll`) waits for a ruling. Item 7's reconciliation must not assume one pass sees every candidate.

## Ruling 18:59 — two findings kept apart

### Finding A — 15 of 23 attempted at 18:00: UNEXPLAINED
The batch cap did not bind (23 < 25). Recorded as unexplained pending the mechanism; not attributed to pagination.

Code read of the pre-fix orchestrator (`2b7eb33334^`, version `2026-10-26-courses-mode-v3`), selection lines 132–157:
- No cooldown, no country filter, no round-count filter, no ordering, no downstream limit below 25. Every map row with `golf_course_id` null became a candidate. Selection, as code, cannot exclude an eligible null row unless missing-map-row courses (which go first) take more than 2 of the 25 slots.

Per-course paths that end without writing `echo_attempted_at` (only `persist` in echo `index.ts:629` writes it):
1. Tier 1–3 backfill returned a mapping method → course attached, no Echo (would show a course, so not one of the eight unless later detached).
2. Echo returned non-OK (`index.ts:148` catch → 500; orchestrator logs `course_error`, `continue`).
3. Echo deferred on unreadable threshold (`index.ts:115`) — no write.
4. Not in code: the platform's wall-clock limit ends a sequential run of up to 25 × (backfill + three model calls) part-way; every candidate after the cut is untouched. This fits "the first N attempted, the rest not", but is a hypothesis, not a measurement.

Logs: no orchestrator logs retrievable (checked again 18:59). Distinguishing query (read-only, run any time; under-counts nothing but cannot show order for rows Echo never wrote):
```sql
select m.whs_course_id, w.name, m.match_method, m.echo_attempted_at, m.matched_at
from whs_to_golf_course_map m join whs_courses w on w.id = m.whs_course_id
where m.echo_attempted_at >= '2026-12-10 18:00+00' and m.echo_attempted_at < '2026-12-10 19:00+00'
order by m.echo_attempted_at;
```
Read: if the 15 timestamps run steadily and stop abruptly near the platform limit after 18:00, path 4. If they stop early with gaps, paths 2/3. If any missing-map-row course was created around 18:00, count those in the 25.

### Batch membership decided the labels
Tournament Course and International Course were recorded identically within a minute of each other this afternoon. Tonight Tournament Course still carries `not_a_venue` only because it was not in the 18:00 batch; International Course was in the batch and lost its label. Their divergence came purely from batch membership — the clearest demonstration that pre-fix selection was indiscriminate. The other three not attempted: Hever Castle-Princes, Forest Of Arden Marriott-Aylesford, North Foreland - Northcliffe.

### Finding B — pagination: LATENT defect, separate
Both selection reads use `.limit(50000)`; PostgREST returns at most 1,000. Changes behaviour only when a table exceeds 1,000 rows. Estimated sizes (~580 map rows, 579 whs_courses) are below that, so it did not cause Finding A. Live when either count from the measure query is > 1,000. Fix tomorrow, after the 00:00 check: page both reads like `pageAll`, plus a test that fails if either read is left unpaged. Fixing B must not close A.

## 19:41 UTC — hole-count finding (see item-8-hole-count.md)
Item 7 must not assume a stored hole count. Four manual matches stay attached tonight. Restore skips, not aborts, on attached rows (admin concurrency race).
