# Brief 148 — PGA season in review: FedExCup champion and points table

## Changes per file
- `seasonRecapRules.ts`: exported `RecapSeasonEvent`, `pgaPointsAnchor` (latest end among events with points > 0 → TOUR Championship end → finalEnd) and `pgaCupDecider` (TOUR Championship with a winnerId, else null). Header FRESH STANDINGS ONLY paragraph now says pga compares against `pgaPointsAnchor`, and the pga champion is the decider's winner.
- `useSeasonRecap.ts`: season events select `'id, winner_id, end_date, name, points'`; `anchor = tour === 'pga' ? pgaPointsAnchor(...) : finalEnd` is passed to `freshStandings`; `finalEnd` still feeds `ageAt`. pga only: decider's winner read from `sr_players` by `sr_id` (`full_name`) → `champion`. `SeasonRecapData.champion?: { name } | null`, null for other tours or when not found. `freshPgaStandings`/`freshStandings` unchanged.
- `OverviewHybridRecap.tsx`: `const winner = tour === 'pga' ? (data?.champion ?? null) : data?.standings?.[0];` Card markup unchanged.

No existing test edited. No SQL, migrations, RPC, data, `feed_config` or `get_suggested_feed_v3` change. buttonBaseClassGuard untouched.

## New tests — `src/test/seasonRecapPga148.test.tsx` (8)
(a) RSM 2026-11-23 + pointless Hero → 2026-11-23; (b) TOUR Championship fallback; (c) finalEnd; (d) decider with/without winner/absent; (e) fresh against 2026-11-23, null against 2026-12-06 with 2026-12-04 update; (f) three renders: pga champion Player A not Player B, pga null → THE 2026 SEASON, euro → standings[0].

## Related run
`vitest related` over the three sources: 516/516 passed, 32 files (`related.json`).

## Shards (foreground, each JSON committed before the next)
| Shard | Tests | Commit |
|---|---|---|
| 1/4 | 3,170 | `fb8527a285` |
| 2/4 | 3,235 | `1be0a19d35` |
| 3/4 | 3,329 | `bd6495e154` |
| 4/4 | 3,527 | `9830e18854` |

## Totals
Baseline Brief 147: 13,253 / 1,099. Now 13,261 / 1,100. File-by-file diff of shard JSONs: only `seasonRecapPga148.test.tsx` +8 / +1 file.

## Screenshots — NOT captured
The Tour overview needs a signed-in session and automated browsers must not mint guests, so the PGA recap at 390 and 320 still needs capturing on a device. Live data not checked by me: whether the 2026 TOUR Championship row has a `winner_id` and matching `sr_players` row (if not, the card falls back to the winners sentence while the table still shows).
