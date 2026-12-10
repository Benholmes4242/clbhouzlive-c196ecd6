# Batch 4: evaluator switch (code; NOT deployed)

Batches 1–3 fully applied (Ben, 15:23): 2.4b NOTICE confirmed; mapped 0, attributed 0, refused 0; 3.1b returned no rows.

## Change
- New `supabase/functions/gam-evaluator/effectiveCourse.ts`: `resolveEffectiveCourse()` calls `rpc('whs_effective_golf_course')`, then reads only the course's id and name from `golf_courses`. On a lookup error it **throws**, so the queue retries rather than writing a null course.
- `gam-evaluator/index.ts`: the ungated `whs_to_golf_course_map` read is replaced by that helper. `index.ts` no longer references `whs_to_golf_course_map`.
- Tests: `effectiveCourse_test.ts` (4): eligible resolves via the gate and never touches the map table; gate null means no course; no WHS id means no lookup; lookup error throws.
- `supabase--test_edge_functions gam-evaluator`: **41 passed, 0 failed** (37 existing + 4 new). The vitest suite does not cover Deno functions, so it was not run.

## Before deploy (Ben, immediately before, both must be 0)
```sql
select (select count(*) from public.whs_to_golf_course_map where golf_course_id is not null)
     - (select count(*) from public.whs_effective_course_map) as refused;
```
```sql
select m.golf_course_id, gc.name, count(*) as mappings
from public.whs_to_golf_course_map m
left join public.golf_courses gc on gc.id = m.golf_course_id
where m.golf_course_id is not null
group by m.golf_course_id, gc.name
having not bool_or(public.whs_mapping_row_eligible(m.whs_course_id, m.golf_course_id, m.match_method,
                                                   m.match_confidence, m.reviewed_at, m.matched_at));
```
Expected: `refused = 0`, and 0 rows. Then I deploy `gam-evaluator` only.
Undo: revert this commit and redeploy.

## Recorded for the shared-course admin view (priority raised by Ben)
The Stoke by Nayland Constable mapping was reviewed on 2026-10-06 05:16 by 8c240997-b6a1-408c-a953-794bc17ee35c (Ben) and was wrong, because nothing on screen showed that the clbhouz record was the Gainsborough course. "A review is evidence that someone looked, not evidence that they were shown enough to decide." The view must show every mapping already on a course, with its England Golf name, before asking for another approval, and it approves a group as one unit.

## State of the data (Ben)
Of 43 refused: 2 corrected, 37 blessed, 6 unmapped. 80 rounds deliberately detached (23 this morning + 55 + 2). Courses-to-add: 21. Recompute is owed for 6 courses: Etchinghill, Farleigh Purple, Burhill New, West Malling, Stoke by Nayland Gainsborough and Cray Valley.

## Two-gates window (Ben, 15:28): decision
After this deploy, the evaluator uses the gate, but `handle_whs_mapping_change` keeps its inline `reviewed_at is not null or confidence >= 0.70`. That means a new mapping at or above 0.70 onto an already-claimed course would be attached by the trigger and refused by the evaluator.

Window if we wait for item 7: **longer than a day.** Item 7 is the ledger, the single trigger, the `recompute_course_legends` action and the pg_net call. That is several batches with Ben, each reported before the next. The legends recompute (the oldest fault) goes ahead of it. Job 88 runs every six hours in the meantime.

**Decision: substitute now.** `v_should_act` calls `whs_mapping_row_eligible(...)` in place of the inline test. Against current data it changes nothing (refused = 0). It closes the divergence immediately, and the churn is small because item 7 later replaces the trigger as a whole. Order: trigger substitution first (statement 4.1, written from the live definition), then the `gam-evaluator` deploy, so the two agree from the first minute.

## 4.1: handle_whs_mapping_change uses the gate (from the live definition, 15:31)
Only the `v_should_act` assignment changes. Everything below it is byte-for-byte the live body. Statement and undo are in chat (15:31). Verify: `pg_get_functiondef` contains `whs_mapping_row_eligible` and no `0.70`.
One behaviour difference: a row with **no course** used to act whenever confidence was at or above 0.70, which requeued its scores with no attribution change. Now it never acts. Detach-requeue remains with the existing requeue triggers until item 7.

## 4.2: trigger column list re-derived (Ben, 15:33)
**Rule:** when a trigger function's inputs change, re-derive its `UPDATE OF` list from what the function actually reads. The list is a cache of the function's dependencies and goes stale silently.
`whs_mapping_row_eligible` reads golf_course_id, match_confidence, reviewed_at, match_method and matched_at (whs_course_id is the key and is not updated). Statement, verify and undo are in chat (15:33).
Known remaining gap, owned by item 7: a change to a *sibling* row (for example, detaching the first claim) can make this row eligible without any write to this row, so this trigger never fires for it. Item 7's already-claimed re-run covers it.

## Named design constraint: cross-row gates (Ben, 15:35)
**A gate that depends on other rows cannot be maintained by per-row triggers alone.** A write to a sibling can change this row's eligibility without any write to this row. Maintenance therefore needs (a) a re-run across the affected group whenever a member changes, and (b) a periodic reconciliation as a safety net.

Item 7 includes both:
- (a) Already-claimed re-run inside the single trigger, over the rows sharing OLD/NEW golf_course_id.
- (b) **Yes to the safety net.** A once-daily reconciliation (1 run per day) compares every score's `gam_round_stats.course_id` with `whs_effective_golf_course(whs_scores.course_id)`. Each mismatch goes to the same ledger and Health amber count as a failed recompute, with Re-run, and is never auto-fixed silently. It runs outside the 08:00/14:00/20:00/02:00 UTC sync runs. Reason: a missed re-run otherwise leaves no second chance, as the July mapping proved by staying unnoticed until December.

## 4.3 Deploy and recompute (10 Dec 2026)

- 4.1 verify: `uses_gate = true, has_literal = false`. 4.2 verify: `AFTER INSERT OR UPDATE OF golf_course_id, match_confidence, reviewed_at, match_method, matched_at`.
- `gam-evaluator` deployed with the effective-course read, then redeployed with the new `recompute_course_legends` action (body `{action, course_ids: uuid[1..50], apply}`; dry run unless `apply: true`; unknown ids reported, never processed; no trigger round, so crown notices are silent; `maybeEmitCrownDelta` per course). Caveat: the DB trigger `gam_legend_pulse_emit` on `gam_course_legends` writes the Activity mirror for `legend_lost` independently of the evaluator; whether it fires on a recompute-driven change is Ben's to confirm before apply.
- Edge-function tests 41 → 45 (+4, new `recomputeCourseLegends_test.ts`).
- Six courses awaiting ids from Ben (no SQL run here): Etchinghill, Farleigh Purple, Burhill New, West Malling, Stoke by Nayland Gainsborough, Cray Valley. Sequence: dry run → Ben checks names → apply.

## Item 7 addendum — daily reconciliation requirements (approved)

1. Age, not only count. Each mismatch row carries `first_seen_at` (kept across runs while the mismatch persists) and the panel shows elapsed time. Bands: under 1 day = a missed re-run; 1–7 days = stale; over 7 days = persistent, shown first.
2. Systemic divergence. If one run finds more than 50 mismatches, or more than 5 courses each with more than 10, the panel shows one red "Reconciliation found a systemic divergence" line naming the courses involved with per-course counts and oldest age, instead of listing rows. Rows stay in the ledger; nothing is fixed automatically. Below that, amber rows per round with Re-run.
3. Runs once daily clear of 08:00/14:00/20:00/02:00 UTC syncs.

## 4.4 Dry run and gate reliance (10 Dec 2026)

- Dry run of `recompute_course_legends` on the six ids Ben confirmed: all six found, `unknown: []`, nothing written. APPLY HELD until Ben's recent-rounds check returns zero rounds in the last two days at all six; if any course has one, the apply waits until that round leaves the window. No workaround.
- `recompute_course_legends` has no suppression of its own beyond passing no trigger round. It relies on both existing gates: `gam_legend_pulse_emit`'s freshness test (`attained_at` against UTC date − 2, paired with `LEGEND_NOTIFY_MAX_AGE_DAYS = 2`) and its all-time category test (paired with `cfg.windowDays === null`). Changing either half of either pair without the other would silently re-expose recompute notifications.
- Pulse events are not gated: rank-1 inserts write `win`, displacements write `threat`, both with `occurred_at = attained_at`. Readers in the repo: `gam-weekly-digest` (two reads) windows by `occurred_at` — safe; `useCourseRecordSignal.ts` documents it does not read the table for record loss. Readers inside database functions are not in the repo and cannot be checked from here; Ben to confirm none orders by insertion (`id`/`created_at`).
- Ben's catalogue search (10 Dec): only `gam_emit_legend_pulse_event` (writer) and `get_legend_pulse(p_user_id, p_days=14)` (reader, `occurred_at` window, ordered by sort_bucket then `occurred_at DESC`) reference the table; no views. Recent-rounds check: zero in last two days at all six (latest 16 Oct, Etchinghill). Cleared to apply after the before capture. Comparison must report boards that end SHORTER, especially any losing its last holder.
- APPLIED 10 Dec 15:48 UTC: all six courses, 18 categories each, `unknown: []`, ~16s, no warnings logged (crown delta included). Expectations corrected by Ben from the before capture: Farleigh Purple already rebuilt by requeue (Akers 19/23/1) — near no-op is correct; Cray Valley expected no-op; Etchinghill (Gardner's three 2023-03-05 legends) is the test; Stoke by Nayland most likely to shorten. Awaiting after capture.

## 4.5 After capture — chain proven end to end (Ben, 10 Dec)

- Etchinghill: Gardner removed entirely (five boards, not the three predicted); Percival's 2023-09-17 Valley round also removed (lowest gross 92→94, rounds 3→2). The recompute removed MORE than the predicted list and this was correct: it rebuilt from attribution, not from a human-named list. Five boards shortened by one rank.
- Burhill New: Holmes, Gough, Shanny removed (the four Burhill-Old rounds); JohnL sole holder; course record 65→93. `most_birdies_all_time` now EMPTY — the board-emptied case.
- West Malling: Minter removed; AFC89 and Gary Lux reduced (ten Hurricane rounds); five boards shortened by one.
- Stoke by Nayland: Conor Blake's 2023-08-07 Constable round removed, values corrected; no board emptied.
- Farleigh Purple, Cray Valley: exact no-ops.
- No notification fired. Detach → clear attribution → rebuild is the sequence item 7's permanent trigger must reproduce automatically.
