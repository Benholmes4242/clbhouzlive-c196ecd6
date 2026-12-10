# Course-mapping triggers: design report (analysis only)

No SQL was run, no migration written, nothing deployed. Every change below is a proposal for Ben to apply by hand.

## What this batch ran
- Read the supplied definitions (matcher, alias upsert, five mapping triggers).
- Searched the repository for callers of `match_whs_course_to_golf_course` and the origin of its photo predicate (`src/lib/whs/courseNameMatcher.ts`, migrations).
- No database query: the thumbnail count in defect 3 needs one, so it is given as a statement for Ben.

## Extra finding: why the 18 mappings slipped through
Two triggers propagate a mapping into `gam_round_stats`:
- `tg_propagate_mapping_to_round_stats` — UPDATE only, null → course, **no confidence gate**.
- `handle_whs_mapping_change` — INSERT or UPDATE, gated at reviewed or ≥ 0.70.

So a row that was **updated** from null to a course would have propagated anyway via the ungated trigger. The 18 can only have failed if they were **inserted** with `golf_course_id` already set (the INSERT path has only the gated trigger). That narrows the unknown writer to an INSERT into `whs_to_golf_course_map` that sets the course but no method, confidence or review. Current repository writers do not do this (audited last batch); look for a live function or an old backfill that inserts the map directly.

Also: the two paths are inconsistent today (update ungated, insert gated). The fix in defect 1 should leave exactly one propagation trigger.

Further overlap: on every mapping change three things enqueue scores — `handle_whs_mapping_change` (all scores, nine-hole included, own upsert), `requeue_scores_on_course_mapping[_ins]` (eighteen-hole only, via `gam_requeue_scores`). Same rows enqueued twice per change. Per AGENTS.md a job should trigger one mechanism, not copy it; the design below keeps `gam_requeue_scores` as the single enqueue route.

## Defect 1 — no cleanup on unmap (design, not built)
One AFTER INSERT OR UPDATE OF golf_course_id, match_confidence, reviewed_at OR DELETE trigger replaces `tg_propagate_mapping_to_round_stats` and the attribution half of `handle_whs_mapping_change`.

Define `eligible(row) = row.golf_course_id is not null and (row.reviewed_at is not null or coalesce(row.match_confidence,0) >= gate)`.

Let `old_course = OLD.golf_course_id if eligible(OLD) else null` (null on INSERT), `new_course = NEW.golf_course_id if eligible(NEW) else null` (null on DELETE). If equal, do nothing.

1. **Detach** (old_course not null): for rounds whose `whs_scores.course_id = OLD.whs_course_id` and `gam_round_stats.course_id = old_course`, set `course_id = null`, `course_name = null`, `updated_at = now()`. Collect their score ids.
2. **Retract records**: clearing course_id alone leaves `gam_course_legends` rows pointing at a round that no longer belongs to the course. For each detached score, delete its legends rows at `old_course` (keyed on the score/round id the legends table carries), then re-derive the record at `old_course` from the rounds still attributed there. The re-derivation must reuse the evaluator, not reimplement it: requeue the **remaining** scores at `old_course` through `gam_requeue_scores`, so the evaluator re-elects the holder. Between retraction and the evaluator's run the course briefly has no record — acceptable, and better than a wrong holder. Ben to confirm the legends key column and whether `gam_legend_pulse_events` / notification outbox rows for a retracted record should be left as history (recommended) or removed.
3. **Attach** (new_course not null): set `course_id = new_course` and `course_name` for that whs course's rounds where `course_id is null` (now including those just detached on a repoint).
4. **Requeue**: one call to `gam_requeue_scores` with the detached ∪ attached score ids, eighteen-hole and nine-hole alike (nine-hole rounds still feed per-hole surfaces; the evaluator decides eligibility). Drop the separate `requeue_scores_on_course_mapping[_ins]` triggers and `handle_whs_mapping_change`'s own queue upsert once this is in place.
5. `clear_unmatched_on_mapping` unchanged; consider re-inserting into `whs_unmatched_courses` on full unmap so the course reappears in the admin queue.

Gate lowering a reviewed or confident row to below the gate is handled by the same rule (eligible → not eligible = detach).

Tests Ben can run after applying: unmap, repoint A→B, confidence drop below gate, INSERT at 0.5 (no attach), INSERT reviewed (attach), and a course record held by a detached round (retracted, then re-elected).

## Defect 2 — matcher and gate disagree
Recommendation: one gate, **0.70**, held in one place (a constant function, e.g. `whs_mapping_attach_threshold()`), read by both the attach trigger and any writer.
- The matcher's 0.45 is a fine **candidate** floor, not an attach floor. Keep it for suggestions.
- The matcher should **not** write raw trigram similarity as `match_confidence`. Similarity measures string overlap, not the chance the match is right (strategy c compares only the dash base, so 0.5 can be a perfect club with the wrong course). Confidence should be assigned by strategy: a (exact, apostrophe-stripped) 1.0; b (both dash halves present) 0.9; d (substring within country) 0.8; c and e (trigram) below the gate — written as a suggestion with `golf_course_id` null and the candidate id held for review, never attached.
- Writers must never insert a course id with a confidence below the gate; that is exactly the shape of the 18.

## Defect 3 — matcher cannot see courses without a photo
- **Inherited, not deliberate.** The matcher was built for the thumbnail lookup (`lookupCourseThumbnailV2` in `courseNameMatcher.ts`; a course without a photo was a useless answer there). `lookupCourseId` was later added as a "thin wrapper over the same alias matcher used for thumbnails", so the photo predicate came with it. No comment or brief makes it a matching rule. Recommend removing `thumbnail_image IS NOT NULL` from all five strategies; the thumbnail caller already handles a null image.
- **Count**: not run (no SQL). Statement for Ben:
  `select count(*) filter (where thumbnail_image is null) as no_photo, count(*) as total from golf_courses;`

## Still open from before (nine-hole, questions 1–3)
Answered in `.lovable/reports/nine-hole-followup/report.md`: the eighteen-hole aggregates already exclude nine-hole rounds; per-hole surfaces include them correctly; only `get_course_meta` (no current UI reader) and played-membership counts still mix them. The 0.70 gate's effect on those figures is now explained by this report: the gate decides attribution, not display.

## D
Shipped last batch (`not_a_venue` filter on the matching queue and its count). A, B, C, and the three proposals here wait for Ben.
