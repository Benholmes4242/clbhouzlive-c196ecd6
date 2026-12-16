# Country sheet, admin label and deploy: report (16 Dec 2026)

Command: `bunx vitest run --shard=<1-4>/4 --maxWorkers=2 --reporter=json`, each quarter's JSON committed before the next started.

| Quarter | Checks | Failing | Files |
|---|---|---|---|
| 1 | 3,515 | 0 | 292 |
| 2 | 3,628 | 0 | 292 |
| 3 | 3,736 | 0 | 292 |
| 4 | 3,891 | 0 | 292 |
| Total | 14,770 | 0 | 1,168 |

Baseline 14,768 / 1,168. Delta +2 / 0, both new checks in `src/test/egNoArrangementWording.test.tsx`; one check renamed with its assertions updated; none deleted. Names and assertions are in `reconciliation.json`.

- Sheet: body names wrap in full in the first sign-in country sheet; the apps line is dropped there and kept on the full-page list. 375px renders in `375px/`.
- Admin: England Golf reads LIVE; the five recorded bodies stay IN CONVERSATION; every other body stays blank.
- Deploy: `notify-handicap-waitlist` deployed.
