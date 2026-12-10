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

Live definition received (17:20 UTC): plpgsql, SECURITY DEFINER, `ON CONFLICT ON CONSTRAINT whs_course_aliases_norm_unique DO NOTHING`. Replacement keeps signature, language, definer and conflict target; only the conflict action changes, and an upgrade stamps `resolved_at = now()`.

```sql
CREATE OR REPLACE FUNCTION public.upsert_whs_course_alias(p_whs_name text, p_whs_name_norm text, p_course_id uuid, p_match_method text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO whs_course_aliases (whs_name, whs_name_norm, course_id, match_method)
  VALUES (p_whs_name, p_whs_name_norm, p_course_id, p_match_method)
  ON CONFLICT ON CONSTRAINT whs_course_aliases_norm_unique
  DO UPDATE SET
    course_id    = EXCLUDED.course_id,
    whs_name     = EXCLUDED.whs_name,
    match_method = EXCLUDED.match_method,
    resolved_at  = now()
  WHERE whs_course_aliases.match_method IN ('rpc','suffix','dash','fuzzy')
    AND EXCLUDED.match_method IN ('exact','normalised','manual_request','manual_admin');
END;
$function$;
```
Expected: `CREATE FUNCTION`. Fires no trigger, touches no rows.

Verify:
```sql
select prosrc ilike '%do update%' as upgrades,
       prosrc ilike '%resolved_at%' as stamps,
       prosrc ilike '%manual_admin%' as ranks,
       prosecdef as definer
from pg_proc where proname = 'upsert_whs_course_alias' and pronamespace = 'public'::regnamespace;
```
Expected: `true, true, true, true`.

Undo (the live definition as received):
```sql
CREATE OR REPLACE FUNCTION public.upsert_whs_course_alias(p_whs_name text, p_whs_name_norm text, p_course_id uuid, p_match_method text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO whs_course_aliases (whs_name, whs_name_norm, course_id, match_method)
  VALUES (p_whs_name, p_whs_name_norm, p_course_id, p_match_method)
  ON CONFLICT ON CONSTRAINT whs_course_aliases_norm_unique
  DO NOTHING;
END;
$function$;
```

## 5.4 The five wrong aliases

Rather than hand-typing five replacements, the wrong aliases identify themselves: an alias whose course differs from the eligible mapping for the one WHS course of that name.

5.4a (read-only):
```sql
select w.id as whs_course_id, a.whs_name, a.whs_name_norm, a.match_method, a.resolved_at, a.course_id as alias_course,
       e.golf_course_id as mapped_course
from public.whs_course_aliases a
join public.whs_courses w on lower(trim(w.name)) = lower(trim(a.whs_name))
join public.whs_effective_course_map e on e.whs_course_id = w.id
where e.golf_course_id is distinct from a.course_id
order by a.whs_name;
```
Expected: likely more than five (the whole table has never been compared). Send the full list; 5.4b is not run until we have both read it, whatever its size.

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

## Rulings and open items (17:20 UTC)
- Country check is NOT applied to a mapping hit (ruled: a mapping is an explicit assertion; country vocabularies differ).
- 5.4b held until the 5.4a list is read jointly.
- Logged untested: item 5 threshold-unreadable defer path has no test and has not run live.
- Logged projected, not measured: four-shard total 13,291 / 1,104 for item 3; reconcile at the next full run.
- 17:26 UTC: app now passes p_country = null (callers pass a WHS-side name possibly derived from a code map; not guaranteed equal to whs_courses.country_name). 5.2's verify self-matches on country and would not catch this.
- 5.4a shows whs_course_id; duplicate WHS names (Reflection Bay x3, St Andrews Old x2) fan out and are deduped when read.
- 5.2 has no index behind lower(trim(name)); fine at current size, but it now sits on every course link resolution. Slow verify is to be reported, not accepted.
- 5.1 travel_reads_aliases expected false (Ben's catalogue search: only the writer references the table).

## Results (Ben, 10 Dec 2026 17:39 UTC)
- 5.1: whs_courses RLS on (whs_courses_select_all); whs_effective_golf_course is not definer, view is service_role only, so the definer wrapper was required. travel_reads_aliases false.
- 5.2: 551 resolved / 28 fell through of 579 (unmapped, two England Golf placeholders, duplicate names). App change published; step 0 live.
- 5.3: upgrades, stamps, ranks, definer all true.
- 5.4a: 39 rows. Live fault: "St Andrews Old Course" (x2) and "The Old Course St Andrews" alias to 8b8ca3ab (Eden); mapping says 9bcbd3c5 (Old). Until step 0 went live, Old Course taps reached Eden.
- "London-International" (method manual) and "Marlborough" (method normalised) are outside the 5.3 upgrade set and can never self-correct; deletion is the only route.
- A human-set (manual) alias is wrong: the alias-table equivalent of Stoke by Nayland. A review proves someone looked, not that they were shown enough to decide.
- 5.4b HELD: not written until the name-resolved list is read. Rows where the alias looks right and the mapping wrong become mapping corrections instead.

## Verdict (Ben, 17:42 UTC)
All 39 aliases delete. Separate items after 5.4b: (1) The Warwickshire Earls mapped to Castle: mapping correction, Stoke by Nayland pattern; (2) Belfry Brabazon duplicate golf_courses records: dedupe, confirm which carries rounds first; (3) Trump International Old vs generic Aberdeen record: duplicate plus precision. Catalogue notes: Orpington Golf Centre / Cray Valley duplicate (Cray Valley correct); "St Mellion (Nicholas)" typo for Nicklaus. Barnham Broom Hill = Steel: mapping right, unreachable by name matching.

## 5.2b Duplicate names that agree resolve (run BEFORE 5.4b)
```sql
create or replace function public.resolve_whs_course_effective(p_name text, p_country text default null)
returns uuid language sql stable security definer set search_path = public
as $$
  with hits as (
    select e.golf_course_id
    from public.whs_courses w
    left join public.whs_effective_course_map e on e.whs_course_id = w.id
    where lower(trim(w.name)) = lower(trim(p_name))
      and (p_country is null or lower(trim(w.country_name)) = lower(trim(p_country)))
  )
  select case when count(*) > 0
               and count(golf_course_id) = count(*)
               and count(distinct golf_course_id) = 1
              then min(golf_course_id::text)::uuid end
  from hits
$$;
```
Grants survive CREATE OR REPLACE. Verify (null country, as the app calls it): resolved > 551, St Andrews Old Course → 9bcbd3c5…. Undo: re-run 5.2.

## 5.4b Delete (final)
Returns full rows for undo; expect ≤ 39 rows (5.4a fanned out over duplicate WHS names). Verify: 5.4a → 0 rows.
- 17:50 UTC: admin-resolve-match-request now writes through upsert_whs_course_alias (manual_request), was a raw insert that silently dropped corrections on duplicate key. Deployed. Untested live. An existing exact/normalised/manual alias still wins (5.3 rule).

## 17:48 UTC: Ben accepted 5.2b/5.4b; expect 38 distinct alias rows (St Andrews Old Course listed twice in 5.4a over one alias). Anything else: stop.
- 5.4b reshaped to the batch-2 self-checking DO block (raises unless 38), with a read-only snapshot first for the undo.
- 5.4c cross-reference: whs_course_match_requests records status 'matched' + resolved_at + whs_course_name + golf_course_id. Run before 5.4b (it reads the aliases).
- Rule (pairs with the batch-2 self-checking rule, same principle from the other end): a write path that reports success on a swallowed error is worse than one that fails. A failure gets retried; a false success gets trusted.

## 17:50 UTC: 5.4c corrected by Ben
- Join is lower(trim(a.whs_name)) = lower(trim(r.whs_course_name)), raw to raw. The norm join would have under-counted to ~4-5 rows.
- Rule: when a query produces a number that goes into a report as fact, state what would make it under-count BEFORE it runs. A raw-vs-normalised join looks right and silently under-reports.
- Remaining under-count risk in corrected 5.4c: the admin flow stores whs_name from the request body, not r.whs_course_name; if the admin edited the name before matching, raw-to-raw misses it.
- Same fault found in the writer: admin-resolve-match-request (original raw insert, and my 17:50 fix) wrote whs_name_norm = lower(trim), not the normaliser. For names where normalisation changes anything, the unique key never collided: no swallowed error, but a second alias row beside the wrong one. Fixed: _shared/normaliseCourseName.ts copy, parity test (3), deployed. Untested live.
- Query for those side-by-side rows (read-only): manual_request aliases whose whs_name_norm <> the app normaliser's output.

## 18:01 UTC: 5.4c after the delete
- No 5.4c result was received before 5.4b ran. Recorded as NOT MEASURED: the query had to run before the delete and did not. A post-delete run returns 0 because the wrong alias rows it compared against are gone; that 0 is not a finding and must never be recorded as one.
- Correction to "5.4d is unaffected": its a side (manual_request rows under a non-normalised key) survived, but its b side (the alias the app actually read) is the wrong alias, and those are what 5.4b deleted. A post-delete 5.4d lists the stray corrections but loses the pair that shows they were lost. Run as written, it under-counts.
- Recovery, both figures: match_requests and surviving aliases are untouched; the deleted rows exist in Ben's pre-5.4b snapshot (if kept). Pre-delete state = current aliases + snapshot, minus aliases written or upgraded after the delete (18:00 job 88 pass, 5.3 upgrades): filter on resolved_at, report any excluded. Comparison done in the sandbox from pasted output with the app's normaliser; no SQL run by the agent.
- Under-count risks stated before running: no snapshot -> not measured stays; admin-edited names (raw-to-raw miss, as before); an alias upgraded since the delete overwrote its old course_id and is excluded, not counted.

## 18:12 UTC: Ben's amendment on 5.4c/5.4d
- Both figures RECOVERABLE, not "not measured": pre-delete snapshots held outside the DB (17:37 40-row named list; 17:56 39-row delete set with id, whs_name, whs_name_norm, course_id, match_method, resolved_at). Pairing done by Ben with the app normaliser once the matched requests query returns. No zero from any post-delete run is ever recorded.
- Snapshot facts: none of the 39 deleted aliases was manual_request; none had a non-normalised key. Corrections and stray keys are all on the surviving side.
- Delete review (40 rows): 36 vindicated. Open set of four: Trump International Old (LIVE REGRESSION: delete removed the better answer; first mapping correction), Belfry Brabazon and Warwickshire Earls (already queued, unchanged), Quinta do Lago (bare club name; human decision, no rule). No new class of problem.
- 40 vs 39: St Andrews Old Course is two whs_courses rows mapping to one golf course; one of the five names 5.2b recovered.
