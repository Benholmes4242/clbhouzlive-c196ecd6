# Brief 167b — Three fixes after Brief 167

Implementation commit: `c85aefbf8e`. No SQL, migration, deploy, feed_config or get_suggested_feed_v3 change.

## Rulings recorded
- The four Brief 167 test edits outside the enumerated list are approved.
- `data-row="handicap-pro"` is approved; `proStatusSurfaceCoverage.test.tsx` is untouched.
- Differences 1, 3, 5, 6, 7, 8, 9, 11, 12, 13 approved as built; 2, 4 and 10 fixed here.

## What changed
- §1 `EditProfile.tsx` owns the "Profile type" label and one `.ep-rows.ep7-rows` card (`data-testid="ep-profile-type-card"`). `EditProfileType` and `EditProfilePro` render rows only; `ep-profile-type` sits on the Creator row and `ep-pro` on the Golf professional row. The 12px margin is gone. The hairline is the existing `.ep7-row` top border. Pill states and sheets unchanged.
- §2 `EditProfileGolf.tsx`: the inert pro Handicap row no longer renders a chevron.
- §3 `src/styles/welcome.css`: `.welcome-final-sec` colour is `#F8FAFC`.

## Tests
- Authorised edit, `src/test/brief59EditProfile.test.tsx`: 'the gap to the Golf professional card is 12px' → 'Creator and Golf professional share one card'. Old assertion: `expect(getComputedStyle(screen.getByTestId('ep-profile-type')).marginBottom).toBe('12px')`. New: both rows have the same closest `.ep-rows` card and the Creator row precedes the pro row. Why: §1 retires the gap. Full diff in `test-edits.diff`.
  - Note: the body calls `vi.doMock` for `useMyProStatus` and imports `EditProfilePro` dynamically, so nothing outside those lines changes. Without it the first run of this one case failed in my own edit (`TypeError: Cannot read properties of undefined (reading 'onAuthStateChange')`, `useSupabaseSession.tsx:51`), because the file's Supabase mock has no auth.
- `src/test/brief167.test.tsx`: three new cases under `Brief 167b` (shared card on the page; no chevron on the pro Handicap row; `.welcome-final-sec` computes to `rgb(248, 250, 252)`).
- Focused (10 files): 275/275.

## Full suite
Command per shard: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=…`

| Shard | Result | Files | Commit |
|---|---|---|---|
| 1 | 3,259/3,259 | 281 | `5af4a4054a` |
| 2 | 3,313/3,313 | 281 | `b6c9f41d42` |
| 3 | 3,489/3,489 | 281 | `8a55080f25` |
| 4 | 3,585/3,585 | 281 | `68f0c44b36` |

Before (Brief 167): 13,643 tests / 1,124 files. After: **13,646 / 1,124**.
File-by-file delta (`reconciliation.json`): `src/test/brief167.test.tsx` 42 → 45. Nothing else. `brief59EditProfile.test.tsx` stays at 16 (one case renamed and rewritten).

## Screenshot
`brief167b/frame02-390.png` in Files: the real `/edit-profile` page from the dev server at 390px, with every backend request answered by a sample member in the browser script (the project's sign-in cannot be used from the sandbox). No photos in the sample, so the completion card reads 3 of 5.

## Not checked
- A real device with a signed-in member.
- Step 5's label was checked by computed colour in the test only, not by screenshot.
- The type check was read from the platform build entry (`build OK`); a local `tsc` run ran out of memory.
