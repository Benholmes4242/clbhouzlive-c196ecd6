# Mapping fixes — specification (report 4)

Specification only. Nothing built, no SQL run, no data changed. Every database statement below is for Ben to apply by hand, not a migration.

## 0. The July writer: what the git history says

The history of all three functions (backfill: 6 versions, May 4 to Aug 11; orchestrator; Echo) plus the admin link page that existed in July (`CourseMatchingPage`, from Jul 16) was read **at every version**.
- **No version ever paired a course id with `no_match_found`.** In all six backfill versions the failure write is `persist(supabase, whsCourseId, null, 0.0, "no_match_found")`. Its upsert names exactly the five columns of your 210-call shape (whs_course_id, golf_course_id, match_confidence, match_method, matched_at). So job 88 wrote these 18 rows at those timestamps, **with a null course**.
- The admin link at the time wrote `manual_admin`, 1.0, `reviewed_at`, and Echo writes nine columns. Neither fits.
- The Jul 25 orchestrator changes (`11f92f5768`, `1f96f0d60f`, `e61faac218`) changed only the unmatched queue and the version tag. Nothing changed the map write.

**So the course id arrived later, through a write that set `golf_course_id` and nothing else.** No trigger on the map touches `matched_at`, so it kept the July time. That write is not in the repository at any version.

There is a further constraint: `gam-evaluator` has read the map **ungated** on every evaluation since May 17 (`566b712e87`), and upserts `course_id` onto the round. So the course id arrived **without any later evaluation of those 209 rounds**. Either the requeue triggers did not exist then, or the write bypassed triggers (for example `session_replication_role = replica` or a bulk load).

**Decisive check for Ben (read-only):** for the 209 scores, compare `gam_round_stats.updated_at` with each row's `matched_at`. Rounds evaluated after `matched_at` with a null course mean the course was absent from the map when they were evaluated, which proves the later write. Also look in `pg_stat_statements` for an `UPDATE` on `whs_to_golf_course_map` whose SET names `golf_course_id` without `match_method`.

**Headline either way:** a mapping that looked attached from July left 209 rounds at 18 courses (all three Woburn courses, Royal Blackheath, The Belfry PGA National) out of every derived surface for five months, with no error anywhere. That is the case for items 2, 4 and 6.

## 1. Ladder and the single gate

```sql
create or replace function public.whs_mapping_attach_threshold()
returns numeric language sql immutable as $$ select 0.70::numeric $$;
```

**Ladder (written by the matchers):**
- exact or apostrophe-stripped: 1.0
- both dash halves: 0.9
- substring within country: 0.8
- backfill `trigram_high` keeps its similarity (≥ 0.85)
- fuzzy (RPC c/e, browser rpc/suffix/dash/fuzzy): suggestion only

**Gate (eligibility), one definition, used by every reader through section 2:**

A row is eligible when all of these hold:
- `golf_course_id is not null`
- `match_method` is not a failure method (section 4)
- one of:
  - `reviewed_at is not null`, or
  - `match_confidence >= threshold` **and** the row is not already claimed

**Already claimed** means another row with a different `whs_course_id` and the same `golf_course_id` exists, and that row is either reviewed, or earlier by `(matched_at, whs_course_id)`. First come keeps the course. The later one is not eligible until a person reviews it. A reviewed row is always eligible, which covers Islantilla.

**Before shipping (must be done first):** the gate is evaluated live, so today's unreviewed many-to-one groups would lose their later members the moment the evaluator reads it. Ben lists them:

```sql
select golf_course_id, array_agg(whs_course_id order by matched_at)
from whs_to_golf_course_map
where golf_course_id is not null
group by 1
having count(*) > 1 and count(*) filter (where reviewed_at is not null) < count(*);
```

Each group is then either reviewed (genuine, e.g. Islantilla) or corrected (a merge) **before** the function goes live.

## 2. Shared effective-course function

```sql
create or replace view public.whs_effective_course_map as
  select m.whs_course_id, m.golf_course_id
  from whs_to_golf_course_map m
  where <eligible(m)>;          -- exactly the rule in section 1

create or replace function public.whs_effective_golf_course(p_whs_course_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select golf_course_id from whs_effective_course_map where whs_course_id = p_whs_course_id
$$;
```

- **Failing the gate returns null.** Not the stored id, and not an error. A null means the round belongs to no course, which is exactly what the gate means.
- The view is for set-based joins and the function is for single lookups. Both share one definition.
- Grants: `service_role` and `authenticated` for the function (EXECUTE). The view goes to `service_role` only.

**Call sites that must change:**

| Site | Today | Change |
|---|---|---|
| `gam-evaluator/index.ts` ~263 (course for a round) | ungated map read | `rpc('whs_effective_golf_course')`, then fetch the course name |
| new unmap trigger (section 7) | — | uses the eligibility rule directly on OLD and NEW |
| `weather-backfill-rounds/index.ts` ~111 | map where course not null | read the view |
| `generate-handicap-insights/index.ts` 121, 233 | map read | read the view |
| `refresh_latest_records_cache` par/score-id laterals | join through map | join the view |
| course-page functions joining the map (`get_course_meta`, `get_course_stats_detail` family, club analytics per `RPC_SPEC.md`) | join through map | join the view (Ben lists every one with a catalogue search for `whs_to_golf_course_map`) |
| `refresh_hardest_holes_cache` | `COALESCE(m.golf_course_id, s.course_id)` | per your ruling, left alone; noted as the one reader that does not follow the gate |
| `_shared/courseMappingTrigger.ts` | existence check only | unchanged |

## 3. Mapping-first alias reads (application only)

Every alias reader goes through `resolveCourseFromWhsName` in `src/lib/whs/courseNameMatcher.ts`, keyed by **name**, not WHS course id. Its callers:
- `RoundDetailSheet.tsx` ~165 (`useWhsCourseId` → `lookupWhsCourseId`, `api.ts` 1393). This already prefers the server's `ctx.course_id`, so the alias is only the fallback there.
- `api.ts` 225, 314, 543, 757 (`lookupCourseThumbnail`: photos in the handicap lists and round detail).
- `CourseLegendsDrilldown.tsx` 207 (`lookupCourseMetaV2`).

**Change:**
- A new step 0 in `resolveCourseFromWhsName`: resolve the WHS name (and country, when given) to exactly one `whs_courses.id`, then call `whs_effective_golf_course`. A hit returns that course and skips the alias cache entirely.
- Zero or several WHS courses with that name, or a null effective course: fall through to today's steps.
- `persistAlias` stores only `exact`, `normalised` and `manual_request`/`manual_admin`. The `suffix`, `dash`, `fuzzy` and `rpc` hits are returned for display and never stored.
- Dependency: the signed-in member must be able to read `whs_courses` by name. If row-level security blocks that, the lookup becomes one security-definer function, `resolve_whs_course_effective(p_name, p_country)`, for Ben to apply.

**Travel milestones:** the repository version of `user_whs_played_golf_course_ids` (migration `20260609154906`) joins `whs_course_aliases` by name. That contradicts the finding that no database object reads aliases, so the live version must have changed since. If the live one still reads aliases, it moves to the view.

**Upsert:** `upsert_whs_course_alias` changes to `ON CONFLICT DO UPDATE ... WHERE whs_course_aliases.match_method in ('rpc','suffix','dash','fuzzy') AND excluded.match_method in ('exact','normalised','manual_request','manual_admin')`. A manual alias is never overwritten.

**The five wrong aliases: correct them before the change ships.**
- After the switch they are dormant for any name that resolves to one WHS course, but still live for names that fall through (several WHS courses with the same name, or no eligible mapping).
- They are wrong today, the fix is independent and low-risk, and correcting them first means the before/after check of the switch compares like with like.

## 4. Refusing a course id with a failure method

Failure methods: `unmatched`, `no_match_found`, `echo_no_match`, `echo_review`, `create_new_course_suggested`.

**Recommended: a CHECK constraint, plus the gate excluding them.**
- The rule depends only on the row, so a CHECK is valid (immutable), runs on every writer including hand-run SQL, and costs nothing. A trigger validation adds code for no gain. Refusing it in the gate alone would let the bad row exist silently, which is the July problem again.
- Defence in depth: the gate also treats these methods as ineligible.

```sql
alter table public.whs_to_golf_course_map
  add constraint whs_map_failure_has_no_course
  check (golf_course_id is null
         or match_method not in ('unmatched','no_match_found','echo_no_match',
                                 'echo_review','create_new_course_suggested'))
  not valid;
-- fix rows first (the 18 repaired rows may still carry no_match_found:
-- set match_method = 'manual_admin' where reviewed_at is not null), then:
alter table public.whs_to_golf_course_map validate constraint whs_map_failure_has_no_course;
```

An admin link today (`linkUnmatchedCourse`) always sets `manual_admin` in the same update, so it is unaffected.

## 5. Echo needs both agreement and confidence

In `gam-course-mapping-echo/index.ts`, recommendation rule:
- `auto_apply` only when 3 of 3 agree **and** `min_confidence >= whs_mapping_attach_threshold()`.
- `auto_apply_majority` only when 2 of 3 agree **and** `min_confidence >=` the higher of its existing majority floor and the threshold.
- Otherwise a MATCH becomes `echo_review`: the course is left empty and the id goes in `echo_suggested_golf_course_id`, which the Inbox Match button already reads.
- Stored `match_confidence` becomes `min_confidence`, not the mean, so the gate tests the least sure model.
- The orchestrator's tier count treats only these two methods as applied, as today. Nothing else changes.

## 6. Recompute ledger and Health check

```sql
create table public.course_recompute_requests (
  id uuid primary key default gen_random_uuid(),
  course_ids uuid[] not null,
  reason text not null,                 -- 'unmap','repoint','gate_change','manual','retry'
  retry_of uuid references public.course_recompute_requests(id),
  net_request_id bigint,
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  error text
);
grant all on public.course_recompute_requests to service_role;
grant select on public.course_recompute_requests to authenticated;
alter table public.course_recompute_requests enable row level security;
create policy "admins read recompute requests" on public.course_recompute_requests
  for select to authenticated using (public.admin_is_full());   -- the existing admin check
```

**Flow:**
- The trigger inserts a row and passes its id to `net.http_post`.
- `recompute_course_legends` stamps `completed_at`, or `error`, on that id when it finishes.

**Definitions:**
- **Failed:** `error` is set.
- **Lost:** no `completed_at` and no `error` 15 minutes after `requested_at`.

**One automatic retry:**
- The evaluator's existing one-minute run checks for failed or lost requests that have no retry yet (`retry_of` points to none) and are not themselves retries.
- It inserts one retry row (`reason = 'retry'`, `retry_of` set) and re-posts.
- This is a trigger of the existing mechanism inside the existing schedule. There is no new cron job.

**Amber:** a retry that is itself failed or lost. The admin Health panel shows the "Course record rebuilds not confirmed" count with course names and ages, and a Re-run button that inserts a `manual` row. Every row stays as history.

## 7. One trigger replacing four

Dropped:
- `trg_handle_whs_mapping_change`
- `trg_propagate_mapping_to_round_stats`
- `trg_course_mapping_requeue`
- `trg_course_mapping_requeue_ins`

Kept: `trg_clear_unmatched_*`, `zz_block_guest_writes`.

New: `trg_whs_mapping_effective_change`, `AFTER INSERT OR UPDATE OF golf_course_id, match_confidence, match_method, reviewed_at OR DELETE`.

```text
old_eff := eligible(OLD) ? OLD.golf_course_id : null   -- null on INSERT
new_eff := eligible(NEW) ? NEW.golf_course_id : null   -- null on DELETE
if old_eff is not distinct from new_eff: return

detach  (old_eff not null): gam_round_stats.course_id, course_name := null
         where whs score on this whs course and course_id = old_eff
attach  (new_eff not null): course_id := new_eff, course_name := course name
         where whs score on this whs course and course_id is null
requeue: gam_requeue_scores(moved score ids)        -- all lengths; evaluator decides
ledger:  insert course_recompute_requests(course_ids = [old_eff, new_eff] minus nulls)
post:    net.http_post(gam-evaluator, {action:'recompute_course_legends', request_id})
```

The eligibility here must be the same expression as the view. Recommendation: one SQL function `whs_mapping_row_eligible(whs_course_id, golf_course_id, match_method, match_confidence, reviewed_at, matched_at)` used by both the view and the trigger.

**Already-claimed side effect:** detaching or repointing the first-come mapping can make a later unreviewed mapping to the same course eligible. The trigger therefore also re-runs this logic for the other rows pointing at `OLD.golf_course_id`. That is bounded, because few rows point at any one course.

**`recompute_course_legends` (evaluator action):**
1. For each course: rebuild every category in `LEGEND_CATS` with the existing `recomputeLegend`, with no trigger round, so no crown notifications go out. Then run `maybeEmitCrownDelta`.
2. Reset and replay `gam_member_unit_bests`, scoped: for each member with rounds that moved, delete that member's rows at the old course, then replay the member's remaining rounds there through the existing fold. The fold's `already_evaluated` skip is bypassed under the rebuild suppress mode, as the existing streak rebuild does. Awards are untouched.
3. Run `refresh_legendary_leaders()`, `refresh_eagle_leaders()` and `refresh_latest_records_cache()` once.
4. Stamp the ledger row.

**Already-cached surfaces** (from the schedules supplied): the leader rails and latest records refresh every 10 minutes regardless. Hardest holes and toughest courses refresh daily at 00:25 and 00:20, and per your ruling they need no change.

## Order of work, once agreed

1. Ben applies the read-only checks: section 0, and the section 1 group list.
2. Ben fixes the five aliases and the 18 rows' method.
3. CHECK constraint (`not valid`, then validate).
4. Eligibility function, view and effective-course function, plus the evaluator and the other readers.
5. Echo rule.
6. Ledger, trigger and action, plus the Health panel.
7. Alias changes in the app.
8. Thumbnail condition.

The repairs for Etchinghill and Farleigh Purple then go through the new action.
