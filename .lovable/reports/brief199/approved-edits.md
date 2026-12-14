# Brief 199 — STOP: existing tests that fail because of the changes

Build `38775c581b` plus the §12 club-address addendum. Every existing test is untouched. Brief 199 had 39 passing new tests before §12; the addendum adds one club-linked case.
Related set before the change: **216/216 across 13 files**. After §1–§11: **195/216 pass, 21 fail in 4 files**. §12 changes the proposed correction for two already-listed cases (be2 club Name, be3 club Address), not the number of failing files.
With all corrections below applied in a scratch pass (then restored): **257/257 across 14 files** (217 existing + 40 new). Brief 199 alone passes **40/40**. Typecheck exits 0.

Whole-suite sweep after §1–§11: **14,481 tests across 1,154 files; 21 failed in the same four files, no additional failures** (3,423 + 3,604 + 3,653 + 3,801). The sweep's last quarter loaded before §12; the §12 focused run then passed all 40 new cases and failed only the already-listed old cases, including the two revised below.

Exact edits: `.lovable/reviews/brief199/apply-test-edits.py` (13 old→new replacements, each must match once) and `proposed-test-edits.diff`.

## Failing tests (file | test | tool's words)

| # | File | Test | Error | Cause | Fix item |
|---|---|---|---|---|---|
| 1 | be1BusinessEditSettings | preserves immediately saved facilities across tabs and leaves without a discard guard | `expected <div class="bizc-sheet" …> to be null` | mock `.eq()` has no `.select` (§11) | A1 |
| 2–5 | be2BusinessPreview | saves only name / description / founded_year and advances the dirty baseline; keeps saved facilities while saving only the identity field | `expected <div class="bizc-sheet" …> to be null` | §11 | A2 |
| 6 | be2BusinessPreview | reports saving, then saved | `expect(element).toHaveTextContent()` | §11 | A2 |
| 7 | be2BusinessPreview | retains failed values and retries the same partial save | `Unable to find role="button" and name "All changes saved"` | §11 | A2 |
| 8 | be2BusinessPreview | makes Name read-only for club | `Unable to find an element with the text: /from your club/` | §6 wording; §12 also removes Address's club note | B1, B2 |
| 9 | be2BusinessPreview | makes Name read-only for editor | `Unable to find an element with the text: /owners and admins/` | §6 wording | B1 |
| 10–11 | be2BusinessPreview | chooses, crops and immediately uploads logo / cover | `Unable to find an accessible element with the role "button" and name "Choose a photo"` | §5a | C |
| 12, 14–16 | be3BusinessWhereContact | saves the full address field set…; Email / Website / Phone saves only its field… | `expected <div class="bizc-sheet" …> to be null` | §11 | A3 |
| 13 | be3BusinessWhereContact | club-linked Address is read-only and has no Map pin row | §12: `AssertionError: expected <button …(2)>…(3)</button> to be null` at line 59 | §12 editable Address and Map pin | D |
| 17 | be4BusinessProfileLinks | no data disables all five options | `expected [ … ] to have a length of 5 but got 6` | §7b None | E |
| 18 | be4BusinessProfileLinks | contact data enables all non-book options and selects only primary_action | `expected <div class="bizc-sheet" …> to be null` | §11 | A4 |
| 19 | be4BusinessProfileLinks | copy to all preserves the existing first-open-day operation | `Unable to find … name /Apply Monday/` | §8b | F1, F2 |
| 20–21 | be4BusinessProfileLinks | Add a logo opens a sheet; Add a cover opens a sheet | `Unable to find an element by: [data-testid="be2-photo-actions"]` | §5a | G1, G2 |

## Proposed corrections (before → after)

**A — supabase mocks gain `.select('id')` (§11).** Each `.eq()` stays awaitable for any caller that still awaits it, and adds `select` returning one row on success, `data: null` on the mock's failure flag.
- A1 `be1BusinessEditSettings.test.tsx:15` `eq: async (key, id) => { update(key, id); return { error: … }; }` → `eq: (key, id) => { update(key, id); const result = { error: … }; return Object.assign(Promise.resolve(result), { select: async () => ({ data: result.error ? null : [{ id }], error: result.error }) }); }`
- A2 `be2BusinessPreview.test.tsx:18` same shape, keeping its `state.wait` delay before resolving.
- A3 `be3BusinessWhereContact.test.tsx:14`, A4 `be4BusinessProfileLinks.test.tsx:14` same shape with `[{ id: 'b1' }]`.

**B — §6 wording** (`be2BusinessPreview.test.tsx:71`)
- B1 `getByText(kind === 'club' ? /from your club/ : /owners and admins/)` → `getByText(kind === 'club' ? 'From your club' : 'Owners and admins only')`
- B2 §12: delete the club-only Address assertion `if (kind === 'club') expect(within(screen.getByText('Address').closest('.ep-row') as HTMLElement).getByText(/from your club/)).toBeInTheDocument();` — Address is now editable and has no club reason. Name's own-line "From your club" remains covered by B1 and the new brief199 case.

**C — §5a** (`be2BusinessPreview.test.tsx:75`): delete the step `fireEvent.click(screen.getByRole('button', { name: 'Choose a photo' }));` — with no photo the tap opens the picker directly.

**D — §12** (`be3BusinessWhereContact.test.tsx:59`), renamed: replace `club-linked Address is read-only and has no Map pin row` with `club-linked Address and Map pin open and Address saves`. The replacement asserts Address has no `.be2-reason`, opens and saves its sheet, then opens Map pin. Exact before/after: `apply-test-edits.py` item 7 and `proposed-test-edits.diff`.

**E — §7b** (`be4BusinessProfileLinks.test.tsx:37`): `toHaveLength(5); …forEach(disabled)` → `toHaveLength(6); …slice(0, 5).forEach(disabled); expect(radios[5]).toBeEnabled()`.

**F — §8b** (`be4BusinessProfileLinks.test.tsx:41`), renamed:
- F1 name `copy to all preserves the existing first-open-day operation` → `copy to every open day uses the first open day and leaves closed days closed`
- F2 `name: /Apply Monday/` → `name: "Copy Monday's hours to every open day"`; `Object.values(hours).forEach(entry => toEqual({ open: '09:30', close: '18:00', closed: false }))` → Mon–Sat equal that, and `hours.Sun` equals `{ open: '08:00', close: '18:00', closed: true }` (the seeded closed Sunday stays closed).

**G — §5a** (`be4BusinessProfileLinks.test.tsx:50`), two generated cases renamed:
- G1 `['Add a logo','be2-photo-actions'],['Add a cover','be2-photo-actions']` → `['Add a logo','be2-logo-picker'],['Add a cover','be2-cover-picker']`
- G2 template `${chip} opens a sheet` → `${chip} opens ${picker ? 'the photo picker' : 'a sheet'}`; for the two picker cases the body spies on the hidden input's `click`, asserts it ran once and that no `be2-photo-actions` sheet exists. The other six cases are unchanged.
- Renames: `Add a logo opens a sheet` → `Add a logo opens the photo picker`; `Add a cover opens a sheet` → `Add a cover opens the photo picker`.

No case is removed. Renamed: 4 (D, F1, G2 ×2). Changed without rename: 17. §12 adds one case to `brief199.test.tsx` and renames its own §6 club case; these are Brief 199's authorised new tests, not existing-test edits.
The create flow's own "Apply Monday to all days" (bc3) is out of scope and unchanged.
