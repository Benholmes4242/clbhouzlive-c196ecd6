# Brief 136 — Find a course happens inside the picker — REPORT

## Totals
- Baseline (Brief 135, 97a52a2dff): **13,077 tests / 1,084 files**.
- Final: **13,104 tests / 1,085 files**, 0 failed.
- Delta: +27 tests / +1 file, all in the new `src/test/pickerSearch136.test.tsx` (27 tests). No other file's count changed (per-file diff of brief135 vs brief136 shard JSON).
- Shards (sequential, each JSON committed before the next): 1 = 3,168/272; 2 = 3,185/272; 3 = 3,302/272; 4 = 3,449/269.
- Final affected rerun: 1,345/1,345 across 90 files (`affected-3.json`).

## Test edits (all authorised)
1. `reviewCourseSearch.test.tsx` "Post or review opens the new sheet; CourseTagSheet loses only the review branch". Old: `expect(flow).toContain('<ReviewCourseSearchSheet');`. New: `expect(flow).toContain('<PostReviewPicker');` plus `expect(readFileSync('src/features/composer-flow/PostReviewPicker.tsx', 'utf8')).toContain('<ReviewCourseSearchBody');`. Why: ComposerFlowSheet now hosts the picker, which renders the shared body.
2. `src/test/fixtures/brief18EyebrowSites.json`: the `review-course-search-sheet-1` entry's `"file"` changed from `ReviewCourseSearchSheet.tsx` to `ReviewCourseSearchBody.tsx`. Id, count (94) and other entries unchanged. Why: the eyebrow moved, unchanged, into the extracted body.
3. Ratified earlier: ReviewCourseSearchBody mocks in `postReviewPicker135` and `postOrReviewSheet`; their close-first navigation assertions are unchanged.
4. Three Brief 136 authorised edits in `postReviewPicker135`/`postOrReviewSheet` (see stop.md).

Within the new file `pickerSearch136.test.tsx` (written in this brief): its `useTop100Config` mock now exports `top100ConfigQuery`/`subscoreMinFrom` instead of the removed `cachedSubscoreMinRatings`. "prefetches the idle lists on open with the shared key" now awaits the prefetch (it is asynchronous after the config fetch). "never for a guest" also asserts no config fetch. Added: "with the config uncached, the idle prefetch waits for it and uses the live min" and "with the config read failing, no idle prefetch happens".

## Stop-2 ruling 2: prefetch on the live config
- `useTop100Config.ts` exports `top100ConfigQuery` (key `['top100-verdict-config']`, the same queryFn, staleTime 10 min, gcTime 30 min). The hook spreads that same object, so the two can't drift. `cachedSubscoreMinRatings` was removed (no remaining users).
- `ComposerFlowSheet`: on open (session id, guests skipped) it calls `queryClient.fetchQuery(top100ConfigQuery)`, then prefetches the idle lists with the live `t100_subscore_min_ratings`. If the read fails, the prefetch is skipped. It never prefetches on the fallback. This is the same feed_config read the search makes on expand; nothing writes feed_config.

## Ruling 5: how often the config is cached at the nav
Only the review composer, the receipt, the picker search and the course Top 100 panels read it. Nothing on launch, Clubhouse, Tour or Explore does. On a member's first picker open in a session it is normally not cached. With the fix above, that case now waits for the read instead of using the wrong key.

## Rulings applied
Query ownership stays with the host (approved). The morph corners go on `::view-transition-image-pair` (approved).

## Commits
2e0eaffdab (stop 1) · 4d07b8e2b0 (wiring assertion, affected 1,342/1,342) · 64e5afbc0c (stop 2) · 9a8903c83f (stop-2 ruling, affected 1,345/1,345) · shard JSON commits follow · report commit at HEAD.

## Device checks (Ben)
The iOS morph, keyboard tracking, Reduce Transparency and the notch.

No SQL, migrations, triggers or feed_config changes.
