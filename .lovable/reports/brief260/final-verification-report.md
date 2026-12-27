# Brief 260 — final verification

Brief 260 passes the requested verification after Ben’s R1/R2 ruling. The prior stop report is retained as history, not current status.

## Approved corrections

Commit `ab088dc986` changed application code only in `src/features/top100-collection/Top100CollectionPage.tsx`:

- R1: with nothing collected, the hidden sort’s A–Z default cannot affect the ghost grid; it is always rank ordered 1→100. The test at `src/test/brief259.test.tsx:277` stayed unchanged.
- R2: the best-effort `applyRouteChrome` restore remains in its try/catch; the catch now contains a short explanatory comment. No behaviour change.

No other application or test changes followed these corrections.

## Checks

- Focused command: `bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx --maxWorkers=2` — **36 passed / 36**, two files.
- Full-suite command: `bunx vitest run --maxWorkers=2` — **16,924 passed / 16,924**, **1,252 passed / 1,252 files**, zero failures. Start: 27 December 2026, 20:32:13 UTC. Duration: 611.27s. Log: `/tmp/brief260-full.log`.
- Database test guard: 1,861 refused database requests and one refused realtime connection across 139 test files; tests did not reach the database.
- Changed-file lint: `bunx eslint src/features/top100-collection/Top100CollectionPage.tsx src/test/brief259.test.tsx` — zero errors / 21 warnings. CSS is not covered by ESLint.
- Last verified platform typecheck following the application correction: **build OK**, 20:28:24 UTC. The temporary build-errors log is no longer present at report time; no application/test edits occurred since that verified check.

## Count reconciliation

| Inventory | Before (Brief 259B) | Change | After |
|---|---:|---:|---:|
| Tests | 16,916 | +8 | 16,924 |
| Test files | 1,252 | 0 | 1,252 |
| Failures | 0 | 0 | 0 |

Exactly eight tests were appended to the existing `src/test/brief259.test.tsx`:

1. `hides collection tabs for visitors`
2. `hides both tab rows for an empty own collection and orders ghosts by rank`
3. `defaults to Collected with no ghosts or Still to collect section`
4. `All 100 Top ranked interleaves all one hundred cells in rank order`
5. `All A–Z alphabetises collected and ghosts together ignoring leading The`
6. `All Recent shows collected years then Not yet collected ordered by rank`
7. `keeps sort independent of tabs and resets both choices on reopening`
8. `bleeds paper through the notch and restores the previous class shield and backgrounds`

No existing test was deleted, renamed or rewritten. No new test file or generated guard case was added. R1/R2 changed no test.

## Browser evidence and screenshots

The real collection component ran in the local browser with mocked collection RPC responses and fixture courses/logos. Checked title 36px/700/line-height 36px/tracking -1.44px; holder margin 12px/gap 9px; avatar 26px; paper html/body, fullscreen class and transparent shield. Checked Collected default A–Z without ghosts; All 100 rank mixing; All Recent’s Not yet collected join; empty own rank order 1→100 with no tablist; paper to the top on both main and title pages.

Six captures plus a contact sheet are saved in Files, in the existing Brief 260 collection screenshots collection:

- `brief260-screenshots/01-header-paper-top.png`
- `brief260-screenshots/02-collected-az.png`
- `brief260-screenshots/03-all-ranked-mixed.png`
- `brief260-screenshots/04-all-recent-join.png`
- `brief260-screenshots/05-page-paper-top.png`
- `brief260-screenshots/06-title-page-paper-top.png`
- `brief260-screenshots/contact.png`

These are browser-fixture screenshots, not evidence of live authenticated collection reads or seen-marking. Physical-device notch/status-bar appearance remains unverified. Fixture content is synthetic.

No SQL, migrations, deployments or file deletions occurred.
