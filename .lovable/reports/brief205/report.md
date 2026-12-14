# Brief 205 — Command centre status tiles: say what is wrong

## What changed
- `src/features/admin/pages/cc3Rules.ts`: `ccEchoFigure(latest)` (passing/total; null when there are no checks) and `ccPushFigure(watchdog, healthy)` (queued/eligible for the last hour when `notifications_60m_push_eligible > 0`, clamped at zero; `OK` when healthy with nothing eligible; otherwise null).
- `src/features/admin/pages/DashboardPage.tsx`: the Echo and Push cells read those two; `ccCellFigure` lets the word `OK` through (it previously required a digit, so a healthy Push tile printed a dash whenever the grid was showing).
- Tones, every other tile, the Health page, `healthChips.ts` and the server are untouched. No SQL, no migrations.

## Decisions to overrule if wanted
- Echo with no checks at all prints a dash (it printed "0" before); "0/0" seemed worse. Tone stays idle.
- Push prints queued/eligible whenever anything was eligible in the last hour, healthy included (e.g. "59/59").
- `ccCellFigure` now accepts `OK`, which the brief's "OK as today" needs in order to show.

## Tests
New: `src/test/brief205.test.tsx` (8): Echo 3/4, Echo 4/4, Echo rule; Push 57/59, 59/59 healthy, OK, dash, Push rule.
No existing test was edited, renamed or removed.

Related: `bunx vitest run <45 admin-related files> --maxWorkers=2` — 812/812.
Whole suite: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| 1 | 3,471 | 290 | 0 |
| 2 | 3,611 | 290 | 0 |
| 3 | 3,713 | 290 | 0 |
| 4 | 3,861 | 290 | 0 |
| Total | 14,656 | 1,160 | 0 |

Baseline 14,648 / 1,159 → 14,656 / 1,160: +8 tests, +1 file, all `brief205.test.tsx`. By name: 8 added, 0 gone (`reconciliation.json`).
Typecheck: 0 errors.

## Not checked
The tiles against live Echo and Push readings in the signed-in admin page.
