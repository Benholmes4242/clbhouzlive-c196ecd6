# Brief 256 — stopped on unexpected tests

26 December 2026. Saved work is incomplete. No SQL, migration, deployment or publication. No file deleted. All existing-test edits are confined to E1–E9. No test was edited after the failed run.

## Result and stop

The focused command was:
```text
bunx vitest run src/test/brief256.test.tsx src/test/adminContentV3Newsroom.test.tsx src/test/brief65Overview.test.tsx src/test/newsIslands.test.tsx src/test/overviewRhythm.test.tsx src/test/playersPage.test.tsx src/test/tourHubN2Shell.test.ts src/test/tourIsland.test.tsx src/test/tourMenuLiveBoard.test.tsx src/test/brief184.test.tsx src/test/buttonBaseClassGuard.test.ts src/test/noPressScale.test.ts --maxWorkers=2
```
Result: 12 files, 11 passed / 1 failed; 209 tests, 204 passed / 5 failed. All 171 retained existing tests in this selection passed. The new brief256 file has 38 tests, 33 passed / 5 failed. The database guard recorded zero requests and zero realtime connections.

The stop was obeyed immediately: no repair, test rewrite or test rerun after these failures. Full-suite shards and preview checks were not started.

## Five failures and bounded diagnosis

1. `src/test/brief256.test.tsx:106:149`, **renders nothing with no cards**: expected readiness true, received false.
2. `src/test/brief256.test.tsx:124:150`, **no press styles or classes contain transform/scale**: the assertion matches `text-transform: uppercase` in the unchanged shared heading. This is a faulty new assertion, not evidence of a geometric transform.
3. `src/test/brief256.test.tsx:127:233`, **reports bigOnes ready on the first image error**: expected readiness true, received false.
4. `src/test/brief256.test.tsx:128:269`, **reports ready after the four-second ceiling, not before**: expected readiness true, received false.
5. `src/test/brief256.test.tsx:133:36`, **page order is hero week coming-up bigOnes rankings with no News**: the DOM-order assertion passes, but the gate-id assertion fails: expected bigOnes, received stories. `overviewShells.tsx:16` still contains stories. This is my missed A2 edit; it leaves the new readiness report mismatched with the gate.

For 1/3/4, the new query mock returns isSuccess but neither isFetched nor status. The real `settled` helper at PageLoadGate.tsx:20–21 checks isFetched/isError/status, not isSuccess. This identifies a new-test fixture defect; it does not exercise readiness with a properly settled query. Correcting this fixture and the geometric-transform assertion needs explicit authorisation under the stop rule. Fixing A2 needs no test-expectation change, but it is also held at this stop.

## Exact tool output

```text
 FAIL  src/test/brief256.test.tsx > Brief 256 rendered rail and readiness > renders nothing with no cards
AssertionError: expected "spy" to be called with arguments: [ 'bigOnes', true ]

Received: 

  1st spy call:

  [
    "bigOnes",
-   true,
+   false,
  ]


Number of calls: 1

 ❯ src/test/brief256.test.tsx:106:149
    104| describe('Brief 256 rendered rail and readiness', () => {
    105|   const populate = () => { h.rows = ['Masters Tournament', 'U.S. Open'…
    106|   it('renders nothing with no cards', () => { const { container } = mo…
       |                                                                                                                                                     ^
    107|   it('renders nothing on a failed read even with stale rows', () => { …
    108|   it('renders the heading and N cards with displayEventName', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  src/test/brief256.test.tsx > Brief 256 rendered rail and readiness > no press styles or classes contain transform/scale
AssertionError: expected 'font-size: 11px; font-weight: 700; le…' not to match /transform:|scale[(-]/

- Expected: 
/transform:|scale[(-]/

+ Received: 
"font-size: 11px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; line-height: 1; color: rgb(248, 250, 252); display: flex; align-items: center; gap: 7px; "

 ❯ src/test/brief256.test.tsx:124:150
    122|   it('no press styles or classes contain transform/scale', () => {
    123|     populate(); const { container } = mount();
    124|     for (const node of container.querySelectorAll('[data-overview-band…
       |                                                                                                                                                      ^
    125|     expect(readFileSync('src/features/tourhub/overview/sections/bigOne…
    126|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  src/test/brief256.test.tsx > Brief 256 rendered rail and readiness > reports bigOnes ready on the first image error
AssertionError: expected last "spy" call to have been called with [ 'bigOnes', true ]

- Expected
+ Received

  [
    "bigOnes",
-   true,
+   false,
  ]

 ❯ src/test/brief256.test.tsx:127:233


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  src/test/brief256.test.tsx > Brief 256 rendered rail and readiness > reports ready after the four-second ceiling, not before
AssertionError: expected last "spy" call to have been called with [ 'bigOnes', true ]

- Expected
+ Received

  [
    "bigOnes",
-   true,
+   false,
  ]

 ❯ src/test/brief256.test.tsx:128:269


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  src/test/brief256.test.tsx > Brief 256 rendered rail and readiness > page order is hero week coming-up bigOnes rankings with no News
AssertionError: expected [ 'hero', 'stories', …(3) ] to deeply equal [ 'hero', 'bigOnes', …(3) ]

- Expected
+ Received

  [
    "hero",
-   "bigOnes",
+   "stories",
    "alsoThisWeek",
    "comingUp",
    "rankings",
  ]

 ❯ src/test/brief256.test.tsx:133:36


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  1 failed | 11 passed (12)
      Tests  5 failed | 204 passed (209)
   Start at  21:32:52
   Duration  12.45s (transform 3.18s, setup 554ms, collect 9.09s, tests 8.05s, environment 3.08s, prepare 656ms)

[db-guard] refused 0 database requests and 0 realtime connections in 0 test files

```

## Counts reconciled

Last verified full suite: **16,829 tests / 1,246 files / 0 failed**. Brief 255 subsequently added 14 tests in one file, but no full-suite total verified that addition. Its expected baseline here is therefore **16,843 / 1,247**, explicitly unverified.

Brief 256 adds **38** tests in `brief256.test.tsx` and removes **six** authorised tests: net +32 tests / +1 file. Expected full-suite inventory is **16,875 / 1,248**, not an executed or passing result. Focused inventory before these edits was 177 tests / 11 files; after is 209 / 12 (+38 −6).

Removed tests and assertions, all authorised:
- brief65Overview: “renders News before World rankings and no longer renders StoryBand or the photo slot”: `expect(below.indexOf('<OverviewNewsSection')).toBeLessThan(below.indexOf('<WorldRankings />'));` — E2 replaces the removed News placement.
- brief65Overview: “gates the stories readiness on the lead image”: `expect(pageSource).toMatch(/StoriesReady ready=\{settled\(storiesQuery\) && leadReady/);` — E2 retires the stories gate.
- newsIslands: “the news tab renders with the islands prop”: `expect(main).toContain('<NewsTab immersiveHero={false} islands />');` — E3 removes the member tab.
- overviewRhythm: “page order is hero week coming-up News rankings (Brief 65)”: expected `['hero', 'week', 'coming-up', 'news', 'rankings']` — E4 replaces News with bigOnes.
- overviewRhythm: “slot uses the News tour lens while first band selection stays unchanged”: `expect(news).toHaveAttribute('data-lead', 'band');` and first rows id lpga — E4 removes page-level story selection.
- overviewRhythm: “page has no slot when no fresh unused story remains”: `expect(news?.nextElementSibling).toBe(container.querySelector('[data-order="rankings"]'));` — E4 removes page-level story selection.

Renamed existing tests only:
- playersPage: “the side menu has five items and no Leaders” → “the side menu has four items and no Leaders” (E5).
- tourIsland: “shows the five section tiles when something is live, four otherwise” → “shows the four section tiles when something is live, three otherwise” (E7).
- tourMenuLiveBoard: “has five single-row section columns and a live-tour count” → “has four single-row section columns and a live-tour count”; “has four columns and no live count at zero” → “has three columns and no live count at zero” (E8).

## Compilation and lint

Latest platform entry, **21:32:56 UTC: build OK**. Earlier intermediate missing-module and ByRoleOptions errors were resolved before the test run. No separate production build was run.

Changed TS/TSX lint before: **23 errors / 26 warnings** (original versions of all existing changed source/test files). After, including new files: **31 errors / 32 warnings**. This is not an unchanged backlog: +8 errors / +6 warnings. All eight new errors are in brief256.test.tsx; OverviewBigOnes adds two warnings and no errors. CSS/JSON were outside this ESLint invocation. No lint fix followed the test stop.

## Screenshot requests and unverified work

No screenshots captured: DP World, Korn Ferry, All tours, four-item side menu and Stonebridge under Review remain unchecked in the running app because the first focused check stopped the request. The route tests are source checks, not runtime navigation checks; tab cleanup and both legacy redirects still need user-level verification. Stonebridge's current live rows were not queried. No real data was invented or written.

## Files changed

- `roadmap.md`
- `src/App.tsx`
- `src/components/skeletons/tourOverviewSkeletonShell.tsx`
- `src/features/admin/components/content/NewsroomSection.tsx`
- `src/features/admin/pages/VenueMappingPage.tsx`
- `src/features/chrome-v2/TourGlance.tsx`
- `src/features/tourhub/components/TourSideMenu.tsx`
- `src/features/tourhub/components/overview-v3/overviewShells.tsx`
- `src/features/tourhub/components/tabs/OverviewPageV3.tsx`
- `src/features/tourhub/components/types.ts`
- `src/features/tourhub/pages/TourHubMainPage.tsx`
- `src/locales/en/tourhub.json`
- `src/test/adminContentV3Newsroom.test.tsx`
- `src/test/brief184.test.tsx`
- `src/test/brief65Overview.test.tsx`
- `src/test/newsIslands.test.tsx`
- `src/test/overviewRhythm.test.tsx`
- `src/test/playersPage.test.tsx`
- `src/test/tourHubN2Shell.test.ts`
- `src/test/tourIsland.test.tsx`
- `src/test/tourMenuLiveBoard.test.tsx`
- `src/features/tourhub/overview/sections/OverviewBigOnes.tsx`
- `src/features/tourhub/overview/sections/bigOnes.css`
- `src/features/tourhub/overview/sections/bigOnesRules.ts`
- `src/test/brief256.test.tsx`
- `.lovable/reports/brief256/stop-report.md` (this report)

The binding brief and shared-heading ruling were also appended to the already-indexed project-memory rulings ledger (outside the app repository).

## E1–E9, quoted exact edits

```diff
diff --git a/src/test/adminContentV3Newsroom.test.tsx b/src/test/adminContentV3Newsroom.test.tsx
index 01e7ffff58..eda41e9629 100644
--- a/src/test/adminContentV3Newsroom.test.tsx
+++ b/src/test/adminContentV3Newsroom.test.tsx
@@ -16,7 +16,7 @@ import { beatColour } from '@/features/admin/components/content/deskTokens';
 import { adminTheme } from '@/features/admin/theme';
 
 const story = (id: string, day: number, readers: number | null, extra: Record<string, unknown> = {}) => ({
-  id, kind: 'tour', kicker: 'Kicker', headline: `Headline ${id}`, categories: null,
+  id, kind: 'amateur', kicker: 'Kicker', headline: `Headline ${id}`, categories: null,
   published_at: new Date(Date.UTC(2026, 9, day, 12)).toISOString(), blocks: 10, readers, views: null,
   avg_read_secs: 120, est_read_secs: null, through: 70, faults: null, ...extra,
 });
@@ -85,15 +85,13 @@ describe('Story by story', () => {
 describe('Up next', () => {
   it('buttons are outlined, not filled, and still call onCreate for each beat', () => {
     const { container } = mount();
-    for (const b of ['tour', 'amateur']) {
+    for (const b of ['amateur']) {
       const btn = container.querySelector(`[data-create="${b}"]`) as HTMLElement;
       expect(btn.style.background).toBe('transparent');
     }
     // jsdom drops var() borders, so the outline is confirmed from source.
     const src = readFileSync(resolve(process.cwd(), 'src/features/admin/components/content/NewsroomSection.tsx'), 'utf8');
     expect(src).toContain("onClick={() => onCreate(b)} style={{ ...btnOutline(), textTransform: 'uppercase' }}");
-    fireEvent.click(container.querySelector('[data-create="tour"]')!);
-    expect(container.querySelector('[data-editor="tour"]')).not.toBeNull();
     cleanup();
     const again = mount();
     fireEvent.click(again.container.querySelector('[data-create="amateur"]')!);
@@ -127,7 +125,7 @@ describe('beat chips', () => {
     const row = container.querySelector('[data-beat-chips]') as HTMLElement;
     expect(row.style.flexWrap).toBe('wrap');
     expect(row.style.overflow).toBe('');
-    expect(row.querySelectorAll('button')).toHaveLength(3);
+    expect(row.querySelectorAll('button')).toHaveLength(2);
   });
 });
 
diff --git a/src/test/brief184.test.tsx b/src/test/brief184.test.tsx
index 9527f61332..0dead5ae60 100644
--- a/src/test/brief184.test.tsx
+++ b/src/test/brief184.test.tsx
@@ -284,6 +284,8 @@ describe('Brief 184 §2 roles and priority', () => {
 });
 
 describe('Brief 184 §2 card', () => {
+  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(NOW); });
+  afterEach(() => { vi.useRealTimers(); });
   const states = () => $$('[data-do-next]').map((e) => [e.getAttribute('data-do-next'), e.getAttribute('data-do-next-state'), !!e.querySelector('[data-do-next-action]')]);
 
   it('not verified with a pending claim: state attributes, and a button only where there is an action', () => {
diff --git a/src/test/brief65Overview.test.tsx b/src/test/brief65Overview.test.tsx
index dc28db6443..f6dbf0d070 100644
--- a/src/test/brief65Overview.test.tsx
+++ b/src/test/brief65Overview.test.tsx
@@ -47,14 +47,6 @@ const EMPTY = { hero: null, features: [], rows: [] };
 beforeEach(() => { vi.clearAllMocks(); });
 afterEach(() => cleanup());
 
-describe('Brief 65 section order', () => {
-  it('renders News before World rankings and no longer renders StoryBand or the photo slot', () => {
-    const below = pageSource.slice(pageSource.indexOf('<ComingUpSlot />'));
-    expect(below.indexOf('<OverviewNewsSection')).toBeGreaterThan(0);
-    expect(below.indexOf('<OverviewNewsSection')).toBeLessThan(below.indexOf('<WorldRankings />'));
-    expect(pageSource).not.toMatch(/<StoryBand|<OverviewPhotoSlot|<OverviewNews /);
-  });
-});
 
 describe('Brief 65 News items', () => {
   it('builds lead, pair and rows from band, slot and selection in order without duplicates', () => {
@@ -109,9 +101,6 @@ describe('Brief 65 News items', () => {
     render(<MemoryRouter><OverviewNewsSection items={buildOverviewNewsItems(story('l', null), null, EMPTY)} onLeadSettled={settled} /></MemoryRouter>);
     expect(settled).toHaveBeenCalledWith('l');
   });
-  it('gates the stories readiness on the lead image', () => {
-    expect(pageSource).toMatch(/StoriesReady ready=\{settled\(storiesQuery\) && leadReady/);
-  });
 });
 
 describe('Brief 65 World rankings card', () => {
diff --git a/src/test/newsIslands.test.tsx b/src/test/newsIslands.test.tsx
index bfc43310b9..3e282e28f2 100644
--- a/src/test/newsIslands.test.tsx
+++ b/src/test/newsIslands.test.tsx
@@ -109,9 +109,6 @@ describe('News tab on the shared islands — hub wiring', () => {
     expect(main).toContain('{renderTab()}');
   });
 
-  it('the news tab renders with the islands prop', () => {
-    expect(main).toContain('<NewsTab immersiveHero={false} islands />');
-  });
 });
 
 describe('News tab on the shared islands — lead bleed', () => {
diff --git a/src/test/overviewRhythm.test.tsx b/src/test/overviewRhythm.test.tsx
index a82d3a6e01..3a2c809003 100644
--- a/src/test/overviewRhythm.test.tsx
+++ b/src/test/overviewRhythm.test.tsx
@@ -129,30 +129,5 @@ describe('Overview rhythm story slot', () => {
     const selection = selectOverviewNews([story('band'), story('slot'), ...Array.from({ length: 7 }, (_, i) => story(`news${i}`))], ['band', 'slot']);
     expect(selection.hero?.id).toBe('news0'); expect(selection.features.map(s => s.id)).toEqual(['news1', 'news2']); expect(selection.rows.map(s => s.id)).toEqual(['news3', 'news4', 'news5']);
   });
-  it('page order is hero week coming-up News rankings (Brief 65)', () => {
-    state.stories = [{ ...story('band'), tournament_id: 'hero' }, story('slot', 'lpga')]; state.rows = [event('next')];
-    const { container } = mount(<OverviewPageV3 />);
-    expect([...container.querySelectorAll('[data-order], [data-overview-band="comingUp"]')].map(e => e.getAttribute('data-order') ?? 'coming-up')).toEqual(['hero', 'week', 'coming-up', 'news', 'rankings']);
-    expect(container.querySelector('[data-overview-story-band]')).toBeNull();
-    const news = container.querySelector('[data-order="news"]');
-    expect(news).toHaveAttribute('data-lead', 'band');
-    expect(news).toHaveAttribute('data-rows', 'slot');
-  });
-  it('slot uses the News tour lens while first band selection stays unchanged', () => {
-    state.tour = 'lpga'; state.stories = [{ ...story('band'), tournament_id: 'hero' }, story('unrelated', 'euro'), story('lpga', 'lpga')];
-    const { container } = mount(<OverviewPageV3 />);
-    const news = container.querySelector('[data-order="news"]');
-    expect(news).toHaveAttribute('data-lead', 'band');
-    expect(news?.getAttribute('data-rows')?.split(',')[0]).toBe('lpga');
-  });
-  it('page has no slot when no fresh unused story remains', () => {
-    state.stories = [{ ...story('band'), tournament_id: 'hero' }];
-    const { container } = mount(<OverviewPageV3 />);
-    expect(container.querySelector('[data-overview-photo-slot]')).toBeNull();
-    const news = container.querySelector('[data-order="news"]');
-    expect(news).toHaveAttribute('data-lead', 'band');
-    expect(news).toHaveAttribute('data-rows', '');
-    expect(news?.nextElementSibling).toBe(container.querySelector('[data-order="rankings"]'));
-  });
 });
 
diff --git a/src/test/playersPage.test.tsx b/src/test/playersPage.test.tsx
index af009f165c..86e9d40011 100644
--- a/src/test/playersPage.test.tsx
+++ b/src/test/playersPage.test.tsx
@@ -202,8 +202,8 @@ describe('Players routing', () => {
     expect(s.get('lens')).toBe('stats');
   });
 
-  it('the side menu has five items and no Leaders', () => {
-    expect(DESTINATIONS).toHaveLength(5);
+  it('the side menu has four items and no Leaders', () => {
+    expect(DESTINATIONS).toHaveLength(4);
     expect(DESTINATIONS.map((d) => d.id)).not.toContain('leaderboards');
   });
 
diff --git a/src/test/tourHubN2Shell.test.ts b/src/test/tourHubN2Shell.test.ts
index 0b61c04bf3..b103ab3efd 100644
--- a/src/test/tourHubN2Shell.test.ts
+++ b/src/test/tourHubN2Shell.test.ts
@@ -21,7 +21,6 @@ describe('Tour Hub N2 shell ownership', () => {
     const main = source('src/features/tourhub/pages/TourHubMainPage.tsx');
     expect(main).not.toContain("paddingTop: 'var(--tour-header-h, 0px)'");
     expect(main).not.toContain("paddingTop: 'var(--sat, 0px)'");
-    expect(main).toContain('<NewsTab immersiveHero={false} islands />');
   });
 
   it('keeps one canonical foot and one shell-owned scroll control', () => {
diff --git a/src/test/tourIsland.test.tsx b/src/test/tourIsland.test.tsx
index b7f95fe929..72cb5573a9 100644
--- a/src/test/tourIsland.test.tsx
+++ b/src/test/tourIsland.test.tsx
@@ -205,14 +205,14 @@ describe('TourGlance', () => {
       </MemoryRouter>,
     );
 
-  it('shows the five section tiles when something is live, four otherwise', () => {
+  it('shows the four section tiles when something is live, three otherwise', () => {
     liveTours.data = [{ id: 't1', status: 'inprogress', currentRound: 2 }];
     const { unmount } = renderGlance();
-    expect(screen.getByTestId('tour-glance-sections').querySelectorAll('button')).toHaveLength(5);
+    expect(screen.getByTestId('tour-glance-sections').querySelectorAll('button')).toHaveLength(4);
     unmount();
     liveTours.data = [];
     renderGlance();
-    expect(screen.getByTestId('tour-glance-sections').querySelectorAll('button')).toHaveLength(4);
+    expect(screen.getByTestId('tour-glance-sections').querySelectorAll('button')).toHaveLength(3);
   });
 
   it('lists tour rows from the shared model and selects through selectTour', () => {
diff --git a/src/test/tourMenuLiveBoard.test.tsx b/src/test/tourMenuLiveBoard.test.tsx
index 25fe834c07..e7ab064b26 100644
--- a/src/test/tourMenuLiveBoard.test.tsx
+++ b/src/test/tourMenuLiveBoard.test.tsx
@@ -34,16 +34,16 @@ describe('Tour menu Live board', () => {
     const { result } = renderHook(() => useTourPickerRows());
     expect(result.current.rows.filter(r => r.selected).map(r => r.tournamentId)).toEqual(['p1']);
   });
-  it('has five single-row section columns and a live-tour count', () => {
+  it('has four single-row section columns and a live-tour count', () => {
     mount();
-    expect(screen.getByTestId('tour-glance-sections').style.gridTemplateColumns).toBe('repeat(5, 1fr)');
+    expect(screen.getByTestId('tour-glance-sections').style.gridTemplateColumns).toBe('repeat(4, 1fr)');
     expect(screen.getByTestId('tour-glance-sections').querySelector('[data-tab="live"]')).toBeInTheDocument();
     expect(screen.getByTestId('tour-glance-sections').querySelector('[data-active="true"]')).toHaveClass('tour-menu-section');
     expect(screen.getByTestId('tour-menu-live-count')).toBeInTheDocument();
   });
-  it('has four columns and no live count at zero', () => {
+  it('has three columns and no live count at zero', () => {
     h.live = false; mount();
-    expect(screen.getByTestId('tour-glance-sections').style.gridTemplateColumns).toBe('repeat(4, 1fr)');
+    expect(screen.getByTestId('tour-glance-sections').style.gridTemplateColumns).toBe('repeat(3, 1fr)');
     expect(screen.queryByTestId('tour-menu-live-count')).toBeNull();
   });
   it.each([-9,0,3])('shows the surname and signed score with under-par color marker only for %s', score => {

```

## All source-file diffs

```diff
diff --git a/src/App.tsx b/src/App.tsx
index 4b6d8ed54d..24eb2c06f1 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -431,8 +431,6 @@ const AdminShell = lazy(() => import('./features/admin/AdminShell'));
 
 
 // Tour Hub pages
-const TourNewsStoryPage = lazy(() => import("./features/tourhub/news/StoryPage").then(m => ({ default: m.StoryPage })));
-const WireNewsPage = lazy(() => import("./features/tourhub/news/WireNewsPage"));
 const AmateurNewsPage = lazy(() => import("./features/amateur/news/AmateurNewsPage"));
 const AmateurPage = lazy(() => import("./pages/AmateurPage"));
 const AmateurStoryPage = lazy(() => import("./features/amateur/news/AmateurStoryPage"));
@@ -877,8 +875,8 @@ function AppRoutes() {
         <Route path="/nearby" element={<Navigate to="/clubhouse" replace />} />
         
         {/* Tour Hub routes */}
-        <Route path="/tour/news" element={<Suspense fallback={<GenericPageSkeleton />}><WireNewsPage /></Suspense>} />
-        <Route path="/tour/news/:slug" element={<Suspense fallback={<GenericPageSkeleton />}><TourNewsStoryPage /></Suspense>} />
+        <Route path="/tour/news" element={<Navigate to="/tourhub" replace />} />
+        <Route path="/tour/news/:slug" element={<Navigate to="/tourhub" replace />} />
         <Route path="/tourhub" element={<Suspense fallback={<TourHubOverviewSkeleton />}><TourHubMainPage /></Suspense>} />
         <Route path="/tourhub/tournament/:tournamentId" element={<Suspense fallback={<TournamentPageSkeleton />}><TournamentDetailPage /></Suspense>} />
         
diff --git a/src/components/skeletons/tourOverviewSkeletonShell.tsx b/src/components/skeletons/tourOverviewSkeletonShell.tsx
index 5a388f2eb6..25546c7f95 100644
--- a/src/components/skeletons/tourOverviewSkeletonShell.tsx
+++ b/src/components/skeletons/tourOverviewSkeletonShell.tsx
@@ -12,6 +12,7 @@ export type AlsoEventShape = { rows: number; sitLines: 1 | 2 };
 export type PicksShape = { sentenceLines: 1 | 2 | 3; recordLines: 1 | 2 };
 export type ComingNextShape = { lastLines: 1 | 2 | 3; nameLines: 1 | 2 | 3 };
 export type OverviewShape = {
+  bigOnes: boolean;
   hybridPhase?: 'live' | 'completed' | 'upcoming' | 'recap';
   hybridComingRows?: number;
   chips: boolean; movers: boolean; boardRows: number; fullLeaderboard: boolean;
@@ -20,7 +21,7 @@ export type OverviewShape = {
   newsLead: boolean; newsPair: [NewsItemShape, NewsItemShape] | null; newsList: NewsItemShape[]; at?: number;
 };
 export const EMPTY_OVERVIEW_SHAPE: OverviewShape = {
-  chips: false, movers: false, boardRows: 0, fullLeaderboard: false, picks: null,
+  bigOnes: false, chips: false, movers: false, boardRows: 0, fullLeaderboard: false, picks: null,
   leadersRows: 0, storyBand: false, alsoEvents: [], comingNext: null, comingMonths: [],
   rankingsRows: 0, climb: false, newsLead: false, newsPair: null, newsList: [],
 };
@@ -35,6 +36,7 @@ export function readOverviewShape(lens: string | null = 'all', now = Date.now())
     const value = JSON.parse(localStorage.getItem(shapeKey(lens)) ?? 'null');
     if (!value || typeof value !== 'object' || !Number.isFinite(value.at) || value.at > now || now - value.at > OVERVIEW_SHAPE_MAX_AGE) return emptyShape();
     const shape = emptyShape();
+    shape.bigOnes = value.bigOnes === true;
     if (value.hybridPhase !== undefined) {
       if (!['live', 'completed', 'upcoming', 'recap'].includes(value.hybridPhase)) return emptyShape();
       shape.hybridPhase = value.hybridPhase;
@@ -123,8 +125,17 @@ function NewsStoryShell({ kind, item = { headline: 3, details: 1 } }: { kind: 'h
 function NewsShell({ lead = false, pair = null, list = [] }: { lead?: boolean; pair?: [NewsItemShape, NewsItemShape] | null; list?: NewsItemShape[] }) {
   return <section data-tour-shell="news" className="overview-news"><Head width={54} />{lead && <NewsStoryShell kind="hero" />}<div style={{ padding: '0 24px' }}>{pair && <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 14, marginTop: 24 }}>{pair.map((item, i) => <NewsStoryShell key={i} kind="pair" item={item} />)}</section>}{list.length > 0 && <section style={{ marginTop: 10 }}>{list.map((item, i) => <div key={i} data-shell-news-list style={{ borderTop: i === 0 ? 'none' : SHELL_SEPARATOR }}><NewsStoryShell kind="row" item={item} /></div>)}</section>}</div></section>;
 }
+/** Brief 256: remembered rail geometry; independent launch shell keeps no read hooks. */
+function BigOnesShell() {
+  const bar = (width: number, height: number) => <span data-shell-bar className="clb-shimmer-dark" style={{ display: 'block', width, height, maxWidth: '100%', borderRadius: 6, background: MEMBER_CELL }} />;
+  return <section data-tour-shell="bigOnes" style={{ minWidth: 0 }}>
+    <div style={{ margin: '0 24px 10px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}><div style={{ minWidth: 0 }}>{bar(150, 11)}<div style={{ marginTop: 8 }}>{bar(250, 24)}</div></div>{bar(64, 14)}</div>
+    <div style={{ display: 'flex', gap: 10, padding: '0 16px', overflow: 'hidden' }}>{[0, 1].map(i => <div key={i} style={{ flex: '0 0 268px', height: 380, borderRadius: 18, background: MEMBER_PANEL }} />)}</div>
+    <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 14 }}>{[0, 1, 2, 3, 4, 5].map(i => <span key={i} style={{ width: i === 0 ? 16 : 6, height: 6, borderRadius: 3, background: MEMBER_CELL }} />)}</div>
+  </section>;
+}
 export function TourOverviewShell({ shape }: { shape: OverviewShape }) {
-  const below = shape.alsoEvents.length > 0 || shape.comingNext || shape.comingMonths.length > 0 || shape.rankingsRows > 0 || shape.climb || shape.newsLead || shape.newsPair || shape.newsList.length > 0;
+  const below = shape.bigOnes || shape.alsoEvents.length > 0 || shape.comingNext || shape.comingMonths.length > 0 || shape.rankingsRows > 0 || shape.climb || shape.newsLead || shape.newsPair || shape.newsList.length > 0;
   return <div data-tour-overview-fallback aria-hidden style={{ minHeight: '100vh', background: PAGE_CANVAS }}><style>{`
 [data-tour-overview-fallback] .coming-row,
 [data-tour-overview-fallback] .also-event { border-bottom: ${SHELL_SEPARATOR}; }
@@ -139,5 +150,6 @@ export function TourOverviewShell({ shape }: { shape: OverviewShape }) {
 `}</style><HybridOverviewShell shape={shape}><div data-shell-below-column style={{ display: 'flex', flexDirection: 'column', gap: 32, paddingTop: below ? 32 : 0 }}>
 {shape.alsoEvents.length > 0 ? <section data-tour-shell="alsoThisWeek"><Head /><div className="ov48-rail" data-shell-also-events>{shape.alsoEvents.map((_, i) => <div className="ov48-also-card ov48-also-card" key={i} data-shell-also-event><Line width={110} font={9.5} /><Line width="90%" font={15} /><Line width="70%" font={15} /><Line width="95%" font={13} /><Line width="80%" font={13} /></div>)}</div></section> : null}
 {(shape.hybridComingRows || shape.comingNext || shape.comingMonths.length > 0) ? <section data-tour-shell="comingUp"><Head /><div className="ov48-card ov48-list-card">{Array.from({ length: shape.hybridComingRows ?? Math.min(5, (shape.comingNext ? 1 : 0) + shape.comingMonths.flat().length) }, (_, i) => <div key={i} className="ov48-list-row" data-shell-coming-row><div style={{ minWidth: 0, flex: 1 }}><Line width={90} font={9.5} /><Line width="90%" font={14.5} /><Line width="75%" font={11.5} /></div><Line width={45} font={15} /></div>)}</div></section> : null}
+{shape.bigOnes ? <BigOnesShell /> : null}
 {shape.storyBand ? <StoryShell /> : null}{(shape.newsLead || shape.newsPair || shape.newsList.length > 0) && <NewsShell lead={shape.newsLead} pair={shape.newsPair} list={shape.newsList} />}{(shape.rankingsRows > 0 || shape.climb) && <RankingsShell rows={shape.rankingsRows} climb={shape.climb} />}</div></HybridOverviewShell></div>;
 }
diff --git a/src/features/admin/components/content/NewsroomSection.tsx b/src/features/admin/components/content/NewsroomSection.tsx
index d66a565d6b..7d4889d3d5 100644
--- a/src/features/admin/components/content/NewsroomSection.tsx
+++ b/src/features/admin/components/content/NewsroomSection.tsx
@@ -7,7 +7,6 @@ import { formatAgo } from '../../lib/formatAgo';
 import { radarDuration, londonDate, londonTime } from '../../lib/memberRadarDisplay';
 import { categoryLabel } from '@/features/amateur/news/categories';
 import { useNewsroom, isPermissionError, type Beat, type NewsroomQueueItem, type NewsroomStory } from '../../hooks/useContentDesk';
-import { TourStoryEditorHost } from '../wire/TheWireTab';
 import { AmateurStoryEditorHost } from '../amateur/AmateurNewsTab';
 import StorySection from './StorySection';
 import { DOT, beatColour } from './deskTokens';
@@ -86,7 +85,7 @@ export default function NewsroomSection() {
   const [view, setView] = useState<View>({ kind: 'list' });
 
   if (view.kind === 'edit') {
-    const Host = view.beat === 'tour' ? TourStoryEditorHost : AmateurStoryEditorHost;
+    const Host = AmateurStoryEditorHost;
     return <Host id={view.id} onBack={() => setView(view.back)} />;
   }
   if (view.kind === 'story') {
@@ -115,7 +114,8 @@ function NewsroomList({ onOpen, onCreate }: { onOpen: (b: Beat, id: string) => v
   const [shown, setShown] = useState(6);
 
   const d = q.data;
-  const stories = d?.stories ?? [];
+  const stories = (d?.stories ?? []).filter(s => s.kind === 'amateur');
+  const queue = (d?.queue ?? []).filter(item => item.kind === 'amateur');
   const counts = { all: stories.length, tour: stories.filter((s) => s.kind === 'tour').length, amateur: stories.filter((s) => s.kind === 'amateur').length };
   const list = useMemo(() => {
     const l = stories.filter((s) => beat === 'all' || s.kind === beat);
@@ -149,9 +149,7 @@ function NewsroomList({ onOpen, onCreate }: { onOpen: (b: Beat, id: string) => v
           {week.map((w) => {
             const isToday = w.date === today;
             const marks: { beat: Beat; scheduled: boolean }[] = [
-              ...Array.from({ length: w.tour }, () => ({ beat: 'tour' as Beat, scheduled: false })),
               ...Array.from({ length: w.amateur }, () => ({ beat: 'amateur' as Beat, scheduled: false })),
-              ...Array.from({ length: w.tour_scheduled }, () => ({ beat: 'tour' as Beat, scheduled: true })),
               ...Array.from({ length: w.amateur_scheduled }, () => ({ beat: 'amateur' as Beat, scheduled: true })),
             ].slice(0, 4);
             return (
@@ -177,7 +175,7 @@ function NewsroomList({ onOpen, onCreate }: { onOpen: (b: Beat, id: string) => v
           })}
         </div>
         <div style={{ ...STATS(2), ...RULE, gap: 12 }}>
-          {(['tour', 'amateur'] as Beat[]).map((b) => {
+          {(['amateur'] as Beat[]).map((b) => {
             const pub = sum(b); const sch = sum(`${b}_scheduled` as any);
             const c = cadenceState(pub, sch, daysLeft);
             return (
@@ -213,7 +211,7 @@ function NewsroomList({ onOpen, onCreate }: { onOpen: (b: Beat, id: string) => v
           <div style={PANEL_HEAD}>
             <span style={LABEL10}>Story by story</span>
             <span style={{ ...PANEL_META, display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 9 }}>
-              {(['tour', 'amateur'] as Beat[]).map((b) => <span key={b} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={SQ(b)} />{b}</span>)}
+              {(['amateur'] as Beat[]).map((b) => <span key={b} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={SQ(b)} />{b}</span>)}
             </span>
           </div>
           <div style={{ marginTop: 12 }}>
@@ -242,24 +240,24 @@ function NewsroomList({ onOpen, onCreate }: { onOpen: (b: Beat, id: string) => v
         <div style={LIST_HEAD}>
           <span style={PANEL_TITLE}>Up next</span>
           <span style={{ display: 'flex', gap: 6 }}>
-            {(['tour', 'amateur'] as Beat[]).map((b) => (
+            {(['amateur'] as Beat[]).map((b) => (
               <button key={b} type="button" data-create={b} onClick={() => onCreate(b)} style={{ ...btnOutline(), textTransform: 'uppercase' }}>
                 + {b === 'tour' ? 'Tour' : 'Amateur'}
               </button>
             ))}
           </span>
         </div>
-        {(d.queue ?? []).length === 0
+        {queue.length === 0
           ? <div style={EMPTY}>Nothing drafted or scheduled</div>
-          : (d.queue ?? []).map((item) => <QueueRow key={`${item.kind}:${item.id}`} item={item} onOpen={() => onOpen(item.kind, item.id)} />)}
+          : queue.map((item) => <QueueRow key={`${item.kind}:${item.id}`} item={item} onOpen={() => onOpen(item.kind, item.id)} />)}
       </section>
 
       <div style={CHIP_ROW} data-beat-chips="">
-        {(['all', 'tour', 'amateur'] as const).map((b) => {
+        {(['all', 'amateur'] as const).map((b) => {
           const on = beat === b;
           return (
             <button key={b} type="button" aria-pressed={on} onClick={() => { setBeat(b); setShown(6); }} style={chipStyle(on)}>
-              {b === 'all' ? 'All' : b === 'tour' ? 'Tour' : 'Amateur'} <span style={chipCount(on)}>{counts[b]}</span>
+              {b === 'all' ? 'All' : 'Amateur'} <span style={chipCount(on)}>{counts[b]}</span>
             </button>
           );
         })}
diff --git a/src/features/admin/pages/VenueMappingPage.tsx b/src/features/admin/pages/VenueMappingPage.tsx
index 1211ecd5f6..4fc9c54af5 100644
--- a/src/features/admin/pages/VenueMappingPage.tsx
+++ b/src/features/admin/pages/VenueMappingPage.tsx
@@ -3,7 +3,7 @@
  *
  * One row per DISTINCT sr_tournaments.venue_name, sorted by next event date.
  * Approving writes sr_course_map (source 'manual', confidence 1.00) AND
- * sr_tournaments.golf_course_id for every tournament on that venue_name, in one
+ * sr_tournaments.golf_course_id for unlinked or old-match events, in one
  * action - they are the same fact. "No match" is recorded as a manual row with a
  * null course so the venue stops reading as unreviewed.
  *
@@ -31,6 +31,17 @@ import {
 
 type VenueState = 'unmapped' | 'fuzzy' | 'mapped' | 'no_match';
 
+/** Automatic matches are unconfirmed until every event is linked; manual decisions win. */
+export function venueStatus(map: { source?: string; golf_course_id?: string | null } | null | undefined, linked: number, total: number): VenueState {
+  if (map?.source === 'manual') return map.golf_course_id ? 'mapped' : 'no_match';
+  if (total > 0 && linked === total) return 'mapped';
+  return map?.golf_course_id ? 'fuzzy' : 'unmapped';
+}
+/** PostgREST filter applied to the update itself, protecting independently linked events. */
+export function venueLinkFilter(mappedCourseId: string | null): string {
+  return mappedCourseId ? `golf_course_id.is.null,golf_course_id.eq.${mappedCourseId}` : 'golf_course_id.is.null';
+}
+
 interface VenueRow {
   venueName: string;
   city: string | null;
@@ -41,6 +52,7 @@ interface VenueRow {
   lastEvent: string | null;
   status: VenueState;
   mappedCourseName: string | null;
+  mappedCourseId: string | null;
 }
 
 interface Candidate {
@@ -76,7 +88,7 @@ async function fetchVenues(): Promise<VenueRow[]> {
     if (!v) {
       v = {
         venueName: r.venue_name, city: r.venue_city, state: r.venue_state, country: r.venue_country,
-        tournaments: 0, nextEvent: null, lastEvent: null, status: 'unmapped', mappedCourseName: null, linked: 0,
+        tournaments: 0, nextEvent: null, lastEvent: null, status: 'unmapped', mappedCourseName: null, mappedCourseId: null, linked: 0,
       };
       by.set(r.venue_name, v);
     }
@@ -89,9 +101,8 @@ async function fetchVenues(): Promise<VenueRow[]> {
   for (const v of by.values()) {
     const m = mapBy.get(v.venueName);
     v.mappedCourseName = m?.golf_courses?.name ?? null;
-    if (m?.source === 'manual' && !m.golf_course_id) v.status = 'no_match';
-    else if (m?.source === 'fuzzy') v.status = 'fuzzy';
-    else if ((m?.golf_course_id && m.source !== 'fuzzy') || v.linked === v.tournaments) v.status = 'mapped';
+    v.mappedCourseId = m?.golf_course_id ?? null;
+    v.status = venueStatus(m, v.linked, v.tournaments);
   }
   return [...by.values()].sort((a, b) => {
     if (a.nextEvent && b.nextEvent) return a.nextEvent.localeCompare(b.nextEvent);
@@ -102,7 +113,7 @@ async function fetchVenues(): Promise<VenueRow[]> {
 }
 
 const STATUS_LABEL: Record<VenueState, string> = {
-  unmapped: 'Unmapped', fuzzy: 'Fuzzy, unreviewed', mapped: 'Mapped', no_match: 'No match',
+  unmapped: 'Unmapped', fuzzy: 'Unconfirmed match', mapped: 'Mapped', no_match: 'No match',
 };
 const STATUS_TONE: Record<VenueState, 'danger' | 'warn' | 'ok' | 'neutral'> = {
   unmapped: 'danger', fuzzy: 'warn', mapped: 'ok', no_match: 'neutral',
@@ -228,7 +239,8 @@ function VenueDetail({ venue, onClose, onDone }: { venue: VenueRow; onClose: ()
     const { error: e2 } = await supabase
       .from('sr_tournaments')
       .update({ golf_course_id: courseId })
-      .eq('venue_name', venue.venueName);
+      .eq('venue_name', venue.venueName)
+      .or(venueLinkFilter(venue.mappedCourseId));
     setBusy(false);
     if (e2) { setErr(`Mapping saved but tournaments not updated: ${e2.message}. Retry to bring them back in line.`); return; }
     onDone();
@@ -306,8 +318,8 @@ function VenueDetail({ venue, onClose, onDone }: { venue: VenueRow; onClose: ()
         tone={confirm === 'approve' && picked && venueGeographyNote(geo, picked) ? 'danger' : 'default'}
         title={confirm === 'nomatch' ? 'Record no match?' : `Link to ${picked?.name ?? ''}?`}
         description={confirm === 'nomatch'
-          ? `All ${venue.tournaments} tournaments at ${venue.venueName} will be unlinked and the venue marked reviewed.`
-          : `Writes the manual mapping and links all ${venue.tournaments} tournaments at ${venue.venueName}.${picked && venueGeographyNote(geo, picked) ? ' ' + venueGeographyNote(geo, picked) : ''}`}
+          ? `Records no match and unlinks the tournaments at ${venue.venueName} that are on the old match.`
+          : `Writes the manual mapping and links the tournaments at ${venue.venueName} that have no course or are on the old match. Tournaments set to another course keep it.`}
         confirmLabel={confirm === 'nomatch' ? 'Record no match' : 'Link'}
         onConfirm={async () => { const c = confirm; setConfirm(null); await write(c === 'approve' ? picked!.id : null); }}
       />
diff --git a/src/features/chrome-v2/TourGlance.tsx b/src/features/chrome-v2/TourGlance.tsx
index 77e9e24bac..abfa60d594 100644
--- a/src/features/chrome-v2/TourGlance.tsx
+++ b/src/features/chrome-v2/TourGlance.tsx
@@ -37,7 +37,6 @@ export const TOUR_GLANCE_CARD_WIDTH = 'min(346px, calc(100vw - 24px))';
 /** destination id → tile icon; labels resolve from the existing nav.* strings. */
 const SECTIONS: { id: string; labelKey: string; icon: TourIconName }[] = [
   { id: 'overview', labelKey: 'nav.overview', icon: 'compass' },
-  { id: 'news', labelKey: 'nav.news', icon: 'news' },
   { id: 'live', labelKey: 'nav.leadersShort', icon: 'trophy' },
   { id: 'schedule', labelKey: 'nav.schedule', icon: 'cal' },
   { id: 'players', labelKey: 'nav.players', icon: 'users' },
diff --git a/src/features/tourhub/components/TourSideMenu.tsx b/src/features/tourhub/components/TourSideMenu.tsx
index 00228e5df7..736049484b 100644
--- a/src/features/tourhub/components/TourSideMenu.tsx
+++ b/src/features/tourhub/components/TourSideMenu.tsx
@@ -19,7 +19,6 @@ import { SHEET_CANVAS, SHEET_CARD, SHEET_CARD_EDGE, SHEET_EDGE } from '@/lib/tok
 import type { LucideIcon } from 'lucide-react';
 import {
   Compass,
-  Newspaper,
   Trophy,
   CalendarDays,
   Users,
@@ -53,7 +52,6 @@ export interface TourSideMenuProps {
 // activeTab/onSelectTab comparisons enum-safe.
 export const DESTINATIONS: { id: string; labelKey: string; Icon: LucideIcon }[] = [
   { id: 'overview',     labelKey: 'nav.overview',     Icon: Compass },
-  { id: 'news',         labelKey: 'nav.news',         Icon: Newspaper },
   { id: 'live',         labelKey: 'nav.leaderboards', Icon: Trophy },
   { id: 'schedule',     labelKey: 'nav.schedule',     Icon: CalendarDays },
   { id: 'players',      labelKey: 'nav.players',      Icon: Users },
diff --git a/src/features/tourhub/components/overview-v3/overviewShells.tsx b/src/features/tourhub/components/overview-v3/overviewShells.tsx
index 996c687623..d3589b3919 100644
--- a/src/features/tourhub/components/overview-v3/overviewShells.tsx
+++ b/src/features/tourhub/components/overview-v3/overviewShells.tsx
@@ -23,6 +23,7 @@ export type AlsoEventShape = { rows: number; sitLines: 1 | 2 };
 export type PicksShape = { sentenceLines: 1 | 2 | 3; recordLines: 1 | 2 };
 export type ComingNextShape = { lastLines: 1 | 2 | 3; nameLines: 1 | 2 | 3 };
 export type OverviewShape = {
+  bigOnes: boolean;
   hybridPhase?: 'live' | 'completed' | 'upcoming' | 'recap';
   hybridComingRows?: number;
   chips: boolean; movers: boolean; boardRows: number; fullLeaderboard: boolean;
@@ -31,7 +32,7 @@ export type OverviewShape = {
   newsLead: boolean; newsPair: [NewsItemShape, NewsItemShape] | null; newsList: NewsItemShape[]; at?: number;
 };
 export const EMPTY_OVERVIEW_SHAPE: OverviewShape = {
-  chips: false, movers: false, boardRows: 0, fullLeaderboard: false, picks: null,
+  bigOnes: false, chips: false, movers: false, boardRows: 0, fullLeaderboard: false, picks: null,
   leadersRows: 0, storyBand: false, alsoEvents: [], comingNext: null, comingMonths: [],
   rankingsRows: 0, climb: false, newsLead: false, newsPair: null, newsList: [],
 };
@@ -46,6 +47,7 @@ export function readOverviewShape(lens: string | null = 'all', now = Date.now())
     const value = JSON.parse(localStorage.getItem(shapeKey(lens)) ?? 'null');
     if (!value || typeof value !== 'object' || !Number.isFinite(value.at) || value.at > now || now - value.at > OVERVIEW_SHAPE_MAX_AGE) return emptyShape();
     const shape = emptyShape();
+    shape.bigOnes = value.bigOnes === true;
     if (value.hybridPhase !== undefined) {
       if (!['live', 'completed', 'upcoming', 'recap'].includes(value.hybridPhase)) return emptyShape();
       shape.hybridPhase = value.hybridPhase;
@@ -116,6 +118,7 @@ export function ShapeAfterReveal({ lens, root }: { lens: string | null; root: Re
     const next = content.querySelector('[data-coming-next]');
     const boardRows = [...content.querySelectorAll('[data-hero-board-row]')].filter(node => !node.closest('[data-overview-band="alsoThisWeek"]')).length;
     writeOverviewShape(lens, {
+      bigOnes: has('[data-big-ones-card]'),
       hybridPhase: content.querySelector('[data-overview-photo-state]')?.getAttribute('data-overview-photo-state') === 'recap' ? 'recap' : content.querySelector('[data-overview-photo-state]')?.getAttribute('data-overview-photo-state') === 'results' ? 'completed' : content.querySelector('[data-overview-photo-state]')?.getAttribute('data-overview-photo-state') === 'upcoming' ? 'upcoming' : undefined,
       hybridComingRows: content.querySelector('.ov48-coming-up') ? count('.ov48-coming-up [data-coming-up-item]', 5) : undefined,
       chips: has('[data-overview-chip-row]'), movers: has('[data-overview-movement]'),
@@ -225,8 +228,17 @@ function NewsStoryShell({ kind, item = { headline: 3, details: 1 } }: { kind: 'h
 export function NewsShell({ lead = false, pair = null, list = [] }: { lead?: boolean; pair?: [NewsItemShape, NewsItemShape] | null; list?: NewsItemShape[] }) {
   return <section data-tour-shell="news" className="overview-news"><Head width={54} />{lead && <NewsStoryShell kind="hero" />}<div style={{ padding: '0 24px' }}>{pair && <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 14, marginTop: 24 }}>{pair.map((item, i) => <NewsStoryShell key={i} kind="pair" item={item} />)}</section>}{list.length > 0 && <section style={{ marginTop: 10 }}>{list.map((item, i) => <div key={i} data-shell-news-list style={{ borderTop: i === 0 ? 'none' : SHELL_SEPARATOR }}><NewsStoryShell kind="row" item={item} /></div>)}</section>}</div></section>;
 }
+/** Brief 256: remembered rail geometry; independent launch shell keeps no read hooks. */
+function BigOnesShell() {
+  const bar = (width: number, height: number) => <span data-shell-bar className="clb-shimmer-dark" style={{ display: 'block', width, height, maxWidth: '100%', borderRadius: 6, background: MEMBER_CELL }} />;
+  return <section data-tour-shell="bigOnes" style={{ minWidth: 0 }}>
+    <div style={{ margin: '0 24px 10px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}><div style={{ minWidth: 0 }}>{bar(150, 11)}<div style={{ marginTop: 8 }}>{bar(250, 24)}</div></div>{bar(64, 14)}</div>
+    <div style={{ display: 'flex', gap: 10, padding: '0 16px', overflow: 'hidden' }}>{[0, 1].map(i => <div key={i} style={{ flex: '0 0 268px', height: 380, borderRadius: 18, background: MEMBER_PANEL }} />)}</div>
+    <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 14 }}>{[0, 1, 2, 3, 4, 5].map(i => <span key={i} style={{ width: i === 0 ? 16 : 6, height: 6, borderRadius: 3, background: MEMBER_CELL }} />)}</div>
+  </section>;
+}
 export function TourOverviewShell({ shape }: { shape: OverviewShape }) {
-  const below = shape.alsoEvents.length > 0 || shape.comingNext || shape.comingMonths.length > 0 || shape.rankingsRows > 0 || shape.climb || shape.newsLead || shape.newsPair || shape.newsList.length > 0;
+  const below = shape.bigOnes || shape.alsoEvents.length > 0 || shape.comingNext || shape.comingMonths.length > 0 || shape.rankingsRows > 0 || shape.climb || shape.newsLead || shape.newsPair || shape.newsList.length > 0;
   return <div data-tour-overview-fallback aria-hidden style={{ minHeight: '100vh', background: PAGE_CANVAS }}><style>{`
 [data-tour-overview-fallback] .coming-row,
 [data-tour-overview-fallback] .also-event { border-bottom: ${SHELL_SEPARATOR}; }
@@ -241,5 +253,6 @@ export function TourOverviewShell({ shape }: { shape: OverviewShape }) {
 `}</style><HybridOverviewShell shape={shape}><div data-shell-below-column style={{ display: 'flex', flexDirection: 'column', gap: 32, paddingTop: below ? 32 : 0 }}>
 {shape.alsoEvents.length > 0 ? <section data-tour-shell="alsoThisWeek"><Head /><div className="ov48-rail" data-shell-also-events>{shape.alsoEvents.map((_, i) => <div className="ov48-also-card ov48-also-card" key={i} data-shell-also-event><Line width={110} font={9.5} /><Line width="90%" font={15} /><Line width="70%" font={15} /><Line width="95%" font={13} /><Line width="80%" font={13} /></div>)}</div></section> : null}
 {(shape.hybridComingRows || shape.comingNext || shape.comingMonths.length > 0) ? <section data-tour-shell="comingUp"><Head /><div className="ov48-card ov48-list-card">{Array.from({ length: shape.hybridComingRows ?? Math.min(5, (shape.comingNext ? 1 : 0) + shape.comingMonths.flat().length) }, (_, i) => <div key={i} className="ov48-list-row" data-shell-coming-row><div style={{ minWidth: 0, flex: 1 }}><Line width={90} font={9.5} /><Line width="90%" font={14.5} /><Line width="75%" font={11.5} /></div><Line width={45} font={15} /></div>)}</div></section> : null}
+{shape.bigOnes ? <BigOnesShell /> : null}
 {shape.storyBand ? <StoryShell /> : null}{(shape.newsLead || shape.newsPair || shape.newsList.length > 0) && <NewsShell lead={shape.newsLead} pair={shape.newsPair} list={shape.newsList} />}{(shape.rankingsRows > 0 || shape.climb) && <RankingsShell rows={shape.rankingsRows} climb={shape.climb} />}</div></HybridOverviewShell></div>;
 }
diff --git a/src/features/tourhub/components/tabs/OverviewPageV3.tsx b/src/features/tourhub/components/tabs/OverviewPageV3.tsx
index 4bac6c744c..15915ae1f4 100644
--- a/src/features/tourhub/components/tabs/OverviewPageV3.tsx
+++ b/src/features/tourhub/components/tabs/OverviewPageV3.tsx
@@ -2,22 +2,18 @@
  * OverviewPageV3 - Tour Hub Overview
  *
  * Hero: the self-contained Hero River carousel. Sections are independently absent.
- * Story selection lives here (band, slot, then News, unchanged); Brief 65 renders
- * them as one News section (lead card, pair, rows) above World rankings.
+ * The big ones owns its catalogue/photo readiness between Coming up and rankings.
  */
 
-import { useCallback, useEffect, useRef, useState } from 'react';
-import { PageLoadGate, settled, useSectionReady } from '@/components/courses/browse/PageLoadGate';
+import { useEffect, useRef, useState } from 'react';
+import { PageLoadGate } from '@/components/courses/browse/PageLoadGate';
 import { TOUR_OVERVIEW_GATE_IDS, TourOverviewShell, readOverviewShape, ShapeAfterReveal } from '../overview-v3/overviewShells';
 import { motion, AnimatePresence } from 'framer-motion';
 import { useTranslation } from 'react-i18next';
 import { ComingUpSlot } from '../overview-v3/ComingUpSlot';
 import { AlsoThisWeek } from '../../overview/sections/AlsoThisWeek';
 import { WorldRankings } from '../../overview/sections/WorldRankings';
-import { OverviewNewsSection, buildOverviewNewsItems, selectOverviewNews } from '../../overview/sections/OverviewNews';
-import { useOverviewNewsData } from '../../overview/sections/useOverviewNewsData';
-import { selectOverviewBandStory, selectOverviewSlotStory } from '../../overview/sections/StoryBand';
-import { useTourStories } from '../../news/useTourStories';
+import { OverviewBigOnes } from '../../overview/sections/OverviewBigOnes';
 
 import { OverviewHero } from '../overview-v3/OverviewHero';
 import { useTourSelection } from '@/features/tourhub/context/TourSelectionContext';
@@ -32,43 +28,14 @@ import { PAGE_CANVAS } from '@/lib/tokens/surfaces';
 export function OverviewPageV3() {
   const { t } = useTranslation('tourhub');
   const { isOnline } = useNetworkStatus();
-  const { selectedTourSlug, viewingTournamentId, setAppliedTourSlug } = useTourSelection();
+  const { selectedTourSlug, setAppliedTourSlug } = useTourSelection();
   /* T1 — safe-area scrim. The route stays immersive after the hero scrolls
      away, so the fixed var(--sat) strip is painted by the shared scrim once
      the sentinel below the hero passes the notch. It never owns inset
      spacing: at rest the hero stays full-bleed. */
   const { sentinelRef, stuck } = useStickySafeAreaState();
-  // The hero river crosses tours, so its tournament match and the explicit
-  // "any story" 48-hour fallback must read the unfiltered feed. News retains
-  // the overview's selected-tour lens from its previous implementation.
-  const storiesQuery = useTourStories(null);
-  const { stories } = storiesQuery;
   const [shape] = useState(() => readOverviewShape(selectedTourSlug));
   const contentRef = useRef<HTMLDivElement>(null);
-  const newsStories = selectedTourSlug && selectedTourSlug !== 'all'
-    ? stories.filter((story) => story.tour_slug == null || story.tour_slug === selectedTourSlug)
-    : stories;
-  const bandStory = selectOverviewBandStory(stories, viewingTournamentId);
-  const slotStory = selectOverviewSlotStory(newsStories, bandStory ? [bandStory.id] : [], bandStory?.tour_slug);
-  const excludedStoryIds = [bandStory, slotStory].flatMap(story => story ? [story.id] : []);
-  const newsSelection = selectOverviewNews(newsStories, excludedStoryIds);
-  // Brief 65: band, slot and News selection now render as one News section.
-  const newsItems = buildOverviewNewsItems(bandStory, slotStory, newsSelection);
-  const newsPresentation = useOverviewNewsData(newsItems.lead ? [newsItems.lead, ...newsItems.pair, ...newsItems.rows] : []);
-  // The lead card's photo takes the retired band's place in the stories gate:
-  // ready once it has loaded or failed (a 4s ceiling keeps a stalled image
-  // from holding the page).
-  const [leadSettledId, setLeadSettledId] = useState<string | null>(null);
-  const onLeadSettled = useCallback((id: string) => setLeadSettledId(id), []);
-  const leadId = newsItems.lead?.id ?? null;
-  useEffect(() => {
-    if (!leadId) return;
-    const timer = window.setTimeout(() => setLeadSettledId(leadId), 4000);
-    return () => window.clearTimeout(timer);
-  }, [leadId]);
-  const leadReady = leadId == null || leadSettledId === leadId;
-
-  // Stories remain inside the shared gate context via the readiness child below.
 
   // The overview's island label describes the lens used by its sections, not
   // the tour of whichever tournament happens to be visible in the hero.
@@ -116,7 +83,6 @@ export function OverviewPageV3() {
             See OverviewHero.tsx. */}
         <PageLoadGate expect={TOUR_OVERVIEW_GATE_IDS} fallback={<TourOverviewShell shape={shape} />}>
         <div ref={contentRef}>
-        <StoriesReady ready={settled(storiesQuery) && leadReady && (leadId == null || newsPresentation.ready)} />
         <ShapeAfterReveal lens={selectedTourSlug} root={contentRef} />
         <OverviewHero />
 
@@ -134,7 +100,7 @@ export function OverviewPageV3() {
             <div style={{ display: 'flex', flexDirection: 'column', gap: 32, paddingTop: 32 }}>
               <AlsoThisWeek />
               <ComingUpSlot />
-              <OverviewNewsSection items={newsItems} presentations={newsPresentation} onLeadSettled={onLeadSettled} />
+              <OverviewBigOnes />
               <WorldRankings />
 
               {/* The shared page shell reserves the measured bottom-nav clearance. */}
@@ -149,4 +115,3 @@ export function OverviewPageV3() {
   );
 }
 
-function StoriesReady({ ready }: { ready: boolean }) { useSectionReady('stories', ready); return null; }
diff --git a/src/features/tourhub/components/types.ts b/src/features/tourhub/components/types.ts
index e199a1befc..e0d594dfc2 100644
--- a/src/features/tourhub/components/types.ts
+++ b/src/features/tourhub/components/types.ts
@@ -4,7 +4,6 @@
  */
 export type TourHubTab =
   | 'overview'
-  | 'news'
   | 'live'
   | 'schedule'
   | 'players';
diff --git a/src/features/tourhub/pages/TourHubMainPage.tsx b/src/features/tourhub/pages/TourHubMainPage.tsx
index e5636c1a5b..3e695890c4 100644
--- a/src/features/tourhub/pages/TourHubMainPage.tsx
+++ b/src/features/tourhub/pages/TourHubMainPage.tsx
@@ -8,7 +8,6 @@ import { legacyTabRedirect } from '@/features/tourhub/players-v2/playersRules';
 import { PlayersTab as PlayersTabV2 } from '@/features/tourhub/players-v2/PlayersTab';
 import { ScheduleTab as ScheduleTabV2 } from '@/features/tourhub/schedule-v2/ScheduleTab';
 import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
-import { NewsTab } from '@/features/tourhub/news/NewsTab';
 import { useTournamentStatusRealtime } from '../hooks/useTournamentStatusRealtime';
 import { useLiveTournaments } from '../hooks/useLiveTournaments';
 import { TourSelectionProvider } from '../context/TourSelectionContext';
@@ -89,7 +88,8 @@ export function TourHubMainPage() {
   useRetiredTourRedirect(searchParams, searchParams.get('event'));
   /* The left capsule on the hub is ALWAYS the burger. The hub is a bottom-nav destination, so a back chevron there is wrong regardless of how the member arrived. */
   const backMode = false;
-  const tabParam = searchParams.get('tab') as TourHubTab | null;
+  const rawTab = searchParams.get('tab');
+  const tabParam = ['overview', 'live', 'schedule', 'players'].includes(rawTab ?? '') ? rawTab as TourHubTab : null;
   const [activeTab, setActiveTab] = useState<TourHubTab>(legacyTabRedirect(searchParams) ? 'players' : tabParam || 'overview');
   /* Owned here, not in the bridge: the sub-page shell suppresses the island, so
      its own header carries the tour control and needs the same tile state. */
@@ -124,11 +124,16 @@ export function TourHubMainPage() {
       return;
     }
 
-    if (tabParam && tabParam !== activeTab) {
-      setActiveTab(tabParam);
+    if (rawTab && !tabParam) {
+      setActiveTab('overview');
+      setSearchParams(previous => { const next = new URLSearchParams(previous); next.delete('tab'); return next; }, { replace: true });
+      return;
+    }
+    if ((tabParam ?? 'overview') !== activeTab) {
+      setActiveTab(tabParam ?? 'overview');
       scrollPageToTop('auto');
     }
-  }, [tabParam]);
+  }, [rawTab, tabParam]);
 
   useEffect(() => {
     if (activeTab === 'live' && liveFetched && !liveError && !showLive) {
@@ -152,8 +157,6 @@ export function TourHubMainPage() {
     switch (activeTab) {
       case 'overview':
         return <OverviewTab />;
-      case 'news':
-        return <NewsTab immersiveHero={false} islands />;
       case 'live':
         return <LeaderboardTab />;
       case 'schedule':
diff --git a/src/locales/en/tourhub.json b/src/locales/en/tourhub.json
index 3b73cff5b2..dbf2d4de9f 100644
--- a/src/locales/en/tourhub.json
+++ b/src/locales/en/tourhub.json
@@ -308,6 +308,13 @@
     }
   },
   "overview": {
+    "bigOnes": {
+      "eyebrow": "THE BIG ONES · {{year}}",
+      "title": "Where the season gets made",
+      "roadEyebrow": "THE ROAD AHEAD · {{year}}",
+      "roadTitle": "Where the tour goes next",
+      "thisWeek": "THIS WEEK"
+    },
     "leadersGroup": {
       "kicker": "THE LEADERS' GROUP",
       "round": "Round {{round}}",

```

## New files

### src/features/tourhub/overview/sections/OverviewBigOnes.tsx

```tsx
/** Brief 256: one catalogue read and one canonical photo batch. No viewer reads.
 * First-photo readiness has a bounded wait; pointer travel suppresses swipe taps. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { settled, useSectionReady } from '@/components/courses/browse/PageLoadGate';
import { Button } from '@/components/ui/button';
import { useTourSelection } from '../../context/TourSelectionContext';
import { useBatchCourseImages } from '../../hooks/useBatchCourseImages';
import { OverviewSectionHead } from './OverviewSectionHead';
import { displayEventName } from './ComingUp';
import { bigOnesCandidates, bigOnesLens, bigOnesWhen, londonCalendarDate, selectBigOnes, type BigOnesEvent } from './bigOnesRules';
import './bigOnes.css';

export function OverviewBigOnes() {
  const { selectedTourSlug } = useTourSelection();
  const lens = bigOnesLens(selectedTourSlug);
  const today = londonCalendarDate();
  const navigate = useNavigate();
  const { t } = useTranslation('tourhub');
  const query = useQuery({
    queryKey: ['overview', 'big-ones', today],
    queryFn: async (): Promise<BigOnesEvent[]> => {
      const { data, error } = await supabase.from('sr_tournaments')
        .select('id, name, start_date, end_date, status, event_type, golf_course_id, venue_name, venue_course_name, venue_city, venue_state, venue_country, season:sr_seasons(tour_name, year)')
        .gte('end_date', today).order('start_date', { ascending: true });
      if (error) throw error;
      return (data ?? []) as BigOnesEvent[];
    },
    staleTime: 60 * 60 * 1000,
  });
  const rows = query.isError ? [] : query.data ?? [];
  const candidates = useMemo(() => bigOnesCandidates(rows, lens, today), [rows, lens, today]);
  const photoQuery = useBatchCourseImages(candidates.photos);
  const selection = selectBigOnes(rows, lens, today, photoQuery.isError ? new Map() : photoQuery.data);
  const cards = selection.cards;
  const courseIds = [...new Set(cards.map(card => card.golf_course_id))];
  const names = useQuery({
    queryKey: ['overview', 'big-ones-course-names', courseIds],
    enabled: courseIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from('golf_courses').select('id, name').in('id', courseIds);
      if (error) throw error;
      return new Map((data ?? []).map(row => [row.id, row.name]));
    },
    staleTime: 60 * 60 * 1000,
  });
  const firstKey = cards[0] ? `${cards[0].id}:${cards[0].photo}` : null;
  const [imageSettled, setImageSettled] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number; scroll: number; moved: boolean } | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  useEffect(() => {
    if (!firstKey) return;
    const timer = window.setTimeout(() => setImageSettled(firstKey), 4000);
    return () => window.clearTimeout(timer);
  }, [firstKey]);
  useEffect(() => { if (rail.current) rail.current.scrollLeft = 0; setActive(0); }, [lens]);
  useSectionReady('bigOnes', settled(query) && (candidates.photos.length === 0 || settled(photoQuery)) && (cards.length === 0 || firstKey === imageSettled));
  if (!cards.length) return null;
  const road = selection.state === 'road';
  const year = cards[0].start_date.slice(0, 4);
  return <section className="overview-big-ones" data-overview-band="bigOnes" data-big-ones-state={selection.state}>
    <OverviewSectionHead
      eyebrow={road ? t('overview.bigOnes.roadEyebrow', { year, defaultValue: `THE ROAD AHEAD · ${year}` }) : t('overview.bigOnes.eyebrow', { year, defaultValue: `THE BIG ONES · ${year}` })}
      title={road ? t('overview.bigOnes.roadTitle', { defaultValue: 'Where the tour goes next' }) : t('overview.bigOnes.title', { defaultValue: 'Where the season gets made' })}
      action={t('overview.comingUp.linkLabel')}
      onAction={() => navigate(`/tourhub?tab=schedule&tour=${lens}`)} />
    <div className="big-ones-rail" ref={rail} onScroll={event => {
      setActive(Math.max(0, Math.min(cards.length - 1, Math.round(event.currentTarget.scrollLeft / 278))));
      if (pointer.current && event.currentTarget.scrollLeft !== pointer.current.scroll) { pointer.current.moved = true; setPressed(null); }
    }}>
      {cards.map((card, index) => <Button variant="ghost" type="button" key={card.id} className="big-ones-card" data-big-ones-card={card.id} data-card-pressed={pressed === card.id} aria-label={displayEventName(card.name)}
        onPointerDown={event => { pointer.current = { x: event.clientX, y: event.clientY, scroll: rail.current?.scrollLeft ?? 0, moved: false }; setPressed(card.id); }}
        onPointerMove={event => { const p = pointer.current; if (p && Math.hypot(event.clientX - p.x, event.clientY - p.y) > 8) { p.moved = true; setPressed(null); } }}
        onPointerUp={() => setPressed(null)} onPointerCancel={() => { if (pointer.current) pointer.current.moved = true; setPressed(null); }}
        onClick={event => { setPressed(null); if (event.detail === 0 || !pointer.current?.moved) navigate(`/courses/${card.golf_course_id}`); pointer.current = null; }}>
        <img src={card.photo} alt="" onLoad={() => { if (index === 0) setImageSettled(firstKey); }} onError={() => { if (index === 0) setImageSettled(firstKey); }} />
        <span className="big-ones-fade" aria-hidden />
        <span className="big-ones-when" data-big-ones-when>{bigOnesWhen(card, today) === 'THIS WEEK' ? t('overview.bigOnes.thisWeek', { defaultValue: 'THIS WEEK' }) : bigOnesWhen(card, today)}</span>
        <span className="big-ones-bottom"><span className="big-ones-name">{displayEventName(card.name)}</span><span className="big-ones-course">{names.data?.get(card.golf_course_id) ?? ''}</span></span>
        <span className="big-ones-press" aria-hidden />
      </Button>)}
    </div>
    <div className="big-ones-dots" aria-hidden="true">{cards.map((card, index) => <i key={card.id} data-active={index === active} />)}</div>
  </section>;
}
```

### src/features/tourhub/overview/sections/bigOnes.css

```css
.overview-big-ones { min-width: 0; }
.big-ones-rail { display: flex; gap: 10px; padding: 0 16px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: 16px; overscroll-behavior-x: contain; scrollbar-width: none; -ms-overflow-style: none; will-change: transform; }
.big-ones-rail::-webkit-scrollbar { display: none; }
.big-ones-card.big-ones-card { position: relative; display: block; flex: 0 0 268px; width: 268px; height: 380px; padding: 0; border: 0; border-radius: 18px; overflow: hidden; background: #16161A; scroll-snap-align: start; text-align: left; white-space: normal; color: #fff; transition: none; }
.big-ones-card.big-ones-card:hover { background: #16161A; color: #fff; }
.big-ones-card img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center; }
.big-ones-fade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.32) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 48%, rgba(0,0,0,.86) 100%); }
.big-ones-when { position: absolute; top: 16px; left: 16px; right: 16px; font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: #fff; }
.big-ones-bottom { position: absolute; bottom: 16px; left: 16px; right: 16px; }
.big-ones-name { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 24px; font-weight: 700; letter-spacing: -.03em; line-height: 1.08; color: #fff; }
.big-ones-course { display: block; margin-top: 6px; font-size: 13px; font-weight: 400; color: rgba(255,255,255,.78); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.big-ones-press { position: absolute; inset: 0; background: rgba(0,0,0,.18); opacity: 0; pointer-events: none; }
.big-ones-card[data-card-pressed="true"] .big-ones-press { opacity: 1; }
.big-ones-dots { display: flex; justify-content: center; gap: 5px; margin-top: 14px; }
.big-ones-dots i { width: 6px; height: 6px; border-radius: 3px; background: rgba(255,255,255,.22); }
.big-ones-dots i[data-active="true"] { width: 16px; background: var(--ink, #F5F5F4); }
```

### src/features/tourhub/overview/sections/bigOnesRules.ts

```tsx
/** Brief 256: calendar/lens selection is member-independent. Photo eligibility
 * precedes the six-card cap; road top-up never substitutes another tour. */
import { getMajorType } from '../../utils/majorScope';
import { mapTourSlug } from '../../_shared/tourOrder';
import { ACTIVE_TOUR_SLUGS, isRetiredTour } from '../../constants/tourMap';
import type { TournamentImageInput } from '../../hooks/useBatchCourseImages';

export interface BigOnesEvent extends TournamentImageInput {
  name: string;
  start_date: string;
  end_date: string;
  status: string | null;
  event_type?: string | null;
  season: { tour_name: string; year: number } | null;
}
export type BigOnesCard = BigOnesEvent & { photo: string; golf_course_id: string };
export function bigOnesLens(selected: string | null): string {
  return ACTIVE_TOUR_SLUGS.includes(selected as typeof ACTIVE_TOUR_SLUGS[number]) ? selected! : 'all';
}
export function londonCalendarDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
const key = (row: BigOnesEvent) => `${row.name.trim().toLowerCase()}|${row.start_date}`;
const byDate = (a: BigOnesEvent, b: BigOnesEvent) => a.start_date.localeCompare(b.start_date);
function unique(rows: BigOnesEvent[]): BigOnesEvent[] {
  const seen = new Set<string>();
  return rows.filter(row => { const id = key(row); if (seen.has(id)) return false; seen.add(id); return true; });
}
export function isBigOne(row: BigOnesEvent, lens: string): boolean {
  const name = row.name.trim().toLowerCase();
  const major = getMajorType(name);
  const own = mapTourSlug(row.season?.tour_name) === lens;
  if (lens === 'all') return major !== null || ['ryder cup', 'presidents cup', 'solheim cup'].includes(name);
  if (lens === 'pga') return major === 'mens' || ['ryder cup', 'presidents cup'].includes(name) || (own && ['the players championship', 'tour championship'].includes(name));
  if (lens === 'euro') return major === 'mens' || name === 'ryder cup' || (own && (name === 'bmw pga championship' || name.startsWith('dp world tour championship')));
  if (lens === 'lpga') return major === 'womens' || name === 'solheim cup' || (own && name.startsWith('cme group tour championship'));
  if (lens === 'champ') return own && (['senior pga championship', 'regions tradition', 'u.s. senior open', 'senior players championship', 'senior open'].some(n => name.includes(n)) || name.startsWith('charles schwab cup championship'));
  return lens === 'pgad' && own && name.startsWith('korn ferry tour championship');
}
export function bigOnesCandidates(rows: BigOnesEvent[], lens: string, today: string) {
  const eligible = rows.filter(row => row.end_date.slice(0, 10) >= today && row.status?.toLowerCase() !== 'cancelled' && !isRetiredTour(row.season?.tour_name));
  const big = unique(eligible.filter(row => isBigOne(row, lens))).sort(byDate);
  const next = unique(eligible.filter(row => lens === 'all' || mapTourSlug(row.season?.tour_name) === lens)).sort(byDate).slice(0, 12);
  return { big, next, photos: [...new Map([...big, ...next].map(row => [row.id, row])).values()] };
}
export function selectBigOnes(rows: BigOnesEvent[], lens: string, today: string, photos: Map<string, string | null> = new Map()): { state: 'big' | 'road'; cards: BigOnesCard[] } {
  const candidates = bigOnesCandidates(rows, lens, today);
  const withPhotos = (events: BigOnesEvent[]): BigOnesCard[] => events.flatMap(row => row.golf_course_id && photos.get(row.id) ? [{ ...row, golf_course_id: row.golf_course_id, photo: photos.get(row.id)! }] : []);
  const big = withPhotos(candidates.big).slice(0, 6);
  const state = big.length < 3 ? 'road' : 'big';
  const used = new Set(big.map(key));
  const topUp = state === 'road' ? withPhotos(candidates.next).filter(row => !used.has(key(row))).slice(0, 6 - big.length) : [];
  return { state, cards: [...big, ...topUp].sort(byDate) };
}
export function bigOnesWhen(row: Pick<BigOnesEvent, 'start_date' | 'end_date'>, today: string): string {
  if (today >= row.start_date.slice(0, 10) && today <= row.end_date.slice(0, 10)) return 'THIS WEEK';
  return new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(`${row.start_date.slice(0, 10)}T12:00:00Z`)).toUpperCase();
}
```

### src/test/brief256.test.tsx

```tsx
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { readFileSync } from 'node:fs';

const h = vi.hoisted(() => ({ rows: [] as any[], photos: new Map<string, string | null>(), ready: vi.fn(), order: false, newsroom: null as any, lens: 'euro', queryError: false }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn(), rpc: vi.fn() } }));
vi.mock('@tanstack/react-query', async orig => ({ ...(await orig<any>()), useQuery: (o: any) => ({ data: o.queryKey[1] === 'big-ones' ? h.rows : new Map(h.rows.map(row => [row.golf_course_id, 'Course name'])), isSuccess: true, isError: h.queryError, isLoading: false, isPending: false }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: h.photos, isSuccess: true, isError: false, isLoading: false }) }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ selectedTourSlug: h.lens, setAppliedTourSlug: vi.fn() }) }));
vi.mock('@/components/courses/browse/PageLoadGate', async orig => ({ ...(await orig<any>()), PageLoadGate: ({ children }: any) => children, useSectionReady: h.ready, usePageRevealed: () => false }));
vi.mock('@/features/tourhub/components/overview-v3/OverviewHero', () => ({ OverviewHero: () => <div data-order="hero" /> }));
vi.mock('@/features/tourhub/overview/sections/AlsoThisWeek', () => ({ AlsoThisWeek: () => <div data-order="week" /> }));
vi.mock('@/features/tourhub/components/overview-v3/ComingUpSlot', () => ({ ComingUpSlot: () => <div data-order="coming-up" /> }));
vi.mock('@/features/tourhub/overview/sections/WorldRankings', () => ({ WorldRankings: () => <div data-order="rankings" /> }));
vi.mock('@/hooks/useNetworkStatus', () => ({ useNetworkStatus: () => ({ isOnline: true }) }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/chrome/StickySafeAreaScrim', () => ({ StickySafeAreaScrim: () => null, useStickySafeAreaState: () => ({ sentinelRef: () => {}, stuck: false }) }));
vi.mock('@/features/admin/hooks/useContentDesk', async orig => ({ ...(await orig<any>()), useNewsroom: () => ({ data: h.newsroom }) }));
vi.mock('@/features/admin/components/amateur/AmateurNewsTab', () => ({ AmateurStoryEditorHost: () => null }));
vi.mock('@/features/admin/components/content/StorySection', () => ({ default: () => null }));

import { bigOnesCandidates, bigOnesLens, bigOnesWhen, isBigOne, londonCalendarDate, selectBigOnes, type BigOnesEvent } from '@/features/tourhub/overview/sections/bigOnesRules';
import { displayEventName } from '@/features/tourhub/overview/sections/ComingUp';
import { OverviewBigOnes } from '@/features/tourhub/overview/sections/OverviewBigOnes';
import { OverviewPageV3 } from '@/features/tourhub/components/tabs/OverviewPageV3';
import { venueStatus, venueLinkFilter } from '@/features/admin/pages/VenueMappingPage';
import { EMPTY_OVERVIEW_SHAPE, readOverviewShape, TourOverviewShell, TOUR_OVERVIEW_GATE_IDS } from '@/features/tourhub/components/overview-v3/overviewShells';
import { readOverviewShape as readLaunchShape, TourOverviewShell as LaunchShell } from '@/components/skeletons/tourOverviewSkeletonShell';
import NewsroomSection from '@/features/admin/components/content/NewsroomSection';

let sequence = 0;
const event = (name: string, tour = 'EURO', date = '2027-04-08'): BigOnesEvent => ({ id: `t${++sequence}`, name, start_date: date, end_date: date.slice(0, 8) + '12', status: 'scheduled', golf_course_id: `c${sequence}`, venue_name: null, season: { tour_name: tour, year: 2027 } });
const photos = (rows: BigOnesEvent[]) => new Map(rows.map(row => [row.id, '/photo.jpg']));
function Location() { const l = useLocation(); return <output data-testid="location">{l.pathname}{l.search}</output>; }
const mount = (node = <OverviewBigOnes />) => render(<MemoryRouter>{node}<Location /></MemoryRouter>);
beforeEach(() => { vi.clearAllMocks(); sequence = 0; h.rows = []; h.photos = new Map(); h.lens = 'euro'; h.queryError = false; h.newsroom = null; });
afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

describe('Brief 256 big-one rules', () => {
  it('DP World includes six named events but not BMW Australian PGA', () => {
    const names = ['Masters Tournament', 'U.S. Open', 'The Open Championship', 'Ryder Cup', 'BMW PGA Championship', 'DP World Tour Championship, Dubai'];
    expect(names.every(name => isBigOne(event(name), 'euro'))).toBe(true);
    expect(isBigOne(event('BMW Australian PGA Championship'), 'euro')).toBe(false);
  });
  it('PGA takes majors from EURO and Players only from its own season', () => {
    expect(isBigOne(event('PGA Championship'), 'pga')).toBe(true);
    expect(isBigOne(event('The Players Championship', 'PGA'), 'pga')).toBe(true);
    expect(isBigOne(event('The Players Championship'), 'pga')).toBe(false);
  });
  it('LPGA takes five women’s majors plus CME', () => {
    expect(['The Chevron Championship', "U.S. Women's Open", "KPMG Women's PGA Championship", 'The Amundi Evian Championship', "AIG Women's Open", 'CME Group Tour Championship'].every(name => isBigOne(event(name, 'LPGA'), 'lpga'))).toBe(true);
    expect(isBigOne(event('Masters Tournament'), 'lpga')).toBe(false);
  });
  it('Champions takes the senior list only from its own season', () => {
    const names = ['Senior PGA Championship', 'Regions Tradition', 'U.S. Senior Open', 'Senior Players Championship', 'Senior Open', 'Charles Schwab Cup Championship'];
    expect(names.every(name => isBigOne(event(name, 'CHAMP'), 'champ'))).toBe(true);
    expect(isBigOne(event(names[0]), 'champ')).toBe(false);
  });
  it('all tours takes both major sets and three cups but not Players', () => {
    expect(['Masters Tournament', "U.S. Women's Open", 'Ryder Cup', 'Presidents Cup', 'Solheim Cup'].every(name => isBigOne(event(name), 'all'))).toBe(true);
    expect(isBigOne(event('The Players Championship', 'PGA'), 'all')).toBe(false);
  });
  it('deduplicates normalized name/date keeping the first', () => {
    const rows = [event('Masters Tournament'), event(' masters tournament ', 'PGA')];
    expect(bigOnesCandidates(rows, 'all', '2027-01-01').big.map(row => row.id)).toEqual([rows[0].id]);
  });
  it('drops cancelled, expired and retired-tour events', () => {
    const rows = [{ ...event('Masters Tournament'), status: 'cancelled' }, event('Masters Tournament', 'EURO', '2026-04-08'), event('Masters Tournament', 'LIV')];
    expect(bigOnesCandidates(rows, 'all', '2027-01-01').photos).toEqual([]);
  });
  it('skips missing courses and photos before capping', () => {
    const rows = [event('Masters Tournament'), { ...event('U.S. Open'), golf_course_id: null }, event('The Open Championship')];
    expect(selectBigOnes(rows, 'euro', '2027-01-01', new Map([[rows[0].id, '/photo.jpg']])).cards.map(row => row.id)).toEqual([rows[0].id]);
  });
  it('caps at six with three or more big-one cards', () => {
    const rows = Array.from({ length: 8 }, (_, i) => event('Masters Tournament', 'EURO', `2027-0${i + 1}-08`));
    expect(selectBigOnes(rows, 'euro', '2027-01-01', photos(rows)).cards).toHaveLength(6);
    expect(selectBigOnes(rows, 'euro', '2027-01-01', photos(rows)).state).toBe('big');
  });
  it('fewer than three tops up to six in date order from the same tour', () => {
    const rows = [event('Korn Ferry Tour Championship', 'PGAD', '2027-10-08'), ...Array.from({ length: 7 }, (_, i) => event(`Next ${i}`, 'PGAD', `2027-0${i + 1}-08`)), event('Foreign', 'EURO', '2027-01-01')];
    const result = selectBigOnes(rows, 'pgad', '2027-01-01', photos(rows));
    expect(result.state).toBe('road'); expect(result.cards).toHaveLength(6);
    expect(result.cards.map(row => row.name)).toEqual(['Next 0', 'Next 1', 'Next 2', 'Next 3', 'Next 4', 'Korn Ferry Tour Championship']);
  });
  it('photo batch includes big candidates and at most twelve next events', () => {
    const rows = Array.from({ length: 20 }, (_, i) => event(`Next ${i}`, 'EURO', '2027-01-08'));
    expect(bigOnesCandidates(rows, 'euro', '2027-01-01').photos).toHaveLength(12);
  });
  it.each(['all', 'major', null])('normalises %s to all tours', lens => expect(bigOnesLens(lens)).toBe('all'));
  it('month has no year, and THIS WEEK includes both boundary days', () => {
    const row = event('Masters Tournament');
    expect(bigOnesWhen(row, '2027-04-07')).toBe('APRIL');
    expect(bigOnesWhen(row, '2027-04-08')).toBe('THIS WEEK');
    expect(bigOnesWhen(row, '2027-04-12')).toBe('THIS WEEK');
  });
  it('London calendar day handles summer midnight and names use Coming up’s rule', () => {
    expect(londonCalendarDate(new Date('2027-06-01T23:30:00Z'))).toBe('2027-06-02');
    expect(displayEventName('U.S. Open presented by Sponsor')).toBe('U.S. Open');
  });
});
describe('Brief 256 rendered rail and readiness', () => {
  const populate = () => { h.rows = ['Masters Tournament', 'U.S. Open', 'The Open Championship'].map(name => event(name)); h.photos = photos(h.rows); };
  it('renders nothing with no cards', () => { const { container } = mount(); expect(container.querySelector('section')).toBeNull(); expect(h.ready).toHaveBeenCalledWith('bigOnes', true); });
  it('renders nothing on a failed read even with stale rows', () => { populate(); h.queryError = true; const { container } = mount(); expect(container.querySelector('section')).toBeNull(); });
  it('renders the heading and N cards with displayEventName', () => {
    populate(); h.rows[0].name += ' presented by Sponsor'; const { container } = mount();
    expect(container.querySelector('[data-overview-head]')).not.toBeNull();
    expect(container.querySelectorAll('[data-big-ones-card]')).toHaveLength(3);
    expect(container.querySelector('.big-ones-name')?.textContent).toBe('Masters Tournament');
  });
  it('tap navigates to the linked course', () => { populate(); mount(); fireEvent.click(screen.getByRole('button', { name: /^Masters Tournament$/ })); expect(screen.getByTestId('location').textContent).toBe(`/courses/${h.rows[0].golf_course_id}`); });
  it('swipe scroll suppresses the subsequent pointer click', () => {
    populate(); const { container } = mount(); const card = screen.getByRole('button', { name: /^Masters Tournament$/ });
    fireEvent.pointerDown(card, { clientX: 100, clientY: 0 });
    const rail = container.querySelector('.big-ones-rail')!; rail.scrollLeft = 278; fireEvent.scroll(rail); fireEvent.click(card, { detail: 1 });
    expect(screen.getByTestId('location').textContent).toBe('/');
    expect(container.querySelectorAll('.big-ones-dots [data-active="true"]')).toHaveLength(1);
  });
  it('no press styles or classes contain transform/scale', () => {
    populate(); const { container } = mount();
    for (const node of container.querySelectorAll('[data-overview-band="bigOnes"] *')) expect(`${node.getAttribute('style')} ${node.className}`).not.toMatch(/transform:|scale[(-]/);
    expect(readFileSync('src/features/tourhub/overview/sections/bigOnes.css', 'utf8')).not.toMatch(/scale\(|transform\s*:/);
  });
  it('reports bigOnes ready on the first image error', () => { populate(); const { container } = mount(); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', false); fireEvent.error(container.querySelector('img')!); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', true); });
  it('reports ready after the four-second ceiling, not before', () => { vi.useFakeTimers(); populate(); mount(); act(() => vi.advanceTimersByTime(3999)); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', false); act(() => vi.advanceTimersByTime(1)); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', true); });
  it('page order is hero week coming-up bigOnes rankings with no News', () => {
    populate(); const { container } = mount(<OverviewPageV3 />);
    expect([...container.querySelectorAll('[data-order], [data-overview-band="bigOnes"]')].map(node => node.getAttribute('data-order') ?? 'bigOnes')).toEqual(['hero', 'week', 'coming-up', 'bigOnes', 'rankings']);
    expect(container.querySelector('[data-order="news"]')).toBeNull();
    expect(TOUR_OVERVIEW_GATE_IDS).toEqual(['hero', 'bigOnes', 'alsoThisWeek', 'comingUp', 'rankings']);
  });
});
describe('Brief 256 navigation and Newsroom', () => {
  it('both navigation tables omit News and old paths redirect', () => {
    for (const path of ['src/features/chrome-v2/TourGlance.tsx', 'src/features/tourhub/components/TourSideMenu.tsx']) expect(readFileSync(path, 'utf8')).not.toMatch(/id: 'news'/);
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain('<Route path="/tour/news" element={<Navigate to="/tourhub" replace />} />');
    expect(app).toContain('<Route path="/tour/news/:slug" element={<Navigate to="/tourhub" replace />} />');
    const main = readFileSync('src/features/tourhub/pages/TourHubMainPage.tsx', 'utf8');
    expect(main).toContain("next.delete('tab')"); expect(main).not.toContain("case 'news'");
  });
  it('Newsroom filters both lists and cadence to amateur', () => {
    const item = (kind: string) => ({ id: kind, kind, headline: `${kind} item`, published_at: '2026-12-26T12:00:00Z', updated_at: '2026-12-26T12:00:00Z', checks: [], state: 'draft' });
    h.newsroom = { week: [], stories: [item('tour'), item('amateur')], queue: [item('tour'), item('amateur')] };
    const { container } = mount(<NewsroomSection />);
    expect(container.querySelector('[data-cadence="amateur"]')).not.toBeNull(); expect(container.querySelector('[data-cadence="tour"]')).toBeNull();
    expect(container.querySelector('[data-create="tour"]')).toBeNull(); expect(container.textContent).not.toContain('tour item');
    expect(container.querySelectorAll('[data-beat-chips] button')).toHaveLength(2);
  });
});
describe('Brief 256 venue safety', () => {
  it.each([
    [{ source: 'manual', golf_course_id: 'a' }, 0, 2, 'mapped'],
    [{ source: 'manual', golf_course_id: null }, 2, 2, 'no_match'],
    [{ source: 'exact', golf_course_id: 'a' }, 2, 2, 'mapped'],
    [{ source: 'exact', golf_course_id: 'a' }, 0, 2, 'fuzzy'],
    [null, 0, 2, 'unmapped'],
    [null, 0, 0, 'unmapped'],
  ])('status %# follows manual/link authority', (map, linked, total, status) => expect(venueStatus(map as any, linked as number, total as number)).toBe(status));
  it('link filter updates null/old-match only, not a third course', () => {
    const filter = venueLinkFilter('old-course');
    const matches = (course: string | null) => filter.split(',').some(term => term === 'golf_course_id.is.null' ? course === null : course === term.slice('golf_course_id.eq.'.length));
    expect(matches(null)).toBe(true); expect(matches('old-course')).toBe(true); expect(matches('black-course')).toBe(false);
    expect(venueLinkFilter(null)).toBe('golf_course_id.is.null');
    expect(readFileSync('src/features/admin/pages/VenueMappingPage.tsx', 'utf8')).toContain('.or(venueLinkFilter(venue.mappedCourseId))');
  });
});
describe('Brief 256 v5 skeleton compatibility', () => {
  it.each([TourOverviewShell, LaunchShell])('draws the bigOnes shell after Coming up', Shell => {
    const { container } = mount(<Shell shape={{ ...EMPTY_OVERVIEW_SHAPE, bigOnes: true, hybridComingRows: 2 }} />);
    const band = container.querySelector('[data-tour-shell="bigOnes"]')!;
    expect(band.previousElementSibling).toHaveAttribute('data-tour-shell', 'comingUp');
    expect(band.querySelectorAll('[style*="380"]')).toHaveLength(2);
  });
  it.each([readOverviewShape, readLaunchShape])('accepts a stored v5 shape without bigOnes as false', read => {
    const { bigOnes: _ignored, ...shape } = EMPTY_OVERVIEW_SHAPE;
    localStorage.setItem('tour-overview-shape:v5:all', JSON.stringify({ ...shape, boardRows: 3, at: Date.now() }));
    expect(read().bigOnes).toBe(false); expect(read().boardRows).toBe(3);
  });
});
```

