# Brief 204 — STOP: existing tests that fail, with the exact proposed corrections

The redesign is built and committed with **no existing test touched**. Related run as committed: 972 of 1,031 pass, **59 fail in 4 files**. With the 12 replacements below applied in a scratch copy the same run is **1,031/1,031 across 32 files**; the tests were then restored.

## Why they fail

| File | Failing | Cause |
|---|---|---|
| be1BusinessEditSettings.test.tsx | 23 | all 23: the file's stub of the team hooks has no `useBusinessInvites` (§3 reads it). One of them also pins the old dialog title. |
| brief183.test.tsx | 3 | same missing stub export |
| brief201.test.tsx | 31 | same missing stub export; under it, one pins the old foot line and one the old dialog title |
| brief202.test.tsx | 2 | source assertions on the old one-line Delete row markup and the old dialog title |

## Counts

- 12 replacements in 4 files.
- **2 renames** (test titles that say the dialog title is unchanged).
- **No test and no assertion is removed.** Every corrected assertion still asserts, with the new value.
- One replacement (brief201, the first foot-line one) is on an assertion that does not fail: it checks the old sentence is absent, which is now always true. It is corrected so it can still fail. Say if you would rather leave it.

## The replacements

### 1. `src/test/be1BusinessEditSettings.test.tsx`

§3 reads useBusinessInvites; the stub must export it (no invites).

Old:

```ts
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: () => ({ data: state.team, isLoading: state.teamLoading, isError: state.teamError }) }));
```

New:

```ts
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessInvites: () => ({ data: [] }), useBusinessTeam: () => ({ data: state.team, isLoading: state.teamLoading, isError: state.teamError }) }));
```

### 2. `src/test/brief183.test.tsx`

§3 reads useBusinessInvites; the stub must export it (no invites).

Old:

```ts
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));
```

New:

```ts
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessInvites: () => ({ data: [] }), useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));
```

### 3. `src/test/brief201.test.tsx`

§3 reads useBusinessInvites; the stub must export it (no invites).

Old:

```ts
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));
```

New:

```ts
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessInvites: () => ({ data: [] }), useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));
```

### 4. `src/test/be1BusinessEditSettings.test.tsx`

§4: the confirm's title names the business.

Old:

```ts
const dialog = screen.getByRole('alertdialog', { name: 'Delete business profile?' });
```

New:

```ts
const dialog = screen.getByRole('alertdialog', { name: 'Delete Sample business?' });
```

### 5. `src/test/brief201.test.tsx`

§2: the owner/admin foot line gained a sentence. This assertion still passes unedited, but only because the old sentence no longer exists; corrected so it can fail.

Old:

```ts
    expect(screen.queryByText('These apply to every manager of this business, in the inbox and on push.')).toBeNull();
```

New:

```ts
    expect(screen.queryByText('These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.')).toBeNull();
```

### 6. `src/test/brief201.test.tsx`

§2: the owner/admin foot line gained a sentence.

Old:

```ts
    expect(screen.getByText('These apply to every manager of this business, in the inbox and on push.')).toBeInTheDocument();
```

New:

```ts
    expect(screen.getByText('These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.')).toBeInTheDocument();
```

### 7. `src/test/brief201.test.tsx`

Rename: §4 changes the title.

Old:

```ts
  it('describes what goes with the business; title and buttons unchanged', () => {
```

New:

```ts
  it('describes what goes with the business; the title names it and the buttons are unchanged', () => {
```

### 8. `src/test/brief201.test.tsx`

§4: the confirm's title names the business.

Old:

```ts
    const dialog = screen.getByRole('alertdialog', { name: 'Delete business profile?' });
    expect(within(dialog).getByText("This removes Sample business
```

New:

```ts
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Sample business?' });
    expect(within(dialog).getByText("This removes Sample business
```

### 9. `src/test/brief202.test.tsx`

§4: the row is now a two-line row; the label keeps its be1-delete class and wording in a <b>.

Old:

```ts
    expect(src('src/components/business/editor/BusinessEditSettings.tsx')).toContain('<span className="ep-row-value be1-delete">Delete business</span>');
```

New:

```ts
    expect(src('src/components/business/editor/BusinessEditSettings.tsx')).toContain('<b className="be1-delete">Delete business</b>');
```

### 10. `src/test/brief202.test.tsx`

Rename: §4 changes the title.

Old:

```ts
  it('the dialog keeps its title, description and confirm button', () => {
```

New:

```ts
  it('the dialog names the business in its title and keeps its description and confirm button', () => {
```

### 11. `src/test/brief202.test.tsx`

§4: the confirm's title names the business.

Old:

```ts
    expect(text).toContain('<AlertDialogTitle style={TITLE}>Delete business profile?</AlertDialogTitle>');
```

New:

```ts
    expect(text).toContain('<AlertDialogTitle style={TITLE_STYLE}>Delete {businessName}?</AlertDialogTitle>');
```

### 12. `src/test/be1BusinessEditSettings.test.tsx`

§4: the name is now in the title as well as the description, so the pattern matched two elements; narrowed to the description.

Old:

```ts
    expect(within(dialog).getByText(/Sample business/)).toBeInTheDocument(); expect(within(dialog).getByRole('button', { name: 'Delete business' })).toBeInTheDocument();
```

New:

```ts
    expect(within(dialog).getByText(/This removes Sample business/)).toBeInTheDocument(); expect(within(dialog).getByRole('button', { name: 'Delete business' })).toBeInTheDocument();
```

## How they are applied

`python3 .lovable/reviews/brief204/apply-test-edits.py` — it stops if any old text is not found exactly once. The resulting diff is saved as `proposed-test-edits.diff`.
