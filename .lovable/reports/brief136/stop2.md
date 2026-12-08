# Brief 136 — STOP 2, shard 3

## Done before the stop
- Ruling 1 applied exactly: `src/test/reviewCourseSearch.test.tsx` "Post or review opens the new sheet; CourseTagSheet loses only the review branch".
  Old: `expect(flow).toContain('<ReviewCourseSearchSheet');`
  New: `expect(flow).toContain('<PostReviewPicker');` plus `expect(readFileSync('src/features/composer-flow/PostReviewPicker.tsx', 'utf8')).toContain('<ReviewCourseSearchBody');`. Other assertions unchanged.
- Affected rerun (same 89 files as stop 1): **1,342 / 1,342 passed**. JSON `affected-2.json`, commit `4d07b8e2b0`.
- Shard 1: 3,168 tests / 272 files, 0 failed (`shard1.json`, committed).
- Shard 2: 3,183 / 272, 0 failed (`shard2.json`, committed).
- Shard 3: 3,302 / 272, **1 failed** (`shard3.json`). Shard 4 not run.

## The failure
`src/test/brief18EyebrowInk.test.tsx:194`, "every Part 1 eyebrow declaration computes to rgb(248, 250, 252)":

> AssertionError: src/features/composer-flow/ReviewCourseSearchSheet.tsx [review-course-search-sheet-1] is found exactly once: expected +0 to be 1

Cause: the fixture `src/test/fixtures/brief18EyebrowSites.json` (entry `"eyebrow": "review-course-search-sheet-1"`) names `ReviewCourseSearchSheet.tsx` as the file holding that eyebrow. Brief 136's extraction moved the `<h2 data-eyebrow="review-course-search-sheet-1" style={{ color: A.INK }}>` into `ReviewCourseSearchBody.tsx:99`, unchanged. Ink and marker are the same; only the file moved. The affected run missed this file because it reads the path from the JSON fixture, not an import.

## Proposed (needs authorisation; not done)
Change only that fixture entry's `"file"` to `src/features/composer-flow/ReviewCourseSearchBody.tsx`. No app change; the site count (94) is unchanged.

## Ruling 5 — Top 100 config when the picker opens
Correction to the premise: the idle prefetch is not skipped when the config is uncached. `cachedSubscoreMinRatings` falls back to the hook's FALLBACK `subscoreMinRatings` and prefetches with that. If the live `t100_subscore_min_ratings` differs from the fallback, the prefetched key differs from the one the body later builds, so the prefetch is wasted (one extra idle read) rather than skipped.
How often uncached: `['top100-verdict-config']` is read only by `ReviewComposerV2`, `ReviewReceipt`, `ReviewCourseSearchBody` and the course Top 100 stats/enrichment panels (staleTime 10 min, gcTime 30 min). Nothing on launch, Clubhouse, Tour or Explore reads it, so on a member's first picker open of a session it is normally **not** cached; it is cached only if they opened a review, receipt, the picker search or a course's Top 100 panel in the last 30 minutes. No new read added.

No SQL, migrations, triggers or feed_config changes.
