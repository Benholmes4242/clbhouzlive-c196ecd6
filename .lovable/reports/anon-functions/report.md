# Publicly callable database functions — triage (17 Dec 2026)

No function body, whole or part, is in this file. Sources: the app and server-function code as it stands,
and saved copies in `supabase/migrations` where one exists. A saved copy may differ from the live function;
every line marked "saved copy" needs Ben's sweep to confirm it. Nothing was revoked, run or queried.

## The cause, stated plainly
Nobody chose to open these. Two defaults did it:
1. Postgres gives EXECUTE to PUBLIC on every new function unless told otherwise, and that was never revoked.
2. Believed, to be confirmed by Ben's default-privileges read: the platform's own default privileges on the
   `public` schema also grant EXECUTE on new functions directly to anon, authenticated and service_role. That
   would be the "direct grant" Ben found beside PUBLIC, and it means revoking PUBLIC alone never closes a new function.
So "346 functions exposed to anon" is true and misleading: every function written since the project began shipped
open, because of the defaults, not because of 346 decisions. The fix follows from the cause: change the defaults.

For the record: `admin_guard()`, whose only job is to decide whether the caller is an admin, was itself callable
by an unauthenticated stranger. It is the clearest single statement of why this audit was needed.

## A point that changes the weight of "revoke from anon"
Guests in the phone app are not the anon role. Guest browsing signs each guest in anonymously, so a guest holds a
real session and runs as `authenticated`. Two consequences:
- No in-app guest screen needs anon EXECUTE on anything. Anon is only the web pages outside the app: the download
  gate, the homepage reads, a shared post preview, Tour and Discover news, the legal pages, the email doormat,
  the deletion page and the stop-invites page.
- Revoking anon keeps out a caller with no session. It does not keep out a stranger, because anyone holding the
  shipped key can sign in anonymously and call everything `authenticated` can. For any function that trusts an
  id it is given, the caller check is the fix; the revoke is tidying.

## The two left open: `track_profile_analytics_event`, `increment_rate_limit`
The download gate calls neither. It calls only the two gate context reads, one course read and the homepage reads.
Nothing in the app or in any server function calls either one today (searched by name). History shows the app
never called the first by name, and the second was last referenced in server code that has since been replaced
(Echo now writes its own limits table directly). Both write rows carrying a member id the caller supplies.
Proposal: close both. Unknown from here: whether another database function or trigger calls them (a caller that
runs as owner is unaffected by the revoke), and whether an old phone build still in use calls them.

## The readers
"Own id" = the app only ever passes the signed-in member's own id. "Gate" = the web download gate or invite landing.

| Function | What it returns about the named member | Own id only | Anon needed |
|---|---|---|---|
| get_activity_feed | Their whole Activity list: each notice's text, who acted (name, username, photo), course names, review scores, read state | Yes (plus their active business identity) | No |
| get_activity_friend_requests | Who has asked to be their friend: names, usernames, photos, when, mutual-friend count | Yes | No |
| get_conversation_detail | Takes a conversation, not a member: title, photo, creator and the member list | App passes a conversation the member is in | No |
| get_blocked_user_ids | Everyone they have blocked and everyone who has blocked them | Yes | No |
| echo_get_user_context | Name, handicap index, home club, city, country, with no visibility test (saved copy) | Called only by one server function with the service key | No |
| detect_shared_rounds | The rounds two named members played together | First id is own; second is a friend or thread partner | No |
| get_circle_activity | Their friends' recent rounds: friend names, photos, course, date, feat | No caller in app or server code | No |
| fetch_social_feed_posts | Posts by any listed members with media and tags; no audience test in the saved copy, so followers-only and private posts come back | No caller since July 2025 | No |
| _get_user_friend_set | The ids of their friends | No app caller; one database function calls it (saved copy) | No |
| can_view_handicap | Yes/no. Trusts the viewer id it is given | Not called by the app directly; other functions call it | No |
| can_view_played_courses | Yes/no | No app caller | No |
| can_view_top_ten | Yes/no | No app caller | No |
| can_view_top100 | Yes/no | App passes owner and own id as viewer | No |
| can_appear_in_leaderboard | Yes/no. Trusts the viewer id | Not called by the app directly | No |
| get_coach_results | A coach's aggregate results: golfers coached, average change, monthly figures. Takes a coach or business, no viewer | n/a | No (guests see it in the app, signed in anonymously) |
| get_business_access_level | A named member's role in a named business | No app caller | No |
| get_career_leaderboard | A whole board: names, photos, home clubs, counts. The viewer id marks "you" | Own id, or none | No |
| find_users_featuring_poster | Ids of members whose featured friend round is by that connection | Called only by one server function with the service key | No |
| gate_profile_context | By username: display name, first name, handicap index if shown, round count, course count | n/a | YES — the gate's profile state |

### Group 1 — revoke from anon, safe as far as the app goes
echo_get_user_context, find_users_featuring_poster (both could go from `authenticated` too: only the service key calls them);
get_circle_activity, fetch_social_feed_posts (nothing calls either; candidates to drop);
_get_user_friend_set, get_business_access_level, can_view_handicap, can_view_played_courses, can_view_top_ten,
can_view_top100, can_appear_in_leaderboard, get_coach_results, get_career_leaderboard, get_conversation_detail.
One condition on the helpers (`can_view_*`, `can_appear_in_leaderboard`, `_get_user_friend_set`,
`get_business_access_level`, `get_blocked_user_ids`): if a row-access policy, a view, or a function that runs as
its caller uses one, and anon reads that table on a web page, the revoke turns that read into a permission error.
No saved copy shows a policy using them, but the live policies are what count. Read 2 below answers it.

### Group 2 — revoke from anon breaks the web
gate_profile_context. The saved copy grants anon on purpose. Separate finding for a ruling: the saved copy reads
the profile's public flag and never uses it, and does not test deleted or suspended, so a private member's name,
index and round count go to a stranger who knows the username.

### Group 3 — needs a caller check before anything else
get_activity_feed, get_activity_friend_requests, get_blocked_user_ids, detect_shared_rounds. Each returns one
member's private data to whoever names them; revoking anon leaves every signed-in member, and every anonymous
guest session, able to read anyone's. The app would not notice a check being added: it only passes its own id.
(For the feed, the check must allow the member's own business identities.)
Unknown until read 1: get_conversation_detail and get_career_leaderboard. The first may test membership through
a helper; the second may use the viewer id to decide which friends-only members appear.

## The four messaging functions: msg_edit, msg_delete, msg_remove_member, msg_set_role
How the app calls them: each is sent the message or conversation plus "acting as" — an identity type and id taken
from the app's own active identity (personal or a business). Nothing in the app verifies it and nothing in the app
could: it is the client's word.
Whether the database verifies it: not confirmed. No saved copy of any of the four exists. The saved copies of two
sibling functions (send, inbox) do verify, not by reading the caller directly but by calling a helper that decides
whether the caller may act as that identity. A sweep that looks for the caller read in the function's own text
reports those two as unchecked as well. So the four are either checked the same way, or a member can edit and
delete another member's messages and change roles in any group. Read 1 settles it per function.

## Can we tell whether this has been used
Not checked: no log has been read. What the platform keeps, from its documentation, not from our project:
- API request log: one line per request with path, method, status, time, address and the role in the key and in
  the session token. An RPC call is `/rest/v1/rpc/<name>`, so a call with no session is distinguishable from a
  signed-in one, and an anonymous guest from a member. Arguments are not kept, so "whose id was asked for" is
  never recoverable. Retention depends on the plan (a day, a week, four weeks or ninety days).
- Database log: statements are not logged by default; RPC calls leave nothing there unless they fail.
Anything older than the retention window: unknown, and will stay unknown.

## The default (proposal, not built)
1. Change the default privileges for every role that creates functions in `public`, so a new function is
   executable by nobody but its owner until granted. The PUBLIC default can only be removed for a creating role as
   a whole, not per schema; the platform's direct grants are per schema and per creating role.
2. Backstop, an event trigger on function creation that revokes PUBLIC and anon and records the function's name.
   Whether this project's database role may create one is not confirmed; if not, 3 carries it.
3. A daily check that lists any owner-rights function anon can execute that is not on a written allow-list and
   raises one admin alert. This is the part that cannot be forgotten, because it reports instead of relying on habit.
4. Replacing a function keeps its grants, so a rewrite does not reopen it; dropping and recreating does, which is
   why 1 matters.

## Request logs — reconnaissance (17 Dec 2026, 10:20 UTC, read with Ben's permission, logs only)
No raw log line is reproduced here. Nothing below is a clean bill of health.

What the reader available to the builder holds: a rolling window of about ten minutes, for every log type
(API requests, database, server functions, sign-in). Asking for 30, 120 or 400 days, or for a named earlier day,
returned the same ten minutes or nothing. This is the limit of that reader, not a measurement of how long the
platform keeps logs. The platform's real retention was NOT established; it is visible only in the project's own
Logs screen and depends on the plan.

What an API request line records:
- The path, so an RPC call carries the function name as `/rest/v1/rpc/<name>`. Arguments are not recorded.
- Method, status, time, a request id and trace ids.
- The role inside the key and, separately, the role inside the session token, plus the member id and session id
  when there is a signed-in session. Observed: service calls (service/service), signed-in calls (anon key,
  authenticated session, member id present), and one call with the anon key and an anon session role and no
  member id. So a call with no signed-in session is distinguishable from a member's. Not observed: a call with a
  key and no Authorization header at all; from the field layout it would show a key role and no session role.
- Whether a signed-in session is an anonymous guest: a sign-in method field exists; not examined.
- Browser pre-flight requests (OPTIONS) appear with no roles at all and must be excluded from any count.
- Attribution: caller address, country, city, network owner, user agent, referrer, client library, a
  connection fingerprint and a trust score.
- Key literals: none in request lines for the database API. A key does appear in the address of the live-updates
  connection (`/realtime/v1/websocket`), in the query-string field. That is the public key by design; it is noted
  and not reproduced.
The database log holds connection and error lines, not statements; an RPC call leaves nothing there unless it fails.

## The question itself
In the ten minutes visible (10:10 to 10:20 UTC, after the functions were closed): no call to any messaging
function, `get_legend_pulse`, `vault_delete_secret`, or any function matching the closed writer family by a caller
without a signed-in session. One vault read by the service key (a server function, expected). Nothing in ten
minutes says anything about a pattern.

## The finding, as it must be read later
These functions were callable by a stranger from the day each was written until 16–17 Dec 2026, because the
default execute permission was never revoked on any function. The only log window examined is ten minutes long
and falls after the closure. Whether any of them was ever called by an unauthenticated caller is UNKNOWN. This is
not "no evidence of use within the retention period": the retention period itself was not examined. It must never
be summarised as "this was not used".

## Writer closure: corrected figures (Ben, 17 Dec 2026, 10:25 UTC)
The writer revoke covered **142 functions in scope**, not "roughly fifty" (that was an estimate from a truncated
list). Ben's verification after it: **0** writers callable by anon, **93** still callable by signed-in members,
**49** that were already closed to both anon and authenticated before today. Any earlier "roughly fifty" in this
file or in chat is superseded by these figures.

## The 49 already closed: what the saved history can and cannot say
Not established from here: **which 49 they are.** The list is in Ben's verification output, which this file's
author has not seen, and nothing here may query the database. A read-only listing was sent to Ben in chat.

What the saved history does show (the migrations folder, which stops on 18 Sep 2026; statements saved under
`.lovable/reports` and `docs/sql`; and every statement pasted in the project chat). It names **15 live functions**
closed to PUBLIC, anon and authenticated together, with execute left to the service key only:

| When | Function | Kind | Reason recorded at the time |
|---|---|---|---|
| 17 Jul 2026 | upsert_internal_fn_secret | writer | "Callable only by service_role": writes the internal function secret |
| 18 Aug 2026 | flag_verification_recheck | writer | Automated business re-verification; server job only |
| 18 Aug 2026 | list_expired_verification_documents, mark_verification_document_purged, verification_documents_referenced | reader, writer, reader | Verification document purge job; server only |
| 28 Aug 2026 | get_publication_stats | reader | None recorded |
| 31 Aug 2026 | validate_tour_story_blocks | trigger | None recorded |
| 10 Sep 2026 | get_courses_by_round_volume, get_stroke_index_verdict | readers | None recorded |
| After 18 Sep 2026 (chat only) | try_acquire_orchestrator_lock, release_orchestrator_lock | writers | Scheduler lock; server only |
| After 18 Sep 2026 (chat only) | validate_amateur_story_blocks | trigger | None recorded |
| Addendum 15 | queue_due_notifications | writer | Scheduled release of held notices; server only |
| Dec 2026 | whs_vault_secret_exists | reader | Password-deletion retry; server only |
| 16 Dec 2026 | legal_documents_record_version, legal_document_versions_guard | triggers | Version history guard |

(`create_vault_secret` and `update_vault_secret` were closed the same way on 17 Jul 2026 and dropped five minutes
later in favour of `upsert_internal_fn_secret`.)

Of those 15, about **six are non-trigger writers**. So the saved history accounts for at most six or seven of the
49. **The other forty-odd were closed by something this repository holds no record of.** Until Ben's listing is
matched against the table above, how and when they were closed is UNKNOWN, and must be written that way.

### The convention, and why it did not hold
- Before 17 Jul 2026 no saved statement removes execute from signed-in members on any function. Earlier
  statements remove it from PUBLIC or from anon only (two functions, `capture_leaderboard_snapshot` and
  `check_email_exists`, were revoked from PUBLIC alone, which the direct grants to anon and authenticated make
  ineffective if the defaults are as believed).
- From 17 Jul 2026 a pattern appears: a function meant only for a server job is closed to all three and granted
  to the service key. It was first written for the vault secret wrappers and repeated for the verification jobs.
- It was only ever applied to a new function at the moment it was written, by whoever wrote it, when they
  thought of it. It was never written down as a rule, never applied backwards to existing server-only functions,
  and nothing checked for it. The functions closed today (the msg_ family, gam_reset_user,
  queue_push_notification and the rest) are the same kind and simply predate or missed it.
- So the honest reading is not a convention that lapsed but one that was never made a rule: an author habit from
  July 2026 on. That supports the fix already proposed above: change the defaults and add the creation backstop,
  so closure does not depend on anyone remembering.

## The writer revoke is safe by construction (Ben, 17 Dec 2026, 10:33 UTC)
The statement granted authenticated and service_role FIRST and only then revoked PUBLIC and anon. A member's
effective permission on any function it touched could therefore only stay the same or improve. Every function it
touched is now member-callable, so none can appear in a list of functions members cannot call: everything on that
list predates today. This is proof by construction, not by testing. Round posting: `claim_whs_sync_batch`,
`claim_whs_release_batch` and `claim_push_queue_batch` are service-key only and always were, and
`create_round_posts` is a trigger function, which the revoke's filter excluded. Neither leg went near anon.

## Seventeen member-closed functions that read as member-facing: who calls them
Source: a search of the app, the server functions and the saved migrations. Fifteen of the seventeen have NO saved
copy anywhere in the repository (they were created by hand after the migrations folder stops), so for those the
only thing established from here is that the app and the server functions never call them by name. Whether an
access policy, a view or another database function calls them is NOT established; a read-only query went to Ben.

| Function | Called by the app | Called by a server function | Saved copy |
|---|---|---|---|
| post_visible_to_member(uuid,uuid) | No | No | None. Policy use UNKNOWN, checked first in Ben's read |
| get_message_badge_count(uuid) | No | Yes: the push sender, with the service key | None |
| coach_card, coach_picker_status, coach_display_name, coach_index_at | No | No | None |
| watch_video_rows, watch_explore_rows, watch_explore_visible, watch_visible_video_posts | No | No | None |
| top_ten_block_json, resolve_top_ten | No | No | None |
| _played_course_pairs, is_countable_member | No | No | None |
| get_stroke_index_verdict(uuid) | No | No | 10 Sep 2026: closed on purpose at creation, service key only |
| get_home_clubs_for_users(uuid[]) | No | No | Only the two-argument form is saved |
| get_home_clubs_for_user(uuid) | Not this form | No | Only the two-argument form is saved |

`get_home_clubs_for_user` exists in two forms. The profile clubs read passes two arguments, so it reaches the
two-argument form, which the saved history grants to signed-in members (Dec 2025 and Jul 2026) and which is not
on the closed list. The closed one-argument form has no caller in the app. So on the evidence here that read is
not failing. If it ever did fail, the profile would hide a visitor's view of the home club and the extra clubs
without any visible error, because that read fails closed by design. To be confirmed live, not assumed.

Finding so far: no function on the list is called directly by the app. No silent client failure is established.
The open question is entirely inside the database (policies, views, invoker functions).

## The counter-example: where the discipline was applied
The `test_lab_` family, `admin_set_test_user_photo`, `vault_delete_secret` and `whs_vault_secret_exists` are
correctly closed to anon and to members. Someone applied exactly the right discipline to the test harness and the
vault and to almost nothing else. With the dated table above (vault wrappers from 17 Jul 2026, verification jobs
in August) this is the strongest evidence that the convention existed and was never generalised. It sits beside
the `admin_guard()` finding: the guard itself was open while the test harness was shut. Correction to a first
draft of this paragraph: the `test_lab_` family does have saved copies. Eight were created on 10 Dec 2025 with no
grant or revoke beside them, and `admin_set_test_user_photo` was created the same day and explicitly GRANTED to
signed-in members. Both are closed today. So they were not closed at creation: a later pass closed them, and no
statement for that pass exists in the migrations, the saved statements or the project chat. That points to a
deliberate clean-up of the test harness done by hand at some unrecorded date, which is the nearest thing to an
intended convention the history shows. The app no longer calls any of them.
