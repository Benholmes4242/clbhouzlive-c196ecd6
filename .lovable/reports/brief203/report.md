# Brief 203 — rejected-listing card wording by role

## Result

Built. No SQL, migration, server change, `feed_config` or `get_suggested_feed_v3` change, nothing added to buttonBaseClassGuard's KNOWN list, nothing published. **No existing test failed, and none was edited, renamed or removed.**

Commits: build `da0efd22d0`; quarters `bf5fefe83f`, `aca66d6c3c`, `e3b30c3d28`, `3953d32ae5`.

## Implementation

- `ListingStatusCard.tsx`: the rejected body reads `cardRejectedBody` ("Fix your details and send it again, or delete the profile.") when it is given `onDelete`, and `cardRejectedBodyNoDelete` ("Fix your details and send it again.") when it is not. `ListingStatusPanel` already hands over `onDelete` only when `canDeleteBusiness(role, businessId)` holds (Brief 202), so the sentence and the button are decided by the same test and cannot disagree. The reviewer's quoted note still comes first. Pending card, layout, buttons and behaviour unchanged.
- `src/locales/en/profile.json`: `businessPending.cardRejectedBodyNoDelete` = "Fix your details and send it again."
- `src/locales/en-XA/profile.json`: the same key in its neighbours' form, "[~~Ƒíẋ ýőúř đéţáíļš áñđ šéñđ íţ áĝáíñ.~~]".

Consequence to know: the owner of the app's own account (which can never be deleted) also reads the short sentence, since `canDeleteBusiness` is false there.

## Tests and totals

Baseline (Brief 202): **14,593/14,593 across 1,157 files**.

Final: **14,605/14,605 across 1,158 files, 0 failing**.

Delta: **+12 tests, +1 file**, solely `src/test/brief203.test.tsx` (12 cases). By name against the Brief 202 quarter records: 12 added, 0 gone, 0 renamed (`reconciliation.json`).

New cases: owner sees the delete sentence after the note, with the button; admin and editor see the short sentence with the note before it and no button; missing role, analyst and the app's own account read the short sentence; both sentences stand alone without a note; the card alone follows `onDelete`; the pending card is unchanged; both copy files hold the keys.

Related: `bunx vitest run <37 files in related-files.txt> --maxWorkers=2` → **903/903 across 37 files** (`related.json`). Typecheck exit 0; preview build OK.

Whole suite, sequentially for i = 1..4, each JSON committed alone before the next started:

`bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b203/s{i}.json`

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| s1 | 3,471 | 290 | 0 |
| s2 | 3,611 | 290 | 0 |
| s3 | 3,709 | 290 | 0 |
| s4 | 3,814 | 288 | 0 |
| Sum | **14,605** | **1,158** | **0** |

## Not checked

The card signed in on a phone as an admin or editor.
