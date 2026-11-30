# Brief 64A — Hybrid Tour News search

Status: implementation complete; first batch attempt stopped on the chip defect. Authorized fix and new sequential acceptance run on 6cba82ed21 are in ../brief64c-fix/report.md; earlier focused counts below are historical. Batch remains open.

## Result
- Reused `SearchFieldBox variant="board"` with one opt-in `trailingControl` prop, replacing its clear control with Cancel. All existing callers are untouched; without the prop the default output/clear behavior is unchanged. News alone supplies scoped input/placeholder colors and field margins.
- Input focuses on open. Search occupies `paddingTop: CHROME_CLEARANCE`; the band and all ordinary sections are unmounted. Cancel clears the query, closes search and calls the canonical page-scroll helper to return to top.
- Settled active searches use HybridHead, numeric singular/plural/empty descriptors, one shared-material archive card, month-under-day rows, underline-only match marks and existing opened-story state/navigation. Empty searches have a head and scope footnote but no card; inactive/unsettled searches have nothing below the field.
- Lens footnotes use `tourDisplayLabel`, the island's shared name source. Every new selector is scoped under `.nw64`; narrow field flex sizing prevents the input's native minimum width from overflowing 320px screens.
- Weights are 500 for input, 600 for Cancel and 700 for highlighted matches; no weight above 700 or press scale added.

## Preserved scope and frozen differences
- `useNewsSearch`, newsPageData.ts, server read, 250ms debounce, second-character activation, NEWS_SEARCH_LIMIT, result ordering, story opening/marking and the non-islands branch are unchanged. The approved sr_id/photo_url read from Brief 64 remains intact.
- The brief's opening description says “server-side … within the lens”; the existing frozen hook actually performs the published-story server search then applies its lens filter client-side (`newsPageData.ts:83–86`). Preserved exactly as explicitly required; no search logic was changed to reconcile that description.
- The mock's illustrative LIV row is not added: the existing retired-tour filter remains authoritative. Its Inter font is not adopted; the existing system stack is retained.
- No SQL, migrations, backend writes, feed_config or round_pool_cap changes.

## Tests and inventory reconciliation
Last executed full-suite baseline: **11,178 tests / 1,001 files**, accepted for 63–63D. Brief 64 added `src/test/brief64News.test.tsx`, **23 tests / 1 file**, projecting **11,201 / 1,002**. Brief 64A adds **12 cases to that same file**, **23 → 35**; no new test files. Cumulative projected inventory: **11,213 / 1,002** (+35 tests/+1 file from the last executed baseline). This is not an executed full-suite total.

Command:
`bunx vitest run src/test/brief64News.test.tsx src/test/newsIslands.test.tsx src/test/tourNewsPage.test.tsx src/test/tourNewsCard.test.tsx src/test/overviewHybridPhotoNavigation.test.tsx src/test/brief63dSearch.test.tsx src/test/leaderboardsPage.test.tsx --maxWorkers=2`

Actual: **110 passed / 7 files**, zero failures. Named totals: brief64News 35, newsIslands 11, tourNewsPage 31, tourNewsCard 8, overviewHybridPhotoNavigation 2, brief63dSearch 4, leaderboardsPage 19. Evidence: focused.log.

Command: `bunx vitest run src/test/noPressScale.test.ts --maxWorkers=2`

Actual: **2 passed / 1 file**, zero failures. Whole-source scan 6.266s; timeout/assertions unchanged. Evidence: press.log. Combined focused checks: **112 passed / 8 distinct files**. Shards not run, as explicitly required until after 64C.

### New cases in brief64News.test.tsx
1. opens a board field with focused input, Cancel and no clear control
2. Cancel clears the query, closes search, restores the band and returns the page to top
3. one result selects the singular title with numeric count and debounced query
4. multiple results select the plural title with digits, never number words
5. settled rows share one card, month below day, highlighted matches and read state
6. the all-tour footnote uses the global scope descriptor
7. a lens footnote uses the same tour name as the island
8. no matches render the empty head and footnote without a card
9. omits everything below the field when active=false and settled=false
10. omits everything below the field when active=true and settled=false
11. opening a result marks it opened and navigates through the existing story path
12. SearchFieldBox retains its default clear control without the opt-in

Existing cases deleted, renamed or rewritten: **none**. Existing assertions changed: **none**. Fixture-only extensions in brief64News expose mutable search/lens state and reset it to the prior inactive/no-lens defaults. The full react-i18next mock remains byte-identical to profileCoursesRecord.test.tsx; title tests assert descriptor structure, not translated text. The required newsIslands “with search open, the search bar starts under the islands” case/file passed unchanged.

## Locale keys
Added only under `news.hybrid.search` in English tourhub.json:
`placeholder`, `cancel`, `eyebrow`, `matches_one`, `matches_other`, `empty`, `allScope`, `tourScope`. Existing hybrid.searchPlaceholder and legacy keys remain for their active callers.

## Browser verification
Real published stories, signed-out `/tour/news`, at **390×844**, **320×844** and **1280×1800**: focus, band omission, Cancel/no-clear, six-result “Tiger” heading, month blocks, five headline marks, all-tour footnote, no-match head without a card, Cancel-to-top and cleared reopen verified. One result legitimately matched standfirst/kicker rather than the headline, so no invented headline mark was added. Final widths have no horizontal overflow or runtime errors. Screenshots captured and inspected in `/tmp/browser/brief64a` (temporary).

At 390, tapping a real result opened `/tour/news/tiger-is-back-and-golfs-quiet-month-just-got-loud`. PGA lens with real query “Tiger is back” rendered the singular title and “Searches every published PGA Tour story”; screenshot inspected. Browser output retained in browser.log/lens.log.

Latest automatic preview build: **build OK** (12:15:18 UTC); `git diff --check` passed. No surviving error or unmet implementation clause. Authenticated member/device acceptance is not claimed.

## Files touched
- src/features/search-v2/components/SearchField.tsx
- src/features/tourhub/news/NewsTab.tsx
- src/features/tourhub/news/newsHybridRules.ts
- src/features/tourhub/news/news64.css
- src/locales/en/tourhub.json
- src/test/brief64News.test.tsx
- AGENTS.md (short local ownership pointer; detailed rules stay in module headers)
- roadmap.md
- .lovable/reports/brief64a/report.md and verification logs