# Brief 204 — Edit business, Settings tab redesign (phase 2)

## Result

Built to the signed-off mock (10 states) with Ben's four rulings. No SQL, migration, server change, `feed_config` or `get_suggested_feed_v3` change, nothing added to buttonBaseClassGuard's KNOWN list, nothing published.

Commits: build `30b503aa0c`; avatar ruling `fc776ac416`; approved test corrections `d1c36dabde`; quarters `ca4324b3c1`, `d4e68cd251`, `67340c5495`, `5a4b3f1e8e`.

## Rulings applied

- Live notifications read policy: "Yes, it matches" — the 30-day counts stay (`.lovable/reviews/brief204/policy-check.md`).
- Count source: the brief — `notifications`, all four types, team left out; nothing shown while loading or on a failed read.
- Managers' faces: the app's squircles with the 1px hairline ring (not the mock's circles), 28px, -8px overlap.
- Decline reason: member wording or the reviewer's note, never the stored key.

## Implementation

- `settingsTabRules.ts` (new): `verifiedSince`, `sentOn`, `declineReason`, `countLabel`, `peopleLabel`, `invitesLabel`, `roleMix`, `AVATAR_CAP`.
- `BusinessEditSettings.tsx`: Verification (pill, detail rows, quoted note, Brief 201 action/locked line), Notifications, Team (Managers row with faces, count and role mix; Invites row only when pending), Delete group; exported loading shapes.
- `NotificationsSection.tsx`: `teamIds` prop; head-only exact 30-day counts per type; owner/admin foot line gained "Counts are the last 30 days, your team left out."
- `DeleteBusinessDialog.tsx`: dark card titled "Delete {name}?", red Delete business then outlined Cancel. Shared, so My businesses and the rejected-listing card get it too (supersedes Brief 202's title).
- `business-edit.css` (`.bs-*`); `BusinessProfileEditor` frame takes a settings loading node (one line outside the three files in scope).

## Existing tests changed (approved in full by Ben, "Approve all")

Applied by `.lovable/reviews/brief204/apply-test-edits.py`; the resulting diff is byte-identical (`cmp`) to the reviewed `proposed-test-edits.diff`. 12 replacements in 4 files, 2 renames, no assertion removed.

1–3. `be1BusinessEditSettings`, `brief183`, `brief201`: the `@/hooks/useBusinessTeam` stand-in also exports `useBusinessInvites: () => ({ data: [] })` — §3 reads invites. (Cleared 57 of the 59 failures.)
4. `be1BusinessEditSettings`: `getByRole('alertdialog', { name: 'Delete business profile?' })` → `{ name: 'Delete Sample business?' }` — §4 title names the business.
5. `be1BusinessEditSettings`: `getByText(/Sample business/)` → `getByText(/This removes Sample business/)` — the name is now in title and description; narrowed to the description.
6. `brief201`: `queryByText('These apply to every manager of this business, in the inbox and on push.')).toBeNull()` → same with "… Counts are the last 30 days, your team left out." — passed vacuously unedited; corrected so it can fail.
7. `brief201`: `getByText('These apply to every manager … on push.')` → with the added sentence — §2.
8. `brief201` rename: "describes what goes with the business; title and buttons unchanged" → "describes what goes with the business; the title names it and the buttons are unchanged".
9. `brief201`: dialog name `'Delete business profile?'` → `'Delete Sample business?'`.
10. `brief202`: `toContain('<span className="ep-row-value be1-delete">Delete business</span>')` → `toContain('<b className="be1-delete">Delete business</b>')` — two-line row, same class and wording.
11. `brief202` rename: "the dialog keeps its title, description and confirm button" → "the dialog names the business in its title and keeps its description and confirm button".
12. `brief202`: `toContain('<AlertDialogTitle style={TITLE}>Delete business profile?</AlertDialogTitle>')` → `toContain('<AlertDialogTitle style={TITLE_STYLE}>Delete {businessName}?</AlertDialogTitle>')`.

## Tests and totals

Baseline (Brief 203): **14,605/14,605 across 1,158 files**.

Final: **14,648/14,648 across 1,159 files, 0 failing**.

Delta: **+43 tests, +1 file**, solely `src/test/brief204.test.tsx` (43 cases). By name against the Brief 203 quarter records (`reconciliation.json`): 45 added, 2 gone = 43 new + the 2 renames above (items 8 and 11); 0 removed.

Related: `bunx vitest run <32 files in related-files.txt> --maxWorkers=2` → before corrections 972/1,031 with 59 failing in 4 files (`related-before-corrections.json`); after **1,031/1,031 across 32 files** (`related.json`). Typecheck exit 0; preview build OK.

Whole suite, sequentially for i = 1..4, each JSON committed alone before the next started:

`bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b204/s{i}.json`

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| s1 | 3,471 | 290 | 0 |
| s2 | 3,611 | 290 | 0 |
| s3 | 3,709 | 290 | 0 |
| s4 | 3,857 | 289 | 0 |
| Sum | **14,648** | **1,159** | **0** |

## Decisions Ben may overrule

- Role mix names analysts after editors and reads "2 admins"; it wraps to a second line when long.
- Loading shapes also show while the verification request is being read.
- The delete confirm is shared, so the other two entry points get the new look.

## Not checked

The tab signed in on a phone; the live 30-day counts against real rows (no SQL run).
