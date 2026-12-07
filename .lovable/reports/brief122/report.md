# Brief 122 — implementation and stop report

## Built
Dedicated server-owned golfer picker, coach finder and past-spell reads with 250ms debounce, retained previous search rows and mutation invalidation; typed/normalized reopen, former-current-index and historical endpoint data; Add a golfer groups/statuses/date cards and add-back notes; former-only titles/leads/lists; new finder/naming/connect panels; Coach row choices, pending/past/invite blocks, past-spell editing and stop confirmation; former relationship cards and non-club business visitor CoachingSection; results/coach/visitor explanations and sent-invitation panel; known-code error mapping/refresh; white composer/staff switches and the undefined-window reassert guard.

Ben confirmed former_list.official_index is current, nullable, and past start_index/end_index are historical spell endpoints; null endpoints suppress the preview, not its sentence. Name again preselects the original spell start so the server can carry it on; later chosen starts retain the server’s separate-spell behavior.

No SQL, migrations, feed_config changes, deployment or publishing. The club branch and existing business team component remain unchanged. Shared Switch, admin danger switch, Board choice chips and composer green source text remain unchanged. App system font and traced avatar rings are retained rather than adopting the mock’s Inter font or ringless identity decoration. The existing visitor results footnote and legacy current-card former-count line were retained; new former lists supplement them.

## Test accounting and stop
Before: **12,591 tests / 1,070 files** (Brief 121).
Expected inventory after the sole added file: **12,750 / 1,071**; not full-suite verified.
First affected run: **1,881/1,956 passed across 94 files**, 75 failures, exit 1.
New `coachingStates122.test.tsx`: **158/159**. No existing tests deleted, renamed, rewritten or otherwise edited; every existing affected file retains its baseline count. Source inventory’s apparent extra item is an existing .snap file, not a test file.

Command:
```bash
bunx vitest run $(cat .lovable/reports/brief122/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief122/affected.json > .lovable/reports/brief122/affected.log 2>&1
```

All 75 cases, locations, exact tool errors and unapplied proposals are in `.lovable/reviews/brief122-stop.md`; original full messages/DOM traces are retained in affected.json and failures-by-case.json. File accounting is in affected-reconciliation-by-file.json. No unhandled error was reported in the log. No reruns, corrections or full-suite shards followed the stop.

The stop separates 53 incomplete-mock failures, 17 changed-brief expectations, four unintended naming-toast regressions, and one unexpected new Withdraw row failure. The four toast assertions must stay intact: restore the frozen app feedback, not the tests. The Withdraw failure needs investigation before any assertion edit.

## Verification limits
Latest checked preview signal: build OK at 2026-12-07T19:51:34Z. No manual build/typecheck was run.
Fresh `lovable auth-session --json --self` refused:
```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it; check the pages that need no sign-in, tell the user signed-in checks are not available for this project, and do not ask them for credentials
```
No real signed-in coaching write/readback or requested 390px/320px screen capture is claimed. Add/find/naming/connect; editor waiting/past/stop; waiting/invited/former coach and business pages; explanations; dates/add-back; former-only owner/visitor; composer and admin staff states remain device checks for Ben. Automated tests use real providers with stubbed RPC responses, not a live signed-in account.

## Pending
- Investigate the unexpected Withdraw failure and restore the four frozen naming-toast paths, without weakening assertions.
- Obtain authorization for the proposed mock/expectation corrections, then rerun the affected gate.
- Only after a clean affected gate, run four sequential JSON shards (one call and evidence commit per shard), splitting a timeout by its ordered file list as instructed, then reconcile every filename against the final inventory.
- Signed-in device evidence remains unavailable here; Ben checks after publishing.
