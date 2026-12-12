# Brief 172 — two small fixes from Brief 170's report

## Built
- §1 `welcomeRules.ts`: `WelcomeProgress.skippedGolfers?: boolean`; `readWelcomeProgress` returns the key only when the stored value is `true`; `writeWelcomeProgress` stores it as given.
- §1 `Welcome.tsx`: `complete(current, choice, skippedGolfers = false)` sets or removes the flag in the same persist when `current === 3`; `noSuggestions` passes `true`; `goBack` on step 4 (connect body closed) goes to step 2 when `progress.skippedGolfers`, otherwise step 3. No save, no tracking, `completed` never lowered.
- §2 `ProfilePageV2.tsx`: one effect beside the hidden-rounds effect — `activeSection === 'rounds'`, profile loaded, `isSelf`, `useProMembers` settled and `proMember` set → remove `tab` with replace and set `resolveProfileTab({ tab: null, isCreator, isTourPro })`.
- Commit `c367003ed5`.

## Tests
No existing test was edited, renamed or deleted. New `src/test/brief172.test.tsx`, 11 cases (the five listed in §3, with the profile case split in three, the stored-progress case in its two shapes, and two added for continuing from step 2 afterwards).
Its mock set is copied from `brief170.test.tsx` with four differences: `WelcomeGolfers` calls `onEmpty` when told there are no golfers; `useUserProfile` returns no profile until an id is passed; `useProfileRoundsCount` returns no figure while disabled (both as the real hooks; otherwise the stand-ins move a member off Rounds before the member resolves); `ProfileRoundsTab` body is stubbed.
Mutation check: removing both fixes made 5 of the 11 fail.

## Runs
- `bunx vitest run src/test/brief172.test.tsx`: 11/11 (`focused.json`).
- Related, 27 files: 484/484 (`related.json`, commit `54dda538d1`). Build check: build OK.
- `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json`:

| Shard | Tests | Files | Commit |
|---|---|---|---|
| 1 | 3,274/3,274 | 283 | 79a17e1c10 |
| 2 | 3,335/3,335 | 283 | c166c3e96f |
| 3 | 3,540/3,540 | 283 | d233f7b438 |
| 4 | 3,644/3,644 | 280 | (this run) |

## Reconciliation by name against brief171 (`reconciliation.json`)
**13,782 / 1,128 → 13,793 / 1,129** (+11 tests, +1 file). Sole delta: `src/test/brief172.test.tsx` 0 → 11. No other file changed by name or count.

## Not verified
Neither fix was checked signed in or on a real phone.
