# Brief 59 — Edit profile: Creator tile, Other clubs search, coach label

Status: STOPPED on the combined shard-1 failure; authorized edits complete, acceptance not closed.

## Historical stop — resolved by ruling 11
`src/test/ep3EditProfileGolf.test.tsx:55` — "adding an other club saves independently":
`mount(); open('additionalClubs'); fireEvent.click(screen.getByRole('button', { name: 'Add a club' })); ...`
Tool output: `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Add a club"` at 55:121.
Cause: with zero clubs the row now opens the search directly (§2.3). Ruling 11 approves deletion of only the redundant click; it is now removed.
Approved and applied: dropped `fireEvent.click(screen.getByRole('button', { name: 'Add a club' }));` from that line; the rest (picker call → save with the new club) stays as written.

## Done
- §1 `EditProfileType.tsx`: Golf-professional row structure (flex 1/minWidth 0 column, 15/600 title, 12.5px var(--ep-mute) 1.4 line, marginTop 3), switch-only toggle, state-following lines, `.ep-creator-note` and `.ep-creator-label` CSS deleted, 12px gap (marginBottom on the Creator card).
- §2 `homeClubPickerStore` gains optional `title` and `onClose` (runs once after close); Host and `KeyboardClubSearchSheet` pass title, default "Home club". `EditProfileGolf` unmounts the list before opening search, returns to the list on pick or close, zero clubs opens search directly. Duplicate rules and pendingName unchanged.
- §3 `business.hero.word.coach` "Golf coach" and `.academy` "Golf academy" added to common in de/en/en-XA/es/ja/ko; both calls have defaultValue. The original 59 business-only search was superseded by 60.
  Ruling 12 restores "Golf coach" in all six common locales and the coach-search fallback, preserving the established business hero label.

## §2.6 other openHomeClubPicker callers
- `src/pages/ProfilePageV2.tsx:174` (ClubsCard onSetHomeClub) — page, not inside a sheet.
- `src/components/courses/browse/ByRegionSection.tsx:215` — page paragraph, not inside a sheet.
- `src/features/home-club/HomeClubPrompt.tsx:93` — inline card, not inside a sheet.
- `EditProfileGolf` Home club row — row, not inside a sheet.
None needed the close-then-open change.

## Noted, not changed
Ruling 13 now passes explicit additional mode through the store, host and search sheet: "Add this club?" / "Add club". Default home mode keeps "Set this as your home club?" / "Confirm home club". The confirmation does not save before the member confirms; callback/default mutation ownership is covered by two new tests.

## Tests
New file `src/test/brief59EditProfile.test.tsx`: 16 tests (4 §1, 5 §2, 7 §3). Focused run of it plus ep3, cr1, ep5, proVerification1: 131 passed, 1 failed (above).
Suite baseline 11,090 / 987. Expected after: 11,106 / 988 (+16 / +1, all brief59EditProfile). Not yet run.

## Screenshots
Delegated to Ben under ruling 20; the complete 390px phone checklist is in ../brief58-60-rulings/report.md.

## Authorized changes in this continuation
- ep3 `adding an other club saves independently`: deleted exactly `fireEvent.click(screen.getByRole('button', { name: 'Add a club' }));`. Reason: ruling 11 / zero-club direct entry. `expect(h.save).toHaveBeenCalledWith('additionalClubs', { additionalClubs: [{ id: 'park', clubId: 'park', name: 'Park' }] })` and every other assertion are unchanged.
- brief59 coach test: same two business rows are seeded through `coachRpc('search_coaches')`, not `from().limit()` (ruling 15). `expect(sub.length).toBeGreaterThan(0)` and `expect(sub).not.toMatch(/^business\.hero\.word\./)` remain unchanged.
- brief59 `picking saves and remounts the list with the new club`: its helper click `getByRole('button', { name: 'Confirm home club' })` now targets `getByRole('button', { name: 'Add club' })`. Reason: ruling 13 changes the additional-mode confirmation; no assertion changed. The preserved assertions are `expect(list.textContent).toContain('Park Golf Club')` and `expect(w.seen.both).toBe(false)`.
- New separate file `brief59ClubConfirmation.test.tsx`: 2 cases, default home confirms through the canonical mutation; additional confirms through the callback without mutating home.
No test file/case was deleted or renamed. brief59EditProfile remains 16 cases. Combined inventory and final results: ../brief58-60-rulings/report.md.

## Combined acceptance stop (latest)
`bunx vitest run --shard=1/4 --maxWorkers=2` ran once: 2,646 tests executed (2,645 passed, 1 failed), 248 files (247 passed, 1 failed). Shards 2–4 were not run; no rerun.

`src/test/ep52SheetsCropperCoach.test.tsx:82:89` — `EP5.2 coach search states > shows the error line on failure`: `AssertionError: expected null not to be null`. Its existing error fixture still lives on the old table-search mock; search_coaches currently receives the test's hardcoded successful RPC response. The test is untouched and is outside the approved list. Ben's authorization is requested for a mock-only search_coaches fixture handoff, keeping every assertion unchanged.

All requested source edits/deploys are complete; this report remains acceptance-open rather than falsely closed. Full-suite projection (not execution): 11,131 / 991 from the expressly requested 11,054 / 981 baseline (+77/+10), reconciled by file in ../brief58-60-rulings/report.md. The prior 11,090 handoff was not backed by the checked-in original Brief 58 inventory; no full-suite final total is claimed here. The phone screenshots are delegated to Ben under ruling 20 and listed in the combined report.
