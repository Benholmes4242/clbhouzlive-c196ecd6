# Brief 163 — historical STOP (resolved by Ben’s rulings)

Baseline: 13,558 tests / 1,117 files. No full-suite result is claimed.

## Unexpected focused failure
Command: `bunx vitest run src/test/brief163.test.tsx --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief163/focused.json`
Result: **32/33**, one file.

File: `src/test/brief163.test.tsx:53:440`.
Case: `sends email through the edge function and shows a sheet-local receipt`.
Assertion: `expect(document.querySelector('.mi-toast')).not.toBeNull()`.
Actual: `null`.
Tool words: `AssertionError: expected null not to be null`.

The mandated full react-i18next mock returns `defaultValue` or `''`. The sheet stores the translated email receipt in its toast state. The empty mock therefore produces no toast node. Email invocation, cleared fields, and the production translation are distinct from this DOM assertion; no real email was sent. No retry, assertion edit or application workaround followed the failure.

## Pending fixture ruling
`src/test/fixtures/brief18EyebrowSites.json` still names the deleted `src/components/profile/handicap/whs/sections/invite-to-clbhouz/SentInvitesSheet.tsx` with key `invites.kicker`. The unchanged `brief18EyebrowInk.test.tsx:170` expects 93 sites and reads each file. Requested permission to remove only that entry and change 93 to 92 with a Brief 163 comment. Neither was edited.

## Paused work
Related tests, all four shards and all three deployments are paused. Latest build entry (2026-12-11T22:06:11Z): build OK. No screen or physical-device behavior was checked.

## Resolution
Ben rejected any change to brief163.test.tsx. Applied the exact null-state sheet fix and authorised fixture/count edit. Focused rerun: 33/33. The historical failure above is retained; current verification continues in report.md.

## STOP 2 — related run (current)
Result: **7,952 / 7,953 tests across 545 files**, one failure. Full-suite baseline remains **13,558 / 1,117**; expected final inventory **13,555 / 1,117** is not yet verified.
Command: `bunx vitest related --run $(git diff --name-only f9fbc8ff46 -- src supabase | grep -v 'src/test/' | grep -v 'src/integrations/supabase/types.ts' | while read f; do test ! -f "$f" || printf '%s ' "$f"; done) src/test/brief163.test.tsx src/test/brief18EyebrowInk.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief163-related.json`
Evidence: `related.json`.
File: `src/test/brief18EyebrowInk.test.tsx:188:21`.
Case: `every Part 1 eyebrow declaration computes to rgb(248, 250, 252)`.
Failing operation: `readFileSync(resolve(root, site.file), 'utf8')`.
Tool words: `Error: ENOENT: no such file or directory, open '/dev-server/src/components/invite/inviteConnected.css'`.
The fixture still contains `{ "file": "src/components/invite/inviteConnected.css", "selector": ".if1-group-title > span:first-child" }` at lines 250–253. Brief 163 §2 expressly deleted this stylesheet. The prior ruling authorised only the SentInvitesSheet fixture entry, so this second entry and the expected count remain unchanged at 92.
`brief163.test.tsx` passes unchanged 33/33 in this related run. The four protected provider files also pass unchanged: activeRing 28, brief20OverlayRendered 2, kindRails 15, wf1FindPeople 27.
No retry, test edit, shard or deployment followed this failure. No full-suite result is claimed. The only proposed additional edit is removal of this one retired stylesheet fixture and count 92 → 91 with a Brief 163 comment; it requires Ben’s ruling.


## STOP 3 — final inventory reconciliation (current)
Focused: 33/33; related: 7,953/7,953 across 545 files. All four shards pass: s1 3,257; s2 3,307; s3 3,423; s4 3,562. Actual final total: **13,549 / 1,117**, not the expected 13,555 / 1,117.

Baseline JSON records 13,558 / 1,117, including **42** expanded cases in `src/test/if1InviteSheet.test.tsx`, not the previously reported 36. Named deltas only: `src/test/if1InviteSheet.test.tsx` 42 → 0 (authorised deletion); `src/test/brief163.test.tsx` 0 → 33 (unchanged). Every other file count is unchanged. The previous 36-case disclosure was incorrect; the quoted original source above remains the assertion evidence.

Command: `python3 /tmp/brief163-reconcile.py`. File: `/tmp/brief163-reconcile.py:14`. Tool words:
```text
AssertionError: [{'file': 'src/test/brief163.test.tsx', 'before': 0, 'after': 33}, {'file': 'src/test/if1InviteSheet.test.tsx', 'before': 42, 'after': 0}]
```
No failing test, test edit, rerun or deployment followed this reconciliation error. All three deployments remain held pending Ben’s ruling on the corrected total. The background log records each shard JSON committed before the next shard started (66a96fe2ad, 803e707c79, 712b1de776, c006648809); those background repository writes were not retained in the foreground snapshot. Completed JSON evidence has therefore been restored from the finished job’s /tmp output; this is not a new test run.
