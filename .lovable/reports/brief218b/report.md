# Brief 218b: approved title-limit check updates

Status: PASS. The four approved assertion edits and three approved renames were applied exactly as ruled. No application code changed in this ruling.

## Verification

Typecheck: `oj typecheck -b --noEmit` — exit 0.

Focused check run: `npx vitest run src/test/composerTagging.test.tsx src/test/pf3aVideoUi.test.tsx --maxWorkers=2 --reporter=dot` — 25 checks passed across 2 files.

Full-suite command per quarter: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`.

| Quarter | Checks | Files | Failing | Commit |
|---|---:|---:|---:|---|
| 1 | 3,769 | 299 | 0 | `db59ab9e65` |
| 2 | 3,779 | 299 | 0 | `ff112ce4e2` |
| 3 | 3,887 | 299 | 0 | `a3d723e495` |
| 4 | 3,957 | 297 | 0 | `60c4de4a57` |
| **Total** | **15,392** | **1,194** | **0** | |

Each quarter JSON was committed separately before the next quarter started.

## Reconciliation against Brief 218

Baseline: 15,392 checks / 1,194 files / 4 failing. Result: 15,392 checks / 1,194 files / 0 failing.

- Added: **0**.
- Deleted: **0**.
- Renamed: **3**, exactly the approved names below.
- Rewritten in place: **4**, including the three renamed checks.
- The raw by-name comparison has three removals and three additions; the approved rename mapping below reconciles all of them. No other check-name difference exists.

### Renamed checks

1. `src/test/composerTagging.test.tsx`
   - Before: `title blocks a mention pick exceeding eighty plain characters`
   - After: `title blocks a mention pick exceeding the title limit in plain characters`
2. `src/test/composerTagging.test.tsx`
   - Before: `title truncates ordinary text to eighty plain characters`
   - After: `title truncates ordinary text to the title limit in plain characters`
3. `src/test/pf3aVideoUi.test.tsx`
   - Before: `title enforces 80 characters and updates the counter`
   - After: `title enforces 200 characters and updates the counter`

### Rewritten checks and assertions

1. `src/test/composerTagging.test.tsx` — `typing @th and picking a member retains markup, plain title and plain counter`
   - `expect(titleProps()).toMatchObject({ currentUserId: 'me', maxLength: 80 });` → `expect(titleProps()).toMatchObject({ currentUserId: 'me', maxLength: 200 });`
   - `expect(screen.getByText('23/80')).toBeInTheDocument();` → `expect(screen.getByText('23/200')).toBeInTheDocument();`
   - Why: the approved title limit and counter denominator are now 200.
2. `src/test/composerTagging.test.tsx` — `title blocks a mention pick exceeding the title limit in plain characters` (renamed as above)
   - `expect(screen.getByTestId('plain').textContent).toBe(`${'a'.repeat(70)} @th`);` → `expect(screen.getByTestId('plain').textContent).toBe(`${'a'.repeat(190)} @th`);`
   - The setup and mention input moved from 70 to 190 repeated characters under the same approved edit.
   - Why: the mention-overflow boundary must sit immediately below the new 200-character limit.
3. `src/test/composerTagging.test.tsx` — `title truncates ordinary text to the title limit in plain characters` (renamed as above)
   - `expect(screen.getByTestId('plain').textContent).toBe('a'.repeat(80));` → `expect(screen.getByTestId('plain').textContent).toBe('a'.repeat(200));`
   - The typed input changed from 90 to 210 repeated characters under the same approved edit.
   - Why: ordinary input must truncate at the new limit.
4. `src/test/pf3aVideoUi.test.tsx` — `title enforces 200 characters and updates the counter` (renamed as above)
   - `expect(title).toHaveAttribute('maxlength', '80');` → `expect(title).toHaveAttribute('maxlength', '200');`
   - `expect(title).toHaveValue('a'.repeat(80));` → `expect(title).toHaveValue('a'.repeat(200));`
   - The typed input changed from 90 to 210 repeated characters under the same approved edit.
   - Why: the rendered field and its value must enforce the new limit.

## Files changed

Application and check files changed by this ruling, excluding report artifacts:

- `src/test/composerTagging.test.tsx`
- `src/test/pf3aVideoUi.test.tsx`

No other existing check file and no application source file changed. The approved diff was applied with `patch -p1`; only the three explicitly approved names were then changed.

## Report artifacts

- `.lovable/reports/brief218b/s1.json`
- `.lovable/reports/brief218b/s2.json`
- `.lovable/reports/brief218b/s3.json`
- `.lovable/reports/brief218b/s4.json`
- `.lovable/reports/brief218b/reconciliation.json`
- `.lovable/reports/brief218b/report.md`

Nothing was deployed and nothing was run against the database.
