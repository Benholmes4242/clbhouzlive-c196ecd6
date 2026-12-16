# Erasure rulings 1 and 2 — built (16 Dec 2026)

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`. **15,099 checks in 1,181 files, 2 failing** against Brief 213's 15,064 / 1,180. +35 checks, +1 file, all in the new `src/test/whsErasure.test.ts`; none renamed or deleted. Quarters: 3,569/0, 3,764/2, 3,834/0, 3,932/0.

STOP: the 2 failing are `vaultDeletionRetry.test.ts` › "every removal path follows the order" for delete-whs-data and delete-account. They locate the "forgets" step by quoting `from("whs_connections").delete()`, which now lives in the shared rule. Not edited. Proposed: `.lovable/reviews/erasure-build/proposed-test-edits.diff` (proved on a copy, 31/31).

## Built
- `_shared/whsErasure.ts`: the one owner. Order: collect (score, course, passport ids) → friends lists → round-derived rows → consent stamp → connection delete (database cascades) → record boards rebuilt.
- disconnect-whs: ruling 1 only; clears `eg_app_connected` in code. connect-whs sets it back.
- delete-whs-data, delete-account: the shared rule; no delete of their own. delete-whs-data also clears `eg_recent_rounds` on the profile and answers 500 if the connection row could not be removed.
- gam-evaluator `recompute_course_legends` takes `silent: true`, which skips the crown-taken / crown-lost pair.
- Consent: stamped `connection_ended_at`, purged six years later by sync-whs-due. Needs `sql/01-consent-connection-ended.sql`; until Ben runs it the stamp fails soft and nothing is purged.
- Deployed: gam-evaluator, disconnect-whs, delete-whs-data, delete-account, connect-whs, sync-whs-due.

## Not proved / open
- No path was run against the live database: proved by the stand-in database checks only.
- Round-post photo and video files stay in storage; only the rows go.
- The database trigger `gam_legend_pulse_emit` still writes a `win` pulse row for a promoted member (dated to their old round). Not readable or changeable from here.
- `notifications` rows in other members' Activity that point at a deleted round (other than a round post's, which the posts trigger clears) are untouched.
- No handicap-derived season archive exists; `season_podium_archive` and `user_season_results` are the Top 100 championship (clbhouz data) and are untouched by all three actions.
- Soft-deleted connection rows keep `passport_id` and `membership_number` after a disconnect.
- Friend sentences are cleared whole for every member who had the leaver as a friend, whether or not the sentence named them.
- delete-account has a type error at line 417 that predates this work (`user_suggestion_dismissals`); deployment is unaffected.
