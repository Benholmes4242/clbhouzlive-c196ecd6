# Brief 214 — Courses hero title without the Top 100 rank (after the approved check edits)

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json` (s1–s4.json). Earlier run: `before-edits/`.
**15,108 checks in 1,182 files, 0 failing** (quarters 3,569/296/0, 3,758/296/0, 3,842/296/0, 3,939/294/0).

## Approved diff
`.lovable/reviews/brief214/proposed-test-edits.diff` applied with `patch -p1`; `git diff src/test` compared byte-identical to the file before committing (`aab948513c`).

## Reconciliation against 15,105 / 1,181 (erasure build)
- Added: 3 checks, 1 file, all `src/test/brief214.test.tsx`:
  - a ranked course shows the short name only: no rank element and no "#"
  - an unranked course shows the same short name
  - the stylesheet has no rank rule left
- Renamed: 2
  - `coursesTab118.test.tsx`: "renders the place kicker, h1 rank and singular rating venue" -> "renders the place kicker, an h1 with no rank (Brief 214) and singular rating venue". Assertion was `querySelector('[data-ct118-rank]')).toHaveTextContent('#3')`; now `.toBeNull()` plus heading text `not.toContain('#')`. Why: Brief 214 removes the rank from the title.
  - `brief208.test.tsx`: "11 the rank has a gap before the name" -> "11 the rank is gone from the hero title, and its rule with it (withdrawn by Brief 214)". Assertion was `expect(rank).toContain('margin-right:.28em')` and `not.toMatch(/color:/)`; now the stylesheet does not contain `.ct118-hero-rank` and the hero source does not contain `data-ct118-rank`. Why: the rule was deleted with the rank.
- Rewritten, name unchanged: 1
  - `coursesHeroPlaceScrim.test.tsx`: "starts with the list when both locations are absent". Same assertion change as coursesTab118; the `.ov48-venue` assertion is kept.
- Deleted: none.

## Not checked
The hero was not looked at in a signed-in browser; the title is proved by the rendered checks only.
