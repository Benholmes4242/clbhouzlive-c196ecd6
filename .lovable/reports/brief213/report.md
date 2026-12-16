# Brief 213 — final report (after rulings)

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json` (s1–s4.json). Earlier run: `before-edits/`.

**15,064 checks in 1,180 files, 0 failing.** Baseline (consent expiry): 15,039 / 1,179, 0 failing.

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,556 | 295 | 0 |
| 2 | 3,761 | 295 | 0 |
| 3 | 3,838 | 295 | 0 |
| 4 | 3,909 | 295 | 0 |

## Reconciliation against 15,039 / 1,179
- Added: 25, all in the new `src/test/brief213.test.tsx` (+1 file). Names in reconciliation.json.
- Renamed: **10** (5 `seasonRecap.test.tsx`, 2 `seasonRecapNextUp.test.tsx`, 3 `brief208.test.tsx`). The earlier stop note said 8; 10 is the true count.
- Deleted: none. Net +25 checks.

Renamed (old → new):
- `brief208.test.tsx`: "§3 a season is over only when its final event has finished 3.2 mid-season the race head uses the leads wording, never the finished one" → "§3 a season is over only when its final event has finished 3.2 the race head has only the finished wording (mid-season wording withdrawn by Brief 213)"
- `brief208.test.tsx`: "§3 a season is over only when its final event has finished 3.2 the wording exists for every tour: a leader label, "After n events" and "leads by"" → "§3 a season is over only when its final event has finished 3.2 the mid-season wording is withdrawn (Brief 213)"
- `brief208.test.tsx`: "§3 a season is over only when its final event has finished 3.2 + 3.3 the card: leader with no trophy or champion styling mid-season; champion only when over" → "§3 a season is over only when its final event has finished 3.3 the card names a champion only; the mid-season leader card is withdrawn (Brief 213)"
- `seasonRecap.test.tsx`: "between-seasons rule exports the constants" → "between-seasons rule exports the constant"
- `seasonRecap.test.tsx`: "between-seasons rule 3+ days after the last event with nothing in 21 days → recap" → "between-seasons rule 3+ days after the final of a finished season, before the midpoint → recap"
- `seasonRecap.test.tsx`: "between-seasons rule a next event within 21 days → no recap" → "between-seasons rule past the midpoint to the next season → no recap"
- `seasonRecap.test.tsx`: "between-seasons rule 1 January with a loaded next event → upcoming; with none → recap stays" → "between-seasons rule past the midpoint → upcoming; with no next season loaded → recap stays"
- `seasonRecap.test.tsx`: "between-seasons rule a next season starting within 21 days of the finale never shows the recap (DP World 2027)" → "between-seasons rule a next season opening 11 days after the finale: the review runs only until the midpoint (DP World 2026)"
- `seasonRecapNextUp.test.tsx`: "Season recap Next up a next event ten days away suppresses a recap even thirty days after the last event" → "Season recap Next up past the midpoint to the next season the recap ends, thirty days after the last event"
- `seasonRecapNextUp.test.tsx`: "Season recap Next up January first hands back to any loaded next event" → "Season recap Next up the midpoint, not January first, hands back to the next season"

## Rulings applied
1. `.lovable/reviews/brief213/proposed-test-edits.diff` amended first (A: the DP World 2026 finale check with the six dated assertions plus the in-season break; B: brief208 3.2 asserts `recap.leaderLabel`, `recap.afterEvents_other` and `heroHead.points.leads_other` undefined), committed, then applied with `patch -p1`; `git diff src/test` was byte-identical to the file.
   Wording deleted: `overview.recap.leaderLabel`, `afterEvents_one`, `afterEvents_other`. Only `src/locales/en/tourhub.json` held them; the other five locale files never had them. Other `leaderLabel` keys untouched.
2. Midpoint day: as built.
3. PGA and LPGA: as built.
4. Removed: `RECAP_NEXT_EVENT_WINDOW_DAYS`, the `seasonYear` and `nextStart` input fields, the ignored extra argument on `pointsTitle`. Nothing reads them.
5. This run.

Not checked: the overview in a signed-in browser.
