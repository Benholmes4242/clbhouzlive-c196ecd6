# Brief 220 — STOP for approval of the check edits

Suite after the ruling's changes: 15,459 checks / 1,196 files / 31 failing (quarters 3,769/0, 3,814/12, 3,899/11, 3,977/8).
Proposed edits, not applied: `.lovable/reviews/brief220/proposed-test-edits.diff`. Verified in a scratch copy: the eight files pass 243/243 and the typecheck exits 0. No existing check file is changed in the project.

The ruling expected 28 failing. There are 31: the 28, plus 3 that pin the old "View scheduled" label, which ruling item 4 renamed to "See scheduled".

No check is deleted. Ten are renamed because their name states the old behaviour; each is marked RENAME.

## One line per check

postFlowScreens.test.tsx
1. "share uses existing share hook and post id": button name 'Share link' becomes 'Share'.
2. (new, item 4) "scheduled buttons open list and finish separately": 'View scheduled' becomes 'See scheduled'.

postWizard128.test.tsx
3. "max eight disables untagged people and search but still permits deselection": the inline search box is gone; asserts no textbox and the opener stays enabled (the sheet is where you untick). RENAME to "max eight disables untagged people, keeps the sheet opener and still permits deselection".
4. "caption offers add without rewriting caption and search hands footer focus back on Escape": adding an offer no longer opens anything; the check now opens the sheet with the opener, then Escape. RENAME to "... and the sheet hands footer focus back on Escape".
5. "posted facts retain actual round figures and only supplied hole tags": Notified row is now value 'Thomas, Billy', sub 'Tagged · Danny, mentioned'.
6. "Only you reports tagged names without notification claims": value 'Thomas and Billy' becomes 'Thomas, Billy'.
7. "Followers reports tagged names without claiming recipient eligibility": same.
8. "scheduled notification facts follow the same anyone visibility rule": a scheduled post is not live, so the row is Tagged with 'Told when it’s live', and no Notified row.
9. "... followers visibility rule": value 'Thomas, Billy'; no Notified row.
10. "... private visibility rule": same.
11. "scheduled facts omit hole publication and attached-round results": labels ['Tagged at','Notified','Who can see it'] become ['Course','Tagged','Who can see it'].
12. (new, item 4) "scheduled outcome keeps both scheduled/done callbacks": 'View scheduled' becomes 'See scheduled'.

brief160.test.tsx
13. "aligns the field through the actual scroll owner on focus and viewport resize": the measuring and scrolling it tested no longer exists. Rewritten to pin the replacement: opening the sheet and a viewport resize never scroll the page or move the field. RENAME to "opening the tag sheet never scrolls or moves the field, on open or viewport resize".
14. "pins the field and contains the results scroller only while focused": sticky pinning and the inline results no longer exist. Rewritten: the field is never pinned, and the list (with its contained scrolling) exists only inside the open sheet. RENAME to "never pins the field; the list scrolls inside the sheet only while it is open".
15. "removes the review SubmitBar while active and restores it on Done": opens with the opener and closes with the sheet's Done; assertions on the SubmitBar unchanged.

brief171.test.tsx
16. "posted footer holds share, view and close hint": 'Share link' becomes 'Share'.
17. "multi-shot shows one numbered 300 tile per shot and no count": height 300px becomes 232px. RENAME to "... numbered 232 tile ...".
18. (new, item 4) "scheduled footer keeps View scheduled and Done": label becomes 'See scheduled'. RENAME to "scheduled footer keeps See scheduled and Done".

brief176.test.tsx
19. "1. three shots: 300 tall, 240/300/300 wide, gap 10, numbered, nothing editable": every tile is 150x232. RENAME to "1. three shots: 232 tall, 150 wide, gap 10, numbered, nothing editable".
20. "3. a video with a duration shows its length and the play mark; without one, its number": width 180px becomes 150px.
21. "11. an edit sizes tiles from its dimensions and puts chips on the tagged shots": widths become 150px each. Name left as it is; say if you want it renamed.
22. "7. failed on b: the mark is on b, the page does not close on tap, Done still does": tile states ['', 'failed', ''] become ['done', 'failed', 'waiting'].
23. "12. the photo card rules are gone and the strip rules carry the §5 values": '.pw-outcome-status{margin-top:20px}' becomes '.pw-outcome-status{margin-top:18px;padding:0 4px}'.

reviewPlayedWith.test.tsx (one shared helper, `pick`, used by all four; no assertion in the checks themselves changes)
24. "(b) create waits for the returned review id before writing selected ids"
25. "(b) edit preloads tags then syncs removal and addition after save"
26. "(c) review tag error reports review_create for eight seconds and still shows saved review"
27. "staged wizard waits for the published review id and preserves mention markup"
   The helper now opens the sheet with the "Who did you play with?" button, taps a row and taps the sheet's Done.

reviewWizard130.test.tsx
28. "renders PostTaggedSection with the review label and placeholder": the placeholder is read from the opener's text, not an input.
29. "keeps the post Tagged defaults unchanged": same.

wizardFixes134.test.tsx
30. "Done and an outside tap both close the results": the results are in the sheet, which covers the page, so there is no outside tap. Rewritten with Done and Escape. RENAME to "Done and Escape both close the sheet". (This file replaces the sheet shell with a stand-in that has no dimmed page, so the dimmed-page tap is covered in brief220.test.tsx, not here.)
31. "the first outside tap on an avatar closes the list without toggling": the swallowed first tap no longer exists, because the page avatars are covered while the sheet is open. Rewritten to keep its point: closing toggles nothing and the next avatar tap toggles once. RENAME to "closing the sheet toggles nothing; the next avatar tap toggles once".
