# Brief 128 — original affected-gate stop and approved recovery

**Historical stop evidence. Ben’s scoped 13:17 corrections are now applied; the affected rerun passes 8,515/8,515 and four sequential shards pass 13,003/13,003 across 1,078 files. Rejected uppercase-name test changes were not applied. Exact disclosures: `.lovable/reports/brief128/approved-corrections.md`; final counts/records: `.lovable/reports/brief128/report.md`.**

Baseline: Brief 129, **12,937 / 1,077**, report `160494be25`.
Affected gate: **8,476/8,509 passed, 33 failed, 610 files**. New postWizard128 at that gate: **59/60**. After Ben's confirmed notification ruling, expected complete-suite inventory is **13,003 / 1,078**, solely +66/+1 from postWizard128; not verified by a full run. The six additional cases and two directly authorised rule updates are disclosed in the build report; the separate notification-only run passed 11/11, with 55 cases skipped. The original 33-failure proposals below are retained as evidence; only Ben’s later scoped approvals were applied.

At the original gate no existing test was edited, renamed, deleted or rewritten. The approved recovery changes no existing-file count; every affected existing file retains its baseline count (see affected-reconciliation.json). The preview's latest log reports build OK.

## Exact failures and proposed corrections

### 1. `src/test/brief23PostStrip.test.tsx` — Brief 23 edit badge badge on every media tile and not on the add tile
Location: `src/features/post-v2/components/golf/GolfPostSections.tsx:182:152`.
```text
Error: [vitest] No "PlayGlyph" export is defined on the "@/features/post-v2/components/SlideThumb" mock. Did you forget to return it from "vi.mock"?
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 2. `src/test/brief23PostStrip.test.tsx` — Brief 23 edit badge badge tap opens the studio with a course tagged, never the tile tap
Location: `src/features/post-v2/components/golf/GolfPostSections.tsx:182:152`.
```text
Error: [vitest] No "PlayGlyph" export is defined on the "@/features/post-v2/components/SlideThumb" mock. Did you forget to return it from "vi.mock"?
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 3. `src/test/brief23PostStrip.test.tsx` — Brief 23 edit badge tile tap keeps the shot-tag path
Location: `src/features/post-v2/components/golf/GolfPostSections.tsx:182:152`.
```text
Error: [vitest] No "PlayGlyph" export is defined on the "@/features/post-v2/components/SlideThumb" mock. Did you forget to return it from "vi.mock"?
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 4. `src/test/brief23PostStrip.test.tsx` — Brief 23 edit badge shot chip ends before the badge
Location: `src/features/post-v2/components/golf/GolfPostSections.tsx:182:152`.
```text
Error: [vitest] No "PlayGlyph" export is defined on the "@/features/post-v2/components/SlideThumb" mock. Did you forget to return it from "vi.mock"?
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 5. `src/test/brief23PostStrip.test.tsx` — Brief 23 hold and drag hold 300ms, move, release over slot 3 reorders (0, 2) once
Location: `src/features/post-v2/components/golf/GolfPostSections.tsx:182:152`.
```text
Error: [vitest] No "PlayGlyph" export is defined on the "@/features/post-v2/components/SlideThumb" mock. Did you forget to return it from "vi.mock"?
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 6. `src/test/brief23PostStrip.test.tsx` — Brief 23 hold and drag moving 12px inside 300ms neither lifts nor reorders
Location: `src/features/post-v2/components/golf/GolfPostSections.tsx:182:152`.
```text
Error: [vitest] No "PlayGlyph" export is defined on the "@/features/post-v2/components/SlideThumb" mock. Did you forget to return it from "vi.mock"?
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 7. `src/test/brief23PostStrip.test.tsx` — Brief 23 hold and drag pointer cancel restores the order
Location: `src/features/post-v2/components/golf/GolfPostSections.tsx:182:152`.
```text
Error: [vitest] No "PlayGlyph" export is defined on the "@/features/post-v2/components/SlideThumb" mock. Did you forget to return it from "vi.mock"?
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 8. `src/test/brief23PostStrip.test.tsx` — Brief 23 hint line shows with two items, above the hole line
Location: `src/test/brief23PostStrip.test.tsx:98:25`.
```text
TestingLibraryElementError: Unable to find an element by: [data-testid="reorder-hint"]
```
Complete the SlideThumb mock with all real exports using an async importOriginal spread, retaining only default: () => null as the override. For the chip case, change the obsolete right=38px assertion to right=6px and assert pencil top=6px (not bottom); rename only that case to describe the new positions. For the hint case, replace the two-paragraph/reorder-hint assertion with exactly one hole-line following the strip and no reorder-hint; rename only that case. Preserve every hold/drag and writer assertion.

### 9. `src/test/clubhouseExploreHeadingCanon.test.tsx` — brief 11 canonical headings post-v2 BottomSheet title
Location: `src/test/clubhouseExploreHeadingCanon.test.tsx:59:69`.
```text
AssertionError: expected [ '', '', '', '' ] to deeply equal [ '21px', '700', '-0.035em', '1.05' ]
```
Proposed APP correction, not a test correction: restore the existing canonical TITLE spread on the BottomSheet title (style={{ ...TITLE, color: CT.ink }}), retaining the new class. This preserves exactly the same requested 21/700/-.035em/1.05 canon and the existing passing assertion; no test edit is needed.

### 10. `src/test/pf3aVideoComposerMounted.test.tsx` — PF3A mounted composer media transitions switches long-video header and publish button to post mode and restores title and details after photo removal
Location: `src/test/pf3aVideoComposerMounted.test.tsx:57:18`.
```text
Error: Found multiple elements with the text: New video
```
Scope all New video/New post queries to within(screen.getByTestId('composer-hero')) so hidden island-fold text cannot match. Before adding the photo, open Edit first slide, find the dialog with name '', click its sole unnamed Add button (the translation mock remains unchanged), change the existing hidden file input, then Close the editor. Preserve every title/description/gear/media-transition and publish assertion; do not change the app for the fixture.

### 11. `src/test/postFlowScreens.test.tsx` — course sheet and photo flows dedupes played before popular and preserves metadata after selection
Location: `src/test/postFlowScreens.test.tsx:24:529`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Done"
```
Use the canonical uppercase action names: DONE, SHARE LINK, VIEW POST, KEEP USING THE APP, VIEW SCHEDULED. Change .pf-fact to [data-outcome-fact] for confirmed completion facts. Replace the obsolete bare edit result fixture with isEdit:true, actorName and a remote image in mediaPreviews; assert no automatic dismissal after 2200ms, the remote image is present, and DONE calls onDone once. Rename only the auto-dismiss case to describe the explicit edit-saved confirmation. Retain callback, post-id, no-bubbling and upload-percentage assertions.

### 12. `src/test/postFlowScreens.test.tsx` — success lifecycle and actions plain edit confirmation preserves auto-dismiss
Location: `src/test/postFlowScreens.test.tsx:34:244`.
```text
AssertionError: expected "spy" to be called 1 times, but got 0 times
```
Use the canonical uppercase action names: DONE, SHARE LINK, VIEW POST, KEEP USING THE APP, VIEW SCHEDULED. Change .pf-fact to [data-outcome-fact] for confirmed completion facts. Replace the obsolete bare edit result fixture with isEdit:true, actorName and a remote image in mediaPreviews; assert no automatic dismissal after 2200ms, the remote image is present, and DONE calls onDone once. Rename only the auto-dismiss case to describe the explicit edit-saved confirmation. Retain callback, post-id, no-bubbling and upload-percentage assertions.

### 13. `src/test/postFlowScreens.test.tsx` — success lifecycle and actions share uses existing share hook and post id
Location: `src/test/postFlowScreens.test.tsx:35:135`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Share link"
```
Use the canonical uppercase action names: DONE, SHARE LINK, VIEW POST, KEEP USING THE APP, VIEW SCHEDULED. Change .pf-fact to [data-outcome-fact] for confirmed completion facts. Replace the obsolete bare edit result fixture with isEdit:true, actorName and a remote image in mediaPreviews; assert no automatic dismissal after 2200ms, the remote image is present, and DONE calls onDone once. Rename only the auto-dismiss case to describe the explicit edit-saved confirmation. Retain callback, post-id, no-bubbling and upload-percentage assertions.

### 14. `src/test/postFlowScreens.test.tsx` — success lifecycle and actions view post calls destination without closing by bubbling
Location: `src/test/postFlowScreens.test.tsx:36:195`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "View post"
```
Use the canonical uppercase action names: DONE, SHARE LINK, VIEW POST, KEEP USING THE APP, VIEW SCHEDULED. Change .pf-fact to [data-outcome-fact] for confirmed completion facts. Replace the obsolete bare edit result fixture with isEdit:true, actorName and a remote image in mediaPreviews; assert no automatic dismissal after 2200ms, the remote image is present, and DONE calls onDone once. Rename only the auto-dismiss case to describe the explicit edit-saved confirmation. Retain callback, post-id, no-bubbling and upload-percentage assertions.

### 15. `src/test/postFlowScreens.test.tsx` — success lifecycle and actions keep using closes without cancelling job
Location: `src/test/postFlowScreens.test.tsx:37:183`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Keep using the app"
```
Use the canonical uppercase action names: DONE, SHARE LINK, VIEW POST, KEEP USING THE APP, VIEW SCHEDULED. Change .pf-fact to [data-outcome-fact] for confirmed completion facts. Replace the obsolete bare edit result fixture with isEdit:true, actorName and a remote image in mediaPreviews; assert no automatic dismissal after 2200ms, the remote image is present, and DONE calls onDone once. Rename only the auto-dismiss case to describe the explicit edit-saved confirmation. Retain callback, post-id, no-bubbling and upload-percentage assertions.

### 16. `src/test/postFlowScreens.test.tsx` — success lifecycle and actions confirmed hole write adds one completion fact
Location: `src/test/postFlowScreens.test.tsx:40:344`.
```text
AssertionError: expected  to have a length of 1 but got +0
```
Use the canonical uppercase action names: DONE, SHARE LINK, VIEW POST, KEEP USING THE APP, VIEW SCHEDULED. Change .pf-fact to [data-outcome-fact] for confirmed completion facts. Replace the obsolete bare edit result fixture with isEdit:true, actorName and a remote image in mediaPreviews; assert no automatic dismissal after 2200ms, the remote image is present, and DONE calls onDone once. Rename only the auto-dismiss case to describe the explicit edit-saved confirmation. Retain callback, post-id, no-bubbling and upload-percentage assertions.

### 17. `src/test/postFlowScreens.test.tsx` — success lifecycle and actions scheduled buttons open list and finish separately
Location: `src/test/postFlowScreens.test.tsx:41:265`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "View scheduled"
```
Use the canonical uppercase action names: DONE, SHARE LINK, VIEW POST, KEEP USING THE APP, VIEW SCHEDULED. Change .pf-fact to [data-outcome-fact] for confirmed completion facts. Replace the obsolete bare edit result fixture with isEdit:true, actorName and a remote image in mediaPreviews; assert no automatic dismissal after 2200ms, the remote image is present, and DONE calls onDone once. Rename only the auto-dismiss case to describe the explicit edit-saved confirmation. Retain callback, post-id, no-bubbling and upload-percentage assertions.

### 18. `src/test/postOrReviewSheet.test.tsx` — direct entry sheet renders a heading and Post then OR then Review, without a counter or NEXT
Location: `src/test/postOrReviewSheet.test.tsx:49:42`.
```text
Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m
```
Change the entry-order case to data-entry-section values ['review','post'], no .post-or-review-divider or .post-or-review-icon, and retain no-counter/no-NEXT/fullHeight assertions; rename only this case. Select file inputs by capture='environment' (camera) and multiple (library), not their old array positions. Select buttons by Take photo or video / Choose from library. Keep exact files, activation-tick call counts, analytics, ten-media cap and close-first navigation assertions. Select [data-entry-section='review'] in the no-suggestions case; retain its one search control/last-child assertion.

### 19. `src/test/postOrReviewSheet.test.tsx` — direct entry sheet camera clicks only its own input synchronously
Location: `src/test/postOrReviewSheet.test.tsx:61:28`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Post from camera"
```
Change the entry-order case to data-entry-section values ['review','post'], no .post-or-review-divider or .post-or-review-icon, and retain no-counter/no-NEXT/fullHeight assertions; rename only this case. Select file inputs by capture='environment' (camera) and multiple (library), not their old array positions. Select buttons by Take photo or video / Choose from library. Keep exact files, activation-tick call counts, analytics, ten-media cap and close-first navigation assertions. Select [data-entry-section='review'] in the no-suggestions case; retain its one search control/last-child assertion.

### 20. `src/test/postOrReviewSheet.test.tsx` — direct entry sheet library clicks only its own input synchronously
Location: `src/test/postOrReviewSheet.test.tsx:61:28`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Post from library"
```
Change the entry-order case to data-entry-section values ['review','post'], no .post-or-review-divider or .post-or-review-icon, and retain no-counter/no-NEXT/fullHeight assertions; rename only this case. Select file inputs by capture='environment' (camera) and multiple (library), not their old array positions. Select buttons by Take photo or video / Choose from library. Keep exact files, activation-tick call counts, analytics, ten-media cap and close-first navigation assertions. Select [data-entry-section='review'] in the no-suggestions case; retain its one search control/last-child assertion.

### 21. `src/test/postOrReviewSheet.test.tsx` — direct entry sheet camera files open the studio with original files and close the sheet
Location: `src/test/postOrReviewSheet.test.tsx:75:21`.
```text
AssertionError: expected "spy" to be called with arguments: [ 'composer_post_source', …(1) ][90m
```
Change the entry-order case to data-entry-section values ['review','post'], no .post-or-review-divider or .post-or-review-icon, and retain no-counter/no-NEXT/fullHeight assertions; rename only this case. Select file inputs by capture='environment' (camera) and multiple (library), not their old array positions. Select buttons by Take photo or video / Choose from library. Keep exact files, activation-tick call counts, analytics, ten-media cap and close-first navigation assertions. Select [data-entry-section='review'] in the no-suggestions case; retain its one search control/last-child assertion.

### 22. `src/test/postOrReviewSheet.test.tsx` — direct entry sheet library files open the studio with original files and close the sheet
Location: `src/test/postOrReviewSheet.test.tsx:75:21`.
```text
AssertionError: expected "spy" to be called with arguments: [ 'composer_post_source', …(1) ][90m
```
Change the entry-order case to data-entry-section values ['review','post'], no .post-or-review-divider or .post-or-review-icon, and retain no-counter/no-NEXT/fullHeight assertions; rename only this case. Select file inputs by capture='environment' (camera) and multiple (library), not their old array positions. Select buttons by Take photo or video / Choose from library. Keep exact files, activation-tick call counts, analytics, ten-media cap and close-first navigation assertions. Select [data-entry-section='review'] in the no-suggestions case; retain its one search control/last-child assertion.

### 23. `src/test/postOrReviewSheet.test.tsx` — direct entry sheet keeps the existing ten-media cap
Location: `src/test/postOrReviewSheet.test.tsx:95:21`.
```text
AssertionError: expected "spy" to be called with arguments: [ 'composer_post_source', …(1) ][90m
```
Change the entry-order case to data-entry-section values ['review','post'], no .post-or-review-divider or .post-or-review-icon, and retain no-counter/no-NEXT/fullHeight assertions; rename only this case. Select file inputs by capture='environment' (camera) and multiple (library), not their old array positions. Select buttons by Take photo or video / Choose from library. Keep exact files, activation-tick call counts, analytics, ten-media cap and close-first navigation assertions. Select [data-entry-section='review'] in the no-suggestions case; retain its one search control/last-child assertion.

### 24. `src/test/postOrReviewSheet.test.tsx` — direct entry sheet no suggestions leaves search as the last review control
Location: `src/test/postOrReviewSheet.test.tsx:126:44`.
```text
AssertionError: expected …(2) to have a length of 1 but got 2
```
Change the entry-order case to data-entry-section values ['review','post'], no .post-or-review-divider or .post-or-review-icon, and retain no-counter/no-NEXT/fullHeight assertions; rename only this case. Select file inputs by capture='environment' (camera) and multiple (library), not their old array positions. Select buttons by Take photo or video / Choose from library. Keep exact files, activation-tick call counts, analytics, ten-media cap and close-first navigation assertions. Select [data-entry-section='review'] in the no-suggestions case; retain its one search control/last-child assertion.

### 25. `src/test/postPageFollowup.test.tsx` — tag-sheet photo editor handoff closes the tag sheet before opening editing for the selected photo
Location: `src/test/postPageFollowup.test.tsx:61:28`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Edit photo"
```
Change only the EDIT PHOTO button selector from 'Edit photo' to 'EDIT PHOTO'. Preserve events=['close','edit'], tag-sheet departure and selected-photo-id assertions.

### 26. `src/test/postUploadCoverCorrections.test.tsx` — posting upload and cover corrections custom 19.75s choice replaces only the first tile and is the only pressed extracted frame
Location: `src/test/postUploadCoverCorrections.test.tsx:40:20`.
```text
AssertionError: expected [ <button …(4)>…(1)</button>, …(4) ] to have a length of 4 but got 5
```
In the custom-frame case only, expect five frame buttons, pressed values ['true','false','false','false','false'], and append 'Cover frame at 20.6 seconds' to the existing exact labels. Keep the first frame's 19.75s source/key and all cover seeking/selection assertions; the shared videoCoverSelection helper remains four suggestions and is untouched.

### 27. `src/test/postWithErrorSurface.test.ts` — Played with save errors submit failure still resolves the post, reports diagnostics and omits success names
Location: `src/test/postWithErrorSurface.test.ts:94:20`.
```text
AssertionError: expected { kind: 'published', …(14) } to match object { kind: 'published', …(2) }
```
Change exactly the three result-shape assertions from playedWithNames to taggedNames, preserving [] / ['Thomas','Danny','Mike'] and all diagnostics/upload assertions. For both edit cases, complete useActiveActor's fixture with availableActors:[h.actor], and add a PostTaggedSection module mock exporting the same onToggle-controlled add-person button formerly mocked under PlayedWithSection. Leave the old shared PlayedWithSection mock and review tests untouched. Preserve the exact toast, failure event, success departure and no-error assertions.

### 28. `src/test/postWithErrorSurface.test.ts` — Played with save errors media submit failure still starts uploading and omits unsaved names
Location: `src/test/postWithErrorSurface.test.ts:100:20`.
```text
AssertionError: expected { kind: 'uploading', …(19) } to match object { kind: 'uploading', …(2) }
```
Change exactly the three result-shape assertions from playedWithNames to taggedNames, preserving [] / ['Thomas','Danny','Mike'] and all diagnostics/upload assertions. For both edit cases, complete useActiveActor's fixture with availableActors:[h.actor], and add a PostTaggedSection module mock exporting the same onToggle-controlled add-person button formerly mocked under PlayedWithSection. Leave the old shared PlayedWithSection mock and review tests untouched. Preserve the exact toast, failure event, success departure and no-error assertions.

### 29. `src/test/postWithErrorSurface.test.ts` — Played with save errors edit save sync error shows the same toast, tracks edit and reaches success
Location: `src/features/post-v2/StageComposer.tsx:622:53`.
```text
TypeError: Cannot read properties of undefined (reading 'find')
```
Change exactly the three result-shape assertions from playedWithNames to taggedNames, preserving [] / ['Thomas','Danny','Mike'] and all diagnostics/upload assertions. For both edit cases, complete useActiveActor's fixture with availableActors:[h.actor], and add a PostTaggedSection module mock exporting the same onToggle-controlled add-person button formerly mocked under PlayedWithSection. Leave the old shared PlayedWithSection mock and review tests untouched. Preserve the exact toast, failure event, success departure and no-error assertions.

### 30. `src/test/postWithErrorSurface.test.ts` — Played with save errors successful submit preserves saved names without a toast or failure event
Location: `src/test/postWithErrorSurface.test.ts:111:28`.
```text
AssertionError: expected { kind: 'published', …(14) } to match object { postId: 'post-1', …(1) }
```
Change exactly the three result-shape assertions from playedWithNames to taggedNames, preserving [] / ['Thomas','Danny','Mike'] and all diagnostics/upload assertions. For both edit cases, complete useActiveActor's fixture with availableActors:[h.actor], and add a PostTaggedSection module mock exporting the same onToggle-controlled add-person button formerly mocked under PlayedWithSection. Leave the old shared PlayedWithSection mock and review tests untouched. Preserve the exact toast, failure event, success departure and no-error assertions.

### 31. `src/test/postWithErrorSurface.test.ts` — Played with save errors successful edit emits no failure toast or event
Location: `src/features/post-v2/StageComposer.tsx:622:53`.
```text
TypeError: Cannot read properties of undefined (reading 'find')
```
Change exactly the three result-shape assertions from playedWithNames to taggedNames, preserving [] / ['Thomas','Danny','Mike'] and all diagnostics/upload assertions. For both edit cases, complete useActiveActor's fixture with availableActors:[h.actor], and add a PostTaggedSection module mock exporting the same onToggle-controlled add-person button formerly mocked under PlayedWithSection. Leave the old shared PlayedWithSection mock and review tests untouched. Preserve the exact toast, failure event, success departure and no-error assertions.

### 32. `src/test/postWizard128.test.tsx` — Brief 128 Tagged and Sharing actor chips select only available actors and disappear with a single actor
Location: `src/test/postWizard128.test.tsx:162:138`.
```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Shop"
```
New test's selector is wrong: the actual actor button's accessible name includes the avatar fallback name and visible name. Select the business actor structurally as container.querySelector('.pw-actors button[aria-pressed="false"]'), assert it exists, and click it; retain onActor(actors[1]) and one-actor omission assertions. No app change is proposed for this mock/selector failure.

### 33. `src/features/post-v2/__tests__/postPhase3.test.ts` — the media sheet cannot unmount the rail or the caption draws the shared header, not a counter of its own
Location: `src/features/post-v2/__tests__/postPhase3.test.ts:59:17`.
```text
AssertionError: expected 'import { AccountName } from \'@/featu…' to contain '<ComposerStepHeader step={1} total={1}'
```
Replace only the retired ComposerStepHeader source assertion with presence of <WizardIslands and <WizardHero, and absence of <ComposerStepHeader; rename only this case to describe the hero/islands. Keep every media-sheet sibling, caption, content-gate and no-local-counter assertion unchanged.

## Explicit dependent fixture/false-positive corrections

These are proposed as well, not silently included:
- postOrReviewSheet's two currently passing cancel cases (camera/library, lines 82–89) must use the same capture/multiple-based input selection; their no-handoff/no-analytics/open-sheet assertions stay identical.
- postFlowScreens' currently passing `unconfirmed hole tags do not render completion facts` (line 39) must query `[data-outcome-fact]` instead of the removed `.pf-fact`; its expected zero stays zero. Otherwise the assertion passes vacuously.
- The brief23 chip/hint case names, entry-order case name, edit-confirmation case name and postPhase3 header case name would change as listed above; counts stay unchanged and each old/new name/assertion will be disclosed in the next report.

## Confirmed notification rule — Ben, 8 December

Ben confirmed that he changed the live server: tags notify only visible recipients, never Only you, and Followers only when the tagged member follows the author or is an accepted friend. Notifications send after publication, including upload completion or scheduled publication, and read "{name} tagged you in a post." No SQL or trigger changes were made here.

The client now uses `NOTIFIED_OUTCOME_VISIBILITIES = ['anyone']` as its one-line rule for posted and scheduled outcomes: Everyone displays Notified with "{names}, tagged" and its mentioned sub-line; Followers and Only you display Tagged with names only. Restricted mention-only posts invent neither tagged names nor notification claims. Ben subsequently approved the scoped recovery; all affected tests and four sequential full-suite shards now pass, as detailed in the final report.

## Device checks

Signed-in screenshots are unavailable: auth-session refused with `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`. No signed-out or synthetic fixture rendering is claimed to verify the real composer. Ben's 390/320 checks remain, especially keyboard-up islands, canonical round marks and edit-saved photos.
