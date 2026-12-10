# Mapping fixes — design report 2 (ladder, unmap trigger, cache check)

Analysis only. No SQL run, nothing built or deployed. Sources: the definitions Ben supplied, `gam-evaluator/index.ts`, `courseNameMatcher.ts`, repository migrations.

## 1. Confidence ladder with the already-claimed rule

**One gate, one place.** `whs_mapping_attach_threshold()` returns 0.70 (immutable SQL function). The attach trigger and every writer read it, never a literal.

**Confidence comes from the strategy, not from trigram similarity:**

| Strategy | Meaning | Confidence |
|---|---|---|
| a | exact name, apostrophes stripped | 1.0 |
| b | both halves of a hyphenated name found | 0.9 |
| d | name found inside a longer name, same country | 0.8 |
| c, e | trigram above 0.45 | 0.5 (suggestion only) |

The matcher keeps returning `similarity_score` for the reviewer to see. It is never stored as confidence.

**Already-claimed downgrade (Ben's amendment).** A candidate is *claimed* when another `whs_to_golf_course_map` row with a different `whs_course_id` already points at the same `golf_course_id`. A claimed candidate is capped below the gate (0.5) whichever strategy found it. It becomes a suggestion and is never attached automatically. This is a downgrade, not a block: a reviewer can approve it (Islantilla), and approval sets `reviewed_at`, which passes the gate.

**Where the rule is enforced: in the gate, not only in the matcher.** The writer of the 18 is still unknown, so a rule that lives only in the matcher would not stop it. Proposed eligibility, used by the single attach trigger (section 2):

```text
eligible(row) =
  row.golf_course_id is not null
  and ( row.reviewed_at is not null
        or ( coalesce(row.match_confidence,0) >= threshold
             and not exists (other unreviewed-or-reviewed mapping,
                             different whs_course_id, same golf_course_id) ) )
```

So even an unknown writer that inserts an attached row at confidence 1.0 cannot merge a second layout (Hever Princes into Hever Championship) without review. Existing rows are untouched until they next change. Rows that already share a course stay as they are. This rule only applies when a mapping is created or changed.

**Open, needs Ben:**
- Where a suggestion is stored: a nullable `suggested_golf_course_id` on the map row, or the candidate on `whs_unmatched_courses`. I need the current columns of both tables to pick one without adding a field we don't need.
- The browser matcher (`courseNameMatcher.ts`) writes `whs_course_aliases` with no claimed check. Is the alias table ever copied into the map? If so, the same rule must apply there.
- Which mapping wins when two arrive for one course: the earlier one keeps its attachment and the later one becomes a suggestion.

## 2. Unmap trigger and `recompute_course_legends`

**Triggers after the change:** `trg_handle_whs_mapping_change` is replaced by one trigger, `AFTER INSERT OR UPDATE OF golf_course_id, match_confidence, reviewed_at OR DELETE`. `tg_propagate_mapping_to_round_stats` (ungated) and the two `requeue_scores_on_course_mapping*` triggers (duplicate enqueue) are dropped. `clear_unmatched_on_mapping` stays.

**Inside the trigger (row-level, short):**
1. `old_course` = OLD.golf_course_id if eligible(OLD), otherwise null. `new_course` likewise for NEW. If they are equal, return.
2. Detach: clear `course_id` and `course_name` on that WHS course's rounds where `course_id = old_course`.
3. Attach: set `course_id = new_course` where `course_id is null`.
4. Enqueue, do not compute: one `gam_requeue_scores(ids)` for the moved scores, and one `net.http_post` to `gam-evaluator` with `{action:'recompute_course_legends', course_ids:[old_course,new_course]}`.

`net.http_post` only queues the request. pg_net sends it from its background worker after the transaction commits, and never sends it if the transaction rolls back. So the trigger holds no lock while boards are rebuilt. The rebuild runs in the evaluator against committed data. The only work done in the transaction is the attribution update (one statement, roughly 1,769 rows for Sundridge Park East), which the current trigger already does.

**Delivery check:** pg_net does not retry. The evaluator action logs each course it finishes. A failed call shows in `net._http_response`. Proposed follow-up: a check in the admin Health panel showing unanswered recompute calls. No scheduled job.

**`recompute_course_legends` (evaluator action, new entry point only):**
- Accepts `course_ids[]` (nulls dropped, duplicates removed). Callers must be authorised the same way as the existing actions.
- For each course, runs every category in `LEGEND_CATS` through the existing `recomputeLegend` with no trigger round. Its own comments say a recompute with no trigger round stays silent, so no crown notifications go out. Then runs `maybeEmitCrownDelta`.
- Once at the end: `refresh_legendary_leaders()`, `refresh_eagle_leaders()`, `refresh_latest_records_cache()`.
- History: old boards become `is_current = false`, as now. Pulse events, notifications and `gam_round_awards` are left as history, per Ben's ruling.

## 3. Close-out: other places that count detached rounds

| Place | Built from | Holds detached rounds? | Clears when |
|---|---|---|---|
| Course record boards (`gam_course_legends`) | rebuilt from attributed rounds | yes, until rebuilt | on `recompute_course_legends` |
| `refresh_legendary_leaders` / `refresh_eagle_leaders` rails | current boards | yes, through stale boards | after the rebuild, when the action calls them |
| `refresh_latest_records_cache` | `gam_course_legends_view` (current boards) | yes, through stale boards | after the rebuild plus its refresh. Its par and score-id lookups join through the mapping table rather than the round attribution, so they ignore the gate. Minor: no wrong holder, at most a wrong par label. |
| `gam_member_unit_bests` | **fold only**: each evaluation keeps the better of old and new, per member per course | **yes, permanently** | never. There is no rebuild from remaining rounds, and re-evaluation is skipped for rounds already evaluated (`reason=already_evaluated`). |
| `refresh_hardest_holes_cache` | definition not in the repository, and not in my current view | not checked | — |
| `discover_rail_cache.course_regular:{course}` | Ben's SQL, not in the repository | not checked | — |

**Schedules:** the cron entries for these refresh functions are not in the repository, so I can't say when each next runs.

**Needed from the database:** definitions of `refresh_hardest_holes_cache` and of the function that writes `course_regular:*`, plus `select jobname, schedule, command from cron.job` (rows whose command mentions refresh_).

**`gam_member_unit_bests` needs a ruling.** Making it safe needs a per-member, per-course rebuild, and today only the fold exists. Two ways:
- (A) Delete the affected members' bests at the old course and let the existing fold replay their remaining rounds there. This needs the `already_evaluated` skip to be bypassable during a rebuild, as the existing rebuild-suppress mode does for streaks.
- (B) Leave unit bests as history, like awards.

I recommend A, because these bests are displayed as current. Either way, it is not part of `recompute_course_legends` until ruled.

## 4. Thumbnail condition
35 courses. Last in sequence, no further analysis.

## Sequence
1. Ladder and gate (section 1), after the three open points.
2. Trigger and action (section 2). Unit bests per the ruling.
3. Thumbnail.
Repairs for Etchinghill and Farleigh Purple wait for the action and Ben's approval.
