# Brief 64A — Hybrid Tour News search

Status: **CLOSED under Ben’s acceptance** — accepted four-shard run on 6cba82ed21: 11,253 tests / 1,003 files, zero failed/skipped. News-only close-out audit and 90/5 affected checks passed; see the final close-out section below. Historical checks/projections are retained as history.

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

## Accepted close-out — 30 November 2026

Status: **CLOSED under Ben's acceptance**. The accepted sequential full-suite run on **6cba82ed21da3d57741d544c8224bc8ced8a6472** stands. This close-out changes only `src/features/tourhub/news/news64.css` and documentation; no source outside News changes and no new full shard run is required under the close-out ruling.

### Accepted sequential shard table

| Shard | Exact command | Tests passed | Failed | Skipped | Files passed | Files failed/skipped |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | `bunx vitest run --shard=1/4 --maxWorkers=2` | 2,687 | 0 | 0 | 251 | 0 / 0 |
| 2 | `bunx vitest run --shard=2/4 --maxWorkers=2` | 2,660 | 0 | 0 | 251 | 0 / 0 |
| 3 | `bunx vitest run --shard=3/4 --maxWorkers=2` | 2,842 | 0 | 0 | 251 | 0 / 0 |
| 4 | `bunx vitest run --shard=4/4 --maxWorkers=2` | 3,064 | 0 | 0 | 250 | 0 / 0 |
| Batch | Four shards run sequentially, from shard 1 | **11,253** | **0** | **0** | **1,003** | **0 / 0** |

Evidence: `.lovable/reports/brief64c-fix/shard-1.log` through `shard-4.log` and `shards-summary.log`, inspected again for this close-out. The failed earlier attempt on e489c747d0 remains historical, not acceptance.

Full-suite reconciliation: **11,178 / 1,001 before → 11,253 / 1,003 accepted → 11,253 / 1,003 after close-out**, +75 tests/+2 files for the batch, **0/0 for this close-out**. `src/test/brief64News.test.tsx`: absent → 36 (64 +23; 64A +12; authorised chip fix +1). `src/test/brief64Story.test.tsx`: absent → 39 (64B +30; 64C +9). `src/test/newsIslands.test.tsx`: 11 → 11, six already-authorised updates (five case renames, one retained name with selector correction), quoted in the historical Brief 64/64C reports. All other test files retain their inventory. No test deleted, renamed, rewritten, added or edited in this close-out.

### Eleven additional native controls — scope and a/b/c/d audit

Line numbers identify JSX opening tags in the close-out source. Full classes are shown; `active:opacity-70` is retained where previously added.

**A** = file and control touched by the indicated original brief, verified against the original implementation commits (`ab9f286eaf` = 64; `8005d445b9` = 64A; `c28c71c379` = 64B; `e489c747d0` = 64C). **B** = opacity .7 on `:active`, opacity-only 120ms transition, no size-changing feedback. **C** = visible 2px semantic `--ring` keyboard-focus outline, inset -2px to avoid clipping by list/card parents. **D** = accessible label or existing text retained, as individually specified. Each row passes A/B/C/D; no out-of-brief conversion found, **none reverted**.

| File:line | Full class | What it is | A: original brief | B | C | D: unchanged label/text |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/tourhub/news/NewsTab.tsx:264` | `nw64-archive-row active:opacity-70` (optional `read`) | Hybrid archive row and reused search-result row | 64; search reuse 64A | Pass | Pass | `aria-label="Read ${story.headline}"`; date, headline and metadata unchanged |
| `src/features/tourhub/news/NewsTab.tsx:556` | `nw64-search active:opacity-70` | Search stories entry | 64 | Pass | Pass | `aria-label="Search stories"`; `news.hybrid.searchPlaceholder` text unchanged |
| `src/features/tourhub/news/NewsTab.tsx:576` | `nw64-older active:opacity-70` | Show older stories action | 64 | Pass | Pass | Existing `news.page.showOlder` / `Show older stories` text unchanged |
| `src/features/tourhub/news/NewsListRow.tsx:27` | `nw64-row active:opacity-70` | Shared story list row | 64 | Pass | Pass | Existing kicker, headline and metadata text unchanged |
| `src/features/tourhub/news/NewsPairCard.tsx:6` | `nw64-pair-card active:opacity-70` | Paired story card | 64 | Pass | Pass | Existing kicker, headline and metadata text unchanged |
| `src/features/tourhub/news/NewsEventGlass.tsx:49` | `nw64-glass` | News/story event leaderboard door | 64; story variant 64B | Pass | Pass | `aria-label="${displayEventName(tm.name)} leaderboard"`; existing glass content unchanged |
| `src/features/tourhub/news/StoryBody.tsx:347` | `ov48-card st64-player` | Hybrid player card | 64B; same file touched 64C | Pass | Pass | Existing player name, subline and optional event score/position text unchanged |
| `src/features/tourhub/components/overview-v3/OverviewHybridSections.tsx:65` | `st64-full-board` | Embedded full-board footer only | 64B | Pass | Pass | `news.hybrid.story.fullBoard` text unchanged; default board rows untouched |
| `src/components/explore-tab-new/courseled/ReactionAction.tsx:84` | `st64-eng-action` | Story-card Like, cardLabel branch only | 64B | Pass | Pass | Existing dynamic `aria-label={label}`, `aria-pressed={reacted}`, cardLabel and optional count retained |
| `src/features/stories/StoryEngagementBlock.tsx:83` | `st64-eng-action` | Story-card Comment | 64B | Pass | Pass | Existing `story.cards.comment` text and optional positive count retained |
| `src/features/stories/StoryEngagementBlock.tsx:85` | `ov48-card st64-discussion` | Member discussion door | 64B | Pass | Pass | Existing `t(discussion.key, discussion.values)` zero/one/many text retained |

The two `lb63-chip` sites are the original authorised fix, not part of these eleven. Their JSX/container and `liveTab63.css` remain unchanged. The guard and its KNOWN set remain unchanged. Cancel remains a shared Button as previously ruled.

### Close-out corrections and verification

**B needed correction:** native controls lacked a guaranteed 120ms opacity transition after removing Button's base styles. Existing .7 active feedback was present through scoped CSS or `active:opacity-70`; the new shared scoped rule explicitly guarantees it for every audited native control.

**C needed correction:** no News-local keyboard focus rule guaranteed a clearly visible ring after conversion; the global app-shell rule is a faint border-token outline. Added the visible semantic ring under `.nw64`, without changing geometry. **D needed no change:** every original label/text survives byte-for-byte; no JSX changes made.

All corrections are the three appended scoped rules in `src/features/tourhub/news/news64.css:84–86`, owned by its adjacent module comment. They target ten unique class names for eleven sites (Like and Comment share `st64-eng-action`), use `transition:opacity 120ms ease`, `:active { opacity:.7; }`, and `:focus-visible { outline:2px solid hsl(var(--ring)); outline-offset:-2px; }`. No transform, scale, sizing, layout, shared tokens or default branch changes.

Command after completed CSS edit:
`bunx vitest run src/test/brief64News.test.tsx src/test/brief64Story.test.tsx src/test/newsIslands.test.tsx src/test/noPressScale.test.ts src/test/buttonBaseClassGuard.test.ts --maxWorkers=2`

| Affected file | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| `src/test/brief64News.test.tsx` | 36 | 0 | 0 |
| `src/test/brief64Story.test.tsx` | 39 | 0 | 0 |
| `src/test/newsIslands.test.tsx` | 11 | 0 | 0 |
| `src/test/noPressScale.test.ts` | 2 | 0 | 0 |
| `src/test/buttonBaseClassGuard.test.ts` | 2 | 0 | 0 |
| Focused total | **90 / 5 files** | **0** | **0** |

Focused inventory before/after: **90/5 → 90/5**, no delta. NoPressScale source scan passed in 8.035s, unchanged. Evidence: `.lovable/reports/brief64c-fix/closeout-focused.log`.

Browser at 438×970: real published News search and result have visibly inspected inset rings; query Tiger yields the published result `Tiger is back, and golf's quiet month just got loud`, and Cancel restores News. Separately, explicitly labelled inert browser-only DOM probes (not authenticated controls, not production data) checked all ten unique CSS classes: computed focus-visible 2px ring, opacity transition 0.12s, pressed opacity 0.7, identical pressed/unpressed width and height, transform none. Like/Comment use the same verified class. No runtime errors. Evidence: `.lovable/reports/brief64c-fix/closeout-browser.log`; temporary inspected screenshots under `/tmp/browser/brief64-closeout/`. This verifies CSS material, not signed-in production persistence.

Latest available automatic preview build: **build OK, 2026-11-30T13:32:52Z** after the completed CSS edit. `git diff --check` passed. Signed-in member production likes/comments persistence remains unverified and non-blocking, as in the accepted briefs. No SQL, migration, feed_config or round_pool_cap changes.
