# Brief 219 and 220 ruling — report (220b)

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, N = 1 to 4, all four run, each JSON committed on its own. Typecheck (`oj typecheck -b --noEmit`): exit 0.

| Quarter | Checks | Files | Failing | Commit |
|---|---:|---:|---:|---|
| 1 | 3,769 | 299 | 0 | a54f0b522e |
| 2 | 3,814 | 299 | 12 | 88037ff1c4 |
| 3 | 3,899 | 299 | 11 | 002a272d23 |
| 4 | 3,977 | 299 | 8 | c8d6c19ed3 |
| Total | 15,459 | 1,196 | 31 | |

## Reconciliation against 15,451 / 1,196 / 29

- Added 9: 3 in brief219.test.tsx (multi-word highlight), 6 in brief220.test.tsx (scheduled headline, scheduled line, one-shot stage line, one-shot failure line, three names then 'and N more', and the scheduled screen check under its new name).
- Removed 1 name: brief220.test.tsx 'scheduled: the card with the "Going up" kicker, and its two buttons', rewritten and renamed to '... See scheduled (outline) then Done (solid)'. Old assertion: `expect(buttons()).toHaveLength(2); expect(buttons()[1]).toBe('Done')`. New: `expect(buttons()).toEqual(['See scheduled', 'Done'])`, outline/solid classes, the See scheduled action, the headline and the countdown line. Reason: ruling item 4.
- Also rewritten in brief220.test.tsx, name unchanged: 'the card rows are built from the submit result, with the first three tagged faces': `'Simon, Matt, Julian, Cypha'` becomes `'Simon, Matt, Julian and 1 more'` (ruling item 5, choice 7).
- reviewCourseSearch.test.tsx 'Post or review opens the new sheet; CourseTagSheet loses only the review branch': approved Brief 219 edit applied exactly; now passes.
- Net: 15,451 + 9 - 1 = 15,459. Files unchanged at 1,196.
- Failing: 29 - 1 (Brief 219 check fixed) + 3 (old 'View scheduled' label, from ruling item 4) = 31. All 31 are in the eight named files; nothing else fails.

## Failing checks (31)

- `src/test/postFlowScreens.test.tsx` | success lifecycle and actions share uses existing share hook and post id | TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Share link"
- `src/test/postFlowScreens.test.tsx` | success lifecycle and actions scheduled buttons open list and finish separately | TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "View scheduled"
- `src/test/postWizard128.test.tsx` | Brief 128 Tagged and Sharing max eight disables untagged people and search but still permits deselection | TestingLibraryElementError: Unable to find an accessible element with the role "textbox"
- `src/test/postWizard128.test.tsx` | Brief 128 Tagged and Sharing caption offers add without rewriting caption and search hands footer focus back on Escape | AssertionError: expected last "spy" call to have been called with [ true ]
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts posted facts retain actual round figures and only supplied hole tags | AssertionError: expected { label: 'Notified', …(3) } to deeply equal { label: 'Notified', …(2) }
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts Only you reports tagged names without notification claims | AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts Followers reports tagged names without claiming recipient eligibility | AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts scheduled notification facts follow the same anyone visibility rule | AssertionError: expected { label: 'Tagged', …(3) } to deeply equal { label: 'Notified', …(2) }
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts scheduled notification facts follow the same followers visibility rule | AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts scheduled notification facts follow the same private visibility rule | AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts scheduled facts omit hole publication and attached-round results | AssertionError: expected [ Array(3) ] to deeply equal [ 'Tagged at', 'Notified', …(1) ]
- `src/test/postWizard128.test.tsx` | Brief 128 draft and outcome facts scheduled outcome keeps both scheduled/done callbacks | TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "View scheduled"
- `src/test/brief160.test.tsx` | played-with focus aligns the field through the actual scroll owner on focus and viewport resize | Error: Missing input
- `src/test/brief160.test.tsx` | played-with focus pins the field and contains the results scroller only while focused | Error: Missing input
- `src/test/brief160.test.tsx` | played-with focus removes the review SubmitBar while active and restores it on Done | Error: Missing [data-testid="post-tagged"] input
- `src/test/brief171.test.tsx` | Brief 171 posting screen posted footer holds share, view and close hint | TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Share link"
- `src/test/brief171.test.tsx` | Brief 171 posting screen scheduled footer keeps View scheduled and Done | TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "View scheduled"
- `src/test/brief171.test.tsx` | Brief 171 posting screen multi-shot shows one numbered 300 tile per shot and no count | AssertionError: expected '232px' to be '300px' // Object.is equality
- `src/test/brief176.test.tsx` | Brief 176 §2 the wizard tiles, read-only 1. three shots: 300 tall, 240/300/300 wide, gap 10, numbered, nothing editable | AssertionError: expected [ [ '150px', '232px' ], …(2) ] to deeply equal [ [ '240px', '300px' ], …(2) ]
- `src/test/brief176.test.tsx` | Brief 176 §2 the wizard tiles, read-only 3. a video with a duration shows its length and the play mark; without one, its number | AssertionError: expected '150px' to be '180px' // Object.is equality
- `src/test/brief176.test.tsx` | Brief 176 §3 hole chips follow the Hole pages row 11. an edit sizes tiles from its dimensions and puts chips on the tagged shots | AssertionError: expected [ '150px', '150px', '150px' ] to deeply equal [ '240px', '300px', '300px' ]
- `src/test/brief176.test.tsx` | Brief 176 §4 upload states 7. failed on b: the mark is on b, the page does not close on tap, Done still does | AssertionError: expected [ 'done', 'failed', 'waiting' ] to deeply equal [ '', 'failed', '' ]
- `src/test/brief176.test.tsx` | Brief 176 §5 to §7 source rules 12. the photo card rules are gone and the strip rules carry the §5 values | AssertionError: expected '/* Brief 128 global semantic palette;…' to contain '.pw-outcome-status{margin-top:20px}'
- `src/test/reviewPlayedWith.test.tsx` | review Played with (b) create waits for the returned review id before writing selected ids | TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
- `src/test/reviewPlayedWith.test.tsx` | review Played with (b) edit preloads tags then syncs removal and addition after save | TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
- `src/test/reviewPlayedWith.test.tsx` | review Played with (c) review tag error reports review_create for eight seconds and still shows saved review | TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
- `src/test/reviewPlayedWith.test.tsx` | review Played with staged wizard waits for the published review id and preserves mention markup | TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
- `src/test/reviewWizard130.test.tsx` | Played with renders PostTaggedSection with the review label and placeholder | AssertionError: expected undefined to be 'P130' // Object.is equality
- `src/test/reviewWizard130.test.tsx` | Played with keeps the post Tagged defaults unchanged | AssertionError: expected undefined to be 'Tag someone else' // Object.is equality
- `src/test/wizardFixes134.test.tsx` | Brief 134 §8 Tagged search closes Done and an outside tap both close the results | TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Tag someone else"
- `src/test/wizardFixes134.test.tsx` | Brief 134 §8 Tagged search closes the first outside tap on an avatar closes the list without toggling | TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Tag someone else"

One line per check and the proposed edit: `.lovable/reviews/brief220-stop.md` and `.lovable/reviews/brief220/proposed-test-edits.diff` (not applied; verified in a scratch copy, 243/243 in the eight files, typecheck exit 0).

## Files changed

- src/features/post-v2/lib/postFlowRules.ts (nameParts marks every matched word for two or more words)
- src/features/post-v2/lib/wizardOutcome.ts (cardNames, uploadingLine, scheduledHeadline, scheduledLine; one-shot failure line)
- src/features/post-v2/components/PostSuccessV2.tsx (scheduled headline, line and See scheduled; one-shot stage line; megabytes for videos only)
- src/styles/post-wizard128.css (Tagged and Notified names on one line)
- src/test/brief219.test.tsx, src/test/brief220.test.tsx (new checks)
- src/test/reviewCourseSearch.test.tsx (approved Brief 219 edit)

## Not checked

Neither screen was tried in the running signed-in app or on a phone. Nothing was deployed; nothing was run against the database.
