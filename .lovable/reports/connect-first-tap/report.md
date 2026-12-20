# Connect outage follow-up (Ben, 20 Dec 2026, 20:29 UTC)

The connect flow was dead from 16 December until Ben made
`whs_connection_consents.connection_id` nullable at 20:22 on 20 December.
This records what was checked and changed against his five points.

## 1. Tying the consent to the connection

Already in the code, and never reached while the consent write failed:
connect-whs step 7b links the consent the app names to the connection it
creates, and the app sends that id with the member's details.

Added: when a new connection is made and the request names no consent,
connect-whs looks for the member's own waiting consent (given in the app,
tied to nothing, not ended, under an hour old) and ties that one. While the
record is not compulsory, a miss on a found row is logged and the connection
stands; a row the app named still rolls the connection back if it cannot be
tied, as before.

Nothing is backfilled: no live consent from 16 to 20 December exists.

## 2. basis and consented_at

Both are always supplied by the one writer (`_shared/whsConsent.ts`): basis is
the fixed "in-app tick box" and consented_at is the checked tick time. The
function log shows one call since the fix, at 20:22:58 UTC, recorded.
Not verified from here: the constraints themselves (no SQL is run from here).

## 3. Stored values and constraints

Saved as a standing rule. Applied to this change: no new stored value is
introduced. The attempt row uses outcome 'started' / 'failure', error codes
connect-whs already writes (invalid_request, consent_required,
internal_error), and carries the step in failure_reason as text.

Still unverified from the earlier retry work (not deployed): the in-session
retry rows write retry_of, rung and ladder, columns the generated types do
not show. The code falls back to the member's own row when they are refused.

## 4. Alerts

Confirmed again by search: nothing under src reads admin_notifications. This
outage would not have written a row there either: the consent step only wrote
to the function log. Not built in this change; waiting on how alerts should
reach Ben, and on the table's constraints and access rules.

## 5. An attempt row from the first tap

whs-record-consent opens the row straight after the sign-in check, before the
request is parsed, the documents are read or the consent is written. Each
failing exit closes it as a failure with "permission step: <reason>". On
success it stays open, reads "step: permission recorded, details not yet
submitted", and its id goes back to the app, which sends it with the details.
connect-whs carries that row on (the member's own, still open, under an hour
old) and writes the final outcome on it, so one tap is one row. Every write is
best effort and never blocks the member.

Not covered: a tap that never reaches the server (no signal), a tap with no
valid sign-in (the table needs a member id), and "Sign in again", which has no
permission screen and is recorded by connect-whs on arrival as before.
