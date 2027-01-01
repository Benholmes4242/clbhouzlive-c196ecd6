/** Player detail owns one header-selected season and tour. Analytical readers
 * never fall back across seasons; only the unchanged live strip is live-owned.
 * Race ranks retain their existing source through the isolated header-year reader.
 * Shared picks/you-and-tour helpers remain authoritative; old sections are retired.
 * Brief 69: the hero runs under the islands and owns its clearance, so the root
 * has no CHROME_CLEARANCE; only the error state reserves it. The live card sits
 * in the hero's card slot. Hybrid styles live in playerHybrid.css under .pv9. */
import { useEffect,useRef,useState } from 'react';
import { useIslandBackName } from '@/features/chrome-v2/useIslandBackName';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { TourHubShell } from '../components/TourHubShell';
import { TourPageShell } from '../components/TourPageShell';
import { useTourPlayer } from '../hooks/useTourHubData';
import { usePlayerState } from '../hooks/usePlayerState';
import { PlayerPageSkeleton } from '@/components/skeletons/PlayerPageSkeleton';
import { scrollPageToTop } from '@/lib/getScrollParent';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { Button } from '@/components/ui/button';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useIsGuest } from '@/features/guest/useIsGuest';
import { useTourPlayerFollows } from '../leaderboard/useTourPlayerFollows';
import { useTourHoleAverages,useMyHoleScoring } from '../players-v2/you/useYouAndTour';
import { usePlayerHeader,usePlayerSeasonResults,usePlayerHoleScoring,usePlayerStatPercentiles,usePlayerPickHistory,usePlayerRaceRank,usePlayerNextEvent } from './data/usePlayerData';
import { tourFor,sectionVisibility,playerTourLabel } from './playerRules';
import { HeroSection } from './sections/HeroSection';
import { LiveNowStrip } from './sections/LiveNowStrip';
import { PlayerForm } from './sections/PlayerForm';
import { PlayerGame } from './sections/PlayerGame';
import { PlayerShots } from './sections/PlayerShots';
import { PlayerRoundByRound,PlayerMajors,PlayerPicks } from './sections/PlayerSeasonDetails';
import { TournamentsSection } from './sections/TournamentsSection';
import { AboutSection } from './sections/AboutSection';
import { OurRecordSheet } from '../components/overview-v3/HybridHeroBands/OurRecordSheet';
import NotFound from '@/pages/NotFound';
import { isRetiredOnlyPlayer, isRetiredTour } from '../constants/tourMap';
import './playerPage.css';
import './playerHybrid.css';
export function PlayerPage() {
 const {t}=useTranslation('tourhub'),{playerId=''}=useParams<{playerId:string}>();const playerQuery=useTourPlayer(playerId),headerQuery=usePlayerHeader(playerId);
 const header=headerQuery.isError?null:headerQuery.data??null,year=header?.season_year??null,tour=tourFor(header,playerQuery.data?.tour_codes);
 const resultsQuery=usePlayerSeasonResults(playerId,year),holesQuery=usePlayerHoleScoring(playerId,year),statsQuery=usePlayerStatPercentiles(playerId,year),picksQuery=usePlayerPickHistory(playerId,year),raceQuery=usePlayerRaceRank(playerId,tour,year);
 const nextQuery=usePlayerNextEvent(header?.next_tournament_id??null,tour);
 const tourQuery=useTourHoleAverages(tour,year),{user}=useSupabaseSession(),guest=useIsGuest(),mineQuery=useMyHoleScoring(!guest&&!user?.is_anonymous?user?.id:null);
 const follows=useTourPlayerFollows(),state=usePlayerState(playerId),[recordOpen,setRecordOpen]=useState(false);
 const nameRef=useRef<HTMLHeadingElement>(null);
 useIslandBackName(!playerQuery.isLoading&&!headerQuery.isLoading&&!(year!=null&&resultsQuery.isLoading)&&!playerQuery.isError&&!headerQuery.isError?playerQuery.data?.full_name??null:null,nameRef);
 useEffect(()=>{scrollPageToTop('auto');setRecordOpen(false);},[playerId]);
 if(playerQuery.isLoading||headerQuery.isLoading||year!=null&&resultsQuery.isLoading)return <TourHubShell immersive immersiveStatusBar><PlayerPageSkeleton/></TourHubShell>;
 const player=playerQuery.data;
 if(playerQuery.isError||!player||headerQuery.isError)return <TourHubShell immersive immersiveStatusBar><div className="player-v3 px-5 py-20" style={{paddingTop:CHROME_CLEARANCE}}><p>{t('player.error.loadFailed')}</p><Button onClick={()=>{void playerQuery.refetch();void headerQuery.refetch();}}>{t('player.error.retry')}</Button></div></TourHubShell>;
 /* Brief 212: a player with no tour but a retired one has no page; another
    tour's player keeps theirs without the retired tour's results. */
 if(isRetiredOnlyPlayer(player.tour_codes))return <NotFound/>;
 const results=resultsQuery.isError?[]:(resultsQuery.data??[]).filter(row=>!isRetiredTour(row.tour)),stats=statsQuery.isError?[]:statsQuery.data??[],holes=holesQuery.isError?null:holesQuery.data??null,tourHoles=tourQuery.isError?null:tourQuery.data??null,mine=mineQuery.isError?null:mineQuery.data??null;
 const visible=sectionVisibility(results.length,stats,holes,tourHoles,mine,!!user&&!guest&&!user.is_anonymous),liveId=state.state==='live'?state.liveData?.tournamentId??null:null;
 return <TourHubShell immersive immersiveStatusBar><TourPageShell headerB immersive background="var(--player-canvas)" title={player.full_name} backFallback="/tourhub?tab=players"><div className="player-v3 pv9">
 <HeroSection nameRef={nameRef} player={player} header={header} results={results} tour={tour} race={raceQuery.isError?null:raceQuery.data??null} following={follows.ids.has(player.id)} busy={follows.busy} onFollow={()=>follows.toggle(player.id,player.full_name)} nextStartDate={nextQuery.data?.start_date} inPicks={!!nextQuery.data?.picks.some(p=>p.playerId===player.id)} liveCard={state.state==='live'&&state.liveData?<LiveNowStrip liveData={state.liveData} playerName={player.full_name}/>:undefined}/>
 {year!=null&&<PlayerForm results={results} year={year} name={player.full_name} tour={tour}/>}
 {visible.game&&<PlayerGame stats={stats} tour={tour} label={playerTourLabel(tour)}/>}
 {visible.shots&&holes&&tourHoles&&<PlayerShots him={holes} tour={tourHoles} mine={visible.you?mine:null} code={tour}/>}
 <PlayerRoundByRound results={results} tour={tour}/>{year!=null&&<PlayerMajors results={results} year={year}/>}
 <PlayerPicks history={picksQuery.isError?null:picksQuery.data??null} tour={tour} onRecord={()=>setRecordOpen(true)}/>
 <TournamentsSection results={results} playerId={player.id} playerName={player.full_name} liveTournamentId={liveId}/><AboutSection player={player}/>
 {year!=null&&<OurRecordSheet open={recordOpen} onClose={()=>setRecordOpen(false)} tour={tour} year={year}/>}
 </div></TourPageShell></TourHubShell>;
}
