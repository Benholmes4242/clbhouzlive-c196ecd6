# Item 8 (proposed) — stored hole count on golf_courses

Source: Ben, 10 Dec 2026 19:41 UTC. Confirmed by Ben from information_schema, not inferred.

## Finding
clbhouz stores no hole count and no par for its own courses. `golf_courses` has id, name, geography, ranks, description, media, club_id, course_type, country_code — nothing about shape. Hole-level tables are elsewhere: `sr_course_holes` / `sr_hole_statistics` (SportRadar, keyed on `sr_courses`), `whs_score_holes` (per round, keyed on `score_id`), `course_hole_media` (photos).

## Consequence
The rule "match a nine-hole England Golf course to the nine-hole clbhouz course" cannot be checked by anyone. Incomplete hole data and a genuine nine-hole course are indistinguishable; attached rounds are the only evidence of shape, which is circular when deciding whether to attach a round. Every nine-hole mapping decision today rested on names.

## Scope
Own item, larger than item 7: a stored hole count on `golf_courses`, populated, then enforced — the mapping path refuses or flags a match where the England Golf and clbhouz counts disagree. Not built; needs its own brief.

## Constraint on item 7
Item 7's reconciliation must not be designed as though a hole count exists. It does not.

## Ruling for tonight
All four of this evening's manual matches stay attached:
- Farleigh-Orange (18 rounds, none nine-hole) — correct; this afternoon's detach was the wrong call on that row.
- Drumoig (one eighteen-hole round) — correct.
- Ruxley Park 9, Holtye — precisely-named counterparts; name is the strongest evidence available; exposure if wrong is bounded to the course-page hole-by-hole chart caption (already open).

## Later batch
- `_par_race_test` (public schema, par and stroke_index columns) looks like a stroke-index leftover. Confirm unused, then drop in a later batch — not tonight.

## Concurrency
The amended restore now skips rather than aborts on an attached row, because the admin works the same rows concurrently. That race is live tonight and recurs whenever an admin works the queue while a batch runs — an argument for item 7 doing this work rather than a human-run statement.
