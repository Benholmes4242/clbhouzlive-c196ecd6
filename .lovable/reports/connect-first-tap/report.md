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


## 20:38 alert delivery ruling and stop

Ben chose a durable admin record, email for every alert and push only for urgent
security guard findings, sync/connect failures and credential deletion failures.
A read-only full-admin endpoint and list are written; neither email nor push
is wired, and no alert delivery or new stored value has been deployed. Type
classification is provisional until Ben supplies the existing type list.
No existing alert producers were changed. Ben confirmed support@clbhouz.co.uk at 20:46 UTC; delivery is not activated.

The new endpoint uses admin_is_full through requireAdmin and omits metadata.
Deployment is held: Deno reports callerAuth.ts:48 "Property 'getClaims' does not
exist on type 'SupabaseAuthClient'" from its existing 2.45.4 import. Independent
review found no functional findings, but flagged gateway configuration for the
new endpoint as an open deployment question.

Browser example-data checks passed: row rendering, failed-read suppression and
Retry. This is not signed-in live-data or delivery verification.

### Tests

Last full baseline: 16,038 tests / 1,209 files / 0 failing. No complete after
result exists. Added connectFirstTap.test.ts (17) and adminAlertRules.test.ts (8);
no existing tests deleted, renamed or rewritten. Expected inventory delta +25
in two files is not a full-suite pass claim.

Command: env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4
--maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/ft/shardN.json

Quarter 1: 3,839 passed / 303 files. Saved and committed before quarter 2.
Quarter 2: 3,944 passed, 1 failed / 303 files. Saved separately. STOP: quarters
3 and 4 not started. The severity test was added during quarter 2, so a future
complete run must start from quarter 1 after all edits are finished.

src/test/sheetTopV5.test.tsx:7 — retained account vocabulary rules > no
user-facing string in src says "Alerts". AssertionError: expected
'src/features/admin/AdminShell.tsx:36:…' to be '' // Object.is equality.
Received new 'Alerts' labels in AdminShell.tsx:36 and AdminDrawer.tsx:39.
Resolved at 20:46 UTC: Ben chose System notices. The header, drawer label and section accessible name now agree; the existing vocabulary test is unchanged.

Focused command: env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run
src/test/adminAlertRules.test.ts src/test/connectFirstTap.test.ts
src/features/admin/AdminShell.test.tsx src/test/adminHealthRoleLoading.test.tsx
--maxWorkers=2 — 36 passed / 4 files. App build log reports build OK.
No deployment, publishing, SQL execution or migration.


## 20:46 naming and email confirmation

Confirmed recipient: support@clbhouz.co.uk. Confirmed visible name: System notices.
No existing test was edited and no new test added for this label-only follow-up.
Command: env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run
src/test/sheetTopV5.test.tsx src/test/adminAlertRules.test.ts
src/features/admin/AdminShell.test.tsx --maxWorkers=2
Result: 15 passed / 3 files, including the previously failing vocabulary rule.
Latest app build: build OK. Full-suite baseline remains 16,038 / 1,209 / 0;
no complete new full-suite result. Earlier quarter-two failure is preserved,
not replaced or claimed as a pass. Existing server auth-helper type blocker
and missing verified delivery/storage details still hold deployment.
