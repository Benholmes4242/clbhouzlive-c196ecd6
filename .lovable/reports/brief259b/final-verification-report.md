# Brief 259B — final verification

Brief 259B passes final verification. The earlier stop is resolved; no application or test changes were needed after the restarted full suite.

## Full-suite result and count reconciliation

Command: `bunx vitest run --maxWorkers=2`.

- Before: **16,908 tests / 1,252 files / zero failures** (Brief 259 final verification).
- After: **16,916 tests / 1,252 files / zero failures**.
- Started 27 December 2026 at **18:33:59 UTC**; duration **632.51 seconds**.
- All **1,252 test files passed**.
- Database guard refused **1,861 database requests and one realtime connection across 139 test files**. Tests did not reach the live database.
- Delta: **eight added cases in the existing src/test/brief259.test.tsx**. No new test file or source folder, and no extra generated guard case.

The eight added test names are:

- `keeps count animation classes separate from progress-bar ticks after landing`
- `pins the logo sheet and dim outside the scroller that holds header and grid`
- `pins the intro outside the scroller`
- `starts spotlight on Recent at scrollTop zero and releases the sort choice after landing`
- `retains A–Z as the default without new ids`
- `uses the fixed display name for title, root, sheet and spotlight instead of list.name`
- `keeps the page non-scrolling and the fade solid paper through 52 percent`
- `a back pop closes only the logo sheet and a second closes the page`

## Existing assertions and type correction

No existing test was deleted, renamed or rewritten for Brief 259B. The original twelve Brief 259 cases and eight entry cases remain unchanged. Seven unsupported `exact: true` options in the newly added tests were replaced with anchored name matches; assertions and test names were retained. The historic stop report records the seven TS2769 errors; they are resolved, not outstanding.

## Other checks

- Last recorded platform typecheck: **build OK**, 27 December 2026, **18:33:15 UTC**, after the matcher correction. That entry is documented in type-fix-verification.md; the temporary platform build log is no longer available at final reporting. No source or test edits followed that check.
- Focused command: `bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx --maxWorkers=2` — **28 tests / two files / zero failures**, both before and after the matcher correction.
- Changed-file lint: **zero errors / 20 warnings**. Command: `bunx eslint src/features/top100-collection/Top100CollectionPage.tsx src/features/top100-collection/collectionRules.ts src/test/brief259.test.tsx`. CSS is not covered by that command.

## Screenshots and browser scope

Six browser captures and the contact sheet are retained in Files under `brief259b-screenshots/`. These use the real component with mocked RPC responses, synthetic member/course names and missing-logo fallbacks, not a signed-in live catalogue.

The prior browser check exercised the fixed GB&I Top 100 title despite a different server name, bottom-pinned sheet after scrolling, browser Back closing sheet before collection, spotlight starting on Recent at scrollTop zero, fly outside the scroller, landed header count 60 with the separate count class, and free A–Z selection after landing. It ran at 1280×1800 and 430×932. The matcher correction only affected tests, so the captures remain applicable; no new browser session was run for this final report.

Screenshots: `01-title-desktop.png`, `02-page-title.png`, `03-sheet-after-scroll.png`, `04-spotlight-count.png`, `05-spotlight-mid-flight.png`, `06-just-landed.png`, plus `contact.png`.

Live authenticated reads and seen-marking remain unverified. No SQL, migrations, deployments or file deletions occurred. This final reporting step changes documentation only.
