# Brief 211 — a stale tour on the Command centre and the Tour data row

Command, once per quarter: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`
Baseline: 14,977 checks in 1,176 files, 0 failing (Brief 210 final).

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,562 | 295 | 0 |
| 2 | 3,727 | 295 | 29 |
| 3 | 3,809 | 295 | 0 |
| 4 | 3,897 | 292 | 0 |
| Total | 14,995 | 1,177 | 29 |

Reconciliation: +18 checks, +1 file, all `src/test/brief211.test.tsx`. Nothing
deleted, renamed or rewritten. The 29 failing are all in
`src/test/adminCommandCentreV3.test.tsx`, one message each: `expected "spy" to
be called 2 times, but got 3 times`. STOPPED: see
`.lovable/reviews/brief211-stop.md` and `brief211/proposed-test-edits.diff`.

## Built

- `tourDataDisplay.ts`: `rankingsFreshness` and `staleToursLine`, reading the
  server's freshness list and stale_tours only.
- `DashboardPage.tsx` StatusLine: a Tours cell after Errors from the shared
  feeds query; bad tone (the existing red) when a tour is stale; idle while
  loading; absent on 42501; links to /admin-v2/content?section=tour.
- `TourDataSection.tsx`: Season rankings is bad when stale_tours >= 1 and its
  sub line names the tour; otherwise as before. champ already read "Champions".

## To know

- The status cells only appear when something needs attention (existing
  behaviour). With four fresh tours and all else normal, the Command centre
  reads "All systems normal" and no cell, Tours included, is drawn.
- Seven cells in the existing six-column grid: Tours wraps alone onto a second
  row, as §1.4 allows. Measured in a real browser at 320 and 390 wide with the
  page's own stylesheet: no overflow, each cell 46px / 58px wide.
- A feeds read that fails for any other reason shows the Tours cell with a
  dash in the same "unavailable" tone the Errors cell uses, and counts.
- If the server sends no freshness list, the cell is not drawn.
- Live Command centre not checked: it needs a full-admin sign-in.
- §3: `liv-appearances.md`. `scripts/scrape-r2d-rankings.cjs` is not in the
  project; only a comment in scrape-season-rankings names it.
