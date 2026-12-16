# Brief 214 — Courses hero title without the Top 100 rank

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`.
**15,108 checks in 1,182 files, 3 failing** (quarters 3,569/2, 3,758/0, 3,842/1, 3,939/0).

## Reconciliation
- Against the brief's baseline, 15,064 / 1,180 (Brief 213): +44 checks, +2 files. 41 are `src/test/whsErasure.test.ts` (the erasure build, reported separately) and 3 are the new `src/test/brief214.test.tsx`.
- Against the last reported total, 15,105 / 1,181 (erasure build): +3 checks, +1 file, all `src/test/brief214.test.tsx`.
- Renamed: none. Deleted: none. (Two renames are proposed, not applied.)

## Changed
- `src/components/courses/CoursesPageHero.tsx`: the rank span is removed from the h1; class, two-line clamp and styles unchanged.
- `src/components/courses/browse/coursesTab118.css`: the `.ct118-hero-rank` rule is deleted, with the one comment line that explained it. Nothing else used the class.
- Nothing else: short name rule, kicker, rating line, fact card, `list_rank` in the hook and server function, every other rank surface.

## Stop
See `.lovable/reviews/brief214-stop.md` and `.lovable/reviews/brief214/proposed-test-edits.diff`.

## Not checked
The hero was not looked at in a signed-in browser; the title is proved by the rendered checks only.
