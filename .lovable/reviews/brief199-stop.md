# Brief 199 — STOP: existing tests that fail because of the changes

Build `38775c581b`. Every existing test is untouched. Brief 199's 39 new tests pass; typecheck exit 0; preview build OK (17:54:47Z).
Related set before the change: **216/216 across 13 files**. After the change: **195/216 pass, 21 fail in 4 files**.
With the corrections below applied in a scratch pass (then restored): **255/255 across 14 files** (216 + 39 new).

Exact edits: `.lovable/reviews/brief199/apply-test-edits.py` (13 old→new replacements, each must match once) and `proposed-test-edits.diff`.

## Failing tests (file | test | tool's words)

| # | File | Test | Error | Cause | Fix item |
|---|---|---|---|---|---|
| 1 | be1BusinessEditSettings | preserves immediately saved facilities across tabs and leaves without a discard guard | `expected <div class="bizc-sheet" …> to be null` | mock `.eq()` has no `.select` (§11) | A1 |
| 2–5 | be2BusinessPreview | saves only name / description / founded_year and advances the dirty baseline; keeps saved facilities while saving only the identity field | `expected <div class="bizc-sheet" …> to be null` | §11 | A2 |
| 6 | be2BusinessPreview | reports saving, then saved | `expect(element).toHaveTextContent()` | §11 | A2 |
| 7 | be2BusinessPreview | retains failed values and retries the same partial save | `Unable to find role="button" and name "All changes saved"` | §11 | A2 |
| 8 | be2BusinessPreview | makes Name read-only for club | `Unable to find an element with the text: /from your club/` | §6 wording | B1, B2 |
| 9 | be2BusinessPreview | makes Name read-only for editor | `Unable to find an element with the text: /owners and admins/` | §6 wording | B1 |
| 10–11 | be2BusinessPreview | chooses, crops and immediately uploads logo / cover | `Unable to find an accessible element with the role "button" and name "Choose a photo"` | §5a | C |
| 12, 14–16 | be3BusinessWhereContact | saves the full address field set…; Email / Website / Phone saves only its field… | `expected <div class="bizc-sheet" …> to be null` | §11 | A3 |
| 13 | be3BusinessWhereContact | club-linked Address is read-only and has no Map pin row | `expected null not to be null` (`.be3-lock`) | §6 reason line | D |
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
- B2 Address: `getByText(/from your club/)` → `getByText('From your club')`

**C — §5a** (`be2BusinessPreview.test.tsx:75`): delete the step `fireEvent.click(screen.getByRole('button', { name: 'Choose a photo' }));` — with no photo the tap opens the picker directly.

**D — §6** (`be3BusinessWhereContact.test.tsx:59`): `row?.querySelector('.be3-lock')` → `row?.querySelector('.be2-reason')`.

**E — §7b** (`be4BusinessProfileLinks.test.tsx:37`): `toHaveLength(5); …forEach(disabled)` → `toHaveLength(6); …slice(0, 5).forEach(disabled); expect(radios[5]).toBeEnabled()`.

**F — §8b** (`be4BusinessProfileLinks.test.tsx:41`), renamed:
- F1 name `copy to all preserves the existing first-open-day operation` → `copy to every open day uses the first open day and leaves closed days closed`
- F2 `name: /Apply Monday/` → `name: "Copy Monday's hours to every open day"`; `Object.values(hours).forEach(entry => toEqual({ open: '09:30', close: '18:00', closed: false }))` → Mon–Sat equal that, and `hours.Sun` equals `{ open: '08:00', close: '18:00', closed: true }` (the seeded closed Sunday stays closed).

**G — §5a** (`be4BusinessProfileLinks.test.tsx:50`), two generated cases renamed:
- G1 `['Add a logo','be2-photo-actions'],['Add a cover','be2-photo-actions']` → `['Add a logo','be2-logo-picker'],['Add a cover','be2-cover-picker']`
- G2 template `${chip} opens a sheet` → `${chip} opens ${picker ? 'the photo picker' : 'a sheet'}`; for the two picker cases the body spies on the hidden input's `click`, asserts it ran once and that no `be2-photo-actions` sheet exists. The other six cases are unchanged.
- Renames: `Add a logo opens a sheet` → `Add a logo opens the photo picker`; `Add a cover opens a sheet` → `Add a cover opens the photo picker`.

No case is removed. Renamed: 3 (F1, G2 ×2). Changed without rename: 18.
The create flow's own "Apply Monday to all days" (bc3) is out of scope and unchanged.
