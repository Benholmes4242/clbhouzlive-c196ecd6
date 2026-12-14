# Brief 199 — Edit business Profile audit and §12 club address addendum

## Result

Built §1–§11 and the §12 addendum on `/business/:id/edit`, Profile tab only. No SQL, migration, server change, `feed_config` change, `get_suggested_feed_v3` change, deployment or publishing.

Club-linked businesses can now open and save Address and Map pin. The club-linked save guard is removed. Name remains read-only with “From your club” on its own line; Address no longer carries that note.

## Implementation

- §1: the existing `--be2-*` variables also resolve inside portalled `BizcSheet` surfaces, restoring facility-chip outlines without changing their values.
- §2: `PinDropModal` builds its map after the dialog container mounts, resizes on load and removes on close. Its panel, search, actions and marker use the dark neutral canon; Cancel closes without saving.
- §3–§4: the address clear control has 28px text clearance; the dial-code search input is excluded from the field reset.
- §5: absent photos open their picker directly; stored photos open a titled, Done-less sheet with “Choose a new photo” and Remove. The logo badge switches between Plus and a 12px Pencil.
- §6: read-only reasons occupy their own line with the approved wording. §12 narrows the club reason to Name only.
- §7: Book reads “Coming soon”; None is the last main-button option and saves `primary_action: null`; Directions distinguishes a real pin from a text-only location.
- §8: hidden hours dim without becoming inert; the copy action names the first open day and leaves closed days closed; untouched seeded hours are not stored.
- §9: Instagram, TikTok and X pasted links keep only their handles; YouTube has the approved placeholder and YouTube/Facebook values save as typed.
- §10: approved placeholders, email helper, website protocol saving and formatted About limit.
- §11: `updateBusiness` reads `id` back and treats zero updated rows as failure, keeping the sheet open and exposing “Couldn't save. Try again.”
- §12: Address and Map pin are editable for club-linked and independent businesses alike; Name alone retains the club read-only rule.

Key commits: original build `38775c581b`; §12 and reviewed corrections proposal `ef656c2383`; approved existing-test corrections `ae6c376d97`.

## Tests and totals

Baseline (Brief 198): **14,442/14,442 tests across 1,153 files**.

Final: **14,482/14,482 tests across 1,154 files, 0 failing**.

Delta: **+40 tests, +1 file**, solely `src/test/brief199.test.tsx` (40 cases). Four approved existing-case renames appear as four removed names and four added names in the by-name inventory. **No test case or test file was removed.**

Related command: `bunx vitest run` with `src/test/brief199.test.tsx`, `be1BusinessEditSettings.test.tsx`, `be2BusinessPreview.test.tsx`, `be3BusinessWhereContact.test.tsx`, `be4BusinessProfileLinks.test.tsx`, `bc2BusinessCreate.test.tsx`, `bc3BusinessCreate.test.tsx`, `bc5BusinessFinish.test.tsx`, `brief24aSetupFixes.test.ts`, `buttonBaseClassGuard.test.ts`, `canvasSurfaceToken.test.ts`, `cb102BusinessWelcome.test.tsx`, `cb65BusinessFixes.test.tsx` and `golfTravelCategory.test.ts`, using `--maxWorkers=2`.

Related result: **257/257 across 14 files**. Record: `related.json`.

Whole-suite command, run sequentially for each `i` from 1 through 4:

`bunx vitest run --maxWorkers=2 --shard=i/4 --reporter=json --outputFile=/tmp/b199/s{i}.json`

| Quarter | Result | Files | Record commit |
|---|---:|---:|---|
| s1 | 3,423/3,423 | 289 | `98e4a0c039` |
| s2 | 3,604/3,604 | 289 | `cbc3c8a815` |
| s3 | 3,653/3,653 | 289 | `1e750cbe12` |
| s4 | 3,802/3,802 | 287 | `a1e2a47282` |

Each JSON was committed alone before the next quarter started. `reconciliation.json` contains every added and removed `(file, test name)` pair. `oj typecheck -b --noEmit` exits 0; the preview build log says `build OK` at 18:24:23Z.

## STOP and approval

The pre-approval whole-suite sweep found **14,481 tests across 1,154 files, with 21 failures in four existing files and no additional failing files**. §12 changed the proposed correction for two already-listed cases rather than adding another failing file. The complete STOP, tool wording and exact proposals are in `.lovable/reviews/brief199-stop.md`.

Ben approved exactly **13 replacements in four existing test files**, including both §12 corrections and four renames, with no removals. The applied diff is byte-identical to the approved proposed diff (`cmp` passed). Applied commit: `ae6c376d97`. The scratch verification before approval and the final related run both passed **257/257 across 14 files**.

## Existing-test disclosure

### `be1BusinessEditSettings.test.tsx` — one case changed, none renamed

- `BE1 business editor Settings preserves immediately saved facilities across tabs and leaves without a discard guard`: its Supabase stand-in changed from `eq: async … => ({ error })` to an awaitable `eq()` that also implements `select()` and returns `[{ id }]` on success. Reason: §11 now reads the updated row back; the original assertion and save behaviour are unchanged.

### `be2BusinessPreview.test.tsx` — ten cases changed, none renamed

- The shared Supabase stand-in gained the same awaitable `.select()` success/failure result, preserving `state.wait`. This repairs the read-back step for: `saves only name and advances the dirty baseline`; `saves only description and advances the dirty baseline`; `saves only founded_year and advances the dirty baseline`; `keeps saved facilities while saving only the identity field`; `reports saving, then saved`; `retains failed values and retries the same partial save`; and the other saves using that fixture. Their assertions are unchanged.
- `makes Name read-only for club`: reason assertion changed from `getByText(/from your club/)` to `getByText('From your club')`; the separate club Address assertion `…getByText(/from your club/)…` was deleted. Reason: §6's exact capitalised own-line wording, and §12 makes Address editable. The assertions that Name has no button and retains its club reason remain.
- `makes Name read-only for editor`: `getByText(/owners and admins/)` became `getByText('Owners and admins only')`. Reason: §6's exact wording; the read-only Name assertion remains.
- `chooses, crops and immediately uploads logo` and `chooses, crops and immediately uploads cover`: deleted `fireEvent.click(screen.getByRole('button', { name: 'Choose a photo' }));`. Reason: §5 opens the picker directly when no photo exists. Crop, upload and completion assertions remain unchanged.

### `be3BusinessWhereContact.test.tsx` — five cases changed, one renamed

- The shared Supabase stand-in gained awaitable `.select()` with one returned id on success. This affects `saves the full address field set through protection and advances the baseline`; `Email saves only its field and advances the snapshot`; `Website saves only its field and advances the snapshot`; and `Phone saves only the full number and advances the snapshot`. Their payload and sheet-closing assertions remain unchanged.
- Renamed `club-linked Address is read-only and has no Map pin row` → `club-linked Address and Map pin open and Address saves`.
  - Old assertions quoted: `expect(screen.queryByRole('button', { name: /^Address / })).toBeNull()`; `expect(screen.queryByRole('button', { name: /^Map pin / })).toBeNull()`; `expect(row?.querySelector('.be3-lock')).not.toBeNull()`.
  - New assertions quoted: `expect(screen.getByText('Address').closest('.ep-row')?.querySelector('.be2-reason')).toBeNull()`; open Address and expect its dialog; save and await the sheet's removal; open Map pin and expect the `Pin drop` dialog.
  - Reason: §12 expressly reverses the old locked-address rule.

### `be4BusinessProfileLinks.test.tsx` — five cases changed, three renamed

- The shared Supabase stand-in gained awaitable `.select()` with one returned id on success. `contact data enables all non-book options and selects only primary_action` retains its action, protection and sheet assertions.
- `no data disables all five options` (name unchanged): `expect(screen.getAllByRole('radio')).toHaveLength(5); …forEach(disabled)` became `toHaveLength(6)`, `slice(0, 5).forEach(disabled)`, and `expect(radios[5]).toBeEnabled()`. Reason: §7 adds an always-available None option; the five original options remain disabled without data.
- Renamed `copy to all preserves the existing first-open-day operation` → `copy to every open day uses the first open day and leaves closed days closed`.
  - Old action/assertion quoted: click `/Apply Monday/`; `Object.values(hours).forEach(entry => expect(entry).toEqual({ open: '09:30', close: '18:00', closed: false }))`.
  - New action/assertion quoted: click `Copy Monday's hours to every open day`; assert Mon–Sat equal `{ open: '09:30', close: '18:00', closed: false }` and Sunday equals `{ open: '08:00', close: '18:00', closed: true }`.
  - Reason: §8 names the first open day and never reopens closed days.
- Renamed `Add a logo opens a sheet` → `Add a logo opens the photo picker`, and `Add a cover opens a sheet` → `Add a cover opens the photo picker`.
  - Old assertion quoted: clicking the chip expects `be2-photo-actions` to exist.
  - New assertions quoted: spy on `be2-logo-picker` / `be2-cover-picker` `.click`, expect one call, and expect `be2-photo-actions` to be null.
  - Reason: §5 opens the picker directly when no photo exists. The other six generated completion-row cases retain their names and assertions.

No other existing test changed. Within the new `brief199.test.tsx`, §12 renamed its own §6 club case to `club: Name reads From your club on its own line` and added `opens Address and Map pin, saves the address fields, and keeps Name read-only`; these are authorised Brief 199 tests, not baseline cases.

## Verification boundary

No signed-in phone or real-backend check was performed. In particular, a real club's address search, update payload, pin drag and read-back still need Ben's device verification. Nothing was published or deployed.
