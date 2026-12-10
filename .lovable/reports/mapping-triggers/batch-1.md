# Batch 1 — the gate and the confidence ladder (statements for Ben)

Nothing here was run by the agent. Run the statements in order in the SQL editor, then report what each returned.

## What this batch does, and what it does not

- Creates three functions: the threshold, the failure-method test and the row-eligibility test (including first-claim-keeps).
- **Nothing reads them yet.** No trigger, view, evaluator or matcher is switched over in this batch, so creating them changes no behaviour.
- **Go-live hold:** the first reader (batch 2, the effective-course view and the evaluator switch) does not ship until the shared-course review is finished (24 groups, 5 known mis-mappings plus Wisley and Cumberwell Park).
- **Ladder:** no SQL needed in this batch. The map has two automatic writers. The backfill already writes exact_name and normalised_name at 1.0, trigram_high at its similarity (≥ 0.85), and no_match_found with no course. Echo is the other writer and is item 5. `match_whs_course_to_golf_course` writes nothing to the map; its 0.45 candidates feed aliases only, so they are handled as suggestions in the alias batch (item 3). So the ladder needs no database change. The only map writer that needs fixing is Echo.

**Triggers fired: none. Rows touched: 0. Safe at any time, including the 08:00, 14:00, 20:00 and 02:00 UTC sync runs.**

---

## Statement 1.1 — threshold

```sql
create or replace function public.whs_mapping_attach_threshold()
returns numeric
language sql
immutable
set search_path = public
as $$ select 0.70::numeric $$;
```

Expected: `CREATE FUNCTION`. Afterwards `public.whs_mapping_attach_threshold()` exists.

Verify 1.1:

```sql
select public.whs_mapping_attach_threshold() as threshold;
```

Expected: one row, `0.70`.

Undo 1.1:

```sql
drop function if exists public.whs_mapping_attach_threshold();
```

---

## Statement 1.2 — failure methods

```sql
create or replace function public.whs_mapping_is_failure_method(p_match_method text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select coalesce(p_match_method, '') in
    ('unmatched','no_match_found','echo_no_match','echo_review','create_new_course_suggested')
$$;
```

Expected: `CREATE FUNCTION`. Afterwards `public.whs_mapping_is_failure_method(text)` exists.

Verify 1.2:

```sql
select public.whs_mapping_is_failure_method('no_match_found') as a,
       public.whs_mapping_is_failure_method('echo_review')    as b,
       public.whs_mapping_is_failure_method('manual_admin')   as c,
       public.whs_mapping_is_failure_method('exact_name')     as d;
```

Expected: one row, `a = true, b = true, c = false, d = false`.

Undo 1.2:

```sql
drop function if exists public.whs_mapping_is_failure_method(text);
```

---

## Statement 1.3 — row eligibility (the single gate)

Run after 1.1 and 1.2. The argument types copy the table's own column types, so the statement runs whether the ids are uuid or text. Postgres prints a `NOTICE: type reference ... converted to ...` for each one. That is expected and is not an error.

```sql
create or replace function public.whs_mapping_row_eligible(
  p_whs_course_id    public.whs_to_golf_course_map.whs_course_id%type,
  p_golf_course_id   public.whs_to_golf_course_map.golf_course_id%type,
  p_match_method     public.whs_to_golf_course_map.match_method%type,
  p_match_confidence public.whs_to_golf_course_map.match_confidence%type,
  p_reviewed_at      public.whs_to_golf_course_map.reviewed_at%type,
  p_matched_at       public.whs_to_golf_course_map.matched_at%type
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
            and (
              o.reviewed_at is not null
              or (o.matched_at, o.whs_course_id) < (p_matched_at, p_whs_course_id)
            )
        )
      )
    )
$$;
```

Expected: `CREATE FUNCTION` and six `NOTICE` lines. Afterwards `public.whs_mapping_row_eligible(...)` exists with six arguments.

Verify 1.3a: rule cases. The ids are made up and match no row, so nothing counts as claimed.

```sql
select
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','manual_admin',1.0,now(),now()) as reviewed,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','exact_name',1.0,null,now())   as confident,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','trigram_high',0.69,null,now()) as below_gate,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','no_match_found',1.0,now(),now()) as failure_method,
  public.whs_mapping_row_eligible('00000000-0000-0000-0000-000000000001',null,'manual_admin',1.0,now(),now()) as no_course;
```

Expected: one row, `reviewed = true, confident = true, below_gate = false, failure_method = false, no_course = false`.

Verify 1.3b: **regression guard, not a data test.** It cannot fail by construction against today's 1.3 and only catches a future edit that refuses reviewed rows.

```sql
select count(*) as reviewed_but_ineligible
from public.whs_to_golf_course_map m
where m.golf_course_id is not null
  and m.reviewed_at is not null
  and not public.whs_mapping_is_failure_method(m.match_method)
  and not public.whs_mapping_row_eligible(m.whs_course_id, m.golf_course_id, m.match_method,
                                          m.match_confidence, m.reviewed_at, m.matched_at);
```

Expected: `0`.

Verify 1.3c: what the gate would refuse today. This is informational and feeds the review.

```sql
select m.golf_course_id, gc.name as golf_course, m.whs_course_id, m.match_method,
       m.match_confidence, m.matched_at
from public.whs_to_golf_course_map m
left join public.golf_courses gc on gc.id = m.golf_course_id
where m.golf_course_id is not null
  and not public.whs_mapping_row_eligible(m.whs_course_id, m.golf_course_id, m.match_method,
                                          m.match_confidence, m.reviewed_at, m.matched_at)
order by gc.name, m.matched_at;
```

Expected (Ben, 14:34): 25–35 rows, every one a later unreviewed member of a shared-course group. The low-confidence unreviewed rows were all corrected this afternoon. This is the review worklist, not a pass/fail check. **A row that is not a later member of a shared group is a finding, to be reported before batch 2.** The evaluator switch in batch 2 waits until each listed row is reviewed or corrected.

Undo 1.3 (explicit types, per Ben's review):

```sql
drop function if exists public.whs_mapping_row_eligible(uuid, uuid, text, numeric, timestamptz, timestamptz);
```

Undo order if everything must go: 1.3, then 1.2, then 1.1.

## Next batch, after Ben reports

Batch 2: the check constraint, validated from the start (zero rows conflict, confirmed by Ben). Then the effective-course view and function, with the evaluator switching first. The evaluator switch stays held until 1.3c returns 0.

## Review notes folded in (Ben, 14:37)

- **Failure methods:** `not_a_venue` is missing from 1.2. Batch 2 recreates 1.2 with it. `manual_club_level` is deliberately **not** a failure method, because it is a human-approved venue-level mapping and passes the gate. `trigram_medium`, `echo_consensus` and `echo_consensus_majority` are not failure methods either. They pass only on confidence (and Echo is tightened in item 5).
- **Known property of first-claim:** a blocking row `o` is not itself put through the gate. An earlier row that is unreviewed and below 0.70, or that has a failure method, would still block. Today no such row exists: low-confidence unreviewed rows were all corrected, and no course sits with a failure method. Once batch 2's check constraint is in, the failure-method case cannot arise. This is deliberate, guarded by the constraint, and not an oversight.
- **Worklist ordering noise:** repairs made today reset `matched_at`, so a repaired row can lose its first claim to an older sibling (Islantilla: Azul Verde and Amar Verde are listed, Azul Amar is not). This is expected wherever today's repairs touched a shared group. It is not a finding.
