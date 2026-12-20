# Security work, 19 Dec 2026: standing findings

No database function body appears in this file. Statements Ben runs are pasted in chat.

## Finding: log visibility is absent
The log reader available to the build returned nothing for every query on 19 Dec 2026, the last hour included.
Nothing can be said from here about whether anyone called `vault_decrypt_secret`, or about any other past call.
Silence is not evidence. This has blocked the same question twice in one week and needs its own fix.

## Finding: the `whs_friend_matches` error is load-bearing. Do not tidy it.
The view is correctly scoped to its owner (`oc.user_id = auth.uid()`).
The policy `whs_connections_select_clbhouz_friend` errors for anon because anon cannot read the view.
That error is the only thing keeping anon out of `whs_connections` altogether.
Granting anon SELECT on the view would let `whs_connections_select_public_visible` hand any unauthenticated
caller every public member's row, `passport_id` and `membership_number` included, both plaintext.
Order, and not before: (1) side table for `vault_secret_id`; (2) encrypt `passport_id` and `membership_number`
with a decrypt-for-self path that keeps the manage screen and pro verification working; (3) only then grant
the view and let the policy return false.

## Finding: `user_is_conversation_participant` is named by a policy
Revoking EXECUTE would make the policy error, and a failing policy fails the whole query: Messages down for
every member. It is left callable. Only its missing search_path pin is added.
Rule from here on: before revoking EXECUTE on any function, check for a policy that names it.

## Finding: two deleted accounts kept their England Golf passwords for two months
The four vault entries of 28 October (six in all, two per member across two members) belonged to deleted
accounts: no account, no connection rows, no attempts. On that date the delete was called and its answer never
read. Ben removed them by hand on 19 Dec 2026.
Since 16 Dec 2026 disconnect, "delete my handicap data" and account deletion record the entry first, read the
answer, retry on every sync run and alert an admin. Closed on 19 Dec 2026:
- a failed read of the member's connections was treated as "no connection" on all three paths;
- connect's five clean-ups logged a refused delete and never retried it.
A removal by hand is recorded with source `admin` by the statement Ben runs (AR-1).

## The twelve, as ruled
- Drop (no caller, no dependant): get_continue_watching, get_user_passport, check_email_exists,
  increment_rate_limit, track_profile_analytics_event, get_cloudflare_secrets.
- Rewrite, never drop: nearby_golfers.
- Add the caller test, keep the grant: get_relationship_statuses, get_top100_friends_snapshot.
- Revoke from anon and authenticated, keep: _get_user_friend_set, echo_get_user_context.
- Leave callable, pin search_path: user_is_conversation_participant.

## Withdrawn
"Five attempts in 406 ms": the claim overwrites claimed_at on every claim, so it was one attempt's duration.
Retry spacing is fine. The fault was that nothing gave up; alert at 3, park at 10 or seven days is built.

## 20 Dec 2026

### Rules now standing
- A revoke that omits `public` removes nothing and reports success. Every statement revokes from public, anon, authenticated (all three) and is proved with a privilege check.
- Default privileges cannot stop the built-in PUBLIC grant on new functions (DP-1 is dead). Prevention is the revoke rule plus the nightly guard (baseline 233 / 335 / 4).

### Known gaps that cannot be closed from the postgres role
- supabase_admin holds its own default grants: anything it creates in public arrives callable by anon and authenticated. Covered within 24 hours by the nightly guard.
- spatial_ref_sys: anon holds insert, update and delete, granted by supabase_admin. Low severity (public reference data). The real fix is moving the map extension to the extensions schema; assessed below, not attempted.

### The gap in whs_vault_deletions
The six entries removed on 19 Dec were deleted without their ids being kept, so that removal cannot be recorded in the table. This dated note is the record. Every later administrative removal records first, then deletes, then stamps.

### whs_connection_secrets has no link back to connections, on purpose
A cascade would destroy the vault id at the moment the connection row goes, which is the 28 October pattern.

### Built on 20 Dec
- Account deletion refuses the whole deletion (503, nothing removed) when the England Golf connection cannot be read. The read happens before the start marker and before any step, and is reused, never repeated. The member is told nothing was removed and can retry.
- The still-trying sync panel has no Sync now. Reconnect stays on the parked panel.
- The friend-content-recompute endpoint is removed (NF-2 clean). Its database function is dropped by Ben in the same change.

### Checks changed
- Rewritten: `vaultAnswerRead.test.ts` "account deletion leaves the connection rows in place and tells an admin" became "account deletion refuses the whole deletion before anything is removed". The ruling of 20 Dec overrules the rule it encoded.
- Added: "the member is told nothing was removed and can try again" (same file); "the still-trying panel offers no Sync now (ruling, 20 Dec 2026)" (`whsSyncParking.test.ts`).

### Found on 20 Dec
- No screen in the app reads admin_notifications. /admin-v2/health reads its own figures and never lists that table, so no alert type is shown to an admin there: the guard's, the sync failure alert's, or the password-removal alert's.
- Nothing calls any of the six dropped functions, in the app or in a server function.
- Nothing in the app calls nearby_golfers. One server function reads user_nearby_status with the service role.
- get_top100_friends_snapshot has one caller in the app, and it passes the signed-in member's own id.
- get_friend_leaderboard takes the member as a parameter. The app passes the signed-in member; two server functions pass other members with the service role.
- The repository's copy of nearby_golfers (25 June) names a column the table no longer has, so it is not the live function and no rewrite was drafted from it.

### Map extension: what moving it would touch (from the repository only)
- One geography column in app tables: user_nearby_status.location (0 rows), with one spatial index.
- 18 functions in the repository's migrations call the extension's functions; some already name the extensions schema, most name no schema.
- The live list has to be read from the database before any move.
