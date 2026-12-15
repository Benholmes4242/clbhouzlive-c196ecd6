# England Golf statements for Ben

Nothing in this folder has been run. Ben runs every statement by hand.

## The work is not finished until `05-finish.sql` has run

`02-delete-non-members.sql` copies every row it deletes into the schema
`eg_undo_20261215` so the delete can be reversed. **Those copies are the
non-member data.** After 02, 03, 04 and 04b all report success, every name,
club, handicap and last round of every non-member is still in the database,
inside the undo copies. It is only gone when `05-finish.sql` drops that schema.

Until 05 has run, do not say the data has been removed. 05 is the step most
likely to be forgotten, because every earlier file ends by reporting success.

## Order

| # | File | Changes data | What it does |
|---|---|---|---|
| 1 | `01-read-only.sql` | No | Counts per store, the privacy-setting values, the server functions' text |
| 2 | `02-delete-non-members.sql` | Yes | Deletes non-member rows from six stores; copies them to the undo schema first; rolls back on any mismatch |
| - | `02-undo.sql` | Yes | Only if 02 must be reversed. Unusable once 05 has run |
| 3 | `03-guards.sql` | Yes | Stops a non-member row being written again |
| 4 | `04-gender-and-photo-link.sql` | Yes | Clears gender and the England Golf photo link for every friend |
| 5 | `04b-privacy-setting.sql` | Yes | Clears the stored England Golf privacy setting for every friend |
| 6 | `05-finish.sql` | Yes | Drops the undo copies. **This is the step that completes the removal** |
| any time | `06-vault-read-only.sql` | No | Who can decrypt a stored password; whether any stored password is left with nothing referring to it |

## Checks to make before 05

- The app has been used for a few days with non-members hidden and nobody has reported a missing friend who is in fact a member.
- `02-undo.sql` is no longer wanted.
