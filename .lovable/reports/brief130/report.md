# Brief 130 — report after Ben's ruling (stop ba1c64dfb9)

## Totals
- Baseline: 13,003 tests / 1,078 files (e23ef4d7d6).
- Affected files after ruling: 82 files, 1,160/1,160 pass.
- Four sequential shards: 3,148 / 3,155 / 3,287 / 3,426 (270/270/270/269 files), all pass.
- Final: 13,016 / 1,079. Delta +13 tests, +1 file.

## Reconciliation (+13)
- reviewWizard130.test.tsx (new file): +26 (24 brief tests + 2 ruling-required hero reference-line tests).
- reviewStepOne.test.tsx: 21 -> 6, -15:
  - 5 "header fold" tests removed: "empty only on step 1 with nothing in it and not editing", "folds on speak…", "folds on type…", "folds on pick…", "edit mode starts compact". DISCLOSURE: the stop report said 3; the file actually held 5. All 5 test the deleted stepOneFold module.
  - 9 "header forms" tests removed (approved): photo header is one block…; photo-band fade…; course page masthead…; kicker rule…; leads the reference line with the members' score…; omits the score with 0 reviews…; content-sized photo height…; compact header carries region only…; compact header leads with region and the score…. Kept: "splits the members copy…".
  - 1 removed (authorised): "step 1 footer > skip renders only when a skip label is given; button is 54px" — no skip link on step 1.
  - 2 rewritten (sizes only): "photo row > step 1 tiles are 88px…" -> "…92×116…" (old `expect(add.style.width).toBe('56px')`); "empty step 1 shows the 88px Add…" -> "…92×116 Add…" (old `.toBe('88px')`). Sizes are CSS-owned, asserted from review-wizard130.css; order, aside and chip assertions kept.
- reviewComposerChrome.test.tsx: 4 -> 6, +2. Old: "claims transparent photo then canvas after folding" ×2, "claims canvas on step 2", "claims canvas in edit mode" (asserted `data-header-form` compact/photo). New: step 1 transparent in create ×2 and edit ×2 (overlay false/true), step 2 canvas ×2; one release on unmount each.
- reviewReceiptHero.test.tsx: 3 -> 3. "receipt and Step 1 photo heroes produce identical box geometry" restored and rewritten to compare with ReviewStepOneHero (was ReviewComposerHeader). "receipt hero uses Step 1 geometry" passes unchanged.
- Count-neutral edits (old assertion -> why):
  - allHeroesMatch ×2: `reviewComposerHeader.css toContain('.rv2-header--photo { height: auto; }')` -> ReviewStepOneHero renders ReviewCourseHero default branch, no height/safe-area. Shared-reference assertions kept.
  - heroStartLine ×1: `style.setProperty('--review-header-height'…)` and `var(--review-header-height, …)` -> ReviewStepOneHero on the default branch with HERO_CONTENT_TOP; `not PHOTO_HEADER_H_CSS` kept.
  - reviewPhase2 ×1: `toContain('{step === FIRST_STEP && <ReviewStepHeading')` -> step 1 "Step 1 of 2" kicker, no ComposerStepHeader bars; step 2 score heading kept.
  - brief13HeadingCanon ×2: copy `Remove review?` -> `Remove your review?` (SECTION_TITLE spread kept); step heading `<h1 style={{ fontSize: 24…` -> step 1 spreads SECTION_TITLE; step 2 heading 24 / -0.035em / 1.05 asserted from CSS.
  - composerHoleTags ×6: `'Confirm tag'` -> `'Tag it to the {nth}'` with a hole, `'Pick a hole'` when disabled. Remove tag / All tagged and every behaviour unchanged.
  - reviewPlayedWith ×5: `.pf4-with-result` -> `.pw-tagged-result`; `[data-testid="played-with"]` -> `[data-testid="post-tagged"]`; `Remove Thomas Holmes` -> `Tag Thomas Holmes` (pressed). Behaviour assertions unchanged.
  - reviewEditorSafety ×2: `Remove and save` -> `Save anyway`; remove sentence -> "Your score, your words, 1 photo and 2 videos come off the course page and the Clubhouse. This can’t be undone."
  - reviewConfirmationRedesign ×4 (5th passed after fix 1 with no edit): status copy -> kicker+title rows ("On the course pageSaved…", "Live in the ClubhousePosted", "Upload failedYour review didn’t go up…", "Top 100#9 on the GB&I listYou’ve rated 4 courses on it").
  - reviewReceiptAverageLine ×7: "is now 7.8 from 3 members" / "Your 7.3 is 0.5 below it" (displayed average) -> members row vs avg_before ("Yours is 0.8 below the first two", "0.3 above", "matches"), first-member and no-overall cases kept.
  - reviewReceiptNextCourse ×3: selector `header [data-photo-header] div` -> `[data-step1-hero] [data-photo-header] div`; behaviour unchanged and passing.
  - reviewCourseSearch ×1: explainer sentence ("reviewed" -> "scored", new second sentence).
- canonicalHeadingFollowups: unchanged, passes after fix 2.

## App fixes (ruling 1, 2)
- ReviewStepOneHero and ReviewReceipt render ReviewCourseHero on the default branch (objectPosition only); the 300px hero rule removed.
- Hole sheet title: `hole-photo-fast-title canon-sheet-title` (layout-only CSS). Remove sheet spreads SECTION_TITLE. Step 1 title spreads SECTION_TITLE; local font values removed.

## Open
- Ben to confirm the 2 extra header-fold removals (5, not 3).
- Business-actor Played with test still selects `[data-testid="played-with"]`, so its absence check now passes trivially. Not edited (outside the ruling).
- No SQL, migrations or feed_config. Signed-in device checks not possible here.
