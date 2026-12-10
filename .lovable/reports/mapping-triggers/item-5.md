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
