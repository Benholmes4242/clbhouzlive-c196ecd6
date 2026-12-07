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

## Stop rulings follow-up — 7 December 2026

Applied the authorized complete coach-hook mock extensions, finder/picker fixtures and entry sequences, stop confirmation checks, explanation-point count, date/error wording and composer geometry expectations. Restored the existing naming toast path for every non-overlap error; overlap remains inline. The four regression-protecting naming tests (#10–12 and #20) are unchanged. No other application behavior was changed.

Added exactly one case in `cb116NameCoach.test.tsx`: **unconnected fixture still opens Connect without naming or success**, asserting `state.current = null` opens `[data-coach-connect]`, leaves no naming sheet, performs no `name_coach` write, does not close and does not toast success.

Inventory before this follow-up: **12,750 tests / 1,071 files** (expected inventory from Brief 122’s stopped run, not a verified full-suite pass). Expected after: **12,751 / 1,071**, sole delta `cb116NameCoach.test.tsx` **+1 case / +0 files**. Last verified full-suite pass remains **12,591 / 1,070**. No test was deleted. Renames: `cb116NameCoach`’s two connected no_handicap cases now name short-record feedback, `coach108`’s add case now names the dedicated picker and sent-flow close, and `ep52SheetsCropperCoach`’s pending case now names retained rows. Original names/assertions are preserved in the first stop note and the full before/after test diff at `rulings/approved-test-diff.patch.txt`; every changed case in that diff is authorized by the uploaded numbered rulings. The four editor hook-mock files retain all assertions; required new no-coach entry clicks are setup only.

### Withdraw investigation: neither approved conditional branch matches

The row **does render**, and it is marked with the **invitation link id `i`**, not the golfer user id. It is itself the Withdraw button. The failure is the unquoted selector: jsdom returns null for `[data-coach-picker-row=i]` despite the rendered attribute being `i`; the quoted selector `[data-coach-picker-row="i"]` finds it. A minimal independent jsdom check printed `unquoted: false quoted: true`. This is neither an absent-row app bug nor the user-id row branch described in the ruling, so **no Withdraw app or test edit was made**. Requested narrowly scoped approval to quote that selector, preserving `{ p_link_id: 'i' }`.

Authorized diagnostic reproduction command (not a clean affected gate):
```bash
bunx vitest run src/test/coachingStates122.test.tsx -t 'withdraw sends only' --maxWorkers=2 --reporter=json --outputFile=/tmp/brief122-withdraw-investigation.json > /tmp/brief122-withdraw-investigation.log 2>&1
```
It reproduced **0 passed / 1 failed / 158 skipped** in one file:
```text
Error: Missing [data-coach-picker-row=i]
    at el (/dev-server/src/test/coachingStates122.test.tsx:53:107)
    at click (/dev-server/src/test/coachingStates122.test.tsx:54:53)
    at /dev-server/src/test/coachingStates122.test.tsx:85:233
```
A temporary diagnostic configuration outside the project captured the DOM at the lookup; its exact output is `rulings/withdraw-dom.log`. No project tests were instrumented.

**Pending:** quoted-selector approval, all 94 affected files rerun, then four sequential JSON shards with evidence commits and filename reconciliation against **12,751 / 1,071**. No clean after-total or completed real signed-in flow is claimed. Signed-in device checks retain the previously documented user-managed Supabase limitation.

## Approved Withdraw selector and second affected stop

Applied only `[data-coach-picker-row=i]` → `[data-coach-picker-row="i"]`; no Withdraw app edit, no other line of that case changed. Its assertion remains `expect(call('cancel_coach_request')).toEqual({ p_link_id: 'i' })`. It passed; the new Brief 122 file passed **159/159**, and the previously restored naming-toast tests plus new unconnected case passed.

The all-94-file affected rerun stopped at **1,953/1,957 passed, four failures**, exit 1. No rerun, post-failure app/test fix or full-suite shard was started. Counts before/after this turn remain expected **12,751 / 1,071**; no new inventory delta. Compared to the original affected run, only the approved unconnected case adds one test; all filenames/counts reconcile in `rulings/affected-rerun-reconciliation-by-file.json`. Exact command, four full errors/locations and narrowly scoped unapplied proposals are in `.lovable/reviews/brief122-rerun-stop.md`; original JSON/log are preserved under `rulings/affected-rerun.*`.

The failures are four mistakes in the previous test-correction pass: an overly broad refresh-key expectation; avatar initials included in a new past-row text check; a no-coach setup click accidentally added to the named-coach case; and an exact translation-only CSS expression that excludes the newly authorized thumb background. No app regression is demonstrated by these four errors. Awaiting authorization for those four test-only corrections; then rerun every affected file before the four sequential JSON shards. Preview build OK at 2026-12-07T20:10:00Z. Signed-in device/readback limitations remain unchanged.
