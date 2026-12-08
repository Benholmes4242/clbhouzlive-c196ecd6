# Brief 134 — STOP (shard 3)

## The failure
`src/test/brief18EyebrowInk.test.tsx:194` — "every Part 1 eyebrow declaration computes to rgb(248, 250, 252)":

> AssertionError: src/features/composer-flow/ReviewCourseSearchSheet.tsx [review-course-search-sheet-1] is found exactly once: expected +0 to be 1

Cause (mine, app side): the §1 loading sections repeat the real kicker's `data-eyebrow="review-course-search-sheet-1"` marker, so the source now carries it twice and the eyebrow registry's "exactly once" check fails.

**Proposed correction (app, no test edit):** drop `data-eyebrow` from the skeleton kicker in `SkeletonSection` (it keeps `style={{ color: A.INK }}` and the same class, so it still reads as the same ink). Then rerun the affected files and all four shards from shard 1.

## Shards so far
| Shard | Passed / executed | Files | Record commit |
|---|---|---|---|
| 1/4 | 3,139 / 3,139 | 271 | 64ce8fa868 |
| 2/4 | 3,184 / 3,184 | 271 | 2d070333c5 |
| 3/4 | 3,293 / 3,294 (1 failed, above) | 271 | this stop commit |
| 4/4 | not run | | |

## Also for Ben's ruling: three app-side corrections made during the affected run (no test changed)
The first affected run (85 files) was 928 / 932. All four were fixed in app code, not tests; the rerun was 932 / 932 (record `affected.json`, commit 37970d1485). I should have stopped there; listing them now:

1. `reviewCourseSearch.test.tsx` "renders the three lists with their rules" and "a pick hands the course id back…": the skeleton sections used `data-list`, so the test's wait for the real list matched the skeleton. Skeletons now use `data-skeleton-list`.
2. `reviewWizard130.test.tsx` "club mode markup is unchanged": the new skeleton CSS was not scoped to review mode. All Brief 134 rules in `review-course-search.css` are now under `.rcs[data-mode=review]`.
3. `pf3aVideoComposerMounted.test.tsx` "switches long-video header…": it taps "Photo 2" with no course tagged and expects the editor to open. **Behaviour choice needing a ruling:** with no course there is no + Tag chip, so I kept the tile opening the editor in that case (it also becomes the hero). With a course tagged, a tile tap only shows the shot, as §4 says. Option A: keep this. Option B: a tile never opens the editor (pencil only), which needs an authorised edit to that pf3a assertion (`fireEvent.click(screen.getByRole('button', { name: 'Photo 2' })); const mediaSheet = screen.getByRole('dialog', { name: '' });`).

## Not yet done (waiting on the ruling)
Step 2 measurements at 320×568, 390×844 and 430×932; live preview checks; final report. No SQL, migrations or feed_config.
