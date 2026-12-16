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

## After the approved check edit (16 Dec 2026, 20:45 UTC)

Applied `.lovable/reviews/erasure-build/proposed-test-edits.diff` byte-for-byte. Earlier run kept under `before-edits/`.
**15,105 checks in 1,181 files, 0 failing** (quarters 3,569 / 3,764 / 3,834 / 3,938, all 0). Against Brief 213's 15,064 / 1,180: +41 checks, +1 file, all in `src/test/whsErasure.test.ts` (35 from the build, 6 for the notice removal). None renamed, none deleted. Ben expected 15,099; the 6 extra are the notice checks added while the run was under way (the file was in quarter four, run after they were added).

## Gap 2 — built
`eraseRoundDerived` now deletes, by round id, every `notifications` row that names the round (`entity_type` score/round + `entity_id`; `data.whs_score_id`; `data.score_id`; `data.target_type = round` + `data.target_id`) and every UNSENT `push_notification_queue` row naming it. Deployed in delete-whs-data and delete-account. Disconnect is untouched (rounds stay).

## Correction — the connected flag
The database was ALREADY clearing `eg_app_connected` on disconnect: trigger `sync_eg_app_connected_flag` sets it false when `deleted_at` goes from null to not-null and true when it is cleared again (Ben read its body, 16 Dec 2026). The code added to disconnect-whs / connect-whs duplicates that on purpose (belt and braces). It was never a bug.

## Gap 1 — reported, not built. Gap 3 — reported, nothing changed.
See the chat report of 16 Dec 2026 and `sql/04-podium-and-history-readers-read-only.sql`.

## Noted, not changed
- `course_ratings.user_id` is SET NULL against `user_profiles`: a deleted member's reviews stay on course pages with no author. Nobody has decided this; wider than this programme.
- `season_podium_archive` has NO ACTION on its three place columns against `user_profiles`. delete-account never deletes the profile row (it anonymises it and marks it deleted, then deletes the account). Row count and the profile-to-account rule are not readable from here: P1 to P4.
- Reconnect: a disconnected row is revived with the same connection id; connect-whs treats it as a new connection and INSERTS a fresh in-app consent record against that id. The old record keeps its end date; the next end stamps only the record with none. Enforced by the server only when `WHS_CONSENT_REQUIRED=1`.
