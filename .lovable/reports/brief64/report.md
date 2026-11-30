# Brief 64 — Tour News hybrid

Status: **CLOSED under Ben’s acceptance** — accepted four-shard run on 6cba82ed21: 11,253 tests / 1,003 files, zero failed/skipped. News-only close-out audit and 90/5 affected checks passed; see the final close-out section below. Historical checks/projections are retained as history.

## Result and scope
- Islands News uses unchanged canonical HybridPhotoFrame geometry/fade, opt-in dim freshness dot, shared event glass, positive-only tiles, below-photo search entry, shared headings, list/pair cards, Brief 63 event chips and grouped archive.
- Standalone `/tour/news` now uses the same islands branch, shared history-back island and immersive classification. Signed-out browser access verified; no fallback header built.
- `NewsEventCard.tsx`, `src/index.css`, OverviewNews, OverviewNewsStory and overviewNewsRules are untouched. The non-islands return and its belowLead/leadCopy composition remain byte-identical. ArchiveRow's default output remains unchanged; only its opt-in hybrid branch is added.
- Stories, assignments, order, visit tracking, archive paging, lens and engagement reads remain authoritative. Existing search behavior is retained pending 64A.
- Added `photo_url` as requested and `sr_id` under the explicit Champion read approval. `resolveChampionEntry` requires sr_id to match winner_id; no winner rule was forked.
- No SQL, migrations, feed_config, round_pool_cap, notifications or backend writes.

## Verification and counts
Last executed full-suite baseline: **11,178 tests / 1,001 files**, from the accepted 63–63D closeout. Brief 64 adds **23 tests / 1 file**: `src/test/brief64News.test.tsx`. `newsIslands.test.tsx` remains **11 tests**, with six authorized updates. No existing tests deleted; five case names changed, one case name retained with selector correction. Projected inventory: **11,201 / 1,002**, NOT an executed full-suite result. From the older 11,150/994 baseline, accepted 63–63D contributed +28/+7, and this brief contributes +23/+1: cumulative +51/+8.

Command: `bunx vitest run src/test/brief64News.test.tsx src/test/newsIslands.test.tsx src/test/tourNewsPage.test.tsx src/test/tourNewsCard.test.tsx src/test/overviewHybridPhotoNavigation.test.tsx --maxWorkers=2`
Actual: **75 passed / 5 files**, zero failures. Named counts: brief64News 23, newsIslands 11, tourNewsPage 31, tourNewsCard 8, overviewHybridPhotoNavigation 2. Log: focused.log.

Command: `bunx vitest run src/test/noPressScale.test.ts --maxWorkers=2`
Actual: **2 passed / 1 file**, zero failures. Guard scan completed in 8.901s without changing timeout/assertions. Log: press.log.

Combined focused runs: **77 passed / 6 distinct files**. Four shards deliberately not run: brief requires one sequential run after 64C. Latest automatic preview build: build OK.

## Authorized existing test updates — old assertions quoted

### `the lead is the first element and contains the head and search button`
Now: `the photo band is first, without an overlaid News head or search button`.

Old assertions:
```tsx
expect(root.firstElementChild).toBe(lead);
expect(head.querySelector('h1')!.textContent).toBe('Tour News');
expect(head.querySelector('[aria-label="Search stories"]')).not.toBeNull();
expect(source('src/features/tourhub/news/NewsTab.tsx')).toContain('top: CHROME_CLEARANCE');
```
Why: The canonical photo replaces the overlaid News head/search.

### `the lead is 500 tall with the top shade ahead of the shared wash`
Now: `islands renders HybridPhotoFrame and leaves the shared 440px lead rule untouched`.

Old assertions:
```tsx
expect(css).toContain('.tour-news--islands .tour-news-lead { height:500px; }');
expect(css).toContain('.tour-news--islands .tour-news-lead::after { background:linear-gradient(180deg, rgba(10,10,12,0.40) 0%, rgba(10,10,12,0) 30%), var(--news-hero-wash); }');
expect(css).toContain('.tour-news-lead { position:relative; display:block; width:100%; height:440px;');
```
Why: The canonical photo owns geometry; the shared legacy CSS assertion is retained.

### `tapping the search button opens search and does not open the story`
Now: `tapping the Search stories row opens search and removes the band`.

Old assertions:
```tsx
expect(container.querySelector('[data-testid="tour-news-searchbar"]')).not.toBeNull();
expect(container.querySelector('[data-testid="tour-news-lead"]')).toBeNull();
```
Why: The search entrypoint is now below the photo.

### `Enter on the overlaid search button opens search and never opens the story`
Now: `Enter on the glass card opens the tournament and never the story`.

Old assertions:
```tsx
expect(container.querySelector('[data-testid="loc"]')!.textContent).toBe('/tourhub');
expect(container.querySelector('[data-testid="tour-news-lead"]')).not.toBeNull();
```
Why: The glass is the independent keyboard tournament door.

### `Enter on the lead itself opens the story`
Now: `Enter on the lead itself opens the story`.

Old assertions:
```tsx
expect(container.querySelector('[data-testid="loc"]')!.textContent).toBe('/tour/news/lead');
```
Why: Only the lead selector changes to the canonical band; destination remains unchanged.

### `the fresh line renders directly below the lead`
Now: `tiles render directly below the band and omit a zero player tile`.

Old assertions:
```tsx
expect(fresh).not.toBeNull();
expect(lead.compareDocumentPosition(fresh!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
expect(lead.nextElementSibling).toBe(fresh);
```
Why: Positive-only tiles replace the old freshness line.

The `newsIslands` mock now exposes tournament and board fixtures plus `isPending: false`, solely to exercise the authorized glass-card keyboard replacement. Existing i18next mock stays unchanged. New test file copies the complete `profileCoursesRecord.test.tsx:34` i18next mock, including initReactI18next; title rules assert descriptors/inputs rather than translated prose.

## New test cases (23)
- freshness dot requires the explicit opt-in and dim tone
- the new tile requires available visit storage and a positive count
- the players tile requires a member and positive story count
- the week tile is positive-only and follows new and players
- all-zero tiles leave no row and an opened lead has no freshness dot
- one distinct followed player selects the one-player title inputs
- two players preserve story order in the title inputs
- three distinct players select the count-led title
- top title uses the week descriptor only when every story qualifies
- event title drops its extra article for names starting with The
- Monday midnight is included and Sunday immediately before is excluded
- archive groups contain read rows with older paging last and chips filter only archive
- chip counts have locale singular and plural definitions
- list meta omits empty parts and unmounts a failed thumbnail
- pair photo unmounts on error rather than leaving a placeholder
- results use the canonical champion with FINAL event label
- live card uses the event and current round, never champion
- suspended card has the suspended event label without champion
- upcoming glass omits figures and faces, and empty board carries a field clause
- cancelled and scoreless live cards render no glass
- glass clicks and Enter/Space stop propagation and navigate to the tournament
- pending event reads reserve no space
- standalone News uses the immersive dark history-back registry

## Locale keys
All additions are under `news.hybrid` in English tourhub.json:
`new`, `aboutPlayers`, `week`, `searchPlaceholder`, `yourPlayers`, `playerOne`, `playerTwo`, `playerMany`, `top`, `topWeek`, `topStories`, `byEvent`, `event`, `eventThe`, `all`, `storyCount_one`, `storyCount_other`, `archive`, `archiveTitle`.

## Browser checks
Real signed-out `/tour/news` at 390×844, 320×844 and 1280×1800: shared back island and canonical band present, no horizontal overflow, no runtime errors. At 390: Search stories opens the existing search state, hides the band, query `Tiger` returns five published stories; Cancel restores the index; tapping the lead navigates to `/tour/news/tiger-woods-is-playing-again-and-he-picked-himself`. Screenshots captured and inspected under /tmp/browser/brief64 (temporary, not acceptance artifacts). Page uses real existing story photographs, not the mock's illustrative colour blocks.

## Limits and follow-ups
- Live/result/suspended/upcoming glass and member-specific title branches verified in component tests; real signed-in member and Australian PGA lead acceptance remain unverified because the current public lead is Tiger Woods and has no tournament id. No data was changed to manufacture that state.
- `variant="story"` keeps the shared News sub-line pending the explicitly deferred 64B specification.
- Search-state skin is unchanged pending 64A. No full-suite claim until 64C.
- No surviving build/type errors or unexpected test failures.

## Files touched
- `roadmap.md`
- `src/components/header/globalHeaderRules.ts`
- `src/features/chrome-v2/registry.ts`
- `src/features/tourhub/components/overview-v3/HybridPhotoFrame.tsx`
- `src/features/tourhub/news/NewsEventGlass.tsx`
- `src/features/tourhub/news/NewsListRow.tsx`
- `src/features/tourhub/news/NewsPairCard.tsx`
- `src/features/tourhub/news/NewsTab.tsx`
- `src/features/tourhub/news/WireNewsPage.tsx`
- `src/features/tourhub/news/news64.css`
- `src/features/tourhub/news/newsHybridRules.ts`
- `src/features/tourhub/news/newsPageData.ts`
- `src/features/tourhub/news/newsPageRules.ts`
- `src/locales/en/tourhub.json`
- `src/test/brief64News.test.tsx`
- `src/test/newsIslands.test.tsx`
- `.lovable/reports/brief64/report.md`, focused.log and press.log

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
