# Batch 5 — item 3: mapping-first alias reads

App change is ready (commit below). The app calls `resolve_whs_course_effective(p_name, p_country)` first and **falls back to today's matcher on any error**, so it is safe before and after this batch; it only starts taking effect at 5.2.

Run in order. Stop after each and report what it returned. No statement here fires a trigger (no trigger on `whs_course_aliases` or `whs_courses` is touched; 5.4b deletes alias rows only — `whs_to_golf_course_map` is not written, so `handle_whs_mapping_change` does not fire). Nothing here interacts with the 18:00 sync.

## 5.1 Read-only policy and reader check

```sql
select
  (select relrowsecurity from pg_class where oid = 'public.whs_courses'::regclass) as whs_courses_rls,
  (select string_agg(policyname || ':' || cmd || ':' || array_to_string(roles, ','), ' | ')
     from pg_policies where schemaname = 'public' and tablename = 'whs_courses') as whs_courses_policies,
  has_table_privilege('authenticated', 'public.whs_courses', 'SELECT') as auth_can_select_whs_courses,
  has_function_privilege('authenticated', 'public.whs_effective_golf_course(uuid)', 'EXECUTE') as auth_can_exec_effective,
  (select prosecdef from pg_proc where oid = 'public.whs_effective_golf_course(uuid)'::regprocedure) as effective_is_definer,
  (select prosrc ilike '%whs_course_aliases%' from pg_proc
     where proname = 'user_whs_played_golf_course_ids' and pronamespace = 'public'::regnamespace limit 1) as travel_reads_aliases;
```
Expected: one row. Decides 5.2 below. `travel_reads_aliases = true` means the travel milestone function still reads aliases and needs its own change (I'll write it after you send its live definition); `false`/null means nothing further there.

## 5.2 The lookup function

Written as SECURITY DEFINER in every case: `whs_effective_golf_course` reads `whs_effective_course_map`, which is granted to `service_role` only, so a member cannot reach it as invoker whatever 5.1 shows for `whs_courses`. The function returns only a golf course id, which members can already see. If 5.1 shows `effective_is_definer = false` and you would rather grant the view, say so and I'll swap this for a grant.

```sql
create or replace function public.resolve_whs_course_effective(p_name text, p_country text default null)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  with hits as (
    select w.id
    from public.whs_courses w
    where lower(trim(w.name)) = lower(trim(p_name))
      and (p_country is null or lower(trim(w.country_name)) = lower(trim(p_country)))
    limit 2
  )
  select case when (select count(*) from hits) = 1
              then (select e.golf_course_id from public.whs_effective_course_map e
                    where e.whs_course_id = (select id from hits))
         end
$$;
revoke all on function public.resolve_whs_course_effective(text, text) from public, anon;
grant execute on function public.resolve_whs_course_effective(text, text) to authenticated, service_role;
```
Expected: `CREATE FUNCTION`, `REVOKE`, `GRANT`. Zero or two-plus WHS courses with that name → null → app falls through.

Verify:
```sql
select count(*) filter (where r is not null) as resolved,
       count(*) filter (where r is null)     as fell_through
from (select public.resolve_whs_course_effective(w.name, w.country_name) r
      from public.whs_courses w) s;
```
Expected: `resolved` close to the number of eligible mappings; `fell_through` = unmapped/refused/duplicate-name courses.

Undo: `drop function public.resolve_whs_course_effective(text, text);` (app falls back automatically).

## 5.3 `upsert_whs_course_alias` — fuzzy may be upgraded, manual never overwritten

Before running, send its live definition if it differs from the four-argument `(p_whs_name text, p_whs_name_norm text, p_course_id uuid, p_match_method text)` DO NOTHING version — the replacement must match its signature and conflict target exactly. Assuming the conflict target is `whs_name_norm`:

```sql
create or replace function public.upsert_whs_course_alias(
  p_whs_name text, p_whs_name_norm text, p_course_id uuid, p_match_method text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.whs_course_aliases (whs_name, whs_name_norm, course_id, match_method)
  values (p_whs_name, p_whs_name_norm, p_course_id, p_match_method)
  on conflict (whs_name_norm) do update
    set course_id = excluded.course_id,
        whs_name = excluded.whs_name,
        match_method = excluded.match_method
    where public.whs_course_aliases.match_method in ('rpc','suffix','dash','fuzzy')
      and excluded.match_method in ('exact','normalised','manual_request','manual_admin');
$$;
```
Expected: `CREATE FUNCTION`. Verify:
```sql
select prosrc ilike '%do update%' as upgrades, prosrc ilike '%manual_admin%' as ranks
from pg_proc where proname = 'upsert_whs_course_alias' and pronamespace = 'public'::regnamespace;
```
Expected: `true, true`. Undo: re-run the live definition you send with 5.1.

## 5.4 The five wrong aliases

Rather than hand-typing five replacements, the wrong aliases identify themselves: an alias whose course differs from the eligible mapping for the one WHS course of that name.

5.4a (read-only):
```sql
select a.whs_name, a.whs_name_norm, a.match_method, a.course_id as alias_course,
       e.golf_course_id as mapped_course
from public.whs_course_aliases a
join public.whs_courses w on lower(trim(w.name)) = lower(trim(a.whs_name))
join public.whs_effective_course_map e on e.whs_course_id = w.id
where e.golf_course_id is distinct from a.course_id
order by a.whs_name;
```
Expected: the five (Essendon New/Old, both Hawkstone, Cray Valley/Ruxley), plus any others the same flaw produced — tell me if it returns more than five before 5.4b.

5.4b — delete them. A deleted alias is rebuilt only by an exact or normalised hit; after 5.2 these names resolve through the mapping anyway.
```sql
delete from public.whs_course_aliases a
using public.whs_courses w, public.whs_effective_course_map e
where lower(trim(w.name)) = lower(trim(a.whs_name))
  and e.whs_course_id = w.id
  and e.golf_course_id is distinct from a.course_id
returning a.whs_name, a.course_id, a.match_method;
```
Expected: the same rows as 5.4a. Verify: re-run 5.4a → zero rows. Undo: re-insert from the `returning` output.
