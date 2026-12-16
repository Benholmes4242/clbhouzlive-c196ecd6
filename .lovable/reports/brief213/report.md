# Brief 213 — Season in review: finished seasons only, until halfway to the next season

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json` (s1–s4.json).
Total: **15064 checks in 1180 files, 9 failing**. Baseline (consent expiry run): 15,039 / 1,179, 0 failing.
Added: 25 checks in the new `src/test/brief213.test.tsx` (+1 file). Renamed: none. Deleted: none. The nine failures are listed in `.lovable/reviews/brief213-stop.md`.

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,556 | 295 | 3 |
| 2 | 3,761 | 295 | 0 |
| 3 | 3,838 | 295 | 4 |
| 4 | 3,909 | 295 | 2 |

## Changed
1. `seasonRecapRules.ts`: header restates the rule; `isBetweenSeasons({lastEnd, seasonOver, raceFinal, nextSeasonStart, now})`; `reviewEndsAt`; `isResultsHandoverOver`; 21-day and 1 January branches deleted.
2. `useSeasonRecap.ts`: `nextSeasonStart` and `nextEvent` on the candidate from ONE batched read (stroke/team, not cancelled, end date today or later, season year from the earliest last-season year on).
3. `OverviewHero.tsx`: passes the four inputs; §4 replacement below; the two `seasonOver=` props removed.
4. `OverviewHybridRecap.tsx`, `heroHeadRules.ts`: mid-season mode removed; `data-season-over` removed (nothing read it).
5. `src/locales/en/tourhub.json`: `points.leading`, `points.levelNow`, `points.leads_one`, `points.leads_other` deleted. Grep found them only in the English file and used only by `pointsTitle`.

## §4 finding
The carousel keeps a tour's last result for up to 14 days (RESULTS_CAP_DAYS) when its own few-week window holds no upcoming event, and the fallback only fills tours the carousel lacks. So after the handover the upcoming state would NOT have shown: the stale result stayed. Before this brief the review covered that gap. Changed: when the handover is over, no review shows and the tour's only slides are finished ones, they are replaced by an upcoming slide for the candidate's `nextEvent` (mapped with `mapFallbackTournament`, from the change-2 read).

## Decisions to know
- Midpoint day: an odd number of days puts the exact midpoint at midday UTC (15 Nov to 15 Jan gives 15 Dec 12:00). The brief's checks say false on 15 Dec, so the review ends at the START of that UTC day.
- `overview.recap.leaderLabel.*` and `overview.recap.afterEvents` are now used by nothing. The brief lists only the three `points` keys for deletion, so they are left in the wording files.
- An absent `seasonOver` on a candidate still reads as over (Brief 208's stated default); the live read always sets it.
- DP World's own finale: with 2026 ending 15 Nov and 2027 opening 26 Nov, the midpoint is 20 Nov, so a review would show on 19 Nov only (or 16–19 Nov if the race is marked final).

## Live data, read 16 Dec 2026 18:25 UTC (anon read of sr_tournaments and tour_races)
| Tour | Last finished event (ended) | Season over | Next season's first event (start) | Midpoint | Shows today |
|---|---|---|---|---|---|
| PGA | Hero World Challenge, 2026 (6 Dec) | Yes | The American Express (21 Jan 2027) | 29 Dec 2026 | Season in review, 2026 |
| LPGA | Grant Thornton Invitational, 2026 (13 Dec) | Yes | Hilton Grand Vacations Tournament of Champions (4 Feb 2027) | 8 Jan 2027 | Season in review, 2026 |
| DP World | AfrAsia Bank Mauritius Open, 2027 (13 Dec) | No, 36 events left | none later than 2027 loaded | none | Upcoming: Hero Dubai Desert Classic, 21 Jan 2027 |
| Champions | Charles Schwab Cup Championship, 2026 (15 Nov) | Yes | Sony Championship Hawaii (14 Jan 2027) | 15 Dec 2026 | Upcoming: Sony Championship Hawaii, 14 Jan 2027 |
| Korn Ferry | Korn Ferry Tour Championship, 2026 (11 Oct), race final | Yes | The Bahamas Golf Classic (17 Jan 2027) | 29 Nov 2026 | Upcoming: The Bahamas Golf Classic, 17 Jan 2027 |

Worked out with the same rule from the live rows; not seen in a signed-in browser. PGA's and LPGA's last finished events are unofficial late events (Hero World Challenge, a team event), so their midpoints are measured from those dates.
