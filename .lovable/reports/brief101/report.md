# Brief 101 — isolated rules checkpoint; production integration held

## Status

The unaffected pure rules are implemented and tested. **Brief 101 is not complete.** No production entrypoint, scorecard writer, app read, realtime subscription, SQL, migration, schema, conflict key, feed_config, round_pool_cap or existing test has changed. The new helper is not imported by a production entrypoint, so this checkpoint changes no live write behavior.

Brief 100's voice stop was resolved by the 4 Dec 14:24 UTC ruling; all existing focused files are green, but its report has no accepted full-suite after-total. Accordingly the Brief 101 baseline remains **11,790 tests / 1,047 files**, as directed, not an assumed Brief 100 acceptance.

## Required rulings

1. **Timestamp equality vs write reduction.** Brief §2 says to compare “exactly the columns being written” and skip identical rows; §3 says “same rows ... with the same values.” `tournament-live-sync/index.ts:1139,1239` generates fresh `thru_updated_at` for every positive-thru row, while `:550,661` generates fresh `last_live_sync`. Literal equality therefore considers these rows changed every pass. Preserving all timestamp writes is incompatible with skipping these otherwise unchanged rows. The question asks whether to stamp only changed content or preserve every current timestamp write. Production timestamp handling is held; no timestamp exclusion has been silently introduced.

2. **One table batch vs two conflict keys.** Brief §1 requests “one call per table per tournament per sync” while preserving “the same key used today.” Team rows use `tournament_id,team_id` and individual rows use `tournament_id,player_id` (`sportradar-sync/index.ts:846,923`, `tournament-live-sync/index.ts:1150,1250`). One upsert call cannot supply both conflict keys. The question asks whether separate player/team batches are allowed, each chunked at 500. Neither key has changed.

3. **One current-row select vs complete populations.** Brief §2 requires “one select per table per tournament”; Supabase defaults to a 1,000-row response limit. Scorecards can exceed that population, and missing stored rows would be misclassified as new/changed. The question asks whether paginated complete reads are allowed. No truncating reader has been implemented.

The unambiguous pure work was completed rather than treating these conflicts as a stop on unrelated code. Subsequent rulings approved points 2 and 3: separate player/team batches with unchanged keys, source order and 500-row chunks; complete reads with .range in 1,000-row pages ordered by conflict-key columns until a short page, with any page failure disabling diff for that table/tournament on the pass and logging the failure. Moving rowDiff.ts to _shared before both functions import it is also approved. These paths are not integrated yet. **Only the timestamp question remains unanswered**: that card received the unrelated Brief 100 voice ruling, not approval to change timestamps.

## Implemented paths

- `supabase/functions/sportradar-sync/rowDiff.ts`: stable JSON serialization; comparison of only each incoming row's written columns against matching conflict identity; unchanged-row filtering; fixed 500-row chunking; ordered deduplication of missing player identities; injected create-before-write barrier.
- `src/test/tourSyncBatching.test.ts`: nine new pure checks. No mocks, deleted tests, renamed tests or rewritten existing assertions.
- `roadmap.md`: only added/updated Brief 101 entries; unrelated checkboxes unchanged.

The module header records deployment ownership: if both functions consume this helper, move it to `_shared` before that cross-function import; sibling-function imports do not deploy. Root AGENTS.md is unchanged (13 bytes of budget remain).

## Tests and count reconciliation

Command:

```text
bunx vitest run src/test/tourSyncBatching.test.ts --maxWorkers=2 --reporter=json --outputFile=/tmp/tourSyncBatching101.json > /tmp/tourSyncBatching101.log 2>&1
```

Result: **9/9 passing, exit 0, JSON success true**, zero matches for `Unhandled`, `Vitest caught`, `export is defined`. Preserved evidence: `focused.json`, `focused.log`, `focused.exit` in this report directory.

| New test | Concrete rule |
| --- | --- |
| skips an unchanged row | unchanged -4 score row produces no write candidates |
| writes a row when one written column changes | -4 to -5 produces a candidate |
| ignores raw_data JSON object key order, including nested objects | reversed object keys produce no candidate |
| writes changed raw_data and preserves meaningful array ordering | rounds [1,2] to [2,1] produces a candidate |
| compares exactly written columns, not unrelated stored columns | stored-only timestamp ignored; explicit money null vs 2 differs |
| keeps new rows in source order and rejects missing conflict identities | second/player order retained; null conflict rejected |
| chunks at 500 without dropping or reordering rows | 1,001 rows become 500/500/1 |
| creates each missing player once before the dependent rows are written | duplicate new player created once; dependent writer sees returned ID |
| does not create existing players or write after a creation failure | existing player has no create call; failed create prevents write |

Baseline **11,790 / 1,047**; sole added file `tourSyncBatching.test.ts` **+9 tests / +1 file**; nominal inventory **11,799 / 1,048**, **not a verified full-suite after-total**. No four-way or eight-way shards have run for Brief 101. No full per-file reconciliation is claimed. Existing Brief 100 failure is neither fixed nor bypassed; no test outside this new isolated file has run in this checkpoint.

Latest observed harness build: `build OK`, 2026-12-04T14:17:39Z. No manual build or typecheck was run.

## Production audit notes for the integration

- `scorecards.ts` already uses per-player hole upserts, not the older insert described in the brief. Its second update applies round aggregates only to hole 1. A merged builder must preserve this placement, including existing hole-1 updates when no new hole-1 payload is supplied; do not propagate aggregates to every hole or manufacture unplayed holes.
- Tee-time-player rows depend on returned/existing tee-time IDs; unchanged tee-time parents must still be usable by child writes.
- Preserve separate individual/team conflict keys, tie/position source order, round/status derivations, missing-player creation before dependent rows, and existing history append/eligibility logic.
- Keep fallback per failed chunk and log row-specific failures; these integration paths are **not implemented or tested yet**.
- Existing sr_sync_log uses records_synced and error_message; normal sportradar runs do not currently persist per-table considered/written/skipped counts. Do not invent historical counts from records_synced. Preserve existing errors and round-complete sentinel messages when adding counts later.

## Open work

- Resolve the timestamp question and integrate all listed production tables, row builders, failed-batch fallback and existing-log counts, following the two approved batching/read rulings above.
- Run focused integration/regression tests, then sequential captured JSON shards with the requested log grep; use the approved eight-way fallback only if the four-way run reaches its tool limit.
- Reconcile every file against the accepted baseline; any unrelated existing-test failure must stop with the exact error, not trigger an unauthorized test edit.
- Live before/after per-table counts **not obtained**: production code remains unchanged, and existing normal logs lack those counts. No live sync was invoked, and no database query or mutation was run.
- Tour Hub live-on-device verification **not performed**. No signed-out or synthetic view is presented as evidence of a real device receiving live updates.
- Brief 100 voice edits are approved and applied separately; its existing focused files pass. Its full-suite acceptance remains pending.