
## Final run (after rulings)

Approved test edits:
- brief33CourseTopTen.test.tsx: null result → "–" tiles, no members row; movement ▲n/▼n/No change/New this week/Back this week; Monday join kept → "–" + "Joins Monday"; faces in members row; Ten tile opens chart. Renamed: "renders no card, sheet or gap for a null RPC result" → "renders dash tiles and no members row for a null RPC result"; "Brief 54 renders canonical SquircleAvatar fallbacks without the retired Ten avatar element" → "…in the members row faces"; "opens the Brief 32 Everyone chart highlighted on this course" → "…from the Ten tile, highlighted on this course".
- courseHeroesMatch.test.tsx: fade cases assert `ov48-title` instead of inline 26px and "Course record"; line 75 `overlay.style.margin === '0px 20px'` and `overlay.style.position === 'relative'` (both moved into `.cp82-hero`) each replaced with `title.closest('.cp82-hero')` present; `bottom` and fade checks kept. Gold-record test rewritten for the glass card ("Course record", 48px faces, white figure).
- cs1CourseLately.test.tsx (j): "Course record".
- whatsBeenPlayedV4.test.tsx: course-page half of the masthead check removed; "defaults amber" kept.
- Product: tile 3 shows "Joins Monday" (10.5px/600, muted) when standing exists without a chart.

Focused: 53/53. Shards (sequential, foreground, JSON): 2,845/258; 2,761/258; 2,829/258; 3,104/256 — 0 failures, 0 skips.

| File | Before | After | Δ |
|---|---|---|---|
| src/test/coursePageTop82.test.tsx (new) | – | 16 | +16 |
| all other 1,029 files | 11,523 | 11,523 | 0 |
| **Total** | **11,523 / 1,029** | **11,539 / 1,030** | +16 / +1 |

No tests removed (renamed cases keep their count). Screenshots: not possible signed-out (course pages redirect to /auth).
