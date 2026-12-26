# Brief 256 continuation 2 — full-suite stop report

## Scope

Saved Parts A–E and both continuation rulings. Continuation 2 changes only brief256.test.tsx:129, narrowing the stylesheet assertion so text-transform does not match. No other test changed this turn. No file deleted, migration written, SQL run, deployment or publication.

## Verified checks

- Typecheck: platform build-errors.log at 21:45:05 UTC reports build OK after the one-line edit.
- Focused: 211 passed / 0 failed across 12 passed files, including brief256 40/40 and 171 retained tests. Command saved in verification/focused.md and committed before the full suite.
- Full suite: `bunx vitest run --maxWorkers=2`, exit 1. **1,248 files: 1,247 passed, 1 failed. 16,877 tests: 16,876 passed, 1 failed.** Started 21:46:42 UTC, duration 620.99 seconds. Brief 256 passes all 40 tests; the only failure is an existing protected skeleton test.
- Changed-file lint: NOT RUN, stopped at step 3 before step 4. Against 0243fbbb, the previously measured baseline is 23 errors / 26 warnings. The previous pre-continuation result of 31 errors / 32 warnings is obsolete, not a current lint result; no claim that current errors meet the ceiling.
- Screenshots: NOT RUN, stopped before step 5. All five requested images remain outstanding: DP World, Korn Ferry, All tours, four-item side menu and Stonebridge Review. The admin session request was refused because this project uses a user-managed Supabase backend; no session was minted, and no credentials were requested. The signed-in Stonebridge check also waits on an existing admin session.


## Stop: exact failure and evidence

`src/test/tourOverviewShellV2.test.tsx:18:156`, “rejects wrong types in every field”. The assertion is:

```tsx
for (const key of Object.keys(full)) {
  store({ [key]: 'wrong' });
  expect(readOverviewShape('all', 1000)).toEqual(EMPTY_OVERVIEW_SHAPE);
}
```

The `full` fixture spreads EMPTY_OVERVIEW_SHAPE, so it now includes `bigOnes`. When that field is 'wrong', both readers currently set `shape.bigOnes = value.bigOnes === true`; that yields false but preserves the other valid remembered fields. The existing test expects the entire remembered shape to be rejected. All other test files pass. This protected test was not edited and is outside E1–E9. No source/test change or rerun followed the failure.

The smallest proposed repair, needing Ben's approval at this stop: in BOTH mounted and launch readOverviewShape readers, reject a present non-boolean bigOnes before the existing assignment, while accepting a missing bigOnes as false. Keep the v5 key and the existing flags arrays unchanged. This preserves legacy missing-field compatibility and the protected test without changing its assertions. No patch was applied.

Exact tool output:

```text
 FAIL  src/test/tourOverviewShellV2.test.tsx > Tour counted skeleton shape v5 > rejects wrong types in every field
AssertionError: expected { bigOnes: false, chips: true, …(15) } to deeply equal { bigOnes: false, chips: false, …(14) }

- Expected
+ Received

  {
-   "alsoEvents": [],
+   "alsoEvents": [
+     {
+       "rows": 4,
+       "sitLines": 1,
+     },
+     {
+       "rows": 3,
+       "sitLines": 1,
+     },
+     {
+       "rows": 3,
+       "sitLines": 1,
+     },
+   ],
+   "at": 1000,
    "bigOnes": false,
-   "boardRows": 0,
-   "chips": false,
-   "climb": false,
-   "comingMonths": [],
-   "comingNext": null,
-   "fullLeaderboard": false,
-   "leadersRows": 0,
-   "movers": false,
-   "newsLead": false,
-   "newsList": [],
-   "newsPair": null,
-   "picks": null,
-   "rankingsRows": 0,
-   "storyBand": false,
+   "boardRows": 10,
+   "chips": true,
+   "climb": true,
+   "comingMonths": [
+     [
+       1,
+       2,
+       1,
+     ],
+     [
+       2,
+     ],
+   ],
+   "comingNext": {
+     "lastLines": 1,
+     "nameLines": 1,
+   },
+   "fullLeaderboard": true,
+   "leadersRows": 3,
+   "movers": true,
+   "newsLead": true,
+   "newsList": [
+     {
+       "details": 1,
+       "headline": 2,
+     },
+     {
+       "details": 2,
+       "headline": 3,
+     },
+     {
+       "details": 1,
+       "headline": 2,
+     },
+   ],
+   "newsPair": [
+     {
+       "details": 1,
+       "headline": 2,
+     },
+     {
+       "details": 1,
+       "headline": 2,
+     },
+   ],
+   "picks": {
+     "recordLines": 1,
+     "sentenceLines": 1,
+   },
+   "rankingsRows": 5,
+   "storyBand": true,
  }

 ❯ src/test/tourOverviewShellV2.test.tsx:18:156


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 1247 passed (1248)
      Tests  1 failed | 16876 passed (16877)
   Start at  21:46:42
   Duration  620.99s (transform 27.29s, setup 42.56s, collect 334.57s, tests 329.01s, environment 278.19s, prepare 60.41s)

[db-guard] refused 1861 database requests and 1 realtime connections in 139 test files
```

The database guard refused 1,861 attempted database requests and one realtime connection across 139 test files; those attempts were blocked, not executed against the database. They did not add test failures.

## Count reconciliation

Last verified baseline 16,829 tests / 1,246 files / 0 failed. Brief 255 adds 14 / 1; Brief 256 adds 40 / 1 and removes six explicitly authorised tests, net +34 / 1. Expected inventory 16,877 / 1,248. Continuation 2 changes no count. Actual full-suite inventory is exactly **16,877 / 1,248**, reconciling the expected +48 tests and +2 files against 16,829 / 1,246. Failures changed from zero at the last verified baseline to one in this run. No new test was deleted, renamed or rewritten after this failure.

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


## Existing-test edits, quoted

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

## All changed files against 0243fbbb

```text
.lovable/reports/brief256/continuation-stop-report.md
.lovable/reports/brief256/stop-report.md
.lovable/reports/brief256/verification/focused.md
roadmap.md
src/App.tsx
src/components/skeletons/tourOverviewSkeletonShell.tsx
src/features/admin/components/content/NewsroomSection.tsx
src/features/admin/pages/VenueMappingPage.tsx
src/features/chrome-v2/TourGlance.tsx
src/features/tourhub/components/TourSideMenu.tsx
src/features/tourhub/components/overview-v3/overviewShells.tsx
src/features/tourhub/components/tabs/OverviewPageV3.tsx
src/features/tourhub/components/types.ts
src/features/tourhub/overview/sections/OverviewBigOnes.tsx
src/features/tourhub/overview/sections/bigOnes.css
src/features/tourhub/overview/sections/bigOnesRules.ts
src/features/tourhub/pages/TourHubMainPage.tsx
src/locales/en/tourhub.json
src/test/adminContentV3Newsroom.test.tsx
src/test/brief184.test.tsx
src/test/brief256.test.tsx
src/test/brief65Overview.test.tsx
src/test/newsIslands.test.tsx
src/test/overviewRhythm.test.tsx
src/test/playersPage.test.tsx
src/test/tourHubN2Shell.test.ts
src/test/tourIsland.test.tsx
src/test/tourMenuLiveBoard.test.tsx
.lovable/reports/brief256/full-suite-stop-report.md
```

The already-indexed project rulings ledger also gained Ben's continuation 2 ruling outside the repository. No migration file or deletion is present in the brief diff. No SQL, deploy, publish or other live write ran. The full-suite result is saved before any later suite run; no later suite run started.
