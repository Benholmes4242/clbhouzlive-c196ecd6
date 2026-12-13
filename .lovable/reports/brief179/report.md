# Brief 179 — Own handicap: accept a comma as the decimal point

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json`.

## Result
Full suite **13,925 / 1,135 → 13,937 / 1,136** (+12 cases, +1 file). Every case passes.
- `src/test/brief179.test.tsx`: 0 → 12 (new). Sole difference; see `reconciliation.json` (by test name, s1–s4 of brief178 and brief179).
- `src/test/ep3EditProfileGolf.test.tsx`: 24 → 24, untouched. No existing test edited, renamed or deleted.

| Run | Passed | Files | Commit |
|---|---|---|---|
| brief179.test.tsx | 12 / 12 | 1 | ad4868a589 |
| Related | 4,550 / 4,550 | 279 | fdbcc46df5 |
| Shard 1 | 3,286 / 3,286 | 284 | b29fb9bd7a |
| Shard 2 | 3,347 / 3,347 | 284 | d88c378907 |
| Shard 3 | 3,616 / 3,616 | 284 | 9f4bfddb6e |
| Shard 4 | 3,688 / 3,688 | 284 | 5ff2b2c86f |

## Files changed
- `src/features/edit-profile/golfRules.ts` — new export `ownHandicapInput` (§1). `validOwnHandicap` unchanged; `parseHcpFormString` untouched.
- `src/features/edit-profile/EditProfileGolf.tsx` — the own-handicap input's onChange is `setValue(ownHandicapInput(e.target.value))`, plus the import. inputMode, placeholder, aria-label, classes and validation unchanged (§2).

## brief179.test.tsx (12 cases)
The five listed; item 1 runs once per §1 example (eight), which is why five items make twelve cases. Item 2 checks the sheet hands "6.4" to the handicap save and that the real useProfileSave then writes manual_handicap_index 6.4. With the old onChange restored, cases 2, 3 and 4 fail.

## Not checked
Nothing was checked signed in or on a real iPhone set to a European region; the comma key itself is unverified on a device.
