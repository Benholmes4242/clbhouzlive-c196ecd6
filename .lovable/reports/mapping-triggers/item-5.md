# Item 5 — Echo auto-attach bar (Ben's ruling, 10 Dec 2026)

- New `gam-course-mapping-echo/decision.ts` owns `recommendationFor` and `storedConfidence`.
- 3/3 MATCH auto-applies only when the MINIMUM agreeing confidence ≥ `whs_mapping_attach_threshold()`, read by RPC per request (no literal). Threshold unreadable → `echo_review`, never auto-apply.
- Failing 3/3 → `echo_review`, suggestion kept in `echo_suggested_golf_course_id`.
- Every new MATCH row (3/3, 2/3 and review) stores the minimum as `match_confidence`. Existing mean-valued rows not rewritten. NO_MATCH/CREATE_NEW/split rows keep their fixed values (0.8/0.3): no agreeing set to take a minimum of.
- `MAJORITY_AUTO_APPLY_MIN_CONFIDENCE = 0.9` stays: the one remaining auto-attach threshold outside the gate, deliberately, because a 2/3 match is held to a higher bar than a unanimous one. It is ≥ the gate, so the invariant still holds.
- Test `decision_test.ts` (5): mean-passes/minimum-fails (0.95/0.95/0.20) must not auto-apply; 0.75/0.80/0.85 auto-applies; null threshold; 2/3 bar; stored minimum. Edge tests 45 → 50.
- `deno check`: one pre-existing error (index.ts:221 implicit any in buildCandidates), identical before and after; untouched.
- Deployed. No SQL.

## Ruling follow-up (10 Dec 2026, 17:0x UTC)
- Unreadable threshold: no row is written; response `recommendation: "deferred"`. Course has no course id, so the orchestrator's next pass reselects it (it batches every row with null golf_course_id). echo_review now means only "a person must judge this".
- Constraint audit `whs_map_failure_has_no_course`: no current writer sets golf_course_id with a failure method.
  - Echo `persist`: golf_course_id only for echo_consensus / echo_consensus_majority; echo_review, echo_no_match, create_new_course_suggested write null (suggestion in echo_suggested_golf_course_id only).
  - backfill-whs-course-mapping `persist`: course id only with exact_name / normalised_name / trigram_high; no_match_found writes null.
  - Admin `linkUnmatchedCourse`: manual_admin only. Other app reads only.
  - West Kent's create_new_course_suggested + course id was not produced by current code: earlier code version or a hand write.
- Known issue logged: pre-existing type error gam-course-mapping-echo/index.ts:221 (untyped parameter in candidate building). Not fixed.
- 18:00 UTC live pass report: pending; needs Ben's query of rows with echo_attempted_at >= 18:00.
- UNTESTED (logged 17:20 UTC): the threshold-unreadable defer path has no test of its own and has not been exercised live.

## 18:22 UTC: 18:00 pass findings and orchestrator fix (Ben's corrected brief)
- 15 rows attempted, none detached (all already null). Nine create_new_course_suggested and one not_a_venue (International Course) labels overwritten; reviewed rows (Orpington Cray Valley-Ruxley Park 9, reviewed 2026-11-04; Woodlands-The Masters, 2026-12-08) overwritten regardless, so reviewed_at now predates matched_at: a reconciliation tell.
- Review path stores a FIXED value: 0.300 for agreement 1, 0.000 for 0. Not a confidence; never report it as one. Null echo_suggested_golf_course_id on all eleven is a separate defect (review queue unworkable).
- matched_at overwritten on all 15; originals lost, not restored or inferred.
- Gap: a deliberate detach has no terminal marker, so the orchestrator re-attempts it (Farleigh-Orange, Stoke Constable). Terminal "deliberately detached" method decided in item 7.
- Rule: no count in prose is an expected figure; every expectation comes from a query run immediately before the statement.
- FIX deployed 18:2x UTC (orchestrator v4, before the 00:00 pass): selection.ts isRetryable/isProtected. Batch selection and both pre-tier re-checks skip rows with reviewed_at set or method not_a_venue/create_new_course_suggested; pre-tier re-check fails closed on read error. Post-ladder queue checks unchanged so a terminal verdict Echo writes still reaches the unmatched queue. Courses mode already only takes rows with no map row. selection_test.ts 4/4. Untested live.
