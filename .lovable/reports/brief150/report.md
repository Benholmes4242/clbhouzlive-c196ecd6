# Brief 150 — final report (after ruling on stop b8c2afa064)

## Ruling applied
1. `useThreadIdentities: () => ({ data: null })` added to the useCommentsContext mock only, in roundCommentsStacked.test.tsx:40, clubhouseExploreHeadingCanon.test.tsx:36, fix6CommentsSurface.test.tsx:11. Nothing else changed in those files.
2. fourFixes127.test.tsx:176 — `toContain('flex items-center gap-3 mt-1')` replaced by `toContain('flex items-center')` plus `[style.gap, style.marginTop]` toEqual `['18px','9px']`. Other assertions unchanged.
3. §6 wording kept as built: "with it".
4. LikesSheet: a personal liker with handicapIndex null renders no PersonLine at all. New assertion (test 19 in commentsLikesSheets150.test.tsx) — liker with null handicap and a `best` 82 standing: no `[data-liker-standing]`, no `[data-person-line]`. The file partially mocks useCommentsContext (importOriginal, overriding useLikerStandings only), so useThreadIdentities is still tested for real.
5. Accepted as built: composer `onEditTextChange` / `isSavingEdit`; "Business" fallback when the category read fails; `firstAppearanceWalk` with `b:<id>` keys; StandingLine.tsx deleted; CommentPersonLine.tsx added.

## Tests
Related: 4,107 tests / 305 files, 0 failed.
Shards (sequential, each committed): s1 3,183/276, s2 3,250/276, s3 3,326/276, s4 3,527/275 — 0 failed.
Total 13,286 / 1,103 against baseline 13,267 / 1,102: +19 tests, +1 file, all from commentsLikesSheets150.test.tsx (18 + 1). File-by-file diff against brief149 shards shows no other difference.
