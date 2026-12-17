# Brief 216b: ruling applied

Typecheck: `oj typecheck -b --noEmit`, exit 0, no errors.

Command: `bunx vitest run --shard=N/4 --reporter=json --outputFile=/tmp/b216b/sN.json --maxWorkers=2`, one quarter after another, each saved and committed before the next.

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,716 | 297 | 11 |
| 2 | 3,772 | 297 | 0 |
| 3 | 3,859 | 297 | 3 |
| 4 | 3,950 | 296 | 0 |
| Total | 15,297 | 1,187 | 14 |

## Reconciliation against 15,297 / 1,187

- Before: 15,297 checks, 1,187 files, 14 failing.
- After: 15,297 checks, 1,187 files, 14 failing.
- Added: 0. Deleted: 0. Renamed: 0. Every file and full check name matches the previous run.
- Failing: {'src/test/whsConnectConsent.test.tsx': 11, 'src/test/whsConnectConsentFlow.test.tsx': 3}; the same checks by name as before: True.

## Existing check edited

`src/test/brief215.test.tsx`, the `viewer` fixture only, as approved in `.lovable/reviews/brief216/proposed-test-edits.diff`: it gains `team_shown: null, team_title: null, can_show: false`. No assertion changed; the fixture now satisfies the required keys.

## Files changed

- `src/features/business/proClub/api.ts`: `team_shown`, `team_title` and `can_show` are required again; the comment says they are always set by normalizeViewer.
- `src/test/brief215.test.tsx`: the one approved fixture line.
