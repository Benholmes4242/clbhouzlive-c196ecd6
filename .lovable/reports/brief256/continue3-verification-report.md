# Brief 256 Continue 3 — verification and preview stop

## Result

Continue 3's exact two-line guard is applied and committed as 0bdbd14cb5. No test changes in Continue 3. Both skeleton readers reject a present non-boolean bigOnes while accepting a missing flag as false. The v5 keys and flags arrays remain unchanged.

1. Typecheck: platform build OK at 22:08:06 and 22:09:12 UTC.
2. Focused: 13 files passed, 233 tests passed, 0 failed. Command and result in verification/continue3-focused.md, committed before the full suite. Nine E-edited files plus brief256, the protected skeleton and the two standing guards are included; the brief's “11 files” includes those two guards. No tests added, deleted, renamed or rewritten in Continue 3.
3. Full suite: `bunx vitest run --maxWorkers=2`, exit 0. **1,248 files passed, 0 failed; 16,877 tests passed, 0 failed.** Start 22:09:48 UTC, duration 603.75 seconds. Compared to the last verified baseline 16,829 / 1,246, Brief 255 adds 14 / 1, Brief 256 adds 40 / 1 and removes six explicitly authorised tests: net +48 tests and +2 files. Compared to the preceding failed full run, inventory is unchanged and the one skeleton failure is fixed. The database guard blocked 1,858 attempted requests and one realtime connection across 139 files; none was allowed through by the tests.
4. Changed-file lint: `bun /tmp/brief256-lint/check.ts`, against base 0243fbbb, exit 0. **Before 23 errors / 26 warnings; after 23 errors / 28 warnings.** The 23-error ceiling is met. Three warnings added, one removed; no source change to suppress warnings.
5. Signed-out browser: live localhost:8080 at 1280×1800, fresh Chromium context, no session minted. DP World, Korn Ferry and All tours rail assertions passed and screenshots captured. The four-item menu assertion failed; stopped immediately, no source/test change and no rerun.

## New lint warnings

- src/components/skeletons/tourOverviewSkeletonShell.tsx:139 — skeletontokens/no-raw-fill: “Inline background / backgroundColor styles not allowed in skeleton components. Use the Skeleton primitive (clb-shimmer-dark).”
- src/features/admin/pages/VenueMappingPage.tsx:35 and :41 — react-refresh/only-export-components: “Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components.” These are the two pure exports explicitly requested by Part C.
- Removed: NewsroomSection.tsx former line 118, react-hooks/exhaustive-deps warning about the stories logical expression changing useMemo dependencies.

## Preview stop: exact error and existing rule

```text
/tmp/browser/brief256-preview/check.py:41
await expect(sections.get_by_role('button')).to_have_count(4)
AssertionError: Locator expected to have count '4'
Actual value: 3
```

The live dialog snapshot contains Overview, Schedule and Players; no Leaders. TourGlance.tsx:79–87 retains the existing conditional rule: showLive requires a fetched, nonempty live-tournaments list, and the live item is filtered otherwise. The island says “No events this week”. The authorised E7/E8 edits explicitly preserve four items with a live event and three otherwise. Continue 3 nevertheless requests a four-item screenshot. No data was fabricated to obtain it and the conditional rule was not changed. Ben's ruling is needed: accept today's genuine three-item menu evidence, or authorise a clearly labelled browser-only live-event fixture for four-item evidence. Do not silently make Leaders permanent.

## Screenshot evidence and limitations

- DP World: six 268×380 cards, state big: Masters Tournament; U.S. Open; The Open Championship; Ryder Cup; BMW PGA Championship; DP World Tour Championship, Dubai.
- Korn Ferry: six 268×380 cards, state road, Bahamas and subsequent lens events plus Korn Ferry Tour Championship.
- All tours: six 268×380 cards, state big, men's and women's majors.
- First card image complete with nonzero natural width on all three. The unknown tab=news link replaced to /tourhub as expected.
- The captures show The big ones / The road ahead heading and the upper rail, but the bottom of the rail/course lines/dots is cut by the viewport. These are partial visual evidence, not fully scrolled final screenshots. No further screenshot run after the failure.
- Menu screenshot is the failure capture and shows the actual three-item state, not the requested four-item proof.
- Signed-out browser emitted 401 resource messages; dev-server output also reports CourseResolver cache writes refused by sr_course_map RLS. No claim those existing signed-out paths are fixed, no access widened, and no runtime exception printed.
- Admin Venue mapping screenshot dropped by Ben in Continue 3; he checks it himself.

## Scope and files

No file deleted, no migration written, no SQL, edge deployment or publication. No feed_config, get_suggested_feed_v3 or Clubhouse-feed edits. No source/test changes after the browser failure. All previous E-authorised edits remain as quoted below. The full-suite/lint result and preview stop are saved before any later verification run.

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


## All changed project files against 0243fbbb

```text
.lovable/reports/brief256/continuation-stop-report.md
.lovable/reports/brief256/full-suite-stop-report.md
.lovable/reports/brief256/stop-report.md
.lovable/reports/brief256/verification/continue3-focused.md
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
.lovable/reports/brief256/continue3-verification-report.md
```

The project rulings ledger outside the repository also gained Continue 3. Temporary browser/lint scripts are outside the repository.
