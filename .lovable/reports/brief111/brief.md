BRIEF 111 — Tour sync: tournament rows stopped saving on 4 Dec (wrong round on the overview)

Start only after Brief 110 is committed and reported. There is no SQL in this brief, and no migration. Do not write or run any. Do not touch feed_config.

WHAT BEN SEES
On the final day of three live events, the tour overview hero reads "Round 1 complete" and the tile row shows only "Under par". It should be showing the true state with Low round · Scoring avg · Under par.

WHAT THE DATA SHOWS (Ben's read-only query, 6 Dec 12:50 UTC)
- Leaderboard rows are fresh. sr_leaderboards updated_at runs to 12:50 today, and the round_1–round_4 columns are filled correctly (Hero World Challenge: R1–R3 complete with R4 not started; Nedbank: R4 in progress for 24 players).
- Tournament rows are stale. sr_tournaments.last_live_sync is 2026-12-04 15:52 for all three in-progress events, so current_round and current_round_status are frozen at that moment (Hero 2/scheduled, Nedbank 2/live, Australian Open 3/scheduled).
- The overview takes the lower of the provider round and the board's evidence (effectiveCurrentRound), so a frozen current_round drags every hero back to an early round. The between-rounds Low round and Scoring avg cells are then computed for a round that doesn't match the board, and they drop out.

THE CAUSE (traced in code; confirm it)
Commit 87a80202 ("Batch and diff remaining Tour sync writers", 4 Dec 15:41 UTC) routed every sr_tournaments write in supabase/functions/tournament-live-sync/index.ts through writeTournamentPatches. In the normal path, that function writes with supabase.from('sr_tournaments').upsert(rows, { onConflict: 'id' }), where each row is a partial patch, for example { id, last_live_sync, current_round, current_round_status }.
- sr_tournaments requires name and sr_id on insert (NOT NULL).
- Postgres checks NOT NULL on the proposed insert row before ON CONFLICT is resolved, so every partial upsert fails with a not-null violation and nothing is written.
- That matches last_live_sync stopping minutes after the deploy.
- The same function is used for:
  - the queued patches (gated stamp at ~line 460, normal live stamp at ~line 759);
  - the feed-final close at ~line 644, which sets status 'closed', winner_id and current_round_status 'complete'.
- So events finishing today will not close, will get no winner, and the round-robin order (which reads last_live_sync) stops advancing.

1. FIX THE WRITE
- In writeTournamentPatches, never upsert a partial tournament row. Write each changed patch with supabase.from('sr_tournaments').update(values).eq('id', id), in both branches (with and without the current-row read).
- Keep the row-diff behaviour: unchanged rows are skipped and counted, and the considered/written/skipped/failed totals and the [TournamentWrites] log line are unchanged.
- There are only a handful of live tournaments per run, so per-row updates are fine.
- A failed update adds the id to failedIds exactly as today, so the close path still reports closeError correctly.

2. CHECK EVERY OTHER BATCHED WRITER FROM 4 DEC
- Go through every writer changed in commits 406b3fbf, 87a80202 and 5e12d44a, across tournament-live-sync and sportradar-sync.
- For each upsert, check that the rows always carry every NOT NULL column the table requires on insert (use src/integrations/supabase/types.ts Insert types).
- List each upsert in the report with its table and conflict keys, and say whether its rows are complete inserts or partial patches.
- Fix any other partial-patch upsert the same way: use an update where the row must already exist.
- Do not change any upsert whose rows are complete.

3. MAKE A FAILED WRITE LOUD, AUTOMATICALLY
- After tournamentPatches.flush() and after any feed-final close, if any tournament write failed, record it on the run's existing sr_sync_log row (status 'error'; the error text names the tournaments and the database error message).
- The Admin Health sync view already reads sr_sync_log. A silent failure like this one must show there on the next run, with no admin action. Do not add a table or column.

4. RECOVERY IS AUTOMATIC
- Do not backfill by hand. Once the fixed function is deployed, its next scheduled run writes the current round, status and last_live_sync for every in-progress event. Any event the feed reports as final closes with its winner on that run. Confirm in the report that the in-progress selection still picks up these three events, so they recover on the next run without any manual step.

5. CHECK THE OVERVIEW AGAINST TODAY'S REAL BOARDS (no app change expected)
- Add fixtures modelled on the three boards above. Give them the provider values the fixed sync will write:
  - Hero: R1–R3 filled, R4 empty, current_round 4 scheduled;
  - Nedbank: R4 in progress, current_round 4 live;
  - Australian Open: final.
- Assert:
  - Hero reads after round 3, with Low round, Scoring avg and Under par tiles for round 3;
  - Nedbank reads round 4 live;
  - the Australian Open reads final.
- Also explain in the report exactly why the hero printed "Round 1" (rather than "Round 2") from the stale values, naming the function and line.
- If the overview does not read correctly with correct provider values, STOP AND REPORT. Do not change liveStateRules or effectiveCurrentRound under this brief; that helper has many consumers.

6. TESTS
- Add a focused test file for the sync write path, src/test/tourSyncTournamentWrites.test.ts (or the nearest existing edge-function test pattern). Cover:
  - a stub client that rejects an upsert/insert missing name or sr_id, the way Postgres does;
  - queued live patches, gated stamps and the feed-final close all reaching sr_tournaments through update by id;
  - unchanged rows skipped;
  - a failed update landing in failedIds and in the sync log error.
- Add the overview fixtures from section 5.
- No existing test edits are authorised. If one fails, STOP AND REPORT with the exact error and your proposed change.
- Run the new and changed files on their own. Then run the full suite in four sequential JSON shards, one call per shard, committing evidence per shard. The baseline is the Brief 110 after-total; state which commit it comes from. Reconcile every file by name.

7. REPORT
.lovable/reports/brief111/report.md should include:
- the confirmed cause, with the failing statement and the exact Postgres error it produces;
- the upsert audit table from section 2;
- the files changed;
- the "Round 1" explanation;
- counts reconciled per file.

Post the summary with the report commit hash. Say clearly that the edge function needs deploying for the fix to take effect.
