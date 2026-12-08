# Brief 136 — STOP at the first affected run

Baseline: 13,077 tests / 1,084 files (Brief 135, 97a52a2dff). No shards run.

## The failure (1 of 1,342 affected tests, 89 files)
`src/test/reviewCourseSearch.test.tsx:262`, "wiring > Post or review opens the new sheet; CourseTagSheet loses only the review branch":

    expect(flow).toContain('<ReviewCourseSearchSheet');

Tool output: `AssertionError: expected '/**\n * ComposerFlowSheet — direct Po…' to contain '<ReviewCourseSearchSheet'`.

Cause: Brief 136 §1–2 moves the search into the picker, so ComposerFlowSheet no longer renders ReviewCourseSearchSheet (its only remaining caller is ReviewReceipt's Review another). This test is not on the brief's authorised list. Nothing was changed after the failure.

Proposed fix for Ben's ruling: in that assertion only, replace
`expect(flow).toContain('<ReviewCourseSearchSheet');` with
`expect(flow).toContain('<PostReviewPicker');` and add
`expect(readFileSync('src/features/composer-flow/PostReviewPicker.tsx', 'utf8')).toContain('<ReviewCourseSearchBody');`
so the test still proves Post or review reaches the new course search. The other assertions in that test stay as they are.

## Affected runs
- Related to every changed module (`vitest related`): 1,164 tests / 82 files, 1 failed (above). JSON: affected-1-related.json.
- Remaining files that name the changed modules in source checks: 178 / 7, 0 failed. JSON: affected-1-extra.json.
- Typecheck (`tsgo -b --noEmit`): exit 0.

## What is built
- `ReviewCourseSearchBody.tsx`: the idle/results reads, three sections, skeletons, results, no match, ask, CourseRow and analytics, with `surface="sheet" | "glass"`. The host keeps the field and passes `q` in (the field lives in KeyboardSearchSheet on the receipt). ReviewCourseSearchSheet keeps its props and re-exports CourseRow for ReviewReceipt.
- PostReviewPicker: 'tiles' | 'search'; expand/collapse (back, Escape, own history entry); Close/backdrop close the whole picker; swipe that follows the finger (80px / 0.6px/ms, half fade at 200px, 220ms spring); visualViewport keyboard lift (+12px, 250ms) and nav hidden via `composerFlowStore.pickerKeyboard`; glass values from mock136; reduce-transparency rules.
- ComposerFlowSheet: idle prefetch on open (session id, guests skipped, same key/queryFn via `reviewCourseIdleQuery`; min from the cached Top 100 config, no new feed_config read); rv2-course seeding; view-transition morph (one named thumb, `morphCourseId` set then cleared, flushSync close, await unwind, navigate, hero decode capped at 600ms) and the 200ms black fallback (chips always).
- Radius on the morph: on `::view-transition-image-pair` with overflow hidden, because overriding the group's own animation would cancel the morph. The group keeps overflow hidden.
- New `src/test/pickerSearch136.test.tsx`: 25 tests, passing.
- Authorised edits (passing): postReviewPicker135 "the Review tile opens Review a golf course and hides the picker; closing it returns" (old: `expect(screen.getByTestId('course-search')).toBeInTheDocument(); await gone();`), its backdrop/Escape test's tile-tap half (old: `expect(screen.getByTestId('course-search')).toBeInTheDocument(); fireEvent.click(screen.getByRole('button', { name: 'close-search' }));`), and postOrReviewSheet "search opens the Review a course sheet…" (old: `expect(screen.getByTestId('picker')).toBeInTheDocument();` against the mocked sheet). Each file gained a ReviewCourseSearchBody mock to do it; close-first navigation assertions kept.

## Device checks
Not done: the sandbox has no signed-in member or iPhone. Morph on iOS, keyboard tracking, reduced transparency and the notch all need Ben's device.

No SQL, migrations or feed_config changes.
