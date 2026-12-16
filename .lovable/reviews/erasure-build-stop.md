# Erasure build — STOP
15,099 / 1,181, 2 failing (baseline 15,064 / 1,180, 0 failing).
`src/test/vaultDeletionRetry.test.ts:197` twice: `AssertionError: expected -1 to be greater than 2443` (delete-whs-data) and `expected -1 to be greater than 25941` (delete-account). The check finds the "forgets" step by the literal `from("whs_connections").delete()`; that delete moved into `_shared/whsErasure.ts`. Proposed edit: `.lovable/reviews/erasure-build/proposed-test-edits.diff` — the two literals become `eraseHandicapData(admin`. Names unchanged.
