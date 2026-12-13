# Brief 178 — Invite friends: choose the country code for a text invite

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json`.

## Result
Full suite **13,913 / 1,134 → 13,925 / 1,135** (+12 cases, +1 file). Every case passes.
- `src/test/brief178.test.tsx`: 0 → 12 (new). Sole difference; see `reconciliation.json` (built by test name from s1–s4 of both briefs).
- `src/test/brief163.test.tsx`: 33 → 33, untouched. No existing test edited, renamed or deleted.

| Run | Passed | Files | Commit |
|---|---|---|---|
| brief178.test.tsx | 12 / 12 | 1 | 53080696e7 |
| Related | 6,150 / 6,150 | 361 | 53080696e7 |
| Shard 1 | 3,286 / 3,286 | 284 | 8fd81db095 |
| Shard 2 | 3,338 / 3,338 | 284 | d12f210b37 |
| Shard 3 | 3,614 / 3,614 | 284 | e8a103d748 |
| Shard 4 | 3,687 / 3,687 | 283 | bd59ee6e5e |

Shard totals differ from Brief 177's because one more file reshuffles which files land in which shard; the by-name reconciliation shows no other file changed.

## Files changed
- `src/components/invite/memberInviteRules.ts` — `buildInviteContact` and `validInviteContact` take `dialCode = '+44'`; new `isoFlag` and `matchDialPrefix` (§1).
- `src/components/invite/InviteFriendsSheet.tsx` — `dialIso` state ('GB' on every open), `.mi-dial` button in place of `.mi-prefix`, send and validity use the chosen code, auto-switch on 8+ digits or blur, picker mounted only while open (§2).
- `src/components/invite/CountryCodeSheet.tsx` — new picker (§3).
- `src/components/invite/memberInvites.css` — `.mi-prefix` rule deleted; the thirteen §4 rules added verbatim.
- `src/locales/en/common.json` — four `invite` keys (§5).
No server code, RPC, migration or SQL touched.

## Rulings (Ben, 13 Dec)
1. §4 vs mock, button height: **§4 `align-self:stretch`** (as built).
2. §5 vs mock, screen-reader label: **§5 "Country code, {{country}} {{code}}. Change"** (as built).
3. §5 assumed an `invite` section in all six common.json files; de, es, ja, ko have none and en-XA's lacks the Brief 163 keys. **English file only.** The five other files are byte-identical to before; test 12 checks en only (one case, not six).
4. §3 "name contains" vs the mock's single Saudi Arabia row for "sau": **mock, start of a word.** A name matches when the query begins at the start of the name or right after a non-letter, so "sau" → Saudi Arabia only, "bissau" → Guinea-Bissau, "audi" → none. Code-equals and dial-digit matching are as §3.

## My readings (not ruled)
- Blur auto-switch keeps the blur's error state (sets blurred, clears a server refusal) rather than calling `changed()`, so "+966 50 12" then blur shows the existing error as mock state 5 does. Picking a country and the typed auto-switch call `changed()`.
- "Holds 8 or more digits" counts every digit in the field, including a leading 00.
- The picker has a fixed 640px height under the 85dvh cap, as in the mock, so it does not jump as results shrink. Its background and top edge come from BottomSheet's canon, like the invite sheet.
- `mi-head` keeps the inner div the invite sheet uses (the mock does too), so the close button sits right.
- Closing the picker without picking leaves focus where it was; only a pick moves focus to `#mi-contact`.
- `isoFlag` accepts lower-case letters.

## brief178.test.tsx (12 cases)
The twelve listed. Mutation check before the rulings (send ignoring the code, no focus return, first-match instead of longest-match): 3 of the then-17 fail.

## Not checked
Nothing was checked signed in or on a real phone: flags as emoji on iOS/Android, the keyboard over the picker, and the sheet against the mock on a device are unverified.
