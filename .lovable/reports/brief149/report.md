# Brief 149 — PGA season in review counts only official events

## Changes
- `src/features/tourhub/components/overview-v3/seasonRecapRules.ts`: new exported `pgaOfficialEvents<T extends { points: number | null }>(events)`. It keeps events with `Number(points) > 0`, and returns every event unchanged when none has points.
- `src/features/tourhub/components/overview-v3/useSeasonRecap.ts`, `fetchSeasonRecap`: for `tour === 'pga'`, `seasonWinnerFacts` (and so the most-wins lookup) gets `pgaOfficialEvents(events)`. Other tours pass all events. `pgaPointsAnchor` and `pgaCupDecider` still read all events. The photo, Next up, champion card and table are unchanged.
- New `src/test/seasonRecapPgaOfficial149.test.ts` (4 tests: a–d as briefed).

No SQL, no migration, no feed_config or get_suggested_feed_v3 change, no guard list change. No existing test was edited.

## Related run
`vitest related` over the two sources and the new test: 520/520 passed, 33 files (`related.json`).

## Shards (foreground, each JSON committed before the next)
| Shard | Passed | Files |
|---|---|---|
| 1/4 | 3,183 | 276 |
| 2/4 | 3,234 | 276 |
| 3/4 | 3,333 | 276 |
| 4/4 | 3,517 | 274 |
| Total | 13,267 | 1,102 |

## Totals
The brief's baseline of 13,261 / 1,100 is Brief 148's. Since then, the approved course-matching fix (D) added `courseMatchingNonVenue.test.ts`, giving 13,263 / 1,101. A file-by-file diff against the Brief 148 shard JSONs shows only two differences:
- `src/test/courseMatchingNonVenue.test.ts`: +2 tests / +1 file (course-matching work)
- `src/test/seasonRecapPgaOfficial149.test.ts`: +4 tests / +1 file (this brief)

13,261 / 1,100 → 13,267 / 1,102, fully reconciled. No failures.
