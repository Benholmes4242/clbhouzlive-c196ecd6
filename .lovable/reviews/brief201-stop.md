# Brief 201 addendum — STOP: existing tests that pin five switches

§7 and §8 are built. No existing test has been changed. Related run on the untouched tests: **289 of 294 passing, 5 failing in 2 files**. With the corrections below applied in scratch (then restored): **294 of 294 across 11 files**. No test pins the old delete description.

## `src/test/be1BusinessEditSettings.test.tsx` — 1 failing

**"reads all five notification types from muted_types"** — tool's words: `expected [ <button …>, …(3) ] to have a length of 5 but got 4`.

- Rename to **"reads all four notification types from muted_types; a stored dm has no switch"**.
- `expect(screen.getAllByRole('switch')).toHaveLength(5);` becomes `toHaveLength(4);`
- `for (const name of ['Likes', 'Direct messages']) expect(screen.getByRole('switch', { name })).toHaveAttribute('aria-checked', 'false');` becomes `expect(screen.getByRole('switch', { name: 'Likes' })).toHaveAttribute('aria-checked', 'false'); expect(screen.queryByRole('switch', { name: 'Direct messages' })).toBeNull();`
- Why: §7 leaves four switches. The fixture still stores `['like', 'dm']`; the three "on" assertions are unchanged.

## `src/test/brief201.test.tsx` — 4 failing (cases reported with Brief 201 before this addendum)

**"keeps a server-owned mute and every other key across two taps"** — `Unable to find an accessible element with the role "switch" and name "Direct messages"`.

- Second tap: `getByRole('switch', { name: 'Direct messages' })` becomes `{ name: 'Mentions' }`.
- Second expected save: `muted_types: ['like']` becomes `muted_types: ['dm', 'like', 'mention']`.
- Why: the removed switch can no longer be tapped; the stored `dm` now stays.

**"TOGGLES carries the five Settings descriptions in order"** — `expected [ …(4) ] to deeply equal [ …(5) ]`.

- Rename to **"TOGGLES carries the four Settings descriptions in order"**.
- The shared `DESCRIPTIONS` list drops its last entry, `'New conversations and messages'`.
- Keys: `['like', 'comment', 'follow', 'mention', 'dm']` becomes `['like', 'comment', 'follow', 'mention']`.

**"the Settings appearance prints them"** — `expected [ …(4) ] to deeply equal [ …(5) ]`. Passes through the `DESCRIPTIONS` change above; no edit of its own, no rename.

**"the card appearance prints the same five"** — `to have a length of 5 but got 4`.

- Rename to **"the card appearance prints the same four"**; `toHaveLength(5)` becomes `toHaveLength(4)`.

## Totals

8 replacements in 2 files, 3 renames, no removals. Exact script: `brief201/apply-test-edits.py`; exact diff: `brief201/proposed-test-edits.diff`.
