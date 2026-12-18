# Brief 220 — STOP report

The completed four-quarter run has 15,451 checks / 1,196 files / 29 failing. No existing test was edited, renamed, deleted or rewritten. No rerun or attempted test correction followed these failures.

## Command and reconciliation

`bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b220/sN.json`, N = 1 to 4.

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,769 | 299 | 0 |
| 2 | 3,809 | 299 | 11 |
| 3 | 3,896 | 299 | 10 |
| 4 | 3,977 | 299 | 8 |

Before: Brief 219, 15,414 / 1,195 / 1 failing. After: 15,451 / 1,196 / 29 failing. Sole inventory delta: +37 checks and +1 file, all in `src/test/brief220.test.tsx`; all 37 pass. No missing or renamed checks. `reconciliation.json` names every addition and failure.

One failure is carried from Brief 219 (`reviewCourseSearch.test.tsx:268`); the other 28 are in eight existing files. Their errors involve old inline search/focus contracts, old posting labels/card facts and old tile geometry/status. These are not approved corrections: failures remain open and require review and explicit approval before any existing check changes.

Each quarter was committed by the original background run before the next started: 8bf8db909a, 5ece73206f, 59d953530e, 100aac0ac0. On resumption the branch lacked those commits' report paths; each saved JSON was recovered from its original commit and preserved in a separate commit: a6be14e91a, 691e85caee, 69bc6043a0, 5415a12da8. The runner finished all four quarters despite the stop rule; this is a process deviation, not a successful gate. Its wrapper exited 0 although quarters 2–4 exited 1.

## Surviving failures — runner wording and location

1. `src/test/postFlowScreens.test.tsx` — **success lifecycle and actions share uses existing share hook and post id**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Share link"
at /dev-server/src/test/postFlowScreens.test.tsx:35:135
```

2. `src/test/postWizard128.test.tsx` — **Brief 128 Tagged and Sharing max eight disables untagged people and search but still permits deselection**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "textbox"
at /dev-server/src/test/postWizard128.test.tsx:154:19
```

3. `src/test/postWizard128.test.tsx` — **Brief 128 Tagged and Sharing caption offers add without rewriting caption and search hands footer focus back on Escape**

```text
AssertionError: expected last "spy" call to have been called with [ true ]
at /dev-server/src/test/postWizard128.test.tsx:158:159
```

4. `src/test/postWizard128.test.tsx` — **Brief 128 draft and outcome facts posted facts retain actual round figures and only supplied hole tags**

```text
AssertionError: expected { label: 'Notified', …(3) } to deeply equal { label: 'Notified', …(2) }
at /dev-server/src/test/postWizard128.test.tsx:188:319
```

5. `src/test/postWizard128.test.tsx` — **Brief 128 draft and outcome facts Only you reports tagged names without notification claims**

```text
AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
at /dev-server/src/test/postWizard128.test.tsx:189:175
```

6. `src/test/postWizard128.test.tsx` — **Brief 128 draft and outcome facts Followers reports tagged names without claiming recipient eligibility**

```text
AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
at /dev-server/src/test/postWizard128.test.tsx:190:189
```

7. `src/test/postWizard128.test.tsx` — **Brief 128 draft and outcome facts scheduled notification facts follow the same anyone visibility rule**

```text
AssertionError: expected { label: 'Tagged', …(3) } to deeply equal { label: 'Notified', …(2) }
at /dev-server/src/test/postWizard128.test.tsx:193:69
```

8. `src/test/postWizard128.test.tsx` — **Brief 128 draft and outcome facts scheduled notification facts follow the same followers visibility rule**

```text
AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
at /dev-server/src/test/postWizard128.test.tsx:193:69
```

9. `src/test/postWizard128.test.tsx` — **Brief 128 draft and outcome facts scheduled notification facts follow the same private visibility rule**

```text
AssertionError: expected { label: 'Tagged', …(2) } to deeply equal { label: 'Tagged', …(1) }
at /dev-server/src/test/postWizard128.test.tsx:193:69
```

10. `src/test/postWizard128.test.tsx` — **Brief 128 draft and outcome facts scheduled facts omit hole publication and attached-round results**

```text
AssertionError: expected [ Array(3) ] to deeply equal [ 'Tagged at', 'Notified', …(1) ]
at /dev-server/src/test/postWizard128.test.tsx:197:130
```

11. `src/test/reviewCourseSearch.test.tsx` — **wiring Post or review opens the new sheet; CourseTagSheet loses only the review branch**

```text
AssertionError: expected '/** Signed-off post tagger. Ordered s…' to contain '.or(`name.ilike.%${escaped}%,sub_coun…'
at /dev-server/src/test/reviewCourseSearch.test.tsx:268:17
```

12. `src/test/brief160.test.tsx` — **played-with focus aligns the field through the actual scroll owner on focus and viewport resize**

```text
Error: Missing input
at node (/dev-server/src/test/brief160.test.tsx:71:131)
```

13. `src/test/brief160.test.tsx` — **played-with focus pins the field and contains the results scroller only while focused**

```text
Error: Missing input
at node (/dev-server/src/test/brief160.test.tsx:71:131)
```

14. `src/test/brief160.test.tsx` — **played-with focus removes the review SubmitBar while active and restores it on Done**

```text
Error: Missing [data-testid="post-tagged"] input
at node (/dev-server/src/test/brief160.test.tsx:71:131)
```

15. `src/test/brief171.test.tsx` — **Brief 171 posting screen posted footer holds share, view and close hint**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Share link"
at /dev-server/src/test/brief171.test.tsx:109:174
```

16. `src/test/brief171.test.tsx` — **Brief 171 posting screen multi-shot shows one numbered 300 tile per shot and no count**

```text
AssertionError: expected '232px' to be '300px' // Object.is equality
at /dev-server/src/test/brief171.test.tsx:113:340
```

17. `src/test/brief176.test.tsx` — **Brief 176 §2 the wizard tiles, read-only 1. three shots: 300 tall, 240/300/300 wide, gap 10, numbered, nothing editable**

```text
AssertionError: expected [ [ '150px', '232px' ], …(2) ] to deeply equal [ [ '240px', '300px' ], …(2) ]
at /dev-server/src/test/brief176.test.tsx:108:63
```

18. `src/test/brief176.test.tsx` — **Brief 176 §2 the wizard tiles, read-only 3. a video with a duration shows its length and the play mark; without one, its number**

```text
AssertionError: expected '150px' to be '180px' // Object.is equality
at /dev-server/src/test/brief176.test.tsx:129:35
```

19. `src/test/brief176.test.tsx` — **Brief 176 §3 hole chips follow the Hole pages row 11. an edit sizes tiles from its dimensions and puts chips on the tagged shots**

```text
AssertionError: expected [ '150px', '150px', '150px' ] to deeply equal [ '240px', '300px', '300px' ]
at /dev-server/src/test/brief176.test.tsx:167:45
```

20. `src/test/brief176.test.tsx` — **Brief 176 §4 upload states 7. failed on b: the mark is on b, the page does not close on tap, Done still does**

```text
AssertionError: expected [ 'done', 'failed', 'waiting' ] to deeply equal [ '', 'failed', '' ]
at /dev-server/src/test/brief176.test.tsx:207:47
```

21. `src/test/brief176.test.tsx` — **Brief 176 §5 to §7 source rules 12. the photo card rules are gone and the strip rules carry the §5 values**

```text
AssertionError: expected '/* Brief 128 global semantic palette;…' to contain '.pw-outcome-status{margin-top:20px}'
at /dev-server/src/test/brief176.test.tsx:287:17
```

22. `src/test/reviewPlayedWith.test.tsx` — **review Played with (b) create waits for the returned review id before writing selected ids**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
at pick (/dev-server/src/test/reviewPlayedWith.test.tsx:113:26)
```

23. `src/test/reviewPlayedWith.test.tsx` — **review Played with (b) edit preloads tags then syncs removal and addition after save**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
at pick (/dev-server/src/test/reviewPlayedWith.test.tsx:113:26)
```

24. `src/test/reviewPlayedWith.test.tsx` — **review Played with (c) review tag error reports review_create for eight seconds and still shows saved review**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
at pick (/dev-server/src/test/reviewPlayedWith.test.tsx:113:26)
```

25. `src/test/reviewPlayedWith.test.tsx` — **review Played with staged wizard waits for the published review id and preserves mention markup**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Who did you play with?"
at pick (/dev-server/src/test/reviewPlayedWith.test.tsx:113:26)
```

26. `src/test/reviewWizard130.test.tsx` — **Played with renders PostTaggedSection with the review label and placeholder**

```text
AssertionError: expected undefined to be 'P130' // Object.is equality
at /dev-server/src/test/reviewWizard130.test.tsx:126:81
```

27. `src/test/reviewWizard130.test.tsx` — **Played with keeps the post Tagged defaults unchanged**

```text
AssertionError: expected undefined to be 'Tag someone else' // Object.is equality
at /dev-server/src/test/reviewWizard130.test.tsx:131:80
```

28. `src/test/wizardFixes134.test.tsx` — **Brief 134 §8 Tagged search closes Done and an outside tap both close the results**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Tag someone else"
at /dev-server/src/test/wizardFixes134.test.tsx:155:26
```

29. `src/test/wizardFixes134.test.tsx` — **Brief 134 §8 Tagged search closes the first outside tap on an avatar closes the list without toggling**

```text
TestingLibraryElementError: Unable to find an accessible element with the role "textbox" and name "Tag someone else"
at /dev-server/src/test/wizardFixes134.test.tsx:169:28
```

## Verification and outstanding rulings

Latest build entry read on resumption: `build 2026-12-18T20:34:29Z`, `build OK`. The preceding implementation turn reported typecheck exit 0 and 37/37 new checks. Static renders at 320px and 390px were previously checked; neither screen has been verified in the running signed-in app or on a phone. No deployment or database action was taken.

Scheduled P5 remains held: brief says "Scheduled (P5): as today, plus the card with the 'Going up' kicker." Mock says "Goes live at 07:30 tomorrow", "In 11 hours 40 minutes.", "See scheduled"; existing app says "Goes live at 07:30", "{day} · in 11 hr 40 min", "View scheduled". No choice has been silently adopted.

Previously reported interpretations remain awaiting Ben: review sheet omits the whole subline including the count; course name keeps the existing East Course wording; combined tagged/mentioned facts; numbering among all shots including 1 of 1; swipe-close outside the list only; Posted card for edits with View post then Done; all eight first names on the card.

## Files

Implementation commit: `c7d481aedb`. Existing test files unchanged. This continuation changed only report artifacts and the current task list.

- `src/features/post-v2/StageComposer.tsx`
- `src/features/post-v2/components/BottomSheet.tsx`
- `src/features/post-v2/components/PostSuccessV2.tsx`
- `src/features/post-v2/components/golf/PostTaggedSection.tsx`
- `src/features/post-v2/components/golf/TagPeopleSheet.tsx`
- `src/features/post-v2/hooks/usePostSubmit.ts`
- `src/features/post-v2/lib/postUploadController.ts`
- `src/features/post-v2/lib/wizardOutcome.ts`
- `src/features/post-v2/lib/wizardTileRules.ts`
- `src/features/review-v2/ReviewComposerV2.tsx`
- `src/styles/post-wizard128.css`
- `src/test/brief220.test.tsx`
