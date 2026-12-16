# Briefs 208, 208 addendum and 209 — whole-suite run

Command, once per quarter: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`
Baseline: 14,832 checks in 1,173 files, 0 failing (the already-absent run,
`.lovable/reports/vault-delete/suite-absent/`). Brief 208 never had a
whole-suite run of its own, so this run covers 208, its addendum and 209.

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,544 | 294 | 0 |
| 2 | 3,694 | 294 | 0 |
| 3 | 3,808 | 294 | 0 |
| 4 | 3,898 | 293 | 1 |
| Total | 14,944 | 1,175 | 1 |

## Reconciliation: +112 checks, +2 files

- `src/test/brief208.test.tsx` — new file, 67 checks (49 for Brief 208, 18 for the addendum).
- `src/test/brief209.test.tsx` — new file, 45 checks.
- Nothing deleted, nothing renamed. Every name is listed in `reconciliation.json`.

## The one failing check (expected, not edited)

`src/test/brief21HomeClubButtons.test.tsx` — "the light Request button keeps
its amber". Brief 209 removes that button. See `.lovable/reviews/brief209-stop.md`
and `.lovable/reviews/brief209/proposed-test-edits.diff`.

## One of this brief's own assertions changed

`brief208.test.tsx`, "3.2 + 3.3 the card…":
was `expect(recap).toContain("const winner = !seasonOver ? null :")`,
now `expect(recap).toContain("const winner = !seasonOver || pending ? null :")`.
Addendum §13.2 widened the rule it encodes.

## Brief 209 — what was checked where

- Real browser, the actual component at 320 and 390 wide, on the page ground
  and on the sheet ground: card runs 16px in from each edge, nothing leaves
  the screen, a 49-character search trims to 24 and wraps (3 lines at 320, 2
  at 390), white 48px button, no amber in the markup.
- NOT checked signed in: the search overlay (with and without results), the
  course search sheet and both home club pickers. This project's sign-in
  cannot be used from the build environment. Each caller was read instead:
  SearchOverlayV2 (two places, through RequestCourseCTAV2), HomeClubPickerSheet
  and KeyboardClubSearchSheet (tile), CourseSearchSheet (small button).
- §4 tone: no live caller sits on a light surface. CourseSearchSheet relied on
  the light default but draws on the dark sheet canvas with white text.
- §1.7 press: Ben ruled dim only, no shrink (the standing rule wins over the
  brief's "scale .97").
- Not changed, out of scope: CourseSearchSheet's own empty state still draws
  an amber pin above the small button.

## Addendum

- §2.7 in the shared toggle (reviews, rounds, stories). Inside the toggle the
  count and "mine" come from one list, so that count corrects on the refetch;
  the post like count and the Reviews tab's helpful_count are rolled back.
- §13 deployed. Next scheduled run 06:45 UTC, 17 Dec 2026. Stored euro 2026
  top three before it: Eugenio Chacarra, Rory McIlroy, Patrick Reed (fetched
  2026-11-15 06:45 UTC). To be read again after the run.
