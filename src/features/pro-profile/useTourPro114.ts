/** One page collector for Brief 114. Shared profile keys deduplicate owner
 * panels and tabs; failures discard stale content, pending reads keep Overview.
 * Linked results alone own their season; OWGR events alone own rank points. */
import type { ProMember } from '@/features/pro-verification/proMembersCache';
import { useProResultsVisible } from '@/features/pro-verification/useProResultsVisible';
import { usePlayerSeasonResults } from '@/features/tourhub/player-v2/data/usePlayerData';
import { useProEvents,useProWorldRank } from './useProProfile';
import { useProBag,useProPartners,useProCareer } from './useProCollections';
import { useProAnswers } from './useProAsk';
import { useLinkedProLive,useLinkedProStats } from './LinkedProSections';
import { tourEvents } from './proProfileRules';
import { careerEntries } from './proCollectionRules';
import { overviewVisible114,seasonYear114 } from './tourPro114Rules';
export function useTourPro114(pro:ProMember|null|undefined,owner:boolean){
 const id=pro?.pro_kind==='tour_pro'?pro.user_id:'',currentYear=new Date().getUTCFullYear();
 const gate=useProResultsVisible(id,owner),events=useProEvents(id),rank=useProWorldRank(id);
 const playerId=id&&gate.visible?pro?.pro_player_id??'':'';
 const current=usePlayerSeasonResults(playerId,currentYear);
 const previous=usePlayerSeasonResults(playerId,playerId?currentYear-1:null);
 const bag=useProBag(id),partners=useProPartners(id),career=useProCareer(id),ask=useProAnswers(id);
 const live=useLinkedProLive(playerId);
 const rows=playerId?(current.isSuccess&&!current.isError?tourEvents(current.data??[],id):[]):events.isSuccess&&!events.isError?events.data??[]:[];
 const previousRows=playerId&&previous.isSuccess&&!previous.isError?tourEvents(previous.data??[],id):[];
 const allRows=playerId?[...rows,...previousRows]:rows;
 const year=seasonYear114(allRows),seasonRows=playerId&&year!==currentYear?previousRows:rows;
 // January comparison requires the year before the displayed previous season.
 const older=usePlayerSeasonResults(playerId,playerId&&year!==currentYear?year-1:null);
 const comparisonRows=playerId?(year===currentYear?previousRows:older.isSuccess&&!older.isError?tourEvents(older.data??[],id):[]):rows;
 const stats=useLinkedProStats(playerId,year,pro?.pro_tour_code??'pga');
 const source=playerId?(year===currentYear?current:previous):events;
 const resultsPending=!!id&&gate.visible&&(!gate.settled||source.isPending||rank.isPending);
 const queries=[events,rank,bag,partners,career,ask,...(playerId?[current,previous,live,stats]:[])];
 const pending=!!id&&(!gate.settled||queries.some(q=>q.isPending));
 const rankData=rank.isSuccess&&!rank.isError?rank.data:null;
 const ownEvents=events.isSuccess&&!events.isError?events.data??[]:[];
 const hasCareer=gate.visible&&career.isSuccess&&!career.isError&&events.isSuccess&&!events.isError&&careerEntries(ownEvents,career.data??[]).length>0;
 const content=(gate.visible&&(seasonRows.some(e=>e.finish!=null)||!!rankData||(live.isSuccess&&!live.isError&&!!live.data)))||(bag.isSuccess&&!bag.isError&&(bag.data?.length??0)>0)||(partners.isSuccess&&!partners.isError&&(partners.data?.length??0)>0)||hasCareer||(ask.isSuccess&&!ask.isError&&ask.data?.enabled===true);
 return {id,gate,events,rank,rankData,rows:seasonRows,allRows,comparisonRows,ownEvents,year,currentYear,playerId,linked:!!playerId,live,stats,resultsPending,resultsReady:source.isSuccess&&!source.isError,overviewVisible:overviewVisible114(owner,pending,!!content)};
}
export type TourPro114State=ReturnType<typeof useTourPro114>;
