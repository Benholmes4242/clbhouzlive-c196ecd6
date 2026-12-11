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
