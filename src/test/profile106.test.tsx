/** Brief 106 concrete WHS rules and mounted state regressions. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import type { HandicapPoint, WhsConnection, WhsScore } from '@/lib/whs/types';
import type { ParSplitInput } from '@/lib/whs/strokesGo';
import { deriveStrokesGo } from '@/lib/whs/strokesGo';
import { deriveAgeingOut } from '@/lib/whs/ageingOut';
import { COPY106, rangeTiles, capsLine, whatsNext, countingCopy, counterMean, trimMean, handicapRecords, footerCopy, formatIndex, shotShare, strokesTitle, withheldHoles, reauthCopy } from '@/components/profile/handicap/whs/handicapTab106Rules';

const state=vi.hoisted(() => ({scores:[] as WhsScore[],history:[] as HandicapPoint[],current:1.9,breakdown:null as null|Record<'par3'|'par4'|'par5',ParSplitInput>,connection:null as WhsConnection|null,fetched:true,error:false,refetch:vi.fn(),sheet:vi.fn()}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(async (name: string) => {
  if (name !== 'get_member_status') throw new Error(`Unexpected RPC in profile106: ${name}`);
  return { data: null, error: null };
}) } }));
vi.mock('@/lib/whs/hooks', async original => ({...await original<typeof import('@/lib/whs/hooks')>(),
  useAllScores:()=>({data:state.scores,isFetched:true,isLoading:false}), useHandicapHistory:()=>({data:state.history,isLoading:false}),
  useHandicapTrend:()=>({data:{current:state.current}}),useCounters:()=>({data:state.scores.filter(s=>s.is_counter)}),
  useScoringBreakdownAllCourses:()=>({data:state.breakdown,isLoading:false}),useWhsConnection:()=>({data:state.connection,isFetched:state.fetched,isError:state.error,refetch:state.refetch}),
}));
vi.mock('@/lib/whs/lastFive', async original => ({...await original<typeof import('@/lib/whs/lastFive')>(),useLastFiveChartRounds:()=>[]}));
vi.mock('@/components/explore-tab-new/courseled/hooks/useRoundNetScores',()=>({useRoundNetScores:()=>new Map()}));
vi.mock('@/hooks/useSupabaseSession',()=>({useSupabaseSession:()=>({user:{id:'owner'},loading:false})}));
vi.mock('@/lib/whs/useDeclineHandicapChip',()=>({useDeclineHandicapChip:()=>vi.fn()}));
vi.mock('@/utils/analyticsEvents',()=>({analyticsEvents:{track:vi.fn()}}));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet',()=>({default:(props:any)=>{state.sheet(props);return <div role="dialog"/>;}}));
import IndexSection from '@/components/profile/handicap/whs/sections/IndexSection';
import WhatsNextSection from '@/components/profile/handicap/whs/sections/WhatsNextSection';
import RoundsThatCountSection from '@/components/profile/handicap/whs/sections/RoundsThatCountSection';
import HolesSection from '@/components/profile/handicap/whs/sections/HolesSection';
import PersonalBestsSection from '@/components/profile/handicap/whs/sections/PersonalBestsSection';
import NotConnectedSection from '@/components/profile/handicap/whs/sections/NotConnectedSection';
import HandicapDashboard from '@/components/profile/handicap/whs/HandicapDashboard';
import WhsHandicapTab, {SkeletonView} from '@/components/profile/handicap/whs/WhsHandicapTab';

const conn:WhsConnection={id:'c',passport_id:1,membership_number:'SECRET-MEMBER',last_synced_at:'2026-12-03T12:00:00Z',last_sync_status:'success',last_sync_error:null,consecutive_failures:0,initial_sync_complete:true,created_at:'2026-01-01',provider:'england_golf'};
const diffs=[3.4,2.3,3,1,3.1,1.7,2.2,4.6,3.3,3,1.5,2.4,2.7,3.5,6.3,1.9,3.2,2.4,3.6,4.2];
const dates=['08-27','08-29','09-01','09-03','09-04','09-06','09-19','09-23','10-01','10-02','10-09','10-11','10-18','10-20','10-25','11-04','11-06','11-12','11-20','11-24'];
// Non-counting values are illustrative in the mock. East's rating/slope are
// explicit fixture inputs (71.6 / 113), not a claimed production tee rating.
function fixture():WhsScore[] {return diffs.map((diff,i)=>({id:`r${i}`,play_date:`2026-${dates[i]}`,handicap_differential:diff,is_counter:[1,3,5,6,10,11,15,17].includes(i),course_id:i===3?'centurion':i%3===0?'west':'east',course:{name:i===3?'Centurion Club':i%3===0?'Sundridge Park West':'Sundridge Park East',country_name:'England'},adjusted_gross:73,stableford_points:null,course_par:72,course_rating:71.6,slope_rating:113,marker_name:null,is_nine_hole:false,total_holes:18,handicap_index_at_time:1.9})).reverse();}
const history=[{observed_at:'2026-09-06',handicap_index:1.4},{observed_at:'2026-09-19',handicap_index:1.2},{observed_at:'2026-10-01',handicap_index:1.5},{observed_at:'2026-11-06',handicap_index:1.9}];
const points=history.map(p=>({ts:Date.parse(p.observed_at),v:p.handicap_index})).concat([{ts:Date.parse('2026-12-05'),v:1.9}]);
const mount=(node:React.ReactNode)=>{
  const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});
  return render(<QueryClientProvider client={client}><MemoryRouter><Routes><Route path="/" element={node}/><Route path="/manage/handicap" element={<div data-testid="destination"/>}/></Routes></MemoryRouter></QueryClientProvider>);
};
beforeEach(()=>{state.scores=fixture();state.history=history;state.current=1.9;state.breakdown=null;state.connection=conn;state.fetched=true;state.error=false;state.sheet.mockClear();state.refetch.mockClear();});
afterEach(()=>{cleanup();vi.useRealTimers();});

describe('Brief 106 index rules',()=>{
  it('Started, Low and High use selected-window values and the most recent run',()=>{expect(rangeTiles(points)).toEqual([{label:'Started',value:1.4,caption:'6 Sep'},{label:'Low',value:1.2,caption:'19 Sep'},{label:'High',value:1.9,caption:'Since 6 Nov'}]);});
  it.each([[14.2,'2026-11-01','Since 1 Nov'],[-.7,'2026-10-30','Since 30 Oct']] as const)('ongoing low %s uses Since', (low,date,caption)=>{expect(rangeTiles([{ts:Date.parse('2026-09-06'),v:low+1},{ts:Date.parse(date),v:low},{ts:Date.parse('2026-12-05'),v:low}])?.[1].caption).toBe(caption);});
  it('most recent repeated low run wins',()=>{expect(rangeTiles([{ts:Date.parse('2026-09-01'),v:1},{ts:Date.parse('2026-10-01'),v:2},{ts:Date.parse('2026-11-01'),v:1}])?.[1].caption).toBe('Since 1 Nov');});
  it('level chart has no tiles',()=>{expect(rangeTiles([{ts:0,v:2},{ts:10,v:2}])).toBeNull();state.history=[{observed_at:'2026-01-01',handicap_index:2}];const {container}=mount(<IndexSection connection={conn}/>);expect(container.querySelector('[data-hcp-range]')).toBeNull();});
  it('caps use 365 days ending on latest score, not today',()=>{expect(capsLine(state.scores,[...history,{observed_at:'2026-12-01',handicap_index:0},{observed_at:'2024-01-01',handicap_index:-4}],1.9)).toEqual({low:1.2,soft:4.2,hard:6.2,past:false});});
  it.each([1.9,4.3])('caps distinguish below and past soft at current %s',current=>{const {container}=mount(<IndexSection connection={conn} scores={state.scores} currentHandicap={current}/>);expect(container.querySelector('.ph106-caps')?.textContent).toContain(current>4.2?'Your index is past 4.2':'If your index ever climbs past 4.2');});
  it('caps absent under twenty or without history in the span',()=>{expect(capsLine(state.scores.slice(0,19),history,1.9)).toBeNull();expect(capsLine(state.scores,[{observed_at:'2024-01-01',handicap_index:1}],1.9)).toBeNull();});
  it('all plus indexes retain a leading plus',()=>{expect(formatIndex(-.7)).toBe('+0.7');expect(formatIndex(-1.2)).toBe('+1.2');const caps=capsLine(state.scores,[{observed_at:'2026-10-01',handicap_index:-.7}],-.3);expect(caps && formatIndex(caps.low)).toBe('+0.7');});
});
describe('Brief 106 next five rounds',()=>{
  it('mock ladder is 1.9, 2.0, 2.0, 2.2, 2.2 with best leaving fourth',()=>{const m=whatsNext(state.scores,1.9);if(!m || m.kind==='filling') throw new Error('Missing full model');expect(m.title).toBe('Your best round drops out in four rounds');expect(m.rows.map(r=>r.figure)).toEqual([1.9,2,2,2.2,2.2]);expect(m.rows.map(r=>r.rise)).toEqual([0,.1,0,.2,0]);expect(m.locked).toBe(true);expect(m.target).toEqual({gross:73,index:1.8});expect(m.ageing?.holdGross).toBe(74);expect(m.prefix).toBe(true);});
  it('ladder and deriveAgeingOut share the same settled figure',()=>{const m=whatsNext(state.scores,1.9);if(!m || m.kind==='filling') throw new Error('Missing model');const a=deriveAgeingOut(state.scores as any,1.9,m.course);expect(a?.inRounds).toBe(2);expect(m.rows[(a?.inRounds ?? 1)-1].figure).toBe(a?.settleAt);});
  it('mounted ladder has one Locked mark and complete leaving explanations',()=>{const {container}=mount(<WhatsNextSection scores={state.scores} currentHandicap={1.9}/>);expect(container.querySelectorAll('[data-ph106-ladder]')).toHaveLength(5);expect(screen.getAllByText('Locked')).toHaveLength(1);expect(container.textContent).toContain("27 Aug leaves. It didn't count.");expect(container.textContent).toContain('the best of your twenty.');expect(container.textContent).toContain('2.7 takes its place.');});
  it('case b identifies the first counting round',()=>{const scores=fixture().map(s=>s.id==='r3'?{...s,handicap_differential:2.1}:s.id==='r10'?{...s,handicap_differential:1}:s);const mean=counterMean(scores);const m=whatsNext(scores,Math.round((mean ?? 0)*10)/10);expect(m && m.kind!=='filling' ? m.title : '').toBe('A counting round drops out in two rounds');});
  it('case c omits the redundant prefix despite Locked and preserves plus figures',()=>{const scores=fixture().map((s,i)=>({...s,handicap_differential:i<8 ? -.7 : 3,is_counter:i<8}));const m=whatsNext(scores,-.7);if(!m || m.kind==='filling') throw new Error('Missing case c');expect(m.title).toBe("It can't go up in your next five rounds");expect(m.prefix).toBe(false);expect(m.locked).toBe(true);const {container}=mount(<WhatsNextSection scores={scores} currentHandicap={-.7}/>);expect(container.querySelector('[data-ph106-ladder] [data-ladder-figure]')?.textContent).toBe('+0.7');});
  it('best leaving next uses next-round grammar',()=>{const scores=fixture();const oldest=scores[scores.length-1];oldest.handicap_differential=0;oldest.is_counter=true;const m=whatsNext(scores,1.6);expect(m && m.kind!=='filling' ? m.title : '').toBe('Your best round drops out next round');});
  it('missing differential or mismatched federation index hides the section',()=>{const scores=fixture();scores[0].handicap_differential=null;expect(whatsNext(scores,1.9)).toBeNull();expect(whatsNext(fixture(),2.1)).toBeNull();const {container}=mount(<WhatsNextSection scores={scores} currentHandicap={1.9}/>);expect(container.childElementCount).toBe(0);});
  it('two to nineteen scores fill the record; one score renders nothing',()=>{expect(whatsNext(fixture().slice(0,12),14.2)).toEqual({kind:'filling',count:12});expect(whatsNext(fixture().slice(0,1),14.2)).toBeNull();const {container}=mount(<WhatsNextSection scores={fixture().slice(0,12)} currentHandicap={14.2}/>);expect(container.textContent).toContain('8 to go');});
});
describe('Brief 106 counting rows',()=>{
  it('full twenty has the specified heading and lead',()=>{expect(countingCopy(20,8)).toEqual({title:COPY106.fullTitle,lead:COPY106.fullLead});});
  it('twelve rounds correctly use four counters',()=>{expect(countingCopy(12,4)).toEqual({title:'4 of your 12 rounds count',lead:'With 12 rounds, your index is the average of your best four. At twenty it becomes your best eight.'});});
  it('three to six rounds explain the WHS adjustment',()=>{expect(countingCopy(5,1).lead).toBe('With 5 rounds, your index comes from your best one, with an adjustment while your record is short. At twenty it becomes your best eight.');});
  it('list sorts differential ties older first and keeps correct leaving positions',()=>{const {container}=mount(<RoundsThatCountSection connectionId="c" currentHandicap={1.9}/>);expect(Array.from(container.querySelectorAll('[data-round-id]')).map(e=>e.getAttribute('data-round-id'))).toEqual(['r3','r10','r5','r15','r6','r1','r11','r17']);expect(container.querySelector('[data-round-id="r3"] .ph106-leaves')?.textContent).toBe('Leaves in 4');expect(container.querySelector('[data-round-id="r3"] .ph106-leaves')?.classList.contains('ph106-soon')).toBe(true);});
  it('oldest counter says Leaves next',()=>{state.scores[state.scores.length-1].is_counter=true;const {container}=mount(<RoundsThatCountSection connectionId="c"/>);expect(container.querySelector('[data-round-id="r0"] .ph106-leaves')?.textContent).toBe('Leaves next');});
  it('matching average shows index row, next-in-line and printed cut',()=>{const {container}=mount(<RoundsThatCountSection connectionId="c" currentHandicap={1.9}/>);expect(container.querySelector('[data-ph106-index-row]')?.textContent).toContain('1.925');expect(container.querySelector('[data-ph106-next-line]')?.textContent).toContain('2.7');expect(container.querySelector('[data-ph106-cut]')?.textContent).toBe('2.4');});
  it('mismatched mean omits Your index row',()=>{const {container}=mount(<RoundsThatCountSection connectionId="c" currentHandicap={2.1}/>);expect(container.querySelector('[data-ph106-index-row]')).toBeNull();});
  it('under twenty keeps twelve bars, four rows and no leaving or next line',()=>{state.scores=fixture().slice(0,12).map((s,i)=>({...s,is_counter:i<4,handicap_differential:[13.1,14,14.6,15.1][i]??17.2}));const {container}=mount(<RoundsThatCountSection connectionId="c" currentHandicap={14.2}/>);expect(container.querySelectorAll('[data-round-id]')).toHaveLength(4);expect(container.querySelectorAll('.ph106-bars button')).toHaveLength(12);expect(container.querySelector('[data-ph106-index-row]')).not.toBeNull();expect(container.querySelector('[data-ph106-next-line]')).toBeNull();expect(Array.from(container.querySelectorAll('.ph106-leaves')).every(e=>e.textContent==='')).toBe(true);});
  it('mean trims trailing zeros without losing three-decimal precision',()=>{expect(trimMean(1.925)).toBe('1.925');expect(trimMean(14.2)).toBe('14.2');});
});
const split=(par:number,n:number,avg:number):ParSplitInput=>({par,holes_played:n,avg_over:avg,pct_par_better:60,pct_bogey:30,pct_double:10,birdie_better_count:n*.1,par_count:n*.5,bogey_count:n*.3,double_count:n*.1});
describe('Brief 106 strokes',()=>{
  it('dominant share is identical in title and row',()=>{const s=deriveStrokesGo({par3:split(3,1000,.4),par4:split(4,2500,.5),par5:split(5,700,.18)});if(!s?.dominant) throw new Error('Missing strokes');const pct=shotShare(s,s.dominant);expect(pct).toBe(70);expect(strokesTitle(s)).toContain(`${pct}% of your lost shots`);state.breakdown={par3:split(3,1000,.4),par4:split(4,2500,.5),par5:split(5,700,.18)};const {container}=mount(<HolesSection userId="owner" connectionId="c"/>);expect(container.querySelector('.ph106-dominant .ph106-par-meta')?.textContent).toContain(`${pct}% of your lost shots`);});
  it('birdie outcome uses green instead of legacy scorecard colours',()=>{state.breakdown={par3:split(3,100,.4),par4:split(4,100,.5),par5:split(5,100,.18)};const {container}=mount(<HolesSection userId="owner" connectionId="c"/>);expect(container.querySelector('.ph106-band-value-birdie')).not.toBeNull();const source=readFileSync('src/components/profile/handicap/whs/sections/HolesSection.tsx','utf8');expect(source).not.toMatch(/SC_\w+_DARK/);});
  it('withheld states include the count only when nonzero',()=>{expect(withheldHoles(108)).toBe("This appears once you've played 180 holes with hole-by-hole scores. You have 108.");expect(withheldHoles(0)).toBe("This appears once you've played 180 holes with hole-by-hole scores.");});
  it('under-threshold par type has no figure, and visitor view stays absent',()=>{state.breakdown={par3:split(3,20,.4),par4:split(4,100,.5),par5:split(5,100,.18)};const {container}=mount(<HolesSection userId="owner" connectionId="c"/>);expect(container.querySelector('[data-ph106-par="3"] .ph106-par-top>span')).toBeNull();cleanup();const visitor=mount(<HolesSection userId="other" connectionId="c" readOnly/>);expect(visitor.container.childElementCount).toBe(0);});
});
describe('Brief 106 records',()=>{
  it('only two handicap records exist and lowest-index run uses most recent start',()=>{const h=[{observed_at:'2025-01-01',handicap_index:1.2},{observed_at:'2025-02-01',handicap_index:2},{observed_at:'2026-09-19',handicap_index:1.2},{observed_at:'2026-09-20',handicap_index:1.2}];const r=handicapRecords(fixture(),h,1.9);expect(r.lowCaption).toBe('19 Sep 2026 · 0.7 below today');const {container}=mount(<PersonalBestsSection connectionId="c" currentHandicap={1.9} history={h}/>);expect(container.querySelectorAll('[data-ph106-record]')).toHaveLength(2);});
  it('equal lowest index says your index today and preserves plus',()=>{const r=handicapRecords([], [{observed_at:'2026-10-30',handicap_index:-.7}],-.7);expect(r.lowCaption).toBe('30 Oct 2026 · your index today');expect(formatIndex(r.low ?? 0)).toBe('+0.7');});
  it('best differential ties go to earliest reasonable score with adjusted gross',()=>{const scores=fixture();scores[0]={...scores[0],handicap_differential:1};scores[1]={...scores[1],handicap_differential:-.9,adjusted_gross:null};expect(handicapRecords(scores,[],1.9).best?.id).toBe('r3');});
  it('best differential caption includes known index and omits unknown index',()=>{const s={...fixture()[0],play_date:'2023-03-01',handicap_differential:-.9,adjusted_gross:68,course:{name:'Chelsfield Lakes Golf Centre',country_name:'England'},handicap_index_at_time:4.4};expect(handicapRecords([s],[],1.9).bestCaption).toBe('68 at Chelsfield Lakes Golf Centre · Mar 2023, off 4.4 that day');expect(handicapRecords([{...s,handicap_index_at_time:null}],[],1.9).bestCaption).toBe('68 at Chelsfield Lakes Golf Centre · Mar 2023');});
  it('best differential tap opens the canonical sheet for that score',()=>{mount(<PersonalBestsSection connectionId="c" userId="owner" currentHandicap={1.9} history={history}/>);fireEvent.click(screen.getByRole('button'));expect(state.sheet).toHaveBeenLastCalledWith(expect.objectContaining({scoreId:'r3',connectionId:'c',profileUserId:'owner',open:true}));expect(screen.getByRole('dialog')).toBeTruthy();});
  it('no records means no section, and absent score id means no button',()=>{state.scores=[];const {container}=mount(<PersonalBestsSection connectionId="c" currentHandicap={1.9}/>);expect(container.childElementCount).toBe(0);cleanup();state.scores=[{...fixture()[0],id:''}];mount(<PersonalBestsSection connectionId="c" currentHandicap={1.9}/>);expect(screen.queryByRole('button')).toBeNull();});
});
describe('Brief 106 provenance and states',()=>{
  const now=Date.parse('2026-12-05T12:00:00Z');
  it.each([[1,'just now'],[2,'2 minutes ago'],[59,'59 minutes ago'],[60,'1 hour ago'],[120,'2 hours ago'],[1439,'23 hours ago'],[1440,'yesterday'],[2880,'on 3 Dec']] as const)('footer %i minutes old uses %s', (minutes,when)=>{expect(footerCopy('england_golf',new Date(now-minutes*60000).toISOString(),now)).toBe(`England Golf · updated ${when}`);});
  it('footer maps other providers and handles missing sync time',()=>{expect(footerCopy('other',null,now)).toBe('Your handicap body');expect(footerCopy('england_golf',null,now)).toBe('England Golf');});
  it('not-connected state keeps the existing connect destination',()=>{const {container}=mount(<NotConnectedSection/>);expect(container.querySelectorAll('li')).toHaveLength(3);fireEvent.click(screen.getByRole('button'));expect(screen.getByTestId('destination')).toBeTruthy();});
  it('reauth copy uses date or last-update fallback',()=>{expect(reauthCopy(conn.last_synced_at)).toBe('Until you do, nothing new comes through. Everything below is as it stood on 3 Dec.');expect(reauthCopy(null)).toBe('Until you do, nothing new comes through. Everything below is from the last update.');});
  it('reauth state dims only content below card and reconnects',()=>{const {container}=mount(<HandicapDashboard connection={{...conn,last_sync_status:'auth_failed',last_sync_error:'invalid credentials',consecutive_failures:3}} userId="owner" isOwnProfile/>);expect(container.querySelector('.ph106-faded')).not.toBeNull();expect(container.querySelector('.ph106-faded .ph106-reauth')).toBeNull();fireEvent.click(screen.getByRole('button',{name:'Reconnect'}));expect(screen.getByTestId('destination')).toBeTruthy();});
  it('skeleton retains three chips, three tiles and one card',()=>{const {container}=mount(<SkeletonView/>);expect(container.querySelectorAll('.ph106-bone-chip')).toHaveLength(3);expect(container.querySelectorAll('.ph106-bone-tile')).toHaveLength(3);expect(container.querySelectorAll('.ph106-bone-card')).toHaveLength(1);expect(container.querySelectorAll('.ph106-bone-title')).toHaveLength(1);});
  it('Retry is a white-button variant and calls the existing refetch',()=>{state.error=true;mount(<WhsHandicapTab userId="owner"/>);const b=screen.getByRole('button',{name:'Retry'});expect(b.classList.contains('ph106-white-button')).toBe(true);fireEvent.click(b);expect(state.refetch).toHaveBeenCalledTimes(1);});
  it('complete tab has no amber or membership number and all section heads use 20px gutters',()=>{const {container}=mount(<HandicapDashboard connection={conn} userId="owner" isOwnProfile/>);expect(container.innerHTML).not.toMatch(/#F7931E|rgb\(247,\s*147,\s*30\)/i);expect(container.textContent).not.toContain('SECRET-MEMBER');const css=readFileSync('src/components/profile/handicap/whs/profileHandicap106.css','utf8');expect(css).not.toMatch(/#F7931E|rgb\(247,\s*147,\s*30\)/i);expect(css).toContain('.ph106-head{padding:0 20px');expect(css).toContain('.ph106-faded{opacity:.4}');expect(css).toContain('height:118px');expect(css).toContain('height:250px');expect(css).toContain('--ph106-green:#3DDC97');});
});
