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
