# Brief 121 — final report

## Result and scope
Implemented coach/golfer date proposals with optional end dates and confirmation/decline, waiting states, own-index previews in Edit profile and the Your coach box only, Activity sentence/meta/actions without an index preview, server-owned opt-in peers, and the two management/naming switches. Preserved the four existing naming steps/titles, typography, shared Brief 120 Switch, and unrelated owner/visitor surfaces.

Ben's rulings: waiting management uses the new switch rows, never the old On text row; naming step 3 uses the neutral brief copy. Accepted judgement calls: their/they without available gender, and no duplicate You confirmed line.

No SQL, migrations, feed_config changes, deployment or publishing. This continuation changed only the 23 approved test expectations/selectors and verification records; no further app or other test edits.

## Counts and every-file reconciliation
- Previous verified baseline (Brief 120): **12,538 tests / 1,069 files**.
- Expected and final executed/passing total: **12,591 / 12,591 tests across 1,070 / 1,070 files**.
- Sole inventory delta: `src/test/coachDatesPeers121.test.tsx`, **+53 tests / +1 file**.
- All 1,069 existing files retain their previous case counts. No files or cases removed, renamed, or replaced. No missing, duplicate or unexpected files. No pending/todo tests or unhandled errors in the accepted shards.
- Every file is recorded with baseline, expected, executed, passed and shard in `full-suite/final-reconciliation-by-file.json`, compared against Brief 120's final reconciliation and all four ordered shard lists.

## Executed checks
The approved affected rerun passed **292/292 across five files**: cb116NameCoach (44), coach108 (67), coach109 (52), coach113 (76), coachDatesPeers121 (53). It was reported in the preceding turn; the final shard JSON independently verifies all five counts and passing statuses.

Full-suite command executed sequentially for i=1,2,3,4 (original file lists retained):
```bash
D=.lovable/reports/brief121/full-suite
timeout 1700 bunx vitest run $(cat $D/shard-$i-files.txt) --maxWorkers=2 --reporter=json --outputFile=$D/shard-$i.json > $D/shard-$i.log 2>&1
```

| Shard | Files | Executed / passed | Exit | Evidence commit |
|---|---:|---:|---:|---|
| 1 | 223 | 2,017 / 2,017 | 0 | 8322105e88 |
| 2 | 278 | 3,699 / 3,699 | 0 | 9c3d31c04c |
| 3 | 288 | 3,318 / 3,318 | 0 | fac0ba3e6b |
| 4 | 281 | 3,557 / 3,557 | 0 | 6ab4756c16 |
| Total | 1,070 | 12,591 / 12,591 | | |

All four ran one after another and finished without timeout or splitting. The runner used one background shell loop, not a separate tool call per shard as originally requested; each shard's original JSON/log has now been committed separately. Logs contain only the pre-existing Browserslist age advisory and JSON report destination, no unhandled errors.

Latest preview signal checked: `build OK` at 2026-12-07T19:23:42Z. No manual build or typecheck was run during this verification continuation.

## Authorized test changes (no case renames or deletions)
The exact 23 corrections below were approved, applied and committed as `cc4ec47c71`. Case titles remain unchanged, including historical wording that describes the old share behavior. Every changed assertion is quoted below; #4–18 changes only selectors, not assertions. Why: the approved brief changes the expected share/default payload, date controls, management order and normalization shape; inserting Change dates ahead of existing actions makes positional selectors obsolete.

| # | File:line | Case | Exact error | Proposed change |
|---|---|---|---|---|
| 1 | cb116NameCoach.test.tsx:64 | defaults to show true without share; four steps and no write before submit | `expected <button …> to be null` | Replace `expect(document.querySelector('[data-coach-option=share]')).toBeNull()` with `expect(el('[data-coach-option=share]')).toHaveAttribute('aria-checked','false')` (brief: share switch, default off). |
| 2 | cb116NameCoach.test.tsx:65 | names with chosen switches and invalidates all dependent reads | `expected [['name_coach',{…(4)}]] to deep equally contain ['name_coach',…]` | Add `p_share_name:false` to the expected `name_coach` args. |
| 3 | coach108.test.tsx:111 | name sheet has no share and pending result does not claim confirmation | `expected <button …> to be null` | Same as #1 for the share assertion, and add `p_share_name: false` to its `name_coach` args. |
| 4–18 | coach109.test.tsx:96, 97, 98 (×2 targets), 99, 100, 101 (×5 ids), 102 (×4 payloads) | View profile / Remove / remove succeeds / failure / Cancel / malformed link id / malformed remove success | `spy called 0 times`, `Missing h3`, `Missing .coach109-remove`, `Missing .coach109-cancel`, `Received element is not disabled` | Change Dates now sits first (brief §1), so replace selector `.coach109-sheet-row` with `[data-coach-golfer-view]` and `.coach109-sheet-row:nth-of-type(2)` with `[data-coach-golfer-remove]` in these cases. No assertion changes. |
| 19 | coach113.test.tsx:68 | sends p_start for a current coach | `expected {…(3)} to deeply equal {…(2)}` | Add `p_share_name: false` to the expected `name_coach` args. |
| 20 | coach113.test.tsx:82 | rows in order and past coaches line | `expected ['dates','past','show',…(3)] to deeply equal ['dates','past','show',…(2)]` | Expected order `['dates','past','show','share','change','stop']`. |
| 21 | coach113.test.tsx:84 | change dates proposes the new start | `expected 'Which dates has Thomas coached you?' to be 'When did Thomas start coaching you?'` | New title; replace `expect(document.querySelector('[data-coach-still]')).toBeNull()` with `expect(el('[data-coach-still]')).toHaveAttribute('aria-checked','true')`. Propose args unchanged. |
| 22 | coach113.test.tsx:89 | period_set false shows the prompt that opens change dates | same title error | New title `Which dates has Thomas coached you?`. |
| 23 | coach113.test.tsx:129 | malformed fields are dropped quietly | `expected {periodSet: true, …(4)} to deeply equal {…(3)}` | Add `proposedEnd: null` to the expected `coachPeriodOf` result. |


For complete unchanged assertions around selector-only changes and exact before/after assertion text, see `approved-test-corrections.patch.txt`, an audit copy of the committed diff for all four edited existing test files. No test was deleted, renamed or rewritten wholesale; only these authorized expectations/selectors changed. The earlier CSS comment rewording was accepted by Ben and was not an application behavior change.

## Historical stop
The initial affected gate was 2,516/2,541 across 135 files. Two failures came from the agent's CSS comment containing the word amber and passed after the comment rewording. The remaining 23 failures and original tool errors are preserved in `.lovable/reviews/brief121-stop.md` and `affected.json`; the approved corrections resolved them. No unexpected failure occurred in the final four shards.

## Signed-in visual and end-to-end checks — not verified
Fresh command: `lovable auth-session --json --self`.

Exact refusal:
```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it; check the pages that need no sign-in, tell the user signed-in checks are not available for this project, and do not ask them for credentials
```

Consequently no real signed-in coach/golfer date mutation or peer opt-in/readback was exercised through the browser, and no 390px/320px captures are claimed for:
- Coach golfer sheet (normal, coach-proposed waiting, golfer-proposed asked first).
- Change dates switch on/off and owner waiting line.
- Edit profile and Your coach waiting cards, with/without an end.
- Activity date row.
- Peers prompt, list and empty state.
- Management switches and naming sheet.

These require Ben's signed-in device checks after he publishes. Passing unit/integration tests do not substitute for real-user browser verification.
