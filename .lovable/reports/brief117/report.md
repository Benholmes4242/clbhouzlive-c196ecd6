# Brief 117 — Full board sheet

## Status and counts

Implementation is present. **Final joint full-suite verification remains incomplete**, because Brief 118's approved continuation stopped at **839 passed / 2 failed of 841 across 73 files**. These are Courses-tab test failures, not failures in the full-board feature. No fresh full-suite shard was started in this continuation.

- Verified incoming baseline (Brief 116): **12,413 tests / 1,066 files**.
- Brief 117 new file: `src/test/fullBoard117.test.tsx`, **41 tests / 1 file**. Expected Brief 117 after-total: **12,454 / 1,067**.
- Existing tests deleted, renamed or rewritten by Brief 117: **none**. Expected delta is solely the named new file; full file-by-file reconciliation remains pending.
- Brief 117 saved affected gate: **1,269/1,269 across 72 files**, including **41/41** new tests. Evidence: `focused/affected.json`, `focused/affected.log`, `focused/affected-summary.json` and `focused/affected-files.txt`.
- Saved shard 1: **3,030/3,030 across 267 files**, read directly from `full-suite/shard-1.json`; the earlier chat's 3,018 figure is not the count in the retained evidence. This is partial historical evidence only, not a complete suite. It contains `fullBoard117.test.tsx` (41 cases), not `coursesTab118.test.tsx`.
- Brief 118 adds **38 tests / 1 file**; the agreed final joint target is **12,492 / 1,068**. Its four new sequential shards will verify both briefs once the affected gate is clean; no earlier incomplete shard is substituted for that run.

Saved affected command (from the earlier work):

```sh
bunx vitest run "${tests[@]}" --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief117/focused/affected.json
```

The saved shard JSON is retained; no historical shell invocation is claimed beyond available evidence. Implementation commits: `1def0d02e8`, `cac8ba7df2`. Baseline inventory: `baseline-by-file.json`.

## Nedbank THRU root cause

The finished Nedbank screenshot's all-`F` column did **not require any entry or meta value to make `showThru` true**. Before Brief 117, `computeBoardColumns` calculated `showThru`, but the renderer ignored it: `boardGridTemplate` unconditionally reserved THRU, the header used `{true && (...)}`, and row cells were unconditional. Thus even a finished event with every `thru=18` could render the column while the calculated predicate was false. This is the root cause supported by the source diff, not a claim about a fetched live Nedbank payload; no live event row values were read or SQL run.

The old predicate also allowed `thru=0` and lacked a finished-event guard. It now requires `!complete`, a started current round, a non-demoted entry with a current-round score and **0 < thru < 18**. The grid track, header, row cells and field-average layout all consume that same predicate. Finished boards never render THRU.

## Other board columns affected

- Every shared `BoardTable` caller (full-board sheet, Leaderboards page, tournament board and embedded story board) drops the formerly unconditional THRU track/header/cells when finished, unstarted, all finished/zero-thru, or lacking a qualifying non-demoted on-course row; valid live mid-round boards retain it. These are source-audited state effects, not a claimed catalogue of observed production events.
- `MiniBoard.tsx`'s non-hero panel formerly used its own predicate allowing zero-thru and a narrower demotion list. It now consumes `heroCols.showThru`, preserving its existing hero-theme exclusion and completed-phase guard. Zero-thru, demoted-only and finished panels therefore cannot retain a stale THRU track.
- `StoryBody.tsx` now passes `complete={tournamentIsFinished(status)}` into its shared table, so embedded finished story boards also receive the authoritative completion signal.
- Canonical hero column computation already used the shared predicate; no independent hero-column width or score display rule was introduced.
- No other specific production event's before/after columns were inspected; that remains unverified without the required browser/data checks.

## Sheet changes

Only the full-board sheet opts into the new summary head, native search control, existing-data three-figure tiles, optional field-average row, hidden duplicate kicker, Your players/Everyone presentation and loading bones. Search suppresses the field aggregate, cut separator and followed-player sections while keeping the tiles. Canonical row expansion, scorecards, follows, picks, movement marks, team display and under-par red remain shared. No extra reads were introduced for the summary figures.

## Visual verification and remaining work

Required 390px/320px Nedbank finished-sheet captures and a live-event capture if available have not been completed. The latest recorded preview build is OK, but no signed-in end-to-end visual claim is made. Joint full-suite verification and final screenshots are blocked by the two unexpected Brief 118 affected-test failures, detailed in its report. After approval, rerun the affected gate, then all four sequential JSON shards with per-shard commits and full named reconciliation.

No SQL, migrations, `feed_config`, `round_pool_cap`, deployment or publishing changes.
