# Brief 84 — Who's been out here (Lately)

## Built
- Head: ov48 kicker "LATELY" (11px) + 22px title; the rounds/golfers sentence is removed.
- Tiles: four ov48 tiles (gap 8, padding 14px 16px 0, #141418, radius 18, 12px 4px). ROUNDS / "30 days"; GOLFERS / blank line kept for level height; AVG TO PAR; BEST / its date ("18 Nov"). Under-minimum behaviour unchanged (LATELY_TILES_MIN = 4, no tiles below).
- Round cards: 318px (capped at viewport − 32px for 320), padding 14, radius 22, tour gradient, .06 border; rail gap 10, padding 12px 16px 0. Name 15/700; meta "In your circle · {date}" or date only ("You · {date}" for own rounds kept). Four-column figures (1.1fr first), gross 28px with PAR under it, others 20px, labels 9/700/.14em, no divider. Insight line 12.5/1.45 soft, bold 600, existing "their". Nines in #141418 tiles (radius 14, 8px 6px, gap 6), header 9.5/700, 22px marks at 12.5/700, OUT/IN 14/700.
- Legend 11.5px muted gap 14; footnote always "Newest first.".
- Tap behaviour unchanged.

## AVG TO PAR comparison — shipped WITHOUT the sub-line
The rule is built (`latelyAvgCompare`, ±0.5, one decimal, no sign, green/red/muted) but gated by `LATELY_AVG_SAME_POPULATION = false`. Reason: `get_course_lately.window_avg_topar` and `get_course_stats_detail.avg_over_par` are both defined server-side and neither definition is in this repository, so I could not confirm both are 18-hole, every-handicap averages over the same population (Lately is also viewer-scoped by the RPC's visibility rules). Per the brief, no comparison ships until that is confirmed; flipping the one flag enables the sub-line and the verdict read. No extra read is made while off.

## Choices to note
- Mark colours kept exactly as today (red circle, white square, blue outline, filled blue; eagle double circle), at the mock's 22px size; the mock's slightly different hex values were not adopted because §3 says marks stay exactly as today.
- RoundCard's ScoreFigureRow was replaced by a local grid (no divider); its `data-score-breakdown`/`data-score-cell` structure is preserved (display: contents), so courseLatelyTiles.test.tsx needed no edit. RoundCard's only app consumer is CourseLatelySection.

## Test edits (all within the authorised list)
`src/test/cs1CourseLately.test.tsx`:
- `(b) lede uses plural and singular forms` → renamed `(b) Brief 84: the rounds/golfers sentence is removed at one and many rounds`; was `expect([...bolds].map(...)).toEqual(['1 round', '1 golfer'])` and `...toEqual(['23 rounds', '9 golfers'])`; now asserts `[data-course-lately-lede]` is null in both mounts. Why: the sentence is removed.
- `(d) meta line reads You / Circle ...` → `(d) meta line reads You / In your circle ...`; `'Circle · 4 Nov'` → `'In your circle · 4 Nov'`; `'Newest first. Your circle is marked.'` → `'Newest first.'`.
No other existing test changed.

## Checks
Focused: 155/155 over 9 files. Shards, one per call, sequential, foreground, JSON: 2,845/258; 2,757/258; 2,839/258; 3,117/258. Zero failures, zero skips. Build log: build OK.

## Reconciliation (against Brief 83: 11,548 / 1,031)
| File | Before | After | Δ |
|---|---|---|---|
| src/test/courseLately84.test.tsx (new) | – | 10 | +10 |
| src/test/cs1CourseLately.test.tsx | unchanged count | unchanged | 0 (two cases renamed/edited) |
| All other 1,030 files | 11,548 | 11,548 | 0 |
| **Total** | **11,548 / 1,031** | **11,558 / 1,032** | +10 / +1 |

Screenshots unavailable (course pages require sign-in).
