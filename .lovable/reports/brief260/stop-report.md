# Brief 260 — stopped verification

Brief 260 is saved but not complete. The replacement mock was read; Ben ruled the written requirements win any remaining differences. No application or test edits were made after the focused test failed.

## Stop errors

`src/test/brief259.test.tsx:277:81` — `hides both tab rows for an empty own collection and orders ghosts by rank`:

> AssertionError: expected [ 1, 10, 100, 11, 12, 13, 14, …(93) ] to deeply equal [ Array(100) ]

Expected ranks 1 through 100. Received alphabetical course-name order. The empty-state ghost list still inherits the initial A–Z sort; Brief 260 explicitly requires rank order for the empty own view. The assertion is correct and was not changed.

`src/features/top100-collection/Top100CollectionPage.tsx:284:71`:

> error Empty block statement no-empty

This is the new route-chrome restoration catch. Lint: one error / 21 warnings. No correction made after the test stop.

## Saved changes

- `src/features/top100-collection/Top100CollectionPage.tsx`: independent Collected/All view, mixed grids and Recent remainder, single fullscreen chrome owner with previous-value restoration.
- `src/features/top100-collection/top100Collection.css`: signed-off header/holder/avatar sizes and text-only tabs.
- `src/test/brief259.test.tsx`: eight tests appended; no existing assertion renamed, deleted or rewritten. `brief259Entry.test.tsx` unchanged.
- `roadmap.md` and this report: stopped status.

## Checks and counts

Focused command: `bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx --maxWorkers=2`.

Result: 35 passed / one failed across two files (brief259 28 cases, brief259Entry eight). Database guard: zero requests / zero realtime connections.

Full-suite baseline: **16,916 tests / 1,252 files**. Expected new inventory: **16,924 / 1,252**, exactly eight added tests in an existing file; no source-folder or test-file additions. The full suite was not run after the stop, so this is an expected inventory, not a verified passing total.

Added tests:

- `hides collection tabs for visitors`
- `hides both tab rows for an empty own collection and orders ghosts by rank`
- `defaults to Collected with no ghosts or Still to collect section`
- `All 100 Top ranked interleaves all one hundred cells in rank order`
- `All A–Z alphabetises collected and ghosts together ignoring leading The`
- `All Recent shows collected years then Not yet collected ordered by rank`
- `keeps sort independent of tabs and resets both choices on reopening`
- `bleeds paper through the notch and restores the previous class shield and backgrounds`

Latest platform typecheck: build OK, 27 December 2026 at 19:34:09 UTC, following the final application/test edits.

Lint command: `bunx eslint src/features/top100-collection/Top100CollectionPage.tsx src/test/brief259.test.tsx`. CSS is not covered by ESLint.

Requested browser screenshots were not captured in this stopped run. Live authenticated reads, seen writes and physical-device notch/status-bar appearance remain unverified. No SQL, migrations, deployments, file deletions or KNOWN guard additions occurred.
