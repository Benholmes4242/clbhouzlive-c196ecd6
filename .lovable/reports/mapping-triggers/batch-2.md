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
