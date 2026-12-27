# Brief 259B — stopped verification report

Not complete. The six presentation corrections are saved, but the newest typecheck reports seven errors in the added tests. No code or tests were changed after reading those errors. The full suite was cancelled and produced no final result.

## Surviving error

`src/test/brief259.test.tsx` lines **199, 217, 223, 224, 229, 240, 253**:

```text
error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
```

All seven are my newly added React Testing Library calls, not existing assertions. Proposed correction, not made after the stop: replace the name strings with anchored regular expressions and remove the unsupported `exact` option. Browser Playwright's `exact=True` is valid and is separate from these test calls.

## Files changed

- `src/features/top100-collection/Top100CollectionPage.tsx`: separate count class, inner scroll container, Recent/scroll-zero spotlight start, fixed display name. Existing CollectionSheet push/release history was already present and retained.
- `src/features/top100-collection/top100Collection.css`: fixed root with hidden overflow, inner scroller, solid fade through 52%, renamed count animation and reduced-motion rule.
- `src/features/top100-collection/collectionRules.ts`: GB_I_DISPLAY_NAME constant.
- `src/test/brief259.test.tsx`: eight added correction tests, no existing test renamed, deleted or rewritten.
- `roadmap.md`: verification status.
- This report.

## Counts and checks

Last verified full-suite baseline: **16,908 tests / 1,252 files / zero failures**.
Expected new inventory: **16,916 / 1,252**, exactly eight added tests in an existing file; unverified, not a full-suite result. No new generated source-folder guard case is expected because no source folder was added.

Focused command: `bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx --maxWorkers=2` — **28 passed / 2 files / zero failures**, comprising brief259 20 (12 retained + 8 added) and brief259Entry 8 unchanged. Database guard: zero requests, zero realtime connections.

Full command: `bunx vitest run --maxWorkers=2` — cancelled after the final typecheck error was read; no total claimed.

Changed-source lint command: `bunx eslint src/features/top100-collection/Top100CollectionPage.tsx src/features/top100-collection/collectionRules.ts src/test/brief259.test.tsx` — **0 errors / 20 warnings** (18 literal-string warnings, one existing effect-dependency warning at line 396, one component-export warning at line 483). CSS is not handled by this ESLint command. No before-lint run was made this turn.

## Browser evidence before the stop

Real component rendered in an isolated browser-only fixture, with mocked get_top100_collection / mark_top100_seen responses; no live authenticated reads or writes. Check passed at 1280×1800, then 430×932 for the mobile captures:

- Page title displays GB&I Top 100 with a payload named Britain & Ireland Top 100.
- Scroll halfway down, open an onscreen course, and the sheet stays at the screen bottom outside the scroller.
- Real browser Back closes the sheet only; second Back closes the collection.
- Spotlight opens on Recent at scrollTop zero.
- Fly is outside the scroller during motion.
- After landing, header count is 60, wider than 20px, and uses tp100-count-tick, not tp100-tick.
- A–Z can be selected after landing.

Six fresh captures and a contact sheet are attached separately. Synthetic member/course names and missing-logo fallbacks were used; these are labelled fixture evidence, not live catalogue imagery. Screenshots were inspected. The prescribed solid fade visibly softens the title at its initial position; geometry was not changed beyond the brief. Only browser console noise was the dev hot-reload WebSocket blocked by the local-network check.

No SQL, migrations, deployments or file deletions. No existing tests changed. Full-suite completion waits on authorisation to correct the seven new-test option errors.
