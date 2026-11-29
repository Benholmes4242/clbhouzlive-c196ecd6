import React from 'react';
import {render,cleanup} from '@testing-library/react';
import {describe,it,expect,vi,afterEach} from 'vitest';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
const state=vi.hoisted(()=>({phase:'upcoming' as 'upcoming'|'live'|'completed'}));
vi.mock('react-i18next',()=>({initReactI18next:{type:'3rdParty',init:()=>{}},useTranslation:()=>({t:(_k:string,o?:{defaultValue?:string})=>o?.defaultValue??''})}));
vi.mock('@/features/tourhub/components/TourHubShell',()=>({TourHubShell:({children}:{children:React.ReactNode})=><>{children}</>}));
vi.mock('@/features/tourhub/components/TourPageShell',()=>({TourPageShell:({children}:{children:React.ReactNode})=><>{children}</>}));
vi.mock('@/features/tourhub/components/overview-v3/useTournamentPulse',()=>({useTournamentPulse:()=>({state:state.phase})}));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta',()=>({useTournamentMeta:()=>({data:{id:'e',name:'Test',event_type:'stroke',winner_id:'sr-a',start_date:'2026-10-29',end_date:'2026-11-01',venue_par:71,current_round:4,status:'closed'},isLoading:false})}));
vi.mock('@/features/tourhub/hooks/useTourHubData',()=>({useTourLeaderboard:()=>({data:[{id:'a',player:{id:'a',sr_id:'sr-a',full_name:'Andrew A'},score:-10,position:1,round_1:-2,round_2:-3,round_3:-4,round_4:-1},{id:'b',player:{id:'b',full_name:'Other B'},score:-8,position:2}]})}));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages',()=>({useBatchCourseImages:()=>({data:new Map()})}));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime',()=>({useLeaderboardRealtime:()=>{}}));
vi.mock('@/features/tourhub/hooks/useTournamentStatusRealtime',()=>({useTournamentStatusRealtime:()=>{}}));
vi.mock('@/features/tourhub/hooks/useTournamentPick',()=>({usePickField:()=>({data:[]})}));
vi.mock('@/features/tourhub/hooks/useAIPredictions',()=>({useAIPredictions:()=>({data:null})}));
vi.mock('@/features/tourhub/hooks/useTournamentLastYearTop4',()=>({useTournamentLastYearTop4:()=>({data:[]})}));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows',()=>({useTourPlayerFollows:()=>({ids:new Set()})}));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis',()=>({useTournamentHoleAnalysis:()=>({data:null})}));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles',()=>({useTournamentCourseHoles:()=>({data:[]})}));
vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds',()=>({useDrawnRounds:()=>({data:[1,2,4]})}));
vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll',()=>({useTeeTimesAll:()=>({data:[]})}));
/* Brief 57: the live page passes its sections to the shared hybrid band as slots; the stub renders them in band order. */
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand',()=>({HeroBoardSection:(p:{phase?:string;tournamentPage?:{beforeBoard?:React.ReactNode;afterMovers?:React.ReactNode;won?:React.ReactNode;afterWon?:React.ReactNode;afterPicks?:React.ReactNode;course?:React.ReactNode}})=>p.tournamentPage?<>{p.tournamentPage.beforeBoard}{p.phase==='upcoming'?<div data-tv-section="your-players"/>:<div data-tv-section="board"/>}{p.tournamentPage.afterMovers}{p.tournamentPage.won}{p.tournamentPage.afterWon}<div data-tv-section="picks"/>{p.tournamentPage.afterPicks}{p.tournamentPage.course}</>:null}));
vi.mock('@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid',()=>({HybridRaceSection:()=> <div data-tv-section="race"/>,HybridTeeSection:()=> <div data-tv-section="tees"/>,HybridWonSection:()=> <div data-tv-section="won"/>,HybridHoleTypes:()=> <div data-tv-section="hole-types"/>,HybridFieldSection:()=> <div data-tv-section="field"/>}));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/ChampionStrip',()=>({ChampionStrip:()=> <div data-tv-section="champion"/>}));
vi.mock('@/features/tourhub/tournament-v2/sections/MiniBoard',()=>({MiniBoard:()=>null}));
vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet',()=>({FullBoardSheet:()=>null}));
vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet',()=>({AllTeeTimesSheet:()=>null}));
vi.mock('@/features/tourhub/tournament-v2/sections/MomentsSection',()=>({MomentsSection:()=>null}));
/* HERO BLOCKS §1c: the upcoming phase renders the shared UpcomingLastYear
   block (data-overview-last-year), not the old LastYearSection tv-section. */
vi.mock('@/features/tourhub/tournament-v2/sections/TournamentV3Sections',()=>({TournamentHero:()=> <div data-tv-section="hero"/>,RaceSection:()=> <div data-tv-section="race"/>,FieldSection:()=> <div data-tv-section="field"/>,CourseV3Section:()=> <div data-tv-section="course"/>,NumbersSection:()=> <div data-tv-section="numbers"/>,TeeV3Section:({phase}:{phase:string})=>phase==='completed'?null:<div data-tv-section="tees"/>,SectionHead:()=>null}));
vi.mock('@/features/tourhub/tournament-v2/sections/CompletedWeekBlock',()=>({CompletedWeekBlock:()=>null}));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts',()=>({useTournamentWeekFacts:()=>({data:{path:[]},isLoading:false})}));
import {TournamentPage} from '@/features/tourhub/tournament-v2/TournamentPage';
afterEach(cleanup);
describe('Tournament-v3 page order',()=>{it.each([['upcoming',['hero','your-players','picks','tees','field']],['live',['hero','board','race','picks','tees','moments']],['completed',['hero','board','won','hole-types','picks','moments']]] as const)('%s keeps the signed-off order',(phase,expected)=>{state.phase=phase;const {container}=render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage/>}/></Routes></MemoryRouter></QueryClientProvider>);expect(Array.from(container.querySelectorAll('[data-tv-section]')).map(n=>n.getAttribute('data-tv-section'))).toEqual([...expected]);});});
