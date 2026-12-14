# Brief 191 — stopped for authorisation (§11.2)

The redesign is built and, after the 14 Dec amendment (team reviews count like everyone else's), its 61 new tests pass. **22 existing tests in 7 files fail**, every one explained by the brief. No existing test has been edited. With the edits below applied to a scratch copy (then restored), the 13 Reviews files ran **274/274**.

Count effect if approved: 4 cases removed, 1 added (a `delegates:` case), 2 renamed in title, 15 keep their names. Net existing −3; with brief191's +61 the suite would move 14,189 → 14,247.

The exact diff is `.lovable/reports/brief191/proposed-test-edits.diff`; the script that applies it (each replacement must match exactly once) is `apply-test-edits.py` beside it.

## A. The stand-in business gains `is_verified: true` (§0.3: replies need a verified business)

These tests open the reply sheet as a manager; their stand-in profile has no `is_verified`, so the page now (correctly) offers no reply action.

| # | File | Tests fixed | Edit |
|---|---|---|---|
| 1 | `cb90ReviewsNeutral.test.tsx` | "the real reply sheet has exactly one close control and closes normally"; "rating 4 / 5 / 7.5 / 8.9 / 9.2 has a neutral wash and white foreground" (6) | `data: { club_id: state.clubId }` → `data: { club_id: state.clubId, is_verified: true }` |
| 2 | `cb101ReplySheetLine.test.tsx` | both cases reach the sheet again (see C for their assertions) | same edit |
| 3 | `brief184.test.tsx` | "?reply= opens the reply sheet once for a manager, and not again after it closes" | `data: { club_id: 'club' }` → `data: { club_id: 'club', is_verified: true }` |
| 4 | `brief189.test.tsx` | "?reply still opens the reply sheet beside the two groups" | `data: { club_id: 'club', name: state.businessName }` → adds `is_verified: true` |

## B. Assertions on things the brief changes

| # | File · test | Assertion that fails | Why | Proposed edit |
|---|---|---|---|---|
| 5 | `brief189` · "?filter=unreplied opens on Awaiting reply with Most recent" | `expect(state.calls[0][1]).toEqual({ filter: 'unreplied', sort: 'recent', courseId: null })` | §0.2: the analysis read is now the first read; the list read is the second | `state.calls[0][1]` → `state.calls[1][1]` |
| 6 | `brief189` · "collapsed: paragraphs read as one run with no line break, still clamped to four lines" | `expect(body().className).toContain('line-clamp-4')` | §5.3: three lines | Title "…three lines"; `line-clamp-4` → `line-clamp-3`; the `body()` selector `p.line-clamp-4, p.mt-2` → `p.line-clamp-3, p.mt-2` |
| 7 | `brief189` · "More shows the text as written with its line breaks; Less collapses it again" | `…toContain('line-clamp-4')` (twice) | §5.3 | both `line-clamp-4` → `line-clamp-3` |
| 8–10 | `brief189` · §3 "reads \"out of 10 · 9 reviews\"", "…· 1 review\"", "…· 0 reviews\" with none" | `screen.getByText('out of 10 · 9 reviews')` etc. | §1.1 replaces that single line with "out of 10" over "{n} reviews · {name}", and the copy now comes from the locale file, which this file's stand-in `t` returns as '' | **Remove the three cases** (the describe block becomes a comment). Covered in `brief191.test.tsx` §1: "the average, \"out of 10\" and \"{n} reviews · {business}\"", "one review is singular", "no reviews at all: the empty state alone" |
| 11 | `brief190` · "the third stat reads Last 30 days and keeps the server figure" | `await screen.findByText('Last 30 days')` | §8: the label is now locale copy, '' under this file's stand-in `t`; the figure is unchanged | Title "the third stat keeps the server figure and never reads This month"; find the cell by `[data-reviews-stats]`'s third child and keep `toBe('4')` and the `This month` check. The label's words are asserted in `brief191` "the stats strip reads Waiting, Reply rate (rounded) and Last 30 days" |
| 12 | `brief190` · "shows all five labels in server order in a 40px one-line column" | `await screen.findByText('9–10')` | The brief removes the Distribution component and its band labels | **Remove the case** (its describe becomes a comment). `brief191` "the old distribution bands are gone" asserts the removal |
| 13–14 | `cb90` · "summary Awaiting stays white with a count of 0 / 3; list notices stay neutral" | `screen.getByText('Awaiting').parentElement` | §1.4: the stat is now "Waiting" (locale copy) | Title "summary Waiting stays white…"; the cell becomes `container.querySelector('[data-reviews-stats]')?.firstElementChild`. The white-figure, notice and no-amber assertions are unchanged |

## C. CB101 reply sheet identity line (§6.1)

| # | Test | Assertion | Why | Proposed edit |
|---|---|---|---|---|
| 15 | "the identity line reads once, inside the sheet header" | `within(dialog).getAllByText('Posted publicly as the business')` | §6.1: the line is now "Posted publicly as {business name}", locale copy | Remove the `LINE` constant; find the line by `[data-review-posted-as]`, keep "exactly one" and "inside the header" |
| 16 | "the row under the textarea holds only the counter" | `expect(counter.style.color).toBe(within(dialog).getByText(LINE).style.color)` | The mock paints the counter 0.42 and the identity line 0.62, so they no longer share a colour | Remove that one assertion (and its comment); the "only the counter" assertions stay |

## D. Two guards that list files by path

The card moved out of the page into `src/components/business/reviews/ReviewCard.tsx`, as the brief asks.

| # | File · test | Assertion | Proposed edit |
|---|---|---|---|
| 17 | `courseRatingConsistency.test.ts` · "routes every C3 display caller through the canonical helper" | page source `toContain('courseSubScoreTone')` | List entry `src/pages/BusinessReviewsPage.tsx` → `src/components/business/reviews/ReviewCard.tsx` (the card's rating figures still take `courseSubScoreTone`) |
| 18 | `proLabelCoverage.test.ts` · "wired: src/pages/BusinessReviewsPage.tsx" | page source matches the PRO label import | `WIRED` entry → `src/components/business/reviews/ReviewCard.tsx` (the case is renamed with it); add `DELEGATES["src/pages/BusinessReviewsPage.tsx"] = that file` (one new `delegates:` case) |

(22 failing tests = rows 1 (6) + 2 (2, same tests as 15–16) + 3 + 4 + 5 + 6 + 7 + 8–10 + 11 + 12 + 13–14 + 17 + 18.)

## Not needing an edit

The new `photo_count` field is optional in the TypeScript type (the read always fills it), so no existing fixture needs it and the preview check stays clean.


## Amendment (14 Dec 2026)

Ben ruled that team reviews count like everyone else's. The Team badge, both team lines, `is_team`, `team_count` and their five new-file tests are removed (brief191 66 → 61). The 22 failing existing tests and every proposed correction above are unchanged: the same 13 files re-run after the amendment fail on the identical 22 names (`.lovable/reports/brief191/focused-after-amendment.json`, 272 tests, 250 passed).

## Resolution — approved and completed

Ben approved all listed corrections on 14 Dec 2026. Applied exactly in `98c77f320c`; focused checks 269/269 across 13 files, related 8,245/8,245 across 552 files, and four sequential separately committed quarters 14,247/14,247 across 1,148 files. Historical failures above are retained; none remains open. The scratch count 274/274 predates the amendment removing five new cases; the final focused count is 269/269.
