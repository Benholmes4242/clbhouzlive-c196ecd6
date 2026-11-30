# Brief 64 — Tour News hybrid

Status: implementation complete; first batch attempt stopped on the chip defect. Authorized fix and new sequential acceptance run on 6cba82ed21 are in ../brief64c-fix/report.md; earlier focused counts below are historical. Batch remains open.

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
