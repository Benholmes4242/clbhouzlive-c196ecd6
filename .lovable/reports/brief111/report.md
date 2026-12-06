# Brief 111 — Tour tournament write recovery

## Status and baseline

Implementation and isolated checks complete; all four shards pass (2,942 + 2,990 + 3,120 + 3,153 = **12,205 tests / 1,061 files**, zero failures). Ben requested immediate deployment on 6 December; tournament-live-sync deployed successfully before continuing the remaining shards. Brief 110 was committed and reported at **0992620fa1**, with **12,181 tests / 1,059 files**, all passing. Its committed `after-manifest.json` is copied to `before-manifest.json` here. Expected Brief 111 scope: **12,205 tests / 1,061 files**, with only the two new files below (+24 tests / +2 files). No existing test edits, deletions, renames or rewrites.

## Confirmed cause (before editing)

The December 4 commits were read: `406b3fbfdc`, `87a802027c`, `5e12d44a6a`. Commit `87a802027c` introduced the normal-read branch at original `tournament-live-sync/index.ts:98`:

```typescript
supabase.from('sr_tournaments').upsert(rows, { onConflict: 'id' })
```

These rows contain `id` plus patch fields, but not the required insert fields `sr_id` and `name`. The generated Insert contract requires both. Postgres validates the proposed insert before resolving its conflict; using an existing id does not bypass NOT NULL.

Live logs were checked at 13:05 UTC on 6 December, before the repair. The exact observed error is:

```text
null value in column "sr_id" of relation "sr_tournaments" violates not-null constraint
```

It occurs for each of the three queued tournament ids at 13:01–13:05 UTC and for the batch of three. `cause-live-errors.txt` preserves the evidence. The PostgreSQL NOT NULL SQLSTATE is `23502`; the new stub asserts that behavior for both insert and upsert and also rejects a missing `name`. No SQL was run to reproduce it.

## 1. Update-only patch repair

`writeTournamentPatches` and its queue now live in `tournament-live-sync/tournamentWrites.ts`. Both successful and failed current-row-read paths write each changed patch through `.update(values).eq('id', id)`. Successful reads still diff only written fields; unchanged patches are skipped. Considered/written/skipped/failed counters, aggregate write bookkeeping, queue shape grouping, and `[TournamentWrites]` line format remain intact. The queue still drains once. Feed-final close still reads `failedIds` for its `closeError` decision. A missing row is not inserted by this adapter.

## 2. December 4 writer/upsert audit

Every writer changed in the three commits was examined, including the extracted `playerBatch.ts` and `scorecards.ts`. Required insert fields were read from generated Insert types, preserved in `insert-required-fields.json`. “Complete” below means a complete insert contract, not every optional table column. Feed identities, names, ranks, hole numbers and tee timestamps remain provider inputs; malformed provider records can still fail, but are not partial-patch upserts. No complete upsert changed.

| Writer / source | Table | Conflict key(s) | Required insert fields | Finding / action |
|---|---|---|---|---|
| Live queue, gates, resolver and feed-final close (original index:98) | sr_tournaments | id | sr_id, name | Partial existing-row patches; repaired to update by id in both branches |
| Live player leaderboard / index:1310 | sr_leaderboards | tournament_id,player_id | None without a default | Complete; unchanged |
| Live team leaderboard / same writer | sr_leaderboards | tournament_id,team_id | None without a default | Complete; unchanged |
| Live team membership / index:1105 | sr_team_players | team_id,player_id | team_id,player_id,position_in_team | All supplied; complete; unchanged |
| Course-hole batch / sportradar index:45, callers schedule + summary | sr_course_holes | course_id,hole_number | hole_number | Supplied from feed holes; complete; unchanged |
| Schedule tournament / index:362 | sr_tournaments | sr_id | sr_id,name | Both supplied explicitly; complete; unchanged |
| Schedule course / index:414 | sr_courses | sr_id | sr_id,name | Both supplied explicitly; complete; unchanged |
| Player roster / index:496 | sr_players | sr_id | sr_id | Supplied explicitly; complete; unchanged |
| Global seasons / index:539 | sr_seasons | sr_id | sr_id,tour_id,tour_name,year,name | All supplied; complete; unchanged |
| World ranking batch / index:630 | sr_world_rankings | player_id,ranking_date,ranking_type | rank,ranking_date | Both supplied by ranking builder; complete; unchanged |
| Team membership batch / index:927 | sr_team_players | team_id,player_id | team_id,player_id,position_in_team | All supplied; complete; unchanged |
| Player leaderboard batch / index:945 | sr_leaderboards | tournament_id,player_id | None without a default | Complete; unchanged |
| Team leaderboard batch / same writer | sr_leaderboards | tournament_id,team_id | None without a default | Complete; unchanged |
| Summary / index:996 | sr_tournament_summaries | tournament_id | None without a default | Complete; unchanged |
| Summary course / index:1015 | sr_courses | sr_id | sr_id,name | Both supplied explicitly; complete; unchanged |
| Tee parent batch / index:1186 | sr_tee_times | tournament_id,round_number,pairing_id | round_number,tee_time | Both supplied; complete; unchanged |
| Tee child batch / index:1219 | sr_tee_time_players | tee_time_id,player_id | None without a default | Complete; unchanged |
| Hole statistics / index:1388 | sr_hole_statistics | tournament_id,round_number,hole_number | hole_number | Supplied; nullable round keys retain sequential handling; complete; unchanged |
| Player profile identity / index:1533 | sr_players | sr_id | sr_id | Supplied; complete; unchanged |
| Player biography / index:1556 | sr_player_profiles | player_id | None without a default | Complete; unchanged |
| Season statistics / index:1662 | sr_player_statistics | player_id,season_id | None without a default | Complete; unchanged |
| Hole cards + hole-1 aggregate merge / scorecards:134 | sr_scorecards | tournament_id,player_id,round_number,hole_number | round_number,hole_number | Feed rows contain both; retained hole-1 row spreads the full stored projection before aggregates; complete, not a sparse aggregate patch; unchanged |

Non-upsert writers changed on December 4 were also checked: schedule season update/insert branch, existing/missing team update/insert branches, missing-player creation (all candidates carry sr_id), leaderboard history insert, and stale date-close update. `5e12d44a6a` shares the guarded stale-close `.update(...).in('id', ids).in('status', ...)` across batch/retry; it is already update-only. Its terminal per-row failures now also register named tournament error evidence. No other partial-patch upsert was found.

## 3. Automatic failure visibility

The invocation's existing `sr_sync_log` id is passed to the adapter. Any failed queued write, status resolver update or feed-final close accumulates tournament id, name and the database's exact error message, then immediately sets that existing row to `status: 'error'` with `tournament_write_errors` JSON. Thrown updates are treated identically. Final run summaries, including the no-live early return, retain that error instead of overwriting it with success. The existing write-count metadata and records/completion fields remain. If writing the error log itself fails, that secondary failure is printed; no client can guarantee database persistence during a database outage.

Admin Health's frontend was read: `useHealthLenses.ts` uses `get_admin_health_*` RPCs rather than direct table reads. Its log mapper retains returned details. The brief states that the existing sync view reads sr_sync_log; server RPC definitions and a real signed-in Health readback were not queried under the no-SQL rule, so that server-side consumption is not independently claimed as verified. No Health UI, database function, role, table or column was changed.

## 4. Automatic recovery and scope

The live selection still reads `.in('status', LIVE_POLL_STATUSES)` ordered by last_live_sync, with no last_live_sync cutoff. All three stale rows are inprogress and remain eligible; old timestamps do not exclude them. Active-tour filtering and playing-hour/provider-call gates remain unchanged. Gated events still enqueue local round/status/stamp patches. `getActiveRound` is unchanged; fixtures confirm Hero resolves R4/scheduled and Nedbank R4/leaderboard-live on 6 Dec. Australian Open's final feed takes the unchanged close path, which now saves closed status, complete round state and the existing sole-winner result. Its winner remains conditional on exactly one scored P1 row, as before.

After deployment, the next scheduled runs can recover these events automatically; no manual invocation, backfill or new schedule is needed. Existing already-closed events are not selected for these updates and were not touched. Provider cadence still controls when a fresh final feed is fetched; deployment does not bypass it.

**Deployed successfully on 6 December 2026 at Ben's explicit request. No further deployment of this repair is required.** The deployment tool confirmed tournament-live-sync with submitted source SHA-256 `ca5a5523e18c900b10b21bd4172e9fddc108295049fd1153cc26c5c0039931bf`. This confirms deployment, not all three eventual close-outs. No manual sync invocation or backfill was run; scheduled-run recovery and actual UI/database readback are verified separately where evidence is available. Fixtures are explicitly not live verification.

## 5. Why the hero said Round 1, not Round 2

The stale Hero provider round is 2, while its board is already R1–R3 and `today_round` is 3. `effectiveCurrentRound` (`liveStateRules.ts:55–65`) never raises a lagging provider; line 65 returns min(2, highest 3 + 1) = 2. `overviewRoundState` line 115 passes that round onward. `betweenRounds` line 37 asks whether every round-2 score is absent **through `roundScoreOf`** (line 22), which uses `BoardTable.tsx:188–201`'s `todayFromEntry`. With non-null today labelled round 3, line 200 returns null for a requested round 2 rather than using a historical round-2 column. Thus line 37 returns currentRound - 1 = **1**, and the hero renders its after-round-1 label. This is a second step after the effective-round cap, not a provider value of 1. The same mismatched-round reader leaves low round and scoring average absent; under-par counts still use cumulative scores. The new stale-Hero fixture reproduces exactly that afterRound=1 and lone underPar outcome without changing these frozen helpers.

With correct values: Hero currentRound=4/scheduled yields afterRound=3 and lowRound/scoringAvg/underPar from R3; Nedbank is round 4 live with 24 on-course players; closed Australian Open selects results. Board fixtures are modelled shapes with explicitly synthetic player scores, not falsely labelled live exports.

### Cross-surface rule audit

Rule in user terms: live tournament round, status, winner and freshness must save on every sync so every screen can show the real event state; any tournament-save failure must be visible in the existing run log.

Read and checked (unchanged readers): overview photo (`HybridHero`), board/picks/course (`HeroBoardBand`, `useOverviewRoundState`), full leaderboard (`LeaderboardTab`), tournament page, Clubhouse tour post and its lead (`TourSlot`, `slotLeadRules`), Also this week card/title, overview News, cut-watch line, linked pro live card, player live strip, Tour island and side menu. Full-field readers use effectiveCurrentRound; lightweight readers use the shared useEffectiveRound(s) probes. All remain dependent on fresh tournament provider values and follow the existing round-authority rule. Source excerpts are preserved in `round-consumer-source-audit.txt`. No reader/helper/UI change was needed. Background queue, gated stamp, feed-final, resolver and date-close were checked as above. Database reader definitions were not read or modified; the no-SQL limitation is explicit, not a claim that they were audited.

## Files changed

- supabase/functions/tournament-live-sync/index.ts — adapter wiring, named patch calls, run-error retention, stale-close failure evidence.
- supabase/functions/tournament-live-sync/tournamentWrites.ts — new update-only adapter, queue and existing-run error evidence.
- src/test/tourSyncTournamentWrites.test.ts — 16 new tests.
- src/test/tourSyncOverviewBoards.test.ts — 8 new tests.
- roadmap.md and .lovable/reports/brief111/* — task state, brief, logs, audit, baseline and reconciliation evidence.

No SQL, migrations, feed_config, round_pool_cap, settings, permissions, existing test files or overview rules changed. No app publication.

## Tests and count reconciliation

Every focused file ran on its own with:

```text
bunx vitest run src/test/<file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief111/focused/<stem>.json
```

| File | Before | After | Focused result |
|---|---:|---:|---|
| tourSyncTournamentWrites.test.ts | 0 | 16 | 16/16 |
| tourSyncOverviewBoards.test.ts | 0 | 8 | 8/8 |
| tourSyncBatching.test.ts | 16 | 16 | 16/16 unchanged |
| tourCloseOnlyWhenFinal.test.ts | 6 | 6 | 6/6 unchanged |
| tourPlayoffShortenedEvents.test.tsx | 18 | 18 | 18/18 unchanged |

Focused aggregate: **64/64 in 5 distinct files**. Stub error output deliberately tests failed writes; it is not an unexpected test failure. Full suite passed in four sequential JSON shards, one call each, evidence committed per shard. No existing case was edited, renamed, retired or removed.

## Full-suite reconciliation

| Shard | Files | Tests | Failed |
|---|---|---|---|
| 1 | 266 | 2,942 | 0 |
| 2 | 266 | 2,990 | 0 |
| 3 | 266 | 3,120 | 0 |
| 4 | 263 | 3,153 | 0 |
| **Total** | **1,061** | **12,205** | **0** |

Before (Brief 110, commit 0992620fa1): 12,181 tests / 1,059 files. After: 12,205 / 1,061. Per-file comparison (`full-suite/after-manifest.json` vs `before-manifest.json`): 0 files removed, 0 files with changed counts; added `src/test/tourSyncTournamentWrites.test.ts` (+16) and `src/test/tourSyncOverviewBoards.test.ts` (+8). Delta +24 / +2 fully reconciled. Shard 3's first call hit the 600 s tool wait limit with no result (log retained); its single rerun passed.

## Deployment

tournament-live-sync was deployed on 6 Dec at Ben's request (see deployment.md); no further deploy needed for this code. Not verified: live close-out of the three events, scheduled recovery, UI/database readback. App not published.
