# Mapping fixes — report 3 (the cron writer, alias table, Health check)

Analysis only. No SQL run, no data changed, nothing built or deployed. Sources: `gam-course-mapping-orchestrator`, `backfill-whs-course-mapping`, `gam-course-mapping-echo`, `gam-evaluator`, `courseNameMatcher.ts`, the admin hooks, repository migrations.

## Finding 2 — the six-hourly orchestrator (job 88)

The orchestrator **never writes the mapping itself**. For each unmapped WHS course it calls two functions, and both write `whs_to_golf_course_map` with an upsert on `whs_course_id`:

| Writer | When | golf_course_id | match_method | match_confidence | reviewed_at |
|---|---|---|---|---|---|
| backfill (tier 1–3) | exact name | set | `exact_name` | 1.0 | not set |
| backfill | normalised name | set | `normalised_name` | 1.0 | not set |
| backfill | trigram ≥ 0.85 | set | `trigram_high` | similarity (0.85–1.0) | not set |
| backfill | no hit | **null** | `no_match_found` | 0.0 | not set |
| Echo (tier 4) | 3 of 3 models agree | set | `echo_consensus` | **mean model confidence, any value** | not set |
| Echo | 2 of 3, all ≥ majority floor | set | `echo_consensus_majority` | mean | not set |
| Echo | review | null, id in `echo_suggested_golf_course_id` | `echo_review` | mean | not set |

**Verdict on the 18:** the orchestrator cannot have written them as described. Every attaching row it writes carries a real method, never `no_match_found` with 0.0. The only orchestrator row with `no_match_found` has a null course. The shape of the 18 (course set, method `no_match_found`, confidence 0, no review) is what a **plain INSERT naming only `whs_course_id` and `golf_course_id` produces, if the table's defaults are `no_match_found` / 0**. No such insert exists anywhere in the repository (all 14 references to the table were read). To confirm: send the column defaults of `whs_to_golf_course_map`. If they match, the writer is a hand-run statement or a database function not in the repository. `pg_stat_statements` is installed and may still hold it: search `query ilike '%whs_to_golf_course_map%'` for inserts.

**Defects the orchestrator does have, which the new gate closes:**
1. **Echo 3-of-3 attaches whatever the confidence.** A unanimous answer with a mean of 0.6 writes an attached row below 0.70. Today's gated trigger then propagates nothing, the same silent failure as the 18, arriving automatically. Usually it lands as an UPDATE over backfill's `no_match_found` row, so today's *ungated* trigger would propagate it instead. Which path runs depends on whether a failure row already exists. With the new single gate, both paths behave the same.
2. **Neither writer checks whether the course is already claimed.** Tier 1–3 exact and normalised matches on "Hever Castle" style names would attach a second layout at 1.0. The gate rule from report 2 catches this whichever writer wrote the row.

**Third disagreement, newly found:** the evaluator (`gam-evaluator` line 263) sets `gam_round_stats.course_id` from the mapping **with no gate at all**. Any round evaluated after an attached-but-below-gate mapping exists is attributed anyway. The gate must be read here as well, or the evaluator must take its course from a single shared function `whs_mapping_effective_course(whs_course_id)` that applies `eligible()`. I recommend the shared function: the trigger and the evaluator then cannot drift.

## Finding 1 — the alias table

**Reads that resolve a course through `whs_course_aliases`:**

| Reader | What it decides | Effect of the five wrong aliases |
|---|---|---|
| `courseNameMatcher.resolveCourseFromWhsName` step 1 (cache hit, returns before any other strategy) → `useWhsCourseId` in **RoundDetailSheet** | which course the round sheet links to | Essendon New and Old rounds both open dde93e0b. Both Hawkstone rounds open b88b9556. Cray Valley opens ed3ff67d. |
| same matcher → `lookupCourseThumbnail` (handicap lists, round detail) and `lookupCourseMetaV2` (**CourseLegendsDrilldown**) | course photo and region shown | wrong photo and region for those five |
| `user_whs_played_golf_course_ids` (repository version) → evaluator `recomputeTravelMilestones` | distinct courses a member has played, for travel milestones | Essendon New + Old count as **one** course, and so do both Hawkstone courses |

**No path copies aliases into the mapping, and no path attributes rounds from aliases.** So round attribution, records and averages do not merge through the alias table. The merge appears on the three surfaces above only. The live `user_whs_played_golf_course_ids` should be compared with the repository version before the data fix.

**Writers:** the browser matcher (`persistAlias`: exact, normalised, suffix, dash, fuzzy, rpc), `upsert_whs_course_alias` (DO NOTHING), and `admin-resolve-match-request` (plain insert, `manual_request`).

**Should DO NOTHING become a correction path?** Yes, but only in one direction. Recommendation:
- The alias should **follow the mapping, not compete with it.** Wherever an eligible mapping exists for the WHS course, the mapping is the truth. The readers above should resolve through `whs_mapping_effective_course` first and fall back to the alias only when no mapping exists. This removes the problem for every reader at once, including aliases that are wrong in the future.
- `upsert_whs_course_alias` changes to `ON CONFLICT DO UPDATE` **only when the existing row's method is fuzzy** (`rpc`, `suffix`, `dash`, `fuzzy`) and the incoming method ranks higher (`exact`, `normalised`, `manual_request`, `manual_admin`). A manual alias is never overwritten by a matcher.
- The browser should stop writing fuzzy aliases at all: `rpc`, `suffix`, `dash` and `fuzzy` hits are used for display and not stored. That matches the ladder: fuzzy means suggestion, never memory.

**Already-claimed rule on alias writes:** not needed as a separate rule once aliases stop deciding anything where a mapping exists. With the mapping-first read, an alias only matters for a WHS course with no mapping. Fuzzy aliases are no longer stored, and exact or manual aliases are the cases the rule already allows.

**Why the five came from fuzzy strategies:** consistent with the table above. `rpc` is the browser matcher's last step and `suffix` is its normalised suffix step, and both persist on first hit and then become permanent under DO NOTHING.

## Health panel check for the recompute call (specification)

`net._http_response` keeps responses for about 6 hours by default and is not a ledger. So:
- **Ledger:** a table `course_recompute_requests` (id, course_ids, reason, requested_at, net_request_id, completed_at, error). The trigger inserts the row and passes its id in the pg_net body. The evaluator action stamps `completed_at`, or `error`, when it finishes. Schema change for Ben.
- **Failed:** the evaluator stamped `error`, or the pg_net response was non-2xx while it was still retained.
- **Lost:** no `completed_at` and no `error` 15 minutes after `requested_at`. A rebuild takes seconds, and the evaluator runs every minute, so 15 minutes is far outside normal.
- **Panel:** an amber count "Course record rebuilds not confirmed" with the course names and age. Each row has **Re-run**, which calls the same action for those courses and creates a new ledger row; the old row stays as history. Admin only. No scheduled retry, so nothing re-runs without a person seeing it.

## Where suggestions are stored

Keep the suggested **course** in `whs_to_golf_course_map.echo_suggested_golf_course_id`, with `golf_course_id` null. Keep **membership of the review queue** in `whs_unmatched_courses` with status `open`. These are the homes the system already uses: Echo writes the first, the orchestrator the second, and the Inbox *Match* button (`InboxQueueRow.matchEcho`) already reads the suggested id from the map. Ladder downgrades (fuzzy strategies, already-claimed) write the same two places, and `echo_reasoning` says why, e.g. "already claimed by Hever Castle-Championship". No new field.

## Course regulars and nine-hole rounds

`get_course_regulars` counting a nine-hole round as a visit looks intended: a regular is someone who turns up, and that is a visit. No change without a ruling. Recorded here only.

## Next batch, once ruled
Report 2's ladder and gate, plus `whs_mapping_effective_course` shared by the trigger and the evaluator, plus mapping-first alias reads. Nothing built yet.
