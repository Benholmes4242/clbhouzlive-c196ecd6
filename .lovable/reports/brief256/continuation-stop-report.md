# Brief 256 continuation — stopped on one assertion

## Result

Ben's 21:38 continuation corrections are saved. Work is not complete. No application or test changes were made after the focused test failure. No file was deleted, no migration was written, no SQL ran, and nothing was deployed or published.

1. Typecheck: platform build-errors.log at 21:40:39 UTC reports `build OK` after the final app/test edit.
2. Focused command: the same twelve-file selection below, now **211 tests / 12 files: 210 passed, 1 failed; 11 files passed, 1 failed**. The 171 retained existing tests passed. brief256 now has 40 tests, 39 passed and one failed. Both new gate and geography-confirm tests passed; all three readiness tests passed.
3. Full suite: NOT RUN, stopped at step 2.
4. Changed-file lint against 0243fbbb: NOT RUN, stopped before step 4. Last turn measured baseline 23 errors / 26 warnings and pre-continuation result 31 errors / 32 warnings; those are NOT current lint results.
5. All five requested screenshots: NOT RUN, stopped before step 5. DP World, Korn Ferry, All tours, four-item side menu and Stonebridge Review remain unverified in the real preview.

## Remaining failure and cause

`src/test/brief256.test.tsx:129:92`, “no press styles or classes contain transform/scale”. I applied Ben's authorised pattern to the DOM assertion but missed the second assertion, which scans the stylesheet. That unchanged second pattern still matches `text-transform: uppercase`, not a geometric transform. This is my incomplete application of the approved correction, not evidence that a card scales. The next correction is to apply `/(?<![\w-])transform\s*:|scale[(-]/` to that stylesheet assertion too. It has not been changed or rerun after the failure.

```text
 FAIL  src/test/brief256.test.tsx > Brief 256 rendered rail and readiness > no press styles or classes contain transform/scale
AssertionError: expected '.overview-big-ones { min-width: 0; }\…' not to match /scale\(|transform\s*:/

- Expected: 
/scale\(|transform\s*:/

+ Received: 
".overview-big-ones { min-width: 0; }
.big-ones-rail { display: flex; gap: 10px; padding: 0 16px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: 16px; overscroll-behavior-x: contain; scrollbar-width: none; -ms-overflow-style: none; }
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
.big-ones-card[data-card-pressed=\"true\"] .big-ones-press { opacity: 1; }
.big-ones-dots { display: flex; justify-content: center; gap: 5px; margin-top: 14px; }
.big-ones-dots i { width: 6px; height: 6px; border-radius: 3px; background: rgba(255,255,255,.22); }
.big-ones-dots i[data-active=\"true\"] { width: 16px; background: var(--ink, #F5F5F4); }"

 ❯ src/test/brief256.test.tsx:129:92


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 11 passed (12)
      Tests  1 failed | 210 passed (211)
   Start at  21:41:11
   Duration  12.17s (transform 3.53s, setup 437ms, collect 9.20s, tests 7.67s, environment 2.79s, prepare 606ms)

[db-guard] refused 0 database requests and 0 realtime connections in 0 test files
```

## Focused command

```sh
bunx vitest run src/test/brief256.test.tsx src/test/adminContentV3Newsroom.test.tsx src/test/brief65Overview.test.tsx src/test/newsIslands.test.tsx src/test/overviewRhythm.test.tsx src/test/playersPage.test.tsx src/test/tourHubN2Shell.test.ts src/test/tourIsland.test.tsx src/test/tourMenuLiveBoard.test.tsx src/test/brief184.test.tsx src/test/buttonBaseClassGuard.test.ts src/test/noPressScale.test.ts --maxWorkers=2
```

The database guard recorded zero requests and zero realtime connections.

## Counts and test changes

Last verified full suite remains **16,829 tests / 1,246 files / 0 failed**. Brief 255 adds 14 tests / one file, not yet reconciled by a full run. Brief 256 now adds 40 tests / one file and removes the six authorised existing tests: expected inventory **16,877 tests / 1,248 files**, not an executed result. Continuation adds exactly two tests to brief256 (gate ids and geography-confirm), so focused count moves 209 to 211 and new-file count moves 38 to 40. No test was deleted or renamed in this continuation. No existing test file changed in this continuation; E9 stays exactly as saved.

The six original authorised removals and renamed tests:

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


## Changes saved this continuation

- Gate ids now name bigOnes, not stories.
- Venue Link confirmation again appends the existing geography warning; danger tone unchanged.
- Memoised catalogue rows; course name joined into the tournament read; separate course-name query removed.
- Rail will-change removed; no other rail geometry changed.
- Launch heading uses existing Line primitives at 150×11 / 250×24 / 64×14; dots use the existing Bar token primitive; both rail blocks keep MEMBER_PANEL.
- New brief256 fixtures use settled flags; all explicit any types replaced; typed Newsroom and real query provider for venue-confirm; two new checks added. Only one of the two transform patterns corrected, as reported above.

Files changed this continuation (before this report):

```text
roadmap.md
src/components/skeletons/tourOverviewSkeletonShell.tsx
src/features/admin/pages/VenueMappingPage.tsx
src/features/tourhub/components/overview-v3/overviewShells.tsx
src/features/tourhub/overview/sections/OverviewBigOnes.tsx
src/features/tourhub/overview/sections/bigOnes.css
src/features/tourhub/overview/sections/bigOnesRules.ts
src/test/brief256.test.tsx
```

Every file changed across Brief 256 against 0243fbbb (plus this new continuation report):

```text
.lovable/reports/brief256/stop-report.md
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
.lovable/reports/brief256/continuation-stop-report.md
```

The already-indexed rulings ledger outside the repository also gained Ben's continuation ruling. No AGENTS architecture change was needed.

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
