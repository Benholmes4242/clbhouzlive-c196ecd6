# Batch 3: amended 1.3, blocker must itself qualify (Ben's ruling 15:13)

Rule now: a row is blocked only by an **earlier** sibling that could itself pass: not a failure method, and either reviewed or at/above the threshold. Review no longer demotes the incumbent. A low-confidence earlier row no longer blocks a qualified later one. The test does not call itself (non-recursive). Wrong reviewed mappings (Stoke by Nayland) are 2.6's job and the admin shared-course view's job, not the gate's.

No triggers fire and no rows change. Signature unchanged, so the view and the effective-course function pick it up immediately.

## 3.1
```sql
create or replace function public.whs_mapping_row_eligible(
  p_whs_course_id    uuid,
  p_golf_course_id   uuid,
  p_match_method     text,
  p_match_confidence numeric,
  p_reviewed_at      timestamptz,
  p_matched_at       timestamptz
)
returns boolean
language sql
stable
set search_path = public
as $$
  select
    p_golf_course_id is not null
    and not public.whs_mapping_is_failure_method(p_match_method)
    and (
      p_reviewed_at is not null
      or (
        coalesce(p_match_confidence, 0) >= public.whs_mapping_attach_threshold()
        and not exists (
          select 1
          from public.whs_to_golf_course_map o
          where o.golf_course_id = p_golf_course_id
            and o.whs_course_id <> p_whs_course_id
            and (o.matched_at, o.whs_course_id) < (p_matched_at, p_whs_course_id)
            and not public.whs_mapping_is_failure_method(o.match_method)
            and (o.reviewed_at is not null
                 or coalesce(o.match_confidence, 0) >= public.whs_mapping_attach_threshold())
        )
      )
    )
$$;
```
Expected: `CREATE FUNCTION`, with no NOTICE lines (the types are explicit). The signature matches the existing function, so it replaces it in place.

Verify 3.1a: rule cases (expected: `reviewed = true, confident = true, below_gate = false, failure_method = false, no_course = false`). These are the same as 1.3a.
```sql
select
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','manual_admin',1.0,now(),now()) as reviewed,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','exact_name',1.0,null,now())   as confident,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','trigram_high',0.69,null,now()) as below_gate,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','no_match_found',1.0,now(),now()) as failure_method,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001',null,'manual_admin',1.0,now(),now()) as no_course;
```

Verify 3.1b: **regression test for the ruling.** It lists every course whose mappings are all ineligible. Expected: **0 rows.**
```sql
select m.golf_course_id, gc.name, count(*) as mappings
from public.whs_to_golf_course_map m
left join public.golf_courses gc on gc.id = m.golf_course_id
where m.golf_course_id is not null
group by m.golf_course_id, gc.name
having not bool_or(public.whs_mapping_row_eligible(m.whs_course_id, m.golf_course_id, m.match_method,
                                                   m.match_confidence, m.reviewed_at, m.matched_at));
```

Verify 3.1c: 2.5a again. Expected: `1` (The Addington - Colt) **if** the Colt is later than the reviewed plain Addington row, or `0` if the Colt is the earlier, qualified row. In that case it now passes on first claim. Since the old trigger still governs attribution, this changes nothing live until the evaluator switch, but tell me which: a 0 means the Colt hold must be made explicit (unmap it, or rule it a variant) before the switch.
```sql
select (select count(*) from public.whs_to_golf_course_map where golf_course_id is not null)
     - (select count(*) from public.whs_effective_course_map) as refused;
```

Undo 3.1: rerun 1.3 from batch 1 (the reviewed-blocks version).

## Notes kept from 15:13

- **2.2 and future widening:** a create-or-replace of `whs_mapping_is_failure_method` does not recheck existing rows. Any future widening is two steps: (1) count rows with a course and the new method, which must be 0 or repaired, and (2) `alter table public.whs_to_golf_course_map validate constraint ...` cannot recheck an already-valid constraint, so drop and re-add it. The function cannot be dropped while the constraint exists.
- **2.5 grants, decided before the switch:** every reader in item 2 (gam-evaluator, weather-backfill-rounds, generate-handicap-insights, refresh_latest_records_cache, course-page SQL functions) runs as service_role or inside a database function, so `service_role` is enough. The only signed-in reader will be item 3's mapping-first alias reads in the browser. Decision: item 3 calls the view through the browser, so its batch adds `grant select on public.whs_effective_course_map to authenticated`. Because the view is security_invoker, that works only if the base table already lets signed-in users read it. Item 3's batch first checks that with a read-only query on its policies, and if they don't allow it, item 3 uses a security-definer RPC instead. Until then no app surface reads the view.
- **Memory:** the self-checking rule stays in the batch 2 report. Retiring a memory to make room is raised separately after shipping.

## Next
2.4b (Stoke by Nayland Constable, needs its whs_course_id from 2.6), then the evaluator switch once 2.5a = 0 and 3.1b = 0.
