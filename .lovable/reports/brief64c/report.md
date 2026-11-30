# Brief 64C — No-event feature story and batch 64–64C acceptance

Status: **CLOSED under Ben’s acceptance** — accepted four-shard run on 6cba82ed21: 11,253 tests / 1,003 files, zero failed/skipped. News-only close-out audit and 90/5 affected checks passed; see the final close-out section below. Historical checks/projections are retained as history.

## Result
- The existing opt-in StoryArticle already omits event glass and its space when tournament_id is absent; the canonical band contains only kicker, full unclamped headline and facts. Without a tour tag, the kicker stands alone. Without credit, facts have only local day/month and existing computed reading time. Without image_url the canonical fade remains on the canvas.
- No leaderboard or player figure is manufactured for a feature story. Quotes retain 64B's white card/mark/attribution and no amber rule.
- Hybrid inline images retain the existing 20px top/16px side inset, 20px radius, natural height and transparent background. Caption retains 12px/1.45 with existing .55/.38 tokens; credit is inline after one space and receives `Photo:` only if not already prefixed.
- A failed hybrid image now unmounts the **whole figure and caption**, leaving no grey placeholder. Failure is tracked by URL, so a different replacement URL is not hidden. Legacy image output and all other defaults remain unchanged.
- Zero-count member cards retain Like/Comment with no counts and the empty-discussion descriptor; guests retain read-only Like plus Join without comment UI/counts. Existing reaction/comment hooks remain authoritative. More retains shared freshness and week/name grammar.
- No CSS, typography declaration, hero sizing, server read, engagement write, SQL, migration, feed_config or round_pool_cap change. Local ownership is documented in StoryBody's header under the standing AGENTS rule.

## Focused verification
Command: `bunx vitest run src/test/brief64Story.test.tsx src/test/brief64News.test.tsx src/test/newsIslands.test.tsx --maxWorkers=2`
Actual: **85 passed / 3 files**, **0 failed / 0 skipped**. File counts: brief64Story 39, brief64News 35, newsIslands 11. Log: focused.log.
New cases added in 64C: **9** (brief64Story 30 → 39). Existing assertions/cases deleted, renamed or rewritten in 64C: **none**. The complete required react-i18next mock is retained unchanged from profileCoursesRecord.test.tsx:34. Authored caption/source values are tested directly; locale-backed labels are tested by structure/descriptors, not translated words.

## Browser verification and limits
- Real published Conwy story opened through News search: `/tour/news/fire-tears-through-the-clubhouse-at-conwy-93-years-after-the-last`. At **390×844**, **320×844**, **1280×1800**: no glass/board, kicker THE CLUBHOUSE, facts `2 Nov · 4 min read`, full three-line unclamped headline, canonical canvas fade, guest Like and Join. No horizontal overflow or runtime errors. Hero and guest screenshots inspected.
- The real published Conwy payload has **no hero image and no inline image block**. Nothing was written to make its content match the illustrative mock. Its 20 stored blocks are paragraphs/quotes/headings. The no-image live state is therefore verified with real data.
- Image/caption acceptance was verified separately with **clearly labelled browser-only test data**: append one image block to the public Conwy response using the existing gbi-golf-course photograph (not a claimed Conwy photo), the mock's caption and source. No server writes. The existing 1024×576 asset rendered at 358×201, transparent fill, natural aspect, caption `The links at Conwy, which is unaffected by the fire. Photo: Conwy Golf Club`. Dispatching its image error left **zero figure/caption**, retaining the guest cards. Screenshots inspected; zero runtime errors. Evidence: image-states.log.
- The first browser script used a wrong placeholder selector and timed out; corrected the script to the actual textbox, not the app. No test or app behavior was changed for this apparatus fault.
- Member zero-count state and comments handoff are component-tested; real signed-in production engagement/persistence remains unverified, as in 64B. No session or production comments were fabricated.
- Latest automatic preview build: **build OK** (12:33:53 UTC). No manual build/typecheck run.

## Full-suite baseline and reconciliation
Last executed accepted suite before batch 64–64C: **11,178 tests / 1,001 files**, Briefs 63–63D. Pending actual suite result; projected inventory is **11,252 / 1,003**. Projection is not a full-suite pass claim.

| Named file | Before batch | After batch | Delta and source |
| --- | ---: | ---: | --- |
| src/test/brief64News.test.tsx | absent | 35 | New file: Brief 64 +23; Brief 64A +12 |
| src/test/brief64Story.test.tsx | absent | 39 | New file: Brief 64B +30; Brief 64C +9 |
| src/test/newsIslands.test.tsx | 11 | 11 | 0; six authorized Brief 64 updates, five renamed cases and one selector correction |
| Every other test file | unchanged | unchanged | 0 |
| Suite | 11,178 / 1,001 | projected 11,252 / 1,003 | +74 tests / +2 files |

No retired/deleted test cases/files in this batch. Named additions below plus the authorized News-islands diff reconcile the entire delta. The prior projected 11,201 (64), 11,213 (64A) and 11,243 (64B) inventories are historical projections, not separate suite runs.

## Sequential shard commands
1. `bunx vitest run --shard=1/4 --maxWorkers=2`
2. `bunx vitest run --shard=2/4 --maxWorkers=2`
3. `bunx vitest run --shard=3/4 --maxWorkers=2`
4. `bunx vitest run --shard=4/4 --maxWorkers=2`

All four run one after another on commit e489c747d0. The runner checks HEAD before each shard and stops immediately on non-zero exit. Actual per-shard counts and executed totals will be recorded after completion, without rerunning or editing unexpected failures.

## New cases by name and brief

### Brief 64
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

### Brief 64A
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

### Brief 64B
1. StoryPage removes the legacy bridge and admin preview opts into the real hybrid article
2. story route uses shared dark bleeding history-back islands and is immersive
3. hybrid article renders an inert band, kicker/facts parts and no strip or credit overlay
4. hybrid article adds event glass only when it has a tournament
5. default article retains the tournament strip and does not mount the hybrid band
6. guest page renders the story, marks it opened and never records a news visit
7. local day-month omits weekday and invalid or absent dates
8–13. story glass sub keeps only the won-by / playoff / leads-by / team-lead / tied / none margin clause
14. quote mounts as a card with opening mark and attribution, without the legacy rule
15. embed board omits the head, ends with the full-board door and keeps scorecard row taps
16. default HybridBoard retains its head and has no embedded full-board row
17. hybrid leaderboard uses the ten-row cap, shared champion and tournament door
18. player figure uses the same cached event board and marks the canonical champion
19. on-board nonchampion has the right figure without the champion label
20. off-board player has no event figure
21. player without a story event has no figure or board read
22–24. member discussion cards use the correct count descriptor at 0 / 1 / 6
25. member like uses the existing reaction toggle and pressed state
26. guest has a read-only like alone and a join link, without comment count or sheet
27. unavailable guest likes omit the first card but retain the join card
28. default engagement retains its legacy layout rather than cards
29. More title uses the shared Monday boundary and number-word grammar
30. More rows share one list card with history freshness and no live/followed metadata

### Brief 64C — nine new cases
- no tournament mounts no glass or reserved card child and no board or player figure
- no tour tag leaves the story kicker alone without a separator or dot
- no photo credit leaves exactly the date and calculated reading time facts
- no image still mounts the canonical band and fade without a photo
- image caption and credited source are inline within one figure
- a failed inline image removes the figure and its caption together
- an already-prefixed image credit is not prefixed twice
- zero-count member cards have two uncounted actions and the empty-discussion descriptor
- zero-count guest sees an uncounted read-only like and join, without any comments

## Authorized News-islands rewrites — assertions quoted
Brief 64's report names each of the six affected cases and explains why. The exact before/after diff is reproduced below: minus lines quote replaced assertions, plus lines quote their replacements. No other existing test file is rewritten in this batch. Counts remain 11 → 11.

```diff
diff --git a/src/test/newsIslands.test.tsx b/src/test/newsIslands.test.tsx
index 83f8408a5b..bfc43310b9 100644
--- a/src/test/newsIslands.test.tsx
+++ b/src/test/newsIslands.test.tsx
@@ -26,6 +26,8 @@ vi.mock('react-i18next', () => ({
 
 const h = vi.hoisted(() => ({
   stories: [] as import('@/features/tourhub/news/useTourStories').TourStory[],
+  tournament: null as Record<string, unknown> | null,
+  board: [] as unknown[],
   search: { debounced: '', active: false, results: [] as unknown[], isLoading: false, settled: false },
 }));
 
@@ -48,12 +50,12 @@ vi.mock('@/features/tourhub/news/newsPageData', async (importOriginal) => {
     ...orig,
     useNewsEventNames: () => ({ data: new Map() }),
     useNewsSearch: () => h.search,
-    useNewsEventBoard: () => ({ data: undefined }),
+    useNewsEventBoard: () => ({ data: h.board, isPending: false }),
   };
 });
 vi.mock('@/features/tourhub/hooks/useTourHubData', async (importOriginal) => {
   const orig = await importOriginal<typeof import('@/features/tourhub/hooks/useTourHubData')>();
-  return { ...orig, useTourTournament: () => ({ data: null, isPending: false }) };
+  return { ...orig, useTourTournament: () => ({ data: h.tournament, isPending: false }) };
 });
 vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));
 
@@ -91,6 +93,7 @@ beforeEach(() => {
   localStorage.clear();
   // Stories publish an hour ago; last visit a day ago → the fresh line shows.
   localStorage.setItem(NEWS_LAST_SEEN, String(Date.now() - 24 * 3600e3));
+  h.tournament = null; h.board = [];
   h.stories = [story('lead'), story('second'), story('third')];
   h.search = { debounced: '', active: false, results: [], isLoading: false, settled: false };
 });
@@ -112,67 +115,58 @@ describe('News tab on the shared islands — hub wiring', () => {
 });
 
 describe('News tab on the shared islands — lead bleed', () => {
-  it('the lead is the first element and contains the head and search button', () => {
+  it('the photo band is first, without an overlaid News head or search button', () => {
     const { container } = mount(true);
-    const root = container.querySelector('.tour-news--islands')!;
-    const lead = root.querySelector('[data-testid="tour-news-lead"]')!;
-    expect(root.firstElementChild).toBe(lead);
-    const head = lead.querySelector('.tour-news-head')!;
-    expect(head.querySelector('h1')!.textContent).toBe('Tour News');
-    expect(head.querySelector('[aria-label="Search stories"]')).not.toBeNull();
-    // jsdom drops var() declarations from inline styles; pin the top in source.
-    expect(source('src/features/tourhub/news/NewsTab.tsx')).toContain('top: CHROME_CLEARANCE');
+    const root = container.querySelector('.tour-news--islands');
+    const band = root?.querySelector('[data-overview-photo-band]');
+    expect(band).not.toBeNull();
+    expect(root?.firstElementChild).toBe(band);
+    expect(band?.querySelector('.tour-news-head')).toBeNull();
+    expect(band?.querySelector('[aria-label="Search stories"]')).toBeNull();
   });
 
-  it('the lead is 500 tall with the top shade ahead of the shared wash', () => {
-    const css = source('src/index.css');
-    expect(css).toContain('.tour-news--islands .tour-news-lead { height:500px; }');
-    expect(css).toContain('.tour-news--islands .tour-news-lead::after { background:linear-gradient(180deg, rgba(10,10,12,0.40) 0%, rgba(10,10,12,0) 30%), var(--news-hero-wash); }');
-    // The shared rule is untouched.
-    expect(css).toContain('.tour-news-lead { position:relative; display:block; width:100%; height:440px;');
+  it('islands renders HybridPhotoFrame and leaves the shared 440px lead rule untouched', () => {
+    const tab = source('src/features/tourhub/news/NewsTab.tsx');
+    expect(tab.slice(tab.indexOf('  if (islands) {'))).toContain('<HybridPhotoFrame');
+    expect(source('src/index.css')).toContain('.tour-news-lead { position:relative; display:block; width:100%; height:440px;');
   });
 
-  it('tapping the search button opens search and does not open the story', () => {
+  it('tapping the Search stories row opens search and removes the band', () => {
     const { container } = mount(true);
-    const lead = container.querySelector('[data-testid="tour-news-lead"]')!;
-    fireEvent.click(lead.querySelector('[aria-label="Search stories"]')!);
+    const search = container.querySelector('[aria-label="Search stories"]');
+    expect(search).not.toBeNull();
+    if (search) fireEvent.click(search);
     expect(container.querySelector('[data-testid="tour-news-searchbar"]')).not.toBeNull();
-    // The story did not open: still on the hub URL, lead hidden while searching.
-    expect(container.querySelector('[data-testid="tour-news-lead"]')).toBeNull();
+    expect(container.querySelector('[data-overview-photo-band]')).toBeNull();
   });
 
-  it('Enter on the overlaid search button opens search and never opens the story', () => {
-    const { container } = render(
-      <MemoryRouter initialEntries={['/tourhub?tab=news']}>
-        <NewsTab immersiveHero={false} islands />
-        <LocationProbe />
-      </MemoryRouter>,
-    );
-    const lead = container.querySelector('[data-testid="tour-news-lead"]')!;
-    fireEvent.keyDown(lead.querySelector('[aria-label="Search stories"]')!, { key: 'Enter' });
-    // The keypress on the button must not bubble into the lead's handler.
-    expect(container.querySelector('[data-testid="loc"]')!.textContent).toBe('/tourhub');
-    expect(container.querySelector('[data-testid="tour-news-lead"]')).not.toBeNull();
+  it('Enter on the glass card opens the tournament and never the story', () => {
+    h.stories[0] = story('lead', { tournament_id: 'event' });
+    h.tournament = { id: 'event', name: 'Event', status: 'inprogress', current_round: 2, start_date: '2026-11-27', end_date: '2026-11-30', event_type: 'stroke' };
+    h.board = [{ id: 'row', position: 1, score: -3, thru: 12, player: { id: 'p', full_name: 'Player One' } }];
+    const { container } = render(<MemoryRouter initialEntries={['/tourhub?tab=news']}><NewsTab immersiveHero={false} islands /><LocationProbe /></MemoryRouter>);
+    const glass = container.querySelector('[data-news-event-glass]');
+    expect(glass).not.toBeNull();
+    if (glass) fireEvent.keyDown(glass, { key: 'Enter' });
+    expect(container.querySelector('[data-testid="loc"]')?.textContent).toBe('/tourhub/tournament/event');
   });
 
   it('Enter on the lead itself opens the story', () => {
-    const { container } = render(
-      <MemoryRouter initialEntries={['/tourhub?tab=news']}>
-        <NewsTab immersiveHero={false} islands />
-        <LocationProbe />
-      </MemoryRouter>,
-    );
-    fireEvent.keyDown(container.querySelector('[data-testid="tour-news-lead"]')!, { key: 'Enter' });
-    expect(container.querySelector('[data-testid="loc"]')!.textContent).toBe('/tour/news/lead');
+    const { container } = render(<MemoryRouter initialEntries={['/tourhub?tab=news']}><NewsTab immersiveHero={false} islands /><LocationProbe /></MemoryRouter>);
+    const band = container.querySelector('[data-overview-photo-band]');
+    expect(band).not.toBeNull();
+    if (band) fireEvent.keyDown(band, { key: 'Enter' });
+    expect(container.querySelector('[data-testid="loc"]')?.textContent).toBe('/tour/news/lead');
   });
 
-  it('the fresh line renders directly below the lead', () => {
+  it('tiles render directly below the band and omit a zero player tile', () => {
     const { container } = mount(true);
-    const lead = container.querySelector('[data-testid="tour-news-lead"]')!;
-    const fresh = container.querySelector('.tour-news-fresh');
-    expect(fresh).not.toBeNull();
-    expect(lead.compareDocumentPosition(fresh!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
-    expect(lead.nextElementSibling).toBe(fresh);
+    const band = container.querySelector('[data-overview-photo-band]');
+    const tiles = container.querySelector('[data-overview-hybrid-tiles]');
+    expect(tiles).not.toBeNull();
+    expect(band?.nextElementSibling).toBe(tiles);
+    expect(tiles?.querySelector('[data-hybrid-tile="new"]')).not.toBeNull();
+    expect(tiles?.querySelector('[data-hybrid-tile="players"]')).toBeNull();
   });
 
   it('with search open, the search bar starts under the islands', () => {
```

## Files changed in 64C
- src/features/tourhub/news/StoryBody.tsx
- src/test/brief64Story.test.tsx (+9 only)
- roadmap.md
- .lovable/reports/brief64c/report.md and verification logs
- Batch status/acceptance addenda in the reports for 64, 64A and 64B after the shard result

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
