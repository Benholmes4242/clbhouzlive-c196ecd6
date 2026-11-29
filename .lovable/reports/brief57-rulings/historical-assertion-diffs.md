# Exact historical authorised assertion diffs

Individual reports name the reasons. These retained read-only commit diffs quote every changed assertion without editing tests.

## 664eeb5ebb

```diff
commit 664eeb5ebb65ac1a66507fd86ce81dc20640181f
Author: gpt-engineer-app[bot] <159125892+gpt-engineer-app[bot]@users.noreply.github.com>
Date:   Sun Nov 29 18:35:17 2026 +0000

    Brief 57: live tournament page takes the overview hybrid layout (report, tests, screenshots)

diff --git a/src/test/brief47SkinsGame.test.tsx b/src/test/brief47SkinsGame.test.tsx
index a4c83b42c5..33c9feacb8 100644
--- a/src/test/brief47SkinsGame.test.tsx
+++ b/src/test/brief47SkinsGame.test.tsx
@@ -123,7 +123,8 @@ vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () =>
 vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds', () => ({ useDrawnRounds: () => ({ data: [1] }) }));
 vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll', () => ({ useTeeTimesAll: () => ({ data: [] }) }));
 vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/ChampionStrip', () => ({ ChampionStrip: () => <div data-tv-section="champion" /> }));
-vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard', () => ({ MiniBoard: () => null }));
+vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard', async (orig) => ({ ...(await orig<object>()), MiniBoard: () => null }));
+vi.mock('@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid', () => ({ HybridRaceSection: () => <div data-tv-section="race" />, HybridTeeSection: () => <div data-tv-section="tees" /> }));
 vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet', () => ({ FullBoardSheet: () => null }));
 vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet', () => ({ AllTeeTimesSheet: () => null }));
 vi.mock('@/features/tourhub/tournament-v2/sections/MomentsSection', () => ({ MomentsSection: () => null }));
@@ -161,7 +162,7 @@ describe('Brief 47 surfaces', () => {
     env.name = 'BMW Australian PGA Championship';
     const { container } = page();
     expect(container.querySelector('[data-skins-page]')).toBeNull();
-    expect(sections(container)).toEqual(['hero', 'board', 'picks', 'race', 'tees', 'numbers', 'course', 'moments']);
+    expect(sections(container)).toEqual(['hero', 'race', 'tees', 'moments']);
   });
   it('7. overview board switches to the skins band and table for a skins game', () => {
     const mount = (name: string) => render(<QueryClientProvider client={qc()}><MemoryRouter><I18nextProvider i18n={i18n}><HeroBoardSection tournamentId="e" eventName={name} entries={entries} phase="completed" currentRound={1} totalRounds={1} venuePar={71} /></I18nextProvider></MemoryRouter></QueryClientProvider>);
diff --git a/src/test/tourPlayoffShortenedEvents.test.tsx b/src/test/tourPlayoffShortenedEvents.test.tsx
index 6285b888ad..73b8f9d2d5 100644
--- a/src/test/tourPlayoffShortenedEvents.test.tsx
+++ b/src/test/tourPlayoffShortenedEvents.test.tsx
@@ -154,7 +154,7 @@ vi.mock('@/features/tourhub/tournament-v2/data/useTournamentStory', () => ({ use
 vi.mock('@/features/tourhub/tournament-v2/sections/HeroSection', () => ({ HeroSection: () => null }));
 vi.mock('@/features/tourhub/tournament-v2/sections/ContestSection', () => ({ ContestSection: () => null }));
 vi.mock('@/features/tourhub/tournament-v2/sections/MoveSection', () => ({ MoveSection: () => null }));
-vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard', () => ({ MiniBoard: () => null }));
+vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard', async (orig) => ({ ...(await orig<object>()), MiniBoard: () => null }));
 vi.mock('@/features/tourhub/_shared/OnTheCourse', () => ({ OnTheCourse: () => null }));
 vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet', () => ({ AllTeeTimesSheet: () => null }));
 vi.mock('@/features/tourhub/tournament-v2/sections/TeeTimesRail', () => ({ TeeTimesRail: () => null }));
diff --git a/src/test/tournamentV3Page.test.tsx b/src/test/tournamentV3Page.test.tsx
index 8ad3b60ba7..4511c69e00 100644
--- a/src/test/tournamentV3Page.test.tsx
+++ b/src/test/tournamentV3Page.test.tsx
@@ -21,7 +21,9 @@ vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis',()=>({
 vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles',()=>({useTournamentCourseHoles:()=>({data:[]})}));
 vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds',()=>({useDrawnRounds:()=>({data:[1,2,4]})}));
 vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll',()=>({useTeeTimesAll:()=>({data:[]})}));
-vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand',()=>({HeroBoardSection:()=>null}));
+/* Brief 57: the live page passes its sections to the shared hybrid band as slots; the stub renders them in band order. */
+vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand',()=>({HeroBoardSection:(p:{tournamentPage?:{beforeBoard?:React.ReactNode;afterMovers?:React.ReactNode;afterPicks?:React.ReactNode;course?:React.ReactNode}})=>p.tournamentPage?<>{p.tournamentPage.beforeBoard}<div data-tv-section="board"/>{p.tournamentPage.afterMovers}<div data-tv-section="picks"/>{p.tournamentPage.afterPicks}{p.tournamentPage.course}</>:null}));
+vi.mock('@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid',()=>({HybridRaceSection:()=> <div data-tv-section="race"/>,HybridTeeSection:()=> <div data-tv-section="tees"/>}));
 vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/ChampionStrip',()=>({ChampionStrip:()=> <div data-tv-section="champion"/>}));
 vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard',()=>({MiniBoard:()=>null}));
 vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet',()=>({FullBoardSheet:()=>null}));
@@ -34,4 +36,4 @@ vi.mock('@/features/tourhub/tournament-v2/sections/CompletedWeekBlock',()=>({Com
 vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts',()=>({useTournamentWeekFacts:()=>({data:{path:[]},isLoading:false})}));
 import {TournamentPage} from '@/features/tourhub/tournament-v2/TournamentPage';
 afterEach(cleanup);
-describe('Tournament-v3 page order',()=>{it.each([['upcoming',['hero','picks','tees','field','course']],['live',['hero','board','picks','race','tees','numbers','course','moments']],['completed',['hero','champion','completed-week','picks','course','moments']]] as const)('%s keeps the signed-off order',(phase,expected)=>{state.phase=phase;const {container}=render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage/>}/></Routes></MemoryRouter></QueryClientProvider>);expect(Array.from(container.querySelectorAll('[data-tv-section]')).map(n=>n.getAttribute('data-tv-section'))).toEqual([...expected]);});});
+describe('Tournament-v3 page order',()=>{it.each([['upcoming',['hero','picks','tees','field','course']],['live',['hero','board','race','picks','tees','moments']],['completed',['hero','champion','completed-week','picks','course','moments']]] as const)('%s keeps the signed-off order',(phase,expected)=>{state.phase=phase;const {container}=render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage/>}/></Routes></MemoryRouter></QueryClientProvider>);expect(Array.from(container.querySelectorAll('[data-tv-section]')).map(n=>n.getAttribute('data-tv-section'))).toEqual([...expected]);});});

```

## bc52ace770

```diff
commit bc52ace770488f2d43a036e2a6b30e4445bad31e
Author: gpt-engineer-app[bot] <159125892+gpt-engineer-app[bot]@users.noreply.github.com>
Date:   Sun Nov 29 19:20:34 2026 +0000

    Brief 57A: finished tournament page takes the hybrid layout; new How it was won titles; yardage-free hole copy

diff --git a/src/test/heroHeadRender.test.tsx b/src/test/heroHeadRender.test.tsx
index 57e1a07dc5..f7270eda8e 100644
--- a/src/test/heroHeadRender.test.tsx
+++ b/src/test/heroHeadRender.test.tsx
@@ -92,14 +92,14 @@ describe('live, before the first tee', () => {
   });
 });
 
-const facts: WeekFacts = { champion_player_id: 'p-Cameron Smylie', champion_surname: 'Smylie', rounds: 4, par: 72, path: [{ round: 1, position: 1, tied: false, to_par: -4, back: null, lead_by: 1 }], playoff: false, margin: 2,
+const facts: WeekFacts = { champion_player_id: 'p-Cameron Smylie', champion_surname: 'Smylie', rounds: 4, par: 72, path: [1, 2, 3, 4].map(round => ({ round, position: 1, tied: false, to_par: -4 * round, back: null, lead_by: 1 })), playoff: false, margin: 2,
   hole_types: [{ par: 3, to_par: 1, rank: 14, tied: false, field: 70 }, { par: 4, to_par: -3, rank: 6, tied: false, field: 70 }, { par: 5, to_par: -9, rank: 1, tied: false, field: 70 }],
   low_round: null, most_birdies: null, field_avg: null, field_size: 144, cut: { line: 1, made: 68 }, hardest: { hole: 17, par: 4, avg_to_par: 0.4 }, easiest: null };
 describe('finished (CompletedWeekBlock)', () => {
   it('four heads; top-three column row keeps R4/TOT under the title', () => {
     const rows = [e('Cameron Smylie', { position: 1, score: -18, round_1: -4, round_2: -4, round_3: -4, round_4: -6 }), e('Lucas Herbert', { position: 2, score: -16, round_1: -2, round_2: -4, round_3: -5, round_4: -5 }), e('Cam Davis', { position: 3, score: -14, round_1: -1, round_2: -4, round_3: -4, round_4: -5 })];
     const v = mount(<CompletedWeekBlock facts={facts} rows={rows} />);
-    expect(heads(v.container)).toEqual([['HOW IT WAS WON', 'Herbert got within one after round three'], ['SMYLIE ON EACH HOLE TYPE', 'Best in the field on the par 5s'], ['THE TOP THREE', 'Herbert second, two back'], ['THE WEEK', '68 made the cut, at +1']]);
+    expect(heads(v.container)).toEqual([['HOW IT WAS WON', 'Led from start to finish'], ['SMYLIE ON EACH HOLE TYPE', 'Best in the field on the par 5s'], ['THE TOP THREE', 'Herbert second, two back'], ['THE WEEK', '68 made the cut, at +1']]);
     const cols = v.container.querySelector('[data-cw-section="top"]')!;
     expect([...cols.children].map(c => c.textContent)).toEqual(['', '', 'R4', 'TOT']);
     expect(v.container.querySelector('.cw-kick, .cw-sub')).toBeNull();
diff --git a/src/test/heroHeadRules.test.ts b/src/test/heroHeadRules.test.ts
index f3a74716d0..6ff8b5b690 100644
--- a/src/test/heroHeadRules.test.ts
+++ b/src/test/heroHeadRules.test.ts
@@ -90,12 +90,12 @@ describe('f) tee times', () => {
 });
 
 describe('g) how it was won', () => {
-  const champ = (values: number[]) => ({ name: 'Smylie', champion: true, values });
-  it('mock: got within one after round three', () => expect(wonTitle(t, [champ([-4, -8, -12, -16]), { name: 'Herbert', champion: false, values: [-2, -6, -11, -14] }, { name: 'Davis', champion: false, values: [-1, -5, -9, -13] }], 4)).toBe('Herbert got within one after round three'));
-  it('a chaser led: the latest such round', () => expect(wonTitle(t, [champ([-2, -5, -9, -14]), { name: 'Lee', champion: false, values: [-4, -7, -8, -12] }], 4)).toBe('Lee led after round two'));
-  it('level, ties go to the latest round', () => expect(wonTitle(t, [champ([-2, -5, -9, -14]), { name: 'Lee', champion: false, values: [-2, -5, -8, -12] }], 4)).toBe('Lee was level after round two'));
-  it('final round excluded', () => expect(wonTitle(t, [champ([-6, -12, -18, -20]), { name: 'Lee', champion: false, values: [-1, -6, -13, -21] }], 4)).toBe('Nobody got closer than five'));
-  it('four or more: nobody', () => expect(wonTitle(t, [champ([-6, -12, -18, -22]), { name: 'Lee', champion: false, values: [-2, -7, -12, -16] }], 4)).toBe('Nobody got closer than four'));
+  const w = (positions: number[], playoff = false) => wonTitle(t, { positions, playoff, weekday: r => ['Thursday', 'Friday', 'Saturday', 'Sunday'][r - 1] });
+  it('wire to wire', () => expect(w([1, 1, 1, 1])).toBe('Led from start to finish'));
+  it('mock: led from Friday, never caught', () => expect(w([3, 1, 1, 1])).toBe('Led from Friday, never caught'));
+  it('came from fourth on Sunday', () => expect(w([6, 5, 4, 1])).toBe('Came from fourth on Sunday'));
+  it('back in front', () => expect(w([1, 2, 1, 1])).toBe('Back in front on Saturday'));
+  it('playoff', () => expect(w([1, 1, 1, 1], true)).toBe('Won in a playoff'));
 });
 
 describe('h) hole type', () => {
@@ -141,7 +141,7 @@ describe('l) your players', () => {
 });
 
 describe('m) last year, chart', () => {
-  it('mock: rule (g) on the prior edition', () => expect(wonTitle(t, [{ name: 'Smylie', champion: true, values: [-3, -7, -11, -15] }, { name: 'Fleetwood', champion: false, values: [-1, -4, -9, -13] }], 4)).toBe('Fleetwood got within two after round three'));
+  it('mock: rule (g) on the prior edition', () => expect(wonTitle(t, { positions: [1, 1, 1, 1], playoff: false, weekday: () => 'Sunday' })).toBe('Led from start to finish'));
 });
 
 describe('n) course, upcoming', () => {
diff --git a/src/test/tournamentV3Page.test.tsx b/src/test/tournamentV3Page.test.tsx
index 4511c69e00..c1ff39a9e8 100644
--- a/src/test/tournamentV3Page.test.tsx
+++ b/src/test/tournamentV3Page.test.tsx
@@ -22,8 +22,8 @@ vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles',()=>({u
 vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds',()=>({useDrawnRounds:()=>({data:[1,2,4]})}));
 vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll',()=>({useTeeTimesAll:()=>({data:[]})}));
 /* Brief 57: the live page passes its sections to the shared hybrid band as slots; the stub renders them in band order. */
-vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand',()=>({HeroBoardSection:(p:{tournamentPage?:{beforeBoard?:React.ReactNode;afterMovers?:React.ReactNode;afterPicks?:React.ReactNode;course?:React.ReactNode}})=>p.tournamentPage?<>{p.tournamentPage.beforeBoard}<div data-tv-section="board"/>{p.tournamentPage.afterMovers}<div data-tv-section="picks"/>{p.tournamentPage.afterPicks}{p.tournamentPage.course}</>:null}));
-vi.mock('@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid',()=>({HybridRaceSection:()=> <div data-tv-section="race"/>,HybridTeeSection:()=> <div data-tv-section="tees"/>}));
+vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand',()=>({HeroBoardSection:(p:{tournamentPage?:{beforeBoard?:React.ReactNode;afterMovers?:React.ReactNode;won?:React.ReactNode;afterWon?:React.ReactNode;afterPicks?:React.ReactNode;course?:React.ReactNode}})=>p.tournamentPage?<>{p.tournamentPage.beforeBoard}<div data-tv-section="board"/>{p.tournamentPage.afterMovers}{p.tournamentPage.won}{p.tournamentPage.afterWon}<div data-tv-section="picks"/>{p.tournamentPage.afterPicks}{p.tournamentPage.course}</>:null}));
+vi.mock('@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid',()=>({HybridRaceSection:()=> <div data-tv-section="race"/>,HybridTeeSection:()=> <div data-tv-section="tees"/>,HybridWonSection:()=> <div data-tv-section="won"/>,HybridHoleTypes:()=> <div data-tv-section="hole-types"/>}));
 vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/ChampionStrip',()=>({ChampionStrip:()=> <div data-tv-section="champion"/>}));
 vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard',()=>({MiniBoard:()=>null}));
 vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet',()=>({FullBoardSheet:()=>null}));
@@ -36,4 +36,4 @@ vi.mock('@/features/tourhub/tournament-v2/sections/CompletedWeekBlock',()=>({Com
 vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts',()=>({useTournamentWeekFacts:()=>({data:{path:[]},isLoading:false})}));
 import {TournamentPage} from '@/features/tourhub/tournament-v2/TournamentPage';
 afterEach(cleanup);
-describe('Tournament-v3 page order',()=>{it.each([['upcoming',['hero','picks','tees','field','course']],['live',['hero','board','race','picks','tees','moments']],['completed',['hero','champion','completed-week','picks','course','moments']]] as const)('%s keeps the signed-off order',(phase,expected)=>{state.phase=phase;const {container}=render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage/>}/></Routes></MemoryRouter></QueryClientProvider>);expect(Array.from(container.querySelectorAll('[data-tv-section]')).map(n=>n.getAttribute('data-tv-section'))).toEqual([...expected]);});});
+describe('Tournament-v3 page order',()=>{it.each([['upcoming',['hero','picks','tees','field','course']],['live',['hero','board','race','picks','tees','moments']],['completed',['hero','board','won','hole-types','picks','moments']]] as const)('%s keeps the signed-off order',(phase,expected)=>{state.phase=phase;const {container}=render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage/>}/></Routes></MemoryRouter></QueryClientProvider>);expect(Array.from(container.querySelectorAll('[data-tv-section]')).map(n=>n.getAttribute('data-tv-section'))).toEqual([...expected]);});});

```

## 283910b1e5

```diff
commit 283910b1e5f57dba5b6cc6c3aef0016b2a9fdf8e
Author: gpt-engineer-app[bot] <159125892+gpt-engineer-app[bot]@users.noreply.github.com>
Date:   Sun Nov 29 20:27:37 2026 +0000

    Implemented 57B brief build
    
    Co-authored-by: Benholmes4242 <219957151+Benholmes4242@users.noreply.github.com>

diff --git a/src/test/heroBlocks.test.tsx b/src/test/heroBlocks.test.tsx
index ff7f9d75f6..ed05aacf52 100644
--- a/src/test/heroBlocks.test.tsx
+++ b/src/test/heroBlocks.test.tsx
@@ -75,7 +75,7 @@ describe('one upcoming block on both pages', () => {
     expect(page).toContain('drawnField={heroTeeGroups.length?');
   });
   it('the tournament page upcoming phase uses the overview LAST YEAR block', () => {
-    expect(page).toContain('<UpcomingLastYear rows={lastYear??[]} facts={priorHistory.facts}');
+    expect(page).toContain('<HybridLastYear rows={lastYear ?? []} facts={priorHistory.facts}');
     expect(page).not.toContain('<LastYearSection');
   });
 });
diff --git a/src/test/tournamentV3Page.test.tsx b/src/test/tournamentV3Page.test.tsx
index c1ff39a9e8..532b41df3a 100644
--- a/src/test/tournamentV3Page.test.tsx
+++ b/src/test/tournamentV3Page.test.tsx
@@ -22,8 +22,8 @@ vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles',()=>({u
 vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds',()=>({useDrawnRounds:()=>({data:[1,2,4]})}));
 vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll',()=>({useTeeTimesAll:()=>({data:[]})}));
 /* Brief 57: the live page passes its sections to the shared hybrid band as slots; the stub renders them in band order. */
-vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand',()=>({HeroBoardSection:(p:{tournamentPage?:{beforeBoard?:React.ReactNode;afterMovers?:React.ReactNode;won?:React.ReactNode;afterWon?:React.ReactNode;afterPicks?:React.ReactNode;course?:React.ReactNode}})=>p.tournamentPage?<>{p.tournamentPage.beforeBoard}<div data-tv-section="board"/>{p.tournamentPage.afterMovers}{p.tournamentPage.won}{p.tournamentPage.afterWon}<div data-tv-section="picks"/>{p.tournamentPage.afterPicks}{p.tournamentPage.course}</>:null}));
-vi.mock('@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid',()=>({HybridRaceSection:()=> <div data-tv-section="race"/>,HybridTeeSection:()=> <div data-tv-section="tees"/>,HybridWonSection:()=> <div data-tv-section="won"/>,HybridHoleTypes:()=> <div data-tv-section="hole-types"/>}));
+vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand',()=>({HeroBoardSection:(p:{phase?:string;tournamentPage?:{beforeBoard?:React.ReactNode;afterMovers?:React.ReactNode;won?:React.ReactNode;afterWon?:React.ReactNode;afterPicks?:React.ReactNode;course?:React.ReactNode}})=>p.tournamentPage?<>{p.tournamentPage.beforeBoard}{p.phase==='upcoming'?<div data-tv-section="your-players"/>:<div data-tv-section="board"/>}{p.tournamentPage.afterMovers}{p.tournamentPage.won}{p.tournamentPage.afterWon}<div data-tv-section="picks"/>{p.tournamentPage.afterPicks}{p.tournamentPage.course}</>:null}));
+vi.mock('@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid',()=>({HybridRaceSection:()=> <div data-tv-section="race"/>,HybridTeeSection:()=> <div data-tv-section="tees"/>,HybridWonSection:()=> <div data-tv-section="won"/>,HybridHoleTypes:()=> <div data-tv-section="hole-types"/>,HybridFieldSection:()=> <div data-tv-section="field"/>}));
 vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/ChampionStrip',()=>({ChampionStrip:()=> <div data-tv-section="champion"/>}));
 vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard',()=>({MiniBoard:()=>null}));
 vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet',()=>({FullBoardSheet:()=>null}));
@@ -36,4 +36,4 @@ vi.mock('@/features/tourhub/tournament-v2/sections/CompletedWeekBlock',()=>({Com
 vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts',()=>({useTournamentWeekFacts:()=>({data:{path:[]},isLoading:false})}));
 import {TournamentPage} from '@/features/tourhub/tournament-v2/TournamentPage';
 afterEach(cleanup);
-describe('Tournament-v3 page order',()=>{it.each([['upcoming',['hero','picks','tees','field','course']],['live',['hero','board','race','picks','tees','moments']],['completed',['hero','board','won','hole-types','picks','moments']]] as const)('%s keeps the signed-off order',(phase,expected)=>{state.phase=phase;const {container}=render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage/>}/></Routes></MemoryRouter></QueryClientProvider>);expect(Array.from(container.querySelectorAll('[data-tv-section]')).map(n=>n.getAttribute('data-tv-section'))).toEqual([...expected]);});});
+describe('Tournament-v3 page order',()=>{it.each([['upcoming',['hero','your-players','picks','tees','field']],['live',['hero','board','race','picks','tees','moments']],['completed',['hero','board','won','hole-types','picks','moments']]] as const)('%s keeps the signed-off order',(phase,expected)=>{state.phase=phase;const {container}=render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage/>}/></Routes></MemoryRouter></QueryClientProvider>);expect(Array.from(container.querySelectorAll('[data-tv-section]')).map(n=>n.getAttribute('data-tv-section'))).toEqual([...expected]);});});

```

## c6897f5717

```diff
commit c6897f5717bea723d93f9520e831577353c5d384
Author: gpt-engineer-app[bot] <159125892+gpt-engineer-app[bot]@users.noreply.github.com>
Date:   Sun Nov 29 20:37:43 2026 +0000

    Record Brief 57C course-threshold stop and reconcile Brief 57B tests

diff --git a/src/test/brief47SkinsGame.test.tsx b/src/test/brief47SkinsGame.test.tsx
index 33c9feacb8..b3a349f5dc 100644
--- a/src/test/brief47SkinsGame.test.tsx
+++ b/src/test/brief47SkinsGame.test.tsx
@@ -149,13 +149,14 @@ const page = () => render(<QueryClientProvider client={qc()}><MemoryRouter initi
 const sections = (c: HTMLElement) => Array.from(c.querySelectorAll('[data-tv-section]')).map((n) => n.getAttribute('data-tv-section'));
 
 describe('Brief 47 surfaces', () => {
-  it('5. a skins tournament page renders hero, band, The skins, Hole by hole; no hidden sections', () => {
+  it('5. a skins tournament page renders hybrid hero, tiles, The skins, Hole by hole; no hidden sections', () => {
     const { container } = page();
     expect(container.querySelector('[data-skins-page]')).not.toBeNull();
-    expect(sections(container)).toEqual(['hero', 'skins', 'hole-by-hole', 'course', 'moments']);
-    const order = Array.from(container.querySelectorAll('[data-photo-band],[data-skins-band],[data-tv-section="skins"],[data-tv-section="hole-by-hole"]')).map((n) => n.getAttribute('data-tv-section') ?? (n.hasAttribute('data-photo-band') ? 'photo' : 'band'));
-    expect(order).toEqual(['photo', 'band', 'skins', 'hole-by-hole']);
-    expect(container.querySelector('[data-photo-band]')!.getAttribute('data-kicker')).toBe('PGA · SKINS GAME');
+    expect(sections(container)).toEqual(['hero', 'tiles', 'skins', 'hole-by-hole', 'moments']);
+    const order = Array.from(container.querySelectorAll('[data-overview-photo-band],[data-overview-hybrid-tiles],[data-tv-section="skins"],[data-tv-section="hole-by-hole"]')).map((n) => n.getAttribute('data-tv-section') ?? (n.hasAttribute('data-overview-photo-band') ? 'photo' : 'tiles'));
+    expect(order).toEqual(['photo', 'tiles', 'skins', 'hole-by-hole']);
+    expect(container.querySelector('[data-overview-photo-kicker-row]')?.textContent).toContain('SKINS GAME · LIVE');
+    expect(container.querySelector('[data-photo-band],[data-skins-band]')).toBeNull();
     for (const hidden of ['race', 'numbers', 'tees', 'picks', 'board', 'champion', 'completed-week']) expect(sections(container)).not.toContain(hidden);
   });
   it('5. a standard event renders exactly as before', () => {
diff --git a/src/test/brief47aSkinsFinal.test.tsx b/src/test/brief47aSkinsFinal.test.tsx
index 52bd138899..098160251a 100644
--- a/src/test/brief47aSkinsFinal.test.tsx
+++ b/src/test/brief47aSkinsFinal.test.tsx
@@ -123,16 +123,15 @@ describe('Brief 47A playoff rule', () => {
 });
 
 describe('Brief 47A finished page', () => {
-  it('5. the finished skins page renders hero, champion, band, The skins, Hole by hole and the note; no hidden sections', () => {
+  it('5. the finished skins page renders hybrid hero, tiles, The skins, Hole by hole and the note; no hidden sections', () => {
     const { container } = page();
-    expect(sections(container)).toEqual(['hero', 'champion', 'skins', 'hole-by-hole', 'course', 'moments']);
-    const band = container.querySelector('[data-photo-band]')!;
-    expect(band.getAttribute('data-kicker')).toBe('PGA · SKINS GAME · FINAL');
-    expect(band.getAttribute('data-count')).toBe('null');
-    expect(band.getAttribute('data-progress')).toBe('false');
-    const champ = container.querySelector('[data-tv-section="champion"]')!;
-    expect([champ.getAttribute('data-score'), champ.getAttribute('data-label')]).toEqual(['7', 'SKINS · PLAYOFF']);
-    expect(container.querySelector('[data-skins-band]')).not.toBeNull();
+    expect(sections(container)).toEqual(['hero', 'tiles', 'skins', 'hole-by-hole', 'moments']);
+    expect(container.querySelector('[data-overview-photo-kicker-row]')?.textContent).toContain('SKINS GAME · FINAL');
+    const glass = container.querySelector('[data-overview-glass-card]');
+    expect(glass?.querySelector('.ov48-glass-name')?.textContent).toBe('Jackson Koivun');
+    expect(glass?.querySelector('.ov48-glass-figure')?.textContent).toBe('7SKINS');
+    expect(container.querySelector('[data-hybrid-tile="Playoff"] b')?.textContent).toBe('4');
+    expect(container.querySelector('[data-photo-band],[data-skins-band],[data-tv-section="champion"]')).toBeNull();
     expect(container.querySelector('[data-skins-playoff]')).not.toBeNull();
     for (const hidden of ['race', 'numbers', 'tees', 'picks', 'board', 'completed-week']) expect(sections(container)).not.toContain(hidden);
   });

```
