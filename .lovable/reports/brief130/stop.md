# Brief 130 — STOP before shards

Baseline 13,003/1,078 (e23ef4d7d6). Affected run: 82 files, 1,147 tests: 1,107 passed, 40 failed in 15 files. New file reviewWizard130.test.tsx: 24/24 pass. No test edited. No SQL/migrations/feed_config.

## Failing tests
- src/features/review-v2/__tests__/reviewPhase2.test.ts > what came off the composer > keeps the shared counter on step 1 and uses the score heading on step 2
- src/test/allHeroesMatch.test.tsx > ALL_HEROES_MATCH review wizard step 1 > the photo header flows from the shared reference
- src/test/allHeroesMatch.test.tsx > HERO_350 — every photo hero is 350px with the notch counted inside > the review photo header flows with no safe-area term
- src/test/brief13HeadingCanon.test.tsx > brief 13 heading canon > Review v2 Remove review sheet title spreads SECTION_TITLE
- src/test/brief13HeadingCanon.test.tsx > brief 13 heading canon > ReviewComposerV2 step heading keeps 24 and takes -0.035em / 1.05
- src/test/canonicalHeadingFollowups.test.tsx > three sheet titles take SECTION_TITLE > ReviewHoleTags.tsx sheet title carries the canonical class
- src/test/composerHoleTags.test.tsx > COMPOSER_HOLES_1 optional assignments > Confirm tag assigns and advances to the next untagged shot
- src/test/composerHoleTags.test.tsx > COMPOSER_HOLES_1 optional assignments > Remove tag clears the assignment and re-enables the grid
- src/test/composerHoleTags.test.tsx > COMPOSER_HOLES_1 optional assignments > confirming the last tagged shot reads All tagged and is disabled
- src/test/composerHoleTags.test.tsx > COMPOSER_HOLES_1 optional assignments > opening a row on a tagged shot enters the tagged state; an untagged row starts fresh
- src/test/composerHoleTags.test.tsx > COMPOSER_HOLES_1 optional assignments > tapping the selected hole again deselects it and disables Confirm tag; a different tap moves the selection
- src/test/composerHoleTags.test.tsx > COMPOSER_HOLES_1 optional assignments > two photographs can choose the same used hole
- src/test/heroStartLine.test.tsx > HERO_START_LINE ruling > keeps the review offset measured, with the first-paint fallback
- src/test/reviewComposerChrome.test.tsx > claims canvas in edit mode and releases once
- src/test/reviewComposerChrome.test.tsx > claims canvas on step 2 and releases once
- src/test/reviewComposerChrome.test.tsx > claims transparent photo then canvas after folding, overlay=false, with one unmount release
- src/test/reviewComposerChrome.test.tsx > claims transparent photo then canvas after folding, overlay=true, with one unmount release
- src/test/reviewConfirmationRedesign.test.tsx > failed keeps failure body and no bar
- src/test/reviewConfirmationRedesign.test.tsx > false full-score flag omits the row; Top 100 uses actual list/rated count
- src/test/reviewConfirmationRedesign.test.tsx > receipt hero reuses the photo block but omits its reference line
- src/test/reviewConfirmationRedesign.test.tsx > share off is saved and never links to Clubhouse
- src/test/reviewConfirmationRedesign.test.tsx > uploading has count/bar; publishing fills bar; published flips in place
- src/test/reviewCourseSearch.test.tsx > list rules > explainer and Be the ordinal follow the threshold
- src/test/reviewEditorSafety.test.tsx > confirm before a save that loses content > (d) clearing published text or removing a published photo raises the sheet; Keep submits nothing, Remove and save submits
- src/test/reviewEditorSafety.test.tsx > removing a review states what it takes > (f) the remove-review confirm names the media count
- src/test/reviewPlayedWith.test.tsx > review Played with > (a) personal wizard puts unchanged selection after text and before the tray
- src/test/reviewPlayedWith.test.tsx > review Played with > (b) create waits for the returned review id before writing selected ids
- src/test/reviewPlayedWith.test.tsx > review Played with > (b) edit preloads tags then syncs removal and addition after save
- src/test/reviewPlayedWith.test.tsx > review Played with > (c) review tag error reports review_create for eight seconds and still shows saved review
- src/test/reviewPlayedWith.test.tsx > review Played with > staged wizard waits for the published review id and preserves mention markup
- src/test/reviewReceiptAverageLine.test.tsx > receipt displayed-average comparison > always shows the equality line when 7.8 matches 7.8
- src/test/reviewReceiptAverageLine.test.tsx > receipt displayed-average comparison > does not invent a comparison without an overall score
- src/test/reviewReceiptAverageLine.test.tsx > receipt displayed-average comparison > measures an above-average 8.4 as 0.6 above 7.8
- src/test/reviewReceiptAverageLine.test.tsx > receipt displayed-average comparison > names the displayed average and measures 7.3 against 7.8, not avg_before 8.1
- src/test/reviewReceiptAverageLine.test.tsx > receipt displayed-average comparison > shows the first-member title and score sub when the community average is null
- src/test/reviewReceiptAverageLine.test.tsx > receipt displayed-average comparison > shows the first-member title and score sub with one rating
- src/test/reviewReceiptAverageLine.test.tsx > receipt displayed-average comparison > uses the equality line when the absolute gap rounds below one tenth
- src/test/reviewReceiptHero.test.tsx [ src/test/reviewReceiptHero.test.tsx ]
- src/test/reviewReceiptNextCourse.test.tsx > Find another course search pick opens the same empty course B wizard
- src/test/reviewReceiptNextCourse.test.tsx > Review another opens course B at the first step with empty scores and text
- src/test/reviewReceiptNextCourse.test.tsx > an external route course change never renders the course A receipt for B
- src/test/reviewStepOne.test.tsx [ src/test/reviewStepOne.test.tsx ]

## Proposed rulings
Inside the authorised list (proposed edits, awaiting confirmation):
- reviewComposerChrome ×4, reviewStepOne (file), reviewReceiptHero (file), allHeroesMatch ×2, heroStartLine ×1: assert the deleted compact header / photo fold (`data-header-form`, `--review-header-height`, ReviewComposerHeader, stepOneFold). Rewrite against the scrolling hero.
- reviewCourseSearch "explainer" : old threshold sentence ("reviewed" → "scored").

Outside the list (STOP — each from a brief/mock change):
- composerHoleTags ×6: buttons "Confirm tag"/"Remove tag"/"All tagged" are now "Tag to the {n}th" / "Clear tag" (§2.5).
- canonicalHeadingFollowups (hole sheet title), brief13HeadingCanon ×2 (remove-sheet title source, step heading h1 source): sheets/heading rebuilt to the mock.
- reviewConfirmationRedesign ×5, reviewReceiptAverageLine ×7, reviewReceiptNextCourse ×3: receipt rebuilt into rows (§4); old titles/average sentences/failure copy and selectors gone.
- reviewEditorSafety ×2: edit-loss button is "Save anyway"; remove sheet copy per mock.
- reviewPlayedWith ×5, reviewPhase2 ×1: Played with now renders the post's Tagged section (.pw-tagged-person, not .pf4-with-result / "Remove {name}"); step 1 heading replaced. Save/tag-write logic itself unchanged.

## Typecheck fix (authorised category: removed compact header / photo fold)
- reviewStepOne.test.tsx: removed describe 'header fold' (3 tests on isStepOneEmpty/usePhotoHeaderForm, e.g. "edit mode starts compact") and 9 'header forms' tests rendering ReviewComposerHeader (e.g. "compact header leads with region and the score when reviewed"); kept the locale-plural test. Why: the module is deleted by §1.
- reviewReceiptHero.test.tsx: removed "receipt and Step 1 photo heroes produce identical box geometry" (compares against ReviewComposerHeader). Why: same.
Now loading, these files show 4 further failures: "step 1 footer > skip renders only when a skip label is given" (skip link — authorised), and outside the list: "photo row > step 1 tiles are 88px…", "photo row > empty step 1 shows the 88px Add…", "receipt hero uses Step 1 geometry…". Awaiting rulings.
