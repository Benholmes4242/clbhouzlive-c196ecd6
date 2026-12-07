# Brief 121 — affected-run stop (no test edits made)

Baseline: Brief 120 verified **12,538 tests / 1,069 files**. Build OK. No SQL, migrations or `feed_config` changes.

Affected gate: 135 test files, **2,541 tests: 2,516 passed, 25 failed** (`.lovable/reports/brief121/affected.json`).
Two of the 25 (`coach108` "coaching has no amber token or press scaling", `coach113` "no amber and weights ≤ 700") were caused by the word "amber" in my own new CSS comment; I reworded the comment (app-only) and both now pass. Rerun of the five failing files: 292 tests, 269 passed, **23 failed** — all below, all caused by rules the brief changes. New file `coachDatesPeers121.test.tsx`: 53/53 passed.

## Proposed test-only corrections

| # | File:line | Case | Exact error | Proposed change |
|---|---|---|---|---|
| 1 | cb116NameCoach.test.tsx:64 | defaults to show true without share; four steps and no write before submit | `expected <button …> to be null` | Replace `expect(document.querySelector('[data-coach-option=share]')).toBeNull()` with `expect(el('[data-coach-option=share]')).toHaveAttribute('aria-checked','false')` (brief: share switch, default off). |
| 2 | cb116NameCoach.test.tsx:65 | names with chosen switches and invalidates all dependent reads | `expected [['name_coach',{…(4)}]] to deep equally contain ['name_coach',…]` | Add `p_share_name:false` to the expected `name_coach` args. |
| 3 | coach108.test.tsx:111 | name sheet has no share and pending result does not claim confirmation | `expected <button …> to be null` | Same as #1 for the share assertion, and add `p_share_name: false` to its `name_coach` args. |
| 4–16 | coach109.test.tsx:96, 97, 98 (×2 targets), 99, 100, 101 (×5 ids), 102 (×4 payloads) | View profile / Remove / remove succeeds / failure / Cancel / malformed link id / malformed remove success | `spy called 0 times`, `Missing h3`, `Missing .coach109-remove`, `Missing .coach109-cancel`, `Received element is not disabled` | Change Dates now sits first (brief §1), so replace selector `.coach109-sheet-row` with `[data-coach-golfer-view]` and `.coach109-sheet-row:nth-of-type(2)` with `[data-coach-golfer-remove]` in these cases. No assertion changes. |
| 17 | coach113.test.tsx:68 | sends p_start for a current coach | `expected {…(3)} to deeply equal {…(2)}` | Add `p_share_name: false` to the expected `name_coach` args. |
| 18 | coach113.test.tsx:82 | rows in order and past coaches line | `expected ['dates','past','show',…(3)] to deeply equal ['dates','past','show',…(2)]` | Expected order `['dates','past','show','share','change','stop']`. |
| 19 | coach113.test.tsx:84 | change dates proposes the new start | `expected 'Which dates has Thomas coached you?' to be 'When did Thomas start coaching you?'` | New title; replace `expect(document.querySelector('[data-coach-still]')).toBeNull()` with `expect(el('[data-coach-still]')).toHaveAttribute('aria-checked','true')`. Propose args unchanged. |
| 20 | coach113.test.tsx:89 | period_set false shows the prompt that opens change dates | same title error | New title `Which dates has Thomas coached you?`. |
| 21 | coach113.test.tsx:129 | malformed fields are dropped quietly | `expected {periodSet: true, …(4)} to deeply equal {…(3)}` | Add `proposedEnd: null` to the expected `coachPeriodOf` result. |

(#4–16 are 13 cases: 96, 97, 98×2, 99, 100, 101×5, 102×4 — 1+1+2+1+1+5+4 = 15? No: 98×2, 101×5, 102×4 plus 96, 97, 99, 100 = 2+5+4+4 = **15**; with #1–3 and #17–21 (8) the total is 23.)

Test counts are unchanged by these edits. Expected final after-total: **12,591 / 1,070** (only `coachDatesPeers121.test.tsx` +53/+1).

## Judgement calls to note
- Golfer rows carry no gender, so the coach's sheets read "their/they" (mock shows "his"). The coach page box uses the coach's gender; Edit profile and the manage sheet use "they" for the coach because get_my_coach carries no gender.
- Coach-proposed Activity rows show no duplicate "You confirmed." once the server marks them confirmed; the meta line carries it.
