# A stored password that will not delete (Ben's ruling, 16 Dec 2026)

## What was true before
In all three paths (Disconnect, Delete my handicap data, Delete account):
- **Nothing was logged.** The delete call returns its failure as a value and does not throw, so the `catch` around it never ran.
- **The pointer was cleared first.** The connection forgot which password it held before the delete was attempted, so a leftover could not be traced from the connection.
- The member was told nothing either way.

## What is built
One shared routine, `supabase/functions/_shared/vaultDeletion.ts`, used by all three paths.

| Step | What happens | Requirement |
|---|---|---|
| 1 | The vault entry's id is written to `whs_vault_deletions` (id only, never content). A failure to record is logged and blocks nothing. | Never lose track |
| 2 | The connection is marked disconnected and its pointer cleared (or the row deleted). Not conditional on step 3. | 1: stop at once, regardless |
| 3 | Three delete tries. The result is written to the record and returned to the app as `password_removed`. | Retry |
| 4 | Every scheduled sync run (`whs-sync-worker` and `sync-whs-due`, before either can return early) retries every outstanding entry, three tries each, at most once per half hour per entry, until the vault confirms it is gone. | 2: background, not on the member |
| 5 | When it goes, a member who was told "not yet removed" gets one in-app notice (`handicap_password_removed`, opens the handicap page). | 3: close the loop |
| 6 | The first failed background cycle writes one admin notification (`vault_delete_failed`, full admins, links to Health). Later cycles keep retrying without repeating it. | 4: a person looks |

"Nothing may use that secret again": every reader of a stored password reaches it through the connection's pointer, which step 2 clears. The record table has no policies; only the server role reads it.

## Member-facing wording: placeholders only
- After Disconnect / Delete data when the password is not yet gone: `PASSWORD_NOT_YET_REMOVED` in `src/components/profile/handicap/whs/connect/passwordRemovalCopy.ts`.
- The in-app notice when it is gone: `PASSWORD_GONE_NOTICE` in `_shared/vaultDeletion.ts`.
Both begin "[Placeholder" and a check fails if they stop doing so before Ben's wording replaces them (that check is then updated with his wording).

## Needs Ben
- Run `sql/01-pending-password-deletions.sql`. Until then the paths still stop syncing and still try three times and log a named failure, but a delete that fails all three has nowhere to be recorded, cannot be retried and raises no alert.
- `vault_delete_secret`'s definition is not in the repository. If it reports an error for an entry that is already gone, a retry would never finish; its text is in the output of `eg-integration/sql/06-vault-read-only.sql` if that included it, otherwise it needs reading once.

## Not covered
- A member whose account is deleted cannot be told in the app; the admin alert still fires.
- Passwords left behind before today are not found by this; that is `06-vault-read-only.sql`.
- No count on admin Health; the admin notification is the alert.
- The notice type belongs to no notification category, so no switch mutes it. It is a service message.
- Not exercised against the live vault: a real failure cannot be produced on demand. The behaviour is checked with a stand-in vault (`src/test/vaultDeletionRetry.test.ts`, 25 checks).

## Suite
Command: `./node_modules/.bin/vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, four quarters, each saved in its own commit before the next began.

| Quarter | Checks | Failing | Files |
|---|---|---|---|
| 1 | 3,544 | 0 | 294 |
| 2 | 3,646 | 0 | 294 |
| 3 | 3,750 | 0 | 294 |
| 4 | 3,886 | 0 | 291 |

**14,826 checks in 1,173 files, 0 failing.** Baseline 14,801 / 1,172, 0 failing. Added: `src/test/vaultDeletionRetry.test.ts` (25 checks). No existing check deleted, renamed or rewritten.

## Already absent counts as done (16 Dec 2026, later)
After every delete call the code asks `whs_vault_secret_exists` whether the entry is still there. Absent: done, whatever the delete said. Still present: not done, even with no error. Cannot be known (routine not yet created): the delete's own answer stands. The routine returns true or false only and is created by `sql/01-pending-password-deletions.sql`. How `vault_delete_secret` itself answers for a missing entry is still unread; `sql/00-vault-delete-definition-read-only.sql` prints it.

Suite: **14,832 checks in 1,173 files, 0 failing** (baseline 14,826 / 1,173). Added: 6 checks in `vaultDeletionRetry.test.ts` (group "already absent is done"). Nothing deleted, renamed or rewritten. Results in `suite-absent/`.
