# Brief 210 — DP World standings read from the rankings page

Command, once per quarter: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`
Baseline: 14,945 checks in 1,175 files, 0 failing (Brief 209 final).

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,544 | 294 | 0 |
| 2 | 3,718 | 294 | 0 |
| 3 | 3,813 | 294 | 0 |
| 4 | 3,902 | 294 | 0 |
| Total | 14,977 | 1,176 | 0 |

Reconciliation: +32 checks, +1 file, all `src/test/brief210.test.ts`. Nothing
deleted, renamed or rewritten. No existing check asserted the old address, so
the predicted failures did not occur and no stop file was needed.

## §1 What changed (supabase/functions/scrape-tour-rankings)

- `rankingsPage.ts` (new, pure): the address, our agent string with Accept
  text/html, the one fetch, the `__NEXT_DATA__` extraction with three distinct
  failure messages, the season guard, the MainGroup lookup, and the row
  mapping moved verbatim out of index.ts so it can be checked.
- `index.ts`: uses those; the /api/sportdata address is gone; header rewritten.
  Matching, the 50-row floor, delete-and-insert and the §13 previous-season
  refresh are unchanged.
- `failureAlert.ts` (new): see §2.

## §2 Fail loudly — PARTLY OPEN, needs Ben

- A failed run (and a failed previous-season refresh) now writes one row to
  the existing `admin_notifications` table: type `tour_rankings_failed`,
  audience full, link /admin-v2/health, at most one per tour and season in 20
  hours. Same channel and shape as the vault-delete alert. No new table.
- Finding: no screen in the app's code reads `admin_notifications`. So this
  row, like the vault-delete alert before it, is recorded but I cannot show
  that the Command centre displays it.
- What the Command centre does read for this job: Health → Jobs
  (`get_admin_health_jobs`) and Content → Tour data "Season rankings", which
  turns bad when `rankings.last_update` is over two days old. Both are decided
  inside database functions I cannot read. Unknown: whether Jobs marks a run
  failed when the function answers 500, and whether last_update is per tour.
- Making it visible needs either a change to one of those database functions
  (Ben's SQL) or a new admin read, which the Health rule forbids from a table.
  Not built; waiting for a ruling.

## §4 After deploy (16 Dec 2026)

- No year, 15:12:50 UTC: 2027, 128 rows, main group 405, matched 121 of 128
  (before: 121 of 128). Top three Puig 718.2, Sale 530.15, von Dellingshausen
  511.4. That run's §13 check also refreshed 2026 (221 rows).
- {"year":2026}, 15:13:01 UTC: 221 rows, main group 388, matched 207 of 221
  (before: 207 of 221). McIlroy 5,044.86 (13 events, 1 win), Chacarra 4,919.79
  (31, 3), Hatton 3,996.53 (13, 1). 2025 not fetched (no stored rows).
- Overview in a real browser, signed out, DP World chip: "DP WORLD TOUR · 2027
  SEASON", "RACE TO DUBAI LEADER David Puig, After 4 events", board Puig, Sale,
  von Dellingshausen. "Chacarra" 0 times on the page; "Final standings
  pending" 0 times.
- Not settled in my capture: the World rankings block's Race to Dubai tab
  (rows had not drawn when read).

## Left alone

- Health job description still says "from the DP World Tour's own feed".
