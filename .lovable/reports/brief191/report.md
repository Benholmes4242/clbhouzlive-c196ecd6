# Brief 191 — Business Reviews page redesign (phase two)

## Result

The redesign and Ben's amendment are complete. Every review counts exactly like every other review, including the club's own team's reviews. No Team badge, team line, `is_team`, `team_count` or team exclusion remains in this feature. `photo_count` remains, defensively parsed to 0 when absent. Ben states that the server already implements inclusive figures; no SQL, migration, live database query, new server function, deployment or publishing was performed.

The page has the analysis read (`all`, `recent`, selected course, limit 100) separately from the filter/sort list read; matching queries share their cache. The server summary supplies the average and stats. Analysis reviews supply dots, category averages, comparison and waiting rows. Replies require both management permission and business verification. Course chips and Brief 189's independent filter/sort controls remain, along with parameter handling and existing reply mutations.

The four new cards show the summary/dots/stats, category ratings, two-course comparison and manager-only waiting queue. Review cards have three-line collapsed text, photo counts, scope-relative category differences and permission-gated reply actions. Write/edit/delete sheets retain the canonical surface and existing write calls. Editors/analysts see the read-only presentation with no queue or reply actions. English keys and this brief's corresponding en-XA keys are saved.

## Decisions and amendment

Ben resolved all three original conflicts:
- One waiting review: **“1 review is waiting. It was written {when}.”** The replacement mock still has the ungrammatical plural; Ben's explicit ruling wins.
- The comparison table and both analytical sentences use **East / West**, dropping trailing “Course”. The summary and existing course controls retain canonical course naming.
- The first dot keeps the mock's **5px float above the axis**, with the mock's 6px bottom plus 18px margin and 11px stack increment.

`amendment.md` names everything removed and quotes all five removed new-test assertions, the three renamed/rewritten new cases and fixture changes. New Brief 191 cases went **66 → 61** solely because Ben explicitly requested removal of the team-line/team-card tests. The replacement mock is now `mock.html`; the earlier version is `mock-original.html`; `mock-amendment.diff` retains their exact difference. The replacement's illustrative figures are 8.4 / 9 reviews, East 5 / West 4 and 9 waiting; the app never hardcodes them.

## Historical stop and exact approval

The original focused run had 22 explained existing-test failures across seven files. After the amendment the same 22 names failed (250/272 across 13 files). The pre-edit related run was 8,234/8,254 across 552 files; its 20 failures were on the same list, with two source guards outside that scope. Ben approved all listed corrections on 14 Dec 2026; they were applied exactly in `98c77f320c`. No unexpected failure was retried or hidden.

`approved-edits.md` reproduces every failing assertion, reason and exact approved edit. `test-edits.diff` is the applied diff. `.lovable/reviews/brief191-stop.md` preserves the historical stop and now records its resolution. No existing test beyond the approved list was changed.

### Four existing cases deleted — individually reconciled

1. `src/test/brief189.test.tsx`, **reads "out of 10 · 9 reviews"**: `expect(screen.getByText('out of 10 · 9 reviews')).toBeTruthy()`. Removed because §1.1 replaces that single line with two lines; new Brief 191 summary tests cover it.
2. Same file, **reads "out of 10 · 1 review"**: `expect(screen.getByText('out of 10 · 1 review')).toBeTruthy()`. Same approved replacement, singular covered in Brief 191.
3. Same file, **reads "out of 10 · 0 reviews" with none**: `expect(screen.getByText('out of 10 · 0 reviews')).toBeTruthy()`. Empty-state behavior is covered by Brief 191; the obsolete line is gone.
4. `src/test/brief190.test.tsx`, **shows all five labels in server order in a 40px one-line column**: `await screen.findByText(names[0])`, then ordering and `w-10` / `whitespace-nowrap` / not `w-8` assertions. Removed because the Distribution component and bands are explicitly retired; Brief 191 asserts their absence.

### Existing names changed and new guard case

- `brief189`: **collapsed: paragraphs read as one run with no line break, still clamped to four lines** → **…three lines**. `expect(body().className).toContain('line-clamp-4')` → `…('line-clamp-3')`. Collapsed/expanded text assertions remain; the More/Less case's two class assertions also follow the new three-line rule.
- `brief190`: **the third stat reads Last 30 days and keeps the server figure** → **the third stat keeps the server figure and never reads This month**. The translated-word lookup becomes the third `[data-reviews-stats]` cell; its figure assertion remains `toBe('4')`. Real locale coverage in Brief 191 asserts “Last 30 days”.
- `cb90ReviewsNeutral`: **summary Awaiting stays white with a count of 0 / 3; list notices stay neutral** → **summary Waiting…**, two expanded names. `screen.getByText('Awaiting').parentElement` becomes the first stats child; all paint/no-amber assertions remain.
- `proLabelCoverage`: **wired: src/pages/BusinessReviewsPage.tsx** → **wired: src/components/business/reviews/ReviewCard.tsx**. Same PRO import assertion now follows the extracted card. Added **delegates: src/pages/BusinessReviewsPage.tsx** with the existing delegate assertion pattern. File count **73 → 74**.

Other approved rewrites retain their names: four verified-profile fixture additions; Brief 189 list-call index 0 → 1; CB101 identity-line selection by `[data-review-posted-as]`, preserving exactly-one and header containment; CB101 removal of its counter-versus-identity color equality (mock uses 0.42 versus 0.62); and courseRatingConsistency's canonical-helper guard now reads the extracted ReviewCard. The exact old/new assertions and fixture text are quoted in `approved-edits.md` and the applied diff. No i18next mock was altered to manufacture translated words.

## Verification commands and results

Focused Reviews checks: **269/269 across 13 files**, `focused.json`. Command:
```text
bunx vitest run src/test/brief184.test.tsx src/test/brief189.test.tsx src/test/brief190.test.tsx src/test/brief191.test.tsx src/test/cb100CoursesRowCaption.test.tsx src/test/cb101ReplySheetLine.test.tsx src/test/cb67BusinessWeekPlacement.test.tsx src/test/cb68DoNextPlacement.test.tsx src/test/cb75DotOneNoticeDot.test.tsx src/test/cb78PartC.test.tsx src/test/cb90ReviewsNeutral.test.tsx src/test/courseRatingConsistency.test.ts src/test/proLabelCoverage.test.ts --maxWorkers=2 --reporter=json --outputFile=/tmp/b191-focused.json
```

Related command:
```text
bunx vitest related --run src/pages/BusinessReviewsPage.tsx src/hooks/useBusinessReviews.ts src/components/business/reviews/reviewsMath.ts src/components/business/reviews/ReviewsCards.tsx src/components/business/reviews/ReviewCard.tsx src/components/business/reviews/ReviewSheets.tsx src/components/business/reviews/tokens.ts src/locales/en/common.json src/index.css src/test/brief191.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/b191-related.json
```
Result: **8,245/8,245 across 552 files**, no failing tests/suites, `related.json`.

Full-suite command for each quarter:
```text
bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b191-sN.json
```

| Quarter | Passed / executed | Files | Original separate record commit | Retained in resumed snapshot |
|---|---:|---:|---|---|
| 1 | 3,401 / 3,401 | 287 | f71438a731 | 8164f5641e |
| 2 | 3,443 / 3,443 | 287 | 76b6d041ad | 6a854f68b3 |
| 3 | 3,642 / 3,642 | 287 | 0d857f42e2 | 63cb0b3220 |
| 4 | 3,761 / 3,761 | 287 | 220a2d5220 | a92c0ac996 |

Quarters ran sequentially, each result checked and committed alone before the next began. The resumed snapshot did not contain their working files, but all original Git objects remained available. Each exact committed JSON was restored and separately retained; no rerun or result alteration occurred. Related JSON was likewise retained from the original commit.

Final typecheck: `oj typecheck -b --noEmit`, **exit 0**, `typecheck.txt`. No fresh platform build-errors entry was readable when the direct typecheck was started. Subsequent platform checks appeared; the final read at 2026-12-14T11:32:29Z is **build OK**. A direct development build or visual preview check in this resumed turn is not claimed.

Mutation evidence: `mutation.txt` records an isolated pre-Brief-191 application restore. The new test module cannot load because the newly introduced Reviews modules do not exist there; **zero cases executed**. This is a load failure, not evidence that all 61 assertions failed individually.

## Full-suite accounting

Starting baseline (Brief 190): **14,189 tests / 1,147 files**.
Final: **14,247/14,247 tests across 1,148 files**.

| File | Before | After | Delta |
|---|---:|---:|---:|
| brief191.test.tsx | 0 | 61 | +61 |
| brief189.test.tsx | 37 | 34 | −3 |
| brief190.test.tsx | 6 | 5 | −1 |
| proLabelCoverage.test.ts | 73 | 74 | +1 |
| cb90ReviewsNeutral.test.tsx | 12 | 12 | 0 (two names changed) |

Net **+58 tests / +1 file**: +61 −4 +1. `reconciliation.json` compares every expanded full test name and file against Brief 190's four committed records, including all renamed names. No missing, duplicate or unexpected files/count deltas. Brief 184, CB101 and courseRatingConsistency retain their counts and names.

## §10 Mock readings and limits

This is a source/structure comparison, **not a rendered-picture exact-match claim**. All 15 states are represented in the signed-off mock and the test coverage, but none was compared as a rendered app image in this work.

- The three Ben rulings above intentionally override contradictory wording/geometry in the original brief/mock, including the replacement mock's single-review sentence.
- Course chips, filter/sort controls, existing header/meta presentation and canonical avatar rings are retained as required by §9 and the project's shared standards. The mock's illustrative gradient-initial avatars are not substituted for actual profile photos/fallbacks. Review names retain the existing 14.5px/600 presentation rather than adopting the mock's separate name styling; §5 says to keep today's header.
- The write/edit/delete sheets use the canonical BottomSheet and SHEET_CARD tokens rather than independently copying the mock's simulated phone-sheet surface. The quote rating chip remains the existing canonical rating chip. The textarea border uses `var(--team-control-border)` as required.
- Summary/count/rate/month figures come from the server, while analysis is bounded to the requested 100 reviews. The mock's nine-review figures/category examples are not hardcoded or verified against live Sundridge Park data. Its category scores are explicitly partly illustrative.
- Real names can be long; existing truncation in the card metadata and waiting row remains. No phone-width or keyboard visual fit is claimed.

No signed-in preview, phone verification, actual create/edit/delete reply writes, server readback or live inclusive-team figure audit was available. Earlier session minting was refused for this user-managed backend; no session was fabricated. Ben's server statement is treated as supplied, not queried. These are remaining verification tasks for Ben, not unfinished frontend edits. No app data or business content was invented.
