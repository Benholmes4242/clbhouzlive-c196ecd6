# Hardening the stored England Golf password: four proposals

For Ben to sequence. Nothing here changes the architecture or needs England
Golf. Estimates are working days for build plus checks, and exclude the time
Ben spends running statements. Two small things are already in place because
other work this turn needed them; they are marked.

## Where the password is decrypted today

| Path | When | Decrypts and signs in |
|---|---|---|
| Scheduled sync (`sync-whs-due`, `whs-sync-worker`) | Four times a day per member | Once per sync |
| Sync now (`sync-whs-one`) | When the member taps it | Once per tap |
| Hole-by-hole backfill (`backfill-whs-holes`) | After connecting, in a chain | **Once per link, up to 20 links** (50 rounds each) |
| Connect / Sign in again (`connect-whs`) | The member types it | Not decrypted: it arrives from the form |

The backfill chain is the densest use: a member with 300 rounds triggers six
decryptions and six sign-ins within about a minute of connecting.

## 1. Measure the member sign-in's lifetime; cache it if that is worth it

**Measured lifetime: not yet known.** I cannot sign in as a member from here,
and the lifetime was never recorded. What I have done instead:

- **In place now:** every member sign-in logs one line, `eg_member_token_lifetime`,
  with a single number: the seconds between the sign-in's own issue and expiry
  dates. No token, no golfer id. The first figures appear with the next
  scheduled sync, and I can read them back from the function logs on request.

Two things the lifetime will not settle, stated so the figure is not over-read:

- **Lifetime is not reusability.** The code comment says the sign-in "cannot be
  reused after it's used". Within one sync it *is* reused, for four or more
  requests, so the limit is not per request. Whether a sign-in from 08:00 still
  works at 14:00 is a separate fact that only a deliberate test answers: sign
  in once on Ben's own account, hold it, call again after an hour and after six.
- **A cached sign-in is itself a secret at rest.** It would have to be stored
  encrypted too, so each sync still performs one decryption, of the sign-in
  rather than the password. What falls is how often the *password* is decrypted
  and sent to England Golf, which is the point; the count of vault reads does
  not fall. A stolen sign-in expires; a stolen password does not.

| Step | Estimate |
|---|---|
| Read the logged lifetime after the next sync | None |
| Reuse test on Ben's account (one small admin-only function, removed after) | 0.5 day |
| If reusable and longer than six hours: cache per member, encrypted, fall back to the password on expiry or rejection | 1.5 days |
| If reusable but short (minutes): share one sign-in across the backfill chain only | 1 day |
| If not reusable: nothing to build; record the result | None |

Cheapest certain gain regardless of the result: the backfill chain signing in
once instead of up to twenty times needs the same reuse to be true.

## 2. Fix the silent delete failure

**It is worse than "logged and swallowed".** In all three paths the code is
`try { await admin.rpc("vault_delete_secret", …) } catch { console.error(…) }`.
The database client does not throw when a call fails; it returns the failure,
and that return value is never read. So a refused delete is **not logged at
all**. The catch only fires if the network drops.

| Path | Lines | What a failed delete leaves |
|---|---|---|
| Disconnect | `disconnect-whs/index.ts:64-84` | The reference is cleared **before** the delete is tried, so a failure leaves a password nothing points at |
| Delete England Golf data | `delete-whs-data/index.ts:73-85` | The connection is deleted first; same result |
| Delete account | `delete-account/index.ts:525-530` | Same, and the account is gone |
| Connect, when saving the connection fails | `connect-whs/index.ts` (the "best-effort" delete) | Same; this one deletes through the table directly rather than the delete function |

- **In place now:** one shared `deleteVaultSecret` that reads the failure, tries
  three times, returns whether the password is gone, and logs
  `vault_delete_failed` with the entry's id only. It is used by Sign in again.
  The four paths above still use the old code.

Proposal:

| Step | Estimate |
|---|---|
| Use the shared delete in all four paths; **delete the password first, clear the reference only when it is gone** | 0.5 day |
| Disconnect and Delete data: a persistent failure is reported to the member ("Couldn't disconnect. Try again.") and the connection is left intact, so retrying works | Included |
| Delete account: cannot be blocked on this. Record the leftover entry's id in a small table and show the count on the admin Health page as a red figure | 0.5 day, plus one statement for Ben to create the table |
| Statement counting existing orphans | **Written:** V6 to V8 of `sql/06-vault-read-only.sql` |
| Statement deleting the orphans V6 finds, with a count immediately before and a self-check | 0.25 day, after Ben has seen V6 |

## 3. Separate the membership number from the password

Today `whs_connections.membership_number` is in the clear in the ordinary
table, one column away from the reference to the password. Three other places
carry identifying text next to the secret and belong in the same fix:

- **The vault entry's label** reads `WHS credential for Clbhouz user {member id} /
  passport {golfer id}`. Labels in the vault are not encrypted. Anyone who can
  list vault entries can map each password to a clbhouz member and an England
  Golf golfer without decrypting anything.
- **Decryption error messages** include the vault entry's id.
- **The Manage screen** reads the membership number to display it.

Options:

| Option | What changes | Estimate |
|---|---|---|
| A. One encrypted entry holding both (membership number and password together), the column emptied, the screen showing the last four digits from a new short column | Both halves need the vault. Simplest to reason about; a vault compromise yields both | 1.5 days + one statement for Ben to move existing rows |
| B. Two separate encrypted entries | Either half alone is useless and they are separate rows, but both sit in the same vault under the same key, so the gain over A is small | 2 days + one statement |
| C. Keep the number in the table but encrypted with a key held only by the server functions, not the database | A database-only breach yields neither half in usable form; needs a new server secret and its rotation | 2.5 days + one statement |

Recommendation: **A, plus a neutral label** (an opaque id, no member or golfer
id). Honest limit: the vault and the table are in the same database. A full
compromise of the database with its highest role reaches both whatever is done
here. What separation buys is protection against the partial exposures that
are far more common: a leaked table export, an access rule written wrongly, a
backup of the ordinary tables, a query pasted into a ticket.

Moving existing rows means re-writing vault entries, so it must be a statement
Ben runs, with a count before and a check after.

## 4. A decryption record

**Where it must live:** inside the database function `vault_decrypt_secret`
itself, not in the app's code. If the app writes the record, anything that
calls the function another way leaves no trace. The function's text is not in
the project (V1 of `06-vault-read-only.sql` returns it), so the exact change
waits on that.

Each decryption would write: when, which vault entry, which connection, and
which function asked (`sync-whs-due`, `sync-whs-one`, `backfill-whs-holes`,
`whs-sync-worker`), passed in by the caller. The table is insert-only for the
server and readable by admins only.

| Step | Estimate |
|---|---|
| Table, function change, callers pass their name; statement for Ben | 0.75 day |
| Admin Health: decryptions per day, and a red figure for any decryption by an unknown caller or for a disconnected connection | 0.5 day |
| Keep 90 days, then delete (about four rows a member a day) | Included |

**What it cannot see, stated plainly:** someone reading `vault.decrypted_secrets`
directly from the database console bypasses the function and so the record.
Closing that needs statement-level auditing on the database (V5 reports whether
it is available) and removing direct read access from every role that does not
need it (V3 reports who has it). Until both are done, the record detects misuse
through the app's path and not misuse by someone holding database access.

## Suggested order

1. **Item 2** first: it is small, it removes a real leftover-password path, and
   the legal drafts say "destroyed".
2. **Run `06-vault-read-only.sql`**: it unblocks the "who can decrypt" sentence,
   item 4's design, and the orphan count.
3. **Item 4**, then tighten direct access from what V3 shows.
4. **Item 1**: read the lifetime as soon as the next sync has run; build only if
   the reuse test passes.
5. **Item 3**: the most moving parts, and it re-writes every stored entry.

Total if everything is built: about 6 to 7 working days.
