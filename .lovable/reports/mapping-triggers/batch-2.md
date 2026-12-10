# Batch 2: failure methods, check constraint, effective course (statements for Ben)

The agent has not run anything. Run the statements in order. 2.3 (bless part B) and 2.4 (unmap part C) are **held**: they need the explicit whs_course_ids, and 2.4 needs the round-clearing shape used this morning (see "Held" below).

**Triggers fired by 2.1, 2.2 and 2.5: none. Rows changed: 0. They are safe at any time.**

## 2.1: failure methods, now including not_a_venue (run first)

```sql
create or replace function public.whs_mapping_is_failure_method(p_match_method text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select coalesce(p_match_method, '') in
    ('unmatched','no_match_found','echo_no_match','echo_review',
     'create_new_course_suggested','not_a_venue')
$$;
```
Expected: `CREATE FUNCTION`, which replaces 1.2.
Verify (expected: `a = true, b = false, c = false`):
```sql
select public.whs_mapping_is_failure_method('not_a_venue')       as a,
       public.whs_mapping_is_failure_method('manual_club_level') as b,
       public.whs_mapping_is_failure_method('trigram_medium')    as c;
```
Undo: rerun statement 1.2 from batch 1, which restores the list without not_a_venue.

## 2.2: check constraint, validated from the start

```sql
alter table public.whs_to_golf_course_map
  add constraint whs_map_failure_has_no_course
  check (golf_course_id is null
         or not public.whs_mapping_is_failure_method(match_method));
```
Expected: `ALTER TABLE`. It validates every existing row, and 0 fail (Ben verified rows_failing_constraint = 0 after the London-Heritage and West Kent corrections). No trigger fires.
Verify (expected: one row, `convalidated = true`):
```sql
select conname, convalidated
from pg_constraint
where conrelid = 'public.whs_to_golf_course_map'::regclass
  and conname = 'whs_map_failure_has_no_course';
```
Undo:
```sql
alter table public.whs_to_golf_course_map drop constraint if exists whs_map_failure_has_no_course;
```
Note: the constraint now depends on 2.1's function. A later edit to that function does not recheck existing rows, so rerun a validation count after any edit. Dropping the function needs this constraint dropped first.

## 2.5: effective-course view and lookup (nothing reads them yet)

```sql
create or replace view public.whs_effective_course_map
with (security_invoker = true) as
select m.whs_course_id, m.golf_course_id
from public.whs_to_golf_course_map m
where public.whs_mapping_row_eligible(m.whs_course_id, m.golf_course_id, m.match_method,
                                      m.match_confidence, m.reviewed_at, m.matched_at);

grant select on public.whs_effective_course_map to service_role;

create or replace function public.whs_effective_golf_course(p_whs_course_id uuid)
returns uuid
language sql
stable
set search_path = public
as $$
  select e.golf_course_id
  from public.whs_effective_course_map e
  where e.whs_course_id = p_whs_course_id
$$;
```
Expected: `CREATE VIEW`, `GRANT`, `CREATE FUNCTION`.
Verify 2.5a (expected: `refused = 41` while parts B and C are untouched. After 2.3 and 2.4 it must be `0`):
```sql
select (select count(*) from public.whs_to_golf_course_map where golf_course_id is not null)
     - (select count(*) from public.whs_effective_course_map) as refused;
```
Verify 2.5b, an unknown id (expected: `null`):
```sql
select public.whs_effective_golf_course('00000000-0000-0000-0000-000000000001') as course;
```
Undo:
```sql
drop function if exists public.whs_effective_golf_course(uuid);
drop view if exists public.whs_effective_course_map;
```

## Held

- **2.3 Bless part B:** needs the explicit whs_course_id list for the ~33 rows, plus the three repair-reset rows (both Islantilla combinations and St Andrews Old). It will be written as `update ... set reviewed_at = now() where whs_course_id in (...)`. Each row fires `handle_whs_mapping_change`, which requeues every score at its course. Quinta do Lago South would requeue 7 times and North 5 times, so 2.3 will be split per course, with a read-only count of queued scores for each. It must avoid the 20:00 and 02:00 UTC sync runs.
- **2.4 Unmap part C:** the current triggers never detach rounds on unmap (defect 1). Setting golf_course_id to null alone would leave those rounds attributed to the wrong course and their legends standing. This morning's unmaps cleared `gam_round_stats` by hand. 2.4 needs that same clearing statement, and Farleigh Purple, West Malling, Burhill New, The Addington and Stoke by Nayland Gainsborough will need their legends rebuilt once the recompute action exists (item 7).
- **Evaluator switch:** last, only when 2.5a returns 0.

---

## 2.3: bless part B (36 rows; written from Ben's 14:52 classification)

**Fires triggers.** Each row fires `handle_whs_mapping_change` once and requeues every score at its course. Splitting the statements does not reduce the requeues, because the trigger runs once per row whichever statement carries it. Splitting limits each burst and makes the expected count exact. Quinta do Lago South requeues 7 times and North 5 times. That is redundant work, not wrong work. Run between the sync runs (not near 20:00 or 02:00 UTC) and leave a few minutes between 2.3c and 2.3d.

2.3a: singles (14 rows, 14 requeues of mostly single-figure round counts)
```sql
update public.whs_to_golf_course_map set reviewed_at = now(), reviewed_by = '8c240997-b6a1-408c-a953-794bc17ee35c'
where reviewed_at is null and whs_course_id in (
 'd744dce5-3505-4138-a947-0d943eefc37e','13e29ebe-69e6-4163-b38f-55debaf50d61',
 '8fc835d6-cfae-453f-a578-828379696681','3424774b-9d25-4586-b97e-8dc9f343aedd',
 '52004158-86ec-493a-bc29-223212d0a502','f684b36f-a535-4df4-9177-2a05d5574c9f',
 '7e24afb4-62fd-4538-a3ef-e8002843e4be','0fa72cd2-0d2e-4347-8bd5-6c39c7373ca5',
 '6d2a9ea5-2e46-465d-abb9-113f839b9164','ccdfc5b4-9190-498b-8626-90b8481da0c2',
 '0f2fc1eb-33e7-4bb9-867f-e4da4871c4ea','d0adb65a-da8b-4816-bd9f-b3fa698f669d',
 'b029f1b7-3164-428f-94c5-459fe547d410','21fabc6c-b30e-4af5-b7c9-3c71f7b655bd');
```
Expected: `UPDATE 14`.

2.3b: pairs (Dom Pedro, Islantilla, Monte Rei, Prince's, Reflection Bay: 10 rows)
```sql
update public.whs_to_golf_course_map set reviewed_at = now(), reviewed_by = '8c240997-b6a1-408c-a953-794bc17ee35c'
where reviewed_at is null and whs_course_id in (
 'ee394d65-9821-44f8-8970-aac0661685f3','ca387a71-2f56-41db-881c-e0b188bd5b02',
 '9b08c8eb-07bf-4049-ba48-55f66daf72b0','ae1e1539-43ec-41bd-a7df-6454a94d0f35',
 '6d9dbbd1-0289-4739-9027-d3a8859d9e5c','ef290bd0-daf1-4e67-a1e2-2caeee0804d8',
 '1e116433-287d-4780-a6ce-8266135a619e','77a49a69-4fe1-4e39-b158-78c688d09f15',
 '661f2cff-0098-48e3-8f01-3d4d118fec95','8ff0e5ce-1b66-409b-b679-0acd4d5d9819');
```
Expected: `UPDATE 10`.

2.3c: Quinta do Lago North (5 rows, 5 requeues of North)
```sql
update public.whs_to_golf_course_map set reviewed_at = now(), reviewed_by = '8c240997-b6a1-408c-a953-794bc17ee35c'
where reviewed_at is null and whs_course_id in (
 'c012ea60-2481-4da9-ac89-cb996ce4b79b','9131ac2e-8c0d-4ca7-8a0a-868f231a4a0d',
 'af012cc7-a890-4727-84a2-d9a02f78825e','b8d6140a-db91-41b1-a393-b00bbd4494e3',
 'b6ba2874-44e4-4f8a-82da-e0fcd4aabe8d');
```
Expected: `UPDATE 5`.

2.3d: Quinta do Lago South (7 rows, 7 requeues of South)
```sql
update public.whs_to_golf_course_map set reviewed_at = now(), reviewed_by = '8c240997-b6a1-408c-a953-794bc17ee35c'
where reviewed_at is null and whs_course_id in (
 '07a006b5-bf58-4795-b93b-eb2ee3e3e217','5af056fd-930c-4fab-8426-394441b3c69d',
 'dbea8eed-d4d6-4508-b94a-437dd8ff5f72','471f59e3-5de4-4ff8-8ffb-4dcbd74f3383',
 '8113d4a0-10e6-4486-81aa-ec0d18adadca','bfbb7cf5-4f9a-4bf2-bb5f-e3880667fecc',
 '62a4ea84-1bc0-49dd-8cfc-33236986fc92');
```
Expected: `UPDATE 7`.

Verify 2.3 (expected: `blessed = 36`, then `refused = 5` from 2.5a, which are exactly the five C rows):
```sql
select count(*) as blessed
from public.whs_to_golf_course_map
where reviewed_at is not null and whs_course_id in (
 'd744dce5-3505-4138-a947-0d943eefc37e','13e29ebe-69e6-4163-b38f-55debaf50d61','8fc835d6-cfae-453f-a578-828379696681','3424774b-9d25-4586-b97e-8dc9f343aedd','52004158-86ec-493a-bc29-223212d0a502','f684b36f-a535-4df4-9177-2a05d5574c9f','7e24afb4-62fd-4538-a3ef-e8002843e4be','0fa72cd2-0d2e-4347-8bd5-6c39c7373ca5','6d2a9ea5-2e46-465d-abb9-113f839b9164','ccdfc5b4-9190-498b-8626-90b8481da0c2','0f2fc1eb-33e7-4bb9-867f-e4da4871c4ea','d0adb65a-da8b-4816-bd9f-b3fa698f669d','b029f1b7-3164-428f-94c5-459fe547d410','21fabc6c-b30e-4af5-b7c9-3c71f7b655bd',
 'ee394d65-9821-44f8-8970-aac0661685f3','ca387a71-2f56-41db-881c-e0b188bd5b02','9b08c8eb-07bf-4049-ba48-55f66daf72b0','ae1e1539-43ec-41bd-a7df-6454a94d0f35','6d9dbbd1-0289-4739-9027-d3a8859d9e5c','ef290bd0-daf1-4e67-a1e2-2caeee0804d8','1e116433-287d-4780-a6ce-8266135a619e','77a49a69-4fe1-4e39-b158-78c688d09f15','661f2cff-0098-48e3-8f01-3d4d118fec95','8ff0e5ce-1b66-409b-b679-0acd4d5d9819',
 'c012ea60-2481-4da9-ac89-cb996ce4b79b','9131ac2e-8c0d-4ca7-8a0a-868f231a4a0d','af012cc7-a890-4727-84a2-d9a02f78825e','b8d6140a-db91-41b1-a393-b00bbd4494e3','b6ba2874-44e4-4f8a-82da-e0fcd4aabe8d',
 '07a006b5-bf58-4795-b93b-eb2ee3e3e217','5af056fd-930c-4fab-8426-394441b3c69d','dbea8eed-d4d6-4508-b94a-437dd8ff5f72','471f59e3-5de4-4ff8-8ffb-4dcbd74f3383','8113d4a0-10e6-4486-81aa-ec0d18adadca','bfbb7cf5-4f9a-4bf2-bb5f-e3880667fecc','62a4ea84-1bc0-49dd-8cfc-33236986fc92');
```
Undo: set `reviewed_at = null` with the same id list. That requeues the courses once more, and reviewed_at stays null as before.

## 2.6: who holds each claim (read-only; run after 2.3)

Lists every member of every multi-mapped course. A row with `reviewed = true` is always accepted, however wrong it is, so read those rows by eye. Stoke by Nayland Constable and The Addington - Colt will show here.
```sql
select gc.name as clbhouz_course, w.name as england_golf_course, m.whs_course_id,
       m.reviewed_at is not null as reviewed, m.match_method, m.match_confidence, m.matched_at,
       row_number() over (partition by m.golf_course_id order by m.matched_at, m.whs_course_id) as claim_order
from public.whs_to_golf_course_map m
join public.whs_courses w on w.id = m.whs_course_id
join public.golf_courses gc on gc.id = m.golf_course_id
where m.golf_course_id in (
  select golf_course_id from public.whs_to_golf_course_map
  where golf_course_id is not null group by 1 having count(*) > 1)
order by gc.name, claim_order;
```
Expected: one row for every mapping in the 24 groups (plus any group created since). No rows change.

2.4 (unmap C, now 5 rows plus Stoke Constable and, if ruled distinct, Addington Colt) is still held for this morning's round-clearing statement.

---

## 2.4: unmap part C (5 rows, 55 rounds), row-targeted (shape from Ben's 14:54 sequence)

Stoke by Nayland Constable and The Addington - Colt are **not** in 2.4. Their ids come from 2.6, and Colt needs Ben's ruling first. They go in 2.4b.

2.4-pre: capture for undo (read-only; keep the output)
```sql
select m.whs_course_id, m.golf_course_id, m.match_method, m.match_confidence,
       m.reviewed_at, m.matched_at, m.notes
from public.whs_to_golf_course_map m
where m.whs_course_id in ('41ccda02-4e28-4cff-bd62-ae8916cbf8e6','9d4cca89-e591-4550-9437-f4054088754a',
  '59e454ee-55a9-4222-a546-bff0e7a4f57b','20862987-2370-4bee-9092-678fd0acd40d','38dfa540-25e7-45ea-b24e-51c2a525f861');
```
Expected: 5 rows, every one with golf_course_id set.

2.4: one transaction (unmap, then clear only those rounds)
```sql
begin;

update public.whs_to_golf_course_map m
set golf_course_id = null,
    match_confidence = 0.0,
    match_method = 'create_new_course_suggested',
    matched_at = now(),
    reviewed_at = null,
    reviewed_by = null,
    notes = case m.whs_course_id
      when '41ccda02-4e28-4cff-bd62-ae8916cbf8e6' then 'Burhill Old Course sat on the New Course record. Add Burhill Golf Club (Old Course) as its own course.'
      when '9d4cca89-e591-4550-9437-f4054088754a' then 'Green composite (Blue + Yellow) sat on the Purple (Blue + Red) record. Add Farleigh Golf Club - Green Course (Blue + Yellow).'
      when '59e454ee-55a9-4222-a546-bff0e7a4f57b' then 'Green composite (Yellow & Blue) sat on the Purple (Blue + Red) record. Add Farleigh Golf Club - Green Course (Blue + Yellow).'
      when '20862987-2370-4bee-9092-678fd0acd40d' then 'Orange composite (Red & Yellow) sat on the Purple (Blue + Red) record. Add Farleigh Golf Club - Orange Course (Red + Yellow).'
      when '38dfa540-25e7-45ea-b24e-51c2a525f861' then 'Hurricane Course is a separate eighteen from the course it sat on. Add West Malling Golf Club (Hurricane Course).'
    end
where m.whs_course_id in ('41ccda02-4e28-4cff-bd62-ae8916cbf8e6','9d4cca89-e591-4550-9437-f4054088754a',
  '59e454ee-55a9-4222-a546-bff0e7a4f57b','20862987-2370-4bee-9092-678fd0acd40d','38dfa540-25e7-45ea-b24e-51c2a525f861')
returning m.whs_course_id, m.golf_course_id, m.match_method;

update public.gam_round_stats grs
set course_id = null, course_name = null, updated_at = now()
from public.whs_scores ws
where grs.whs_score_id = ws.id
  and grs.course_id is not null
  and ws.course_id in ('41ccda02-4e28-4cff-bd62-ae8916cbf8e6','9d4cca89-e591-4550-9437-f4054088754a',
  '59e454ee-55a9-4222-a546-bff0e7a4f57b','20862987-2370-4bee-9092-678fd0acd40d','38dfa540-25e7-45ea-b24e-51c2a525f861')
returning grs.whs_score_id, ws.course_id as whs_course_id;

commit;
```
Expected: the first `UPDATE 5`, every row with a null golf_course_id. The second `UPDATE 55` (4, 22, 1, 18 and 10). If either count differs, run `rollback;` instead of `commit;`.
Triggers: the mapping update fires the mapping triggers. Their attach gate fails at confidence 0, so nothing attaches. Any requeue trigger may queue these 55 scores once, which does no harm. The constraint passes: a failure method with no course. Run away from 20:00 and 02:00 UTC.

Verify 2.4 (expected: `mapped = 0, attributed = 0`, then 2.5a `refused = 0`):
```sql
select
 (select count(*) from public.whs_to_golf_course_map where golf_course_id is not null and whs_course_id in ('41ccda02-4e28-4cff-bd62-ae8916cbf8e6','9d4cca89-e591-4550-9437-f4054088754a','59e454ee-55a9-4222-a546-bff0e7a4f57b','20862987-2370-4bee-9092-678fd0acd40d','38dfa540-25e7-45ea-b24e-51c2a525f861')) as mapped,
 (select count(*) from public.gam_round_stats grs join public.whs_scores ws on ws.id = grs.whs_score_id where grs.course_id is not null and ws.course_id in ('41ccda02-4e28-4cff-bd62-ae8916cbf8e6','9d4cca89-e591-4550-9437-f4054088754a','59e454ee-55a9-4222-a546-bff0e7a4f57b','20862987-2370-4bee-9092-678fd0acd40d','38dfa540-25e7-45ea-b24e-51c2a525f861')) as attributed;
```
Undo: put the 2.4-pre values back with one update per row. Rounds come back through the attach trigger. **Legends:** Farleigh Purple, Burhill New and the West Malling record stay overstated until `recompute_course_legends` exists (item 7). That is the same open gap as Etchinghill and Farleigh Purple from this morning.

## Ben's review (15:01), folded in

- 2.3a–d now also set `reviewed_by = '8c240997-b6a1-408c-a953-794bc17ee35c'`.
- The begin/rollback version of 2.4 is **superseded**. The SQL editor commits before any count is visible. Ben's replacement is a DO block: `GET DIAGNOSTICS` captures both counts and raises unless they are 5 and 55, so a wrong count rolls back automatically. Every future multi-statement change uses this self-checking shape.
- Farleigh Purple loses 53 rounds of history in total (41 here and 12 this morning) until the Green and Orange courses exist. That is correct, not a regression. The courses-to-add list goes from 15 to 20.
- The Addington Colt is held until 2.6 shows its claim order and round counts.
- The admin "shared course" view is approved as a separate item after the seven.

## Review is contagious within a shared group (Ben, 15:03)

After the 31 blessings, still_refused = 18: the 5 C rows plus 13 earlier claim holders. Those 13 were unreviewed, and they are now blocked by siblings that have just been reviewed, because the clause treats *any* reviewed sibling as a blocker whatever its order.

Consequences recorded:
- **Go-live condition** for the evaluator switch: every member of every shared-course group is reviewed or deliberately unmapped (not merely "every refused row reviewed"). 2.5a = 0 and 2.6 showing no unreviewed member of any multi-member group.
- **Admin shared-course view:** a group is presented and approved as one unit. One-row-at-a-time approval would detach the unreached members' rounds with no warning.
- The 13 are blessed by explicit id (2.3e) once listed, never by predicate.

Alternative for Ben to rule on (not applied): block only on *earlier* siblings, i.e. drop `o.reviewed_at is not null or` from the clause. A reviewed row is still always eligible itself, so review stops demoting the incumbent and contagion disappears. The trade-off is that a reviewed later row no longer bars an unreviewed earlier one. That is fine for name variants, and an unreviewed wrong earlier row would still be caught by 2.6.
