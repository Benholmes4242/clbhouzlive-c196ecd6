# Brief 200 — STOP: existing tests that fail because of the redesign

Build: every section §0–§12 is built; `src/test/brief200.test.tsx` passes 48/48; typecheck exit 0.
**No existing test has been changed.** 10 existing tests fail in 3 files; 330 of the 340 related tests pass.

Proposed corrections: 14 exact replacements in 3 files (`.lovable/reviews/brief200/apply-test-edits.py`,
diff in `.lovable/reviews/brief200/proposed-test-edits.diff`). **No test is removed. 6 tests are renamed.**
Applied in a scratch pass and then restored: related set + brief200 = **388/388 across 18 files**.

## Why they fail

- §1: the cover chip and its accessible name read "Change cover" (was "Edit cover") — 4 tests.
- §2: the strength card stays when all 8 are done (was removed) — 1 test.
- §4: the Map pin row is gone; the pin is moved from "Move pin" on the map, or "Place your pin" with no pin — 5 tests.

## The 10 failing tests, the tool's words, and the correction

### src/test/be2BusinessPreview.test.tsx

1. **BE2 immediate editing › uses Edit cover when a saved cover exists** (line 65)
   `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Edit cover"`
   - Rename to `uses Change cover when a saved cover exists`; `{ name: 'Edit cover' }` → `{ name: 'Change cover' }`.
2. **BE2 immediate editing › removes saved cover immediately** (line 76)
   `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Edit cover"`
   - `kind === 'logo' ? 'Edit logo' : 'Edit cover'` → `kind === 'logo' ? 'Edit logo' : 'Change cover'`. Name unchanged. (The logo case of the same loop passes and is untouched.)
3. **BE2 immediate editing › does not render the things-left card when all eight checks are done** (lines 88–95)
   `AssertionError: expected <div class="be2-completion" …> to be null` at line 94
   - Rename to `keeps the card, marked complete, when all eight checks are done`.
   - `expect(screen.queryByTestId('be2-completion')).toBeNull();` → `expect(screen.getByTestId('be2-completion')).toHaveAttribute('data-complete', 'true');`

### src/test/be3BusinessWhereContact.test.tsx

4. **BE3 Where and Contact sheets › saves the full address field set through protection and advances the baseline**
   `TestingLibraryElementError: Found multiple elements with the role "button" and name "Move pin"`
   - `screen.getByRole('button', { name: 'Move pin' })` → `within(screen.getByTestId('be3-contact-sheet')).getByRole('button', { name: 'Move pin' })`. Name and every other assertion unchanged.
5. **… › club-linked Address and Map pin open and Address saves**
   ``Unable to find an accessible element with the role "button" and name `/^Map pin /` ``
   - Rename to `club-linked Address and Move pin open and Address saves`; `open('Map pin');` → `fireEvent.click(screen.getByRole('button', { name: 'Move pin' }));`
6. **… › Map pin uses street before town and accepts zero coordinates**
   `Unable to find an accessible element with the role "button" and name "Map pin Placed on Cannon St"`
   - Rename to `pin place uses street before town; a pinned page has Move pin and no Map pin row`.
   - `expect(screen.getByRole('button', { name: 'Map pin Placed on Cannon St' })).toBeInTheDocument();` → `expect(screen.queryByText('Map pin')).toBeNull(); expect(screen.getByRole('button', { name: 'Move pin' })).toBeInTheDocument();` The two `pinPlace(...)` assertions stay.
7. **… › Map pin is Not placed without coordinates and opens the existing pin drop**
   `Unable to find an accessible element with the role "button" and name "Map pin Not placed"`
   - Rename to `without coordinates Place your pin opens the existing pin drop`; `{ name: 'Map pin Not placed' }` → `{ name: 'Place your pin' }`.
8. **… › direct pin confirmation saves the address immediately**
   ``Unable to find an accessible element with the role "button" and name `/^Map pin /` ``
   - `open('Map pin');` → `fireEvent.click(screen.getByRole('button', { name: 'Move pin' }));` Name unchanged.

### src/test/brief199.test.tsx

9. **§5 photo actions › with a cover: titled sheet, no Done, both rows** (line 113)
   `Unable to find an accessible element with the role "button" and name "Edit cover"`
   - `kind === 'logo' ? 'Edit logo' : 'Edit cover'` → `kind === 'logo' ? 'Edit logo' : 'Change cover'`. Name unchanged.
10. **§12 club-linked address and pin › opens Address and Map pin, saves the address fields, and keeps Name read-only** (lines 223–234)
    ``Unable to find an accessible element with the role "button" and name `/^Map pin /` ``
    - Rename to `opens Address and Move pin, saves the address fields, and keeps Name read-only`; `open('Map pin');` → `fireEvent.click(screen.getByRole('button', { name: 'Move pin' }));`

## Renames (6) and removals (0)

Renamed: items 1, 3, 5, 6, 7, 10. Removed: none.

## Whole-suite sweep

Pending at the time of writing; any further existing test it finds is appended below before approval is asked.
