# Brief 59 — Edit profile: Creator tile, Other clubs search, coach label

Status: STOPPED before the four shards — one existing test encodes the behaviour §2.3 replaces.

## Stop
`src/test/ep3EditProfileGolf.test.tsx:55` — "adding an other club saves independently":
`mount(); open('additionalClubs'); fireEvent.click(screen.getByRole('button', { name: 'Add a club' })); ...`
Tool output: `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Add a club"` at 55:121.
Cause: with zero clubs the row now opens the search directly (§2.3), so there is no list sheet and no "Add a club" button. Not edited.
Proposed change (needs Ben's OK): drop `fireEvent.click(screen.getByRole('button', { name: 'Add a club' }));` from that line; the rest (picker call → save with the new club) stays as written.

## Done
- §1 `EditProfileType.tsx`: Golf-professional row structure (flex 1/minWidth 0 column, 15/600 title, 12.5px var(--ep-mute) 1.4 line, marginTop 3), switch-only toggle, state-following lines, `.ep-creator-note` and `.ep-creator-label` CSS deleted, 12px gap (marginBottom on the Creator card).
- §2 `homeClubPickerStore` gains optional `title` and `onClose` (runs once after close); Host and `KeyboardClubSearchSheet` pass title, default "Home club". `EditProfileGolf` unmounts the list before opening search, returns to the list on pick or close, zero clubs opens search directly. Duplicate rules and pendingName unchanged.
- §3 `business.hero.word.coach` "Coach" and `.academy` "Golf academy" added to common in de/en/en-XA/es/ja/ko; both calls have defaultValue. searchCoachBusinesses untouched.
  Side effect to rule on: `src/lib/business/businessHero.ts:9-10` reads the same keys with defaults "Golf academy"/"Golf coach". Business heroes for Coach / Instructor now print "Coach" instead of "Golf coach".

## §2.6 other openHomeClubPicker callers
- `src/pages/ProfilePageV2.tsx:174` (ClubsCard onSetHomeClub) — page, not inside a sheet.
- `src/components/courses/browse/ByRegionSection.tsx:215` — page paragraph, not inside a sheet.
- `src/features/home-club/HomeClubPrompt.tsx:93` — inline card, not inside a sheet.
- `EditProfileGolf` Home club row — row, not inside a sheet.
None needed the close-then-open change.

## Noted, not changed
The search sheet's confirm step still reads "Set this as your home club?" / "Confirm home club" when adding an other club (brief says same sheet and layout).

## Tests
New file `src/test/brief59EditProfile.test.tsx`: 16 tests (4 §1, 5 §2, 7 §3). Focused run of it plus ep3, cr1, ep5, proVerification1: 131 passed, 1 failed (above).
Suite baseline 11,090 / 987. Expected after: 11,106 / 988 (+16 / +1, all brief59EditProfile). Not yet run.

## Screenshots
Not taken yet; held until the stop is resolved.
