# Brief 220c report

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, N = 1 to 4, after `oj typecheck -b --noEmit` (exit 0).

| Quarter | Checks | Files | Failing | Original commit |
|---|---:|---:|---:|---|
| 1 | 3,769 | 299 | 0 | f249496edf |
| 2 | 3,815 | 299 | 0 | 4c1fe31677 |
| 3 | 3,899 | 299 | 0 | 97c1cb3e83 |
| 4 | 3,977 | 299 | 0 | 790d970f92 |
| Total | 15,460 | 1,196 | 0 | |

The four quarter commits were made as each quarter ended but were not on the branch afterwards; the files were restored byte for byte from those commits and committed again, one commit each.

## Reconciliation against 15,459 / 1,196 / 31 failing (Brief 220b)

- Added: 1. `brief220.test.tsx`: "Brief 220 B: the posting screen the live line stops at three names, then "and N more", from the card rows' helper" (ruling item 3).
- Deleted: 0.
- Rewritten: 31, exactly as `.lovable/reviews/brief220/proposed-test-edits.diff`; each old and new assertion and its reason is in `.lovable/reviews/brief220-stop.md`.
- Renamed: 9, not 10. The stop note said ten; it marks nine (items 3, 4, 13, 14, 17, 18, 19, 30, 31). The tenth was a miscount in the note. Item 21 kept its name, as the note says.

| File | Old name | New name |
|---|---|---|
| postWizard128 | max eight disables untagged people and search but still permits deselection | max eight disables untagged people, keeps the sheet opener and still permits deselection |
| postWizard128 | caption offers add without rewriting caption and search hands footer focus back on Escape | caption offers add without rewriting caption and the sheet hands footer focus back on Escape |
| brief160 | aligns the field through the actual scroll owner on focus and viewport resize | opening the tag sheet never scrolls or moves the field, on open or viewport resize |
| brief160 | pins the field and contains the results scroller only while focused | never pins the field; the list scrolls inside the sheet only while it is open |
| brief171 | multi-shot shows one numbered 300 tile per shot and no count | multi-shot shows one numbered 232 tile per shot and no count |
| brief171 | scheduled footer keeps View scheduled and Done | scheduled footer keeps See scheduled and Done |
| brief176 | 1. three shots: 300 tall, 240/300/300 wide, gap 10, numbered, nothing editable | 1. three shots: 232 tall, 150 wide, gap 10, numbered, nothing editable |
| wizardFixes134 | Done and an outside tap both close the results | Done and Escape both close the sheet |
| wizardFixes134 | the first outside tap on an avatar closes the list without toggling | closing the sheet toggles nothing; the next avatar tap toggles once |

Name comparison of both runs (`reconciliation.json`): 10 names new, 9 names gone = the 9 renames plus the 1 added check. Nothing else differs.

## Files changed (commit 5f0763e7b9)

postFlowScreens, postWizard128, brief160, brief171, brief176, reviewPlayedWith, reviewWizard130, wizardFixes134 (the approved diff), `brief220.test.tsx` (one new check), `src/features/post-v2/lib/wizardOutcome.ts` (the live line).

## Not checked

Neither screen has been tried in the running signed-in app or on a phone. Nothing was deployed or run against the database.
