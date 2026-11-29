/** Brief 57E: selected RPC scope owns every displayed row and aggregate. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import en from '@/locales/en/tourhub.json';
import type { TournamentHoleAnalysis, TournamentHole } from '@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis';
const env = vi.hoisted(() => ({ calls: vi.fn(), track: vi.fn(), payloads: {} as Record<string, TournamentHoleAnalysis> }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis', () => ({ useTournamentHoleAnalysis: (_id: string, round: number | null) => { env.calls(round); return { data: env.payloads[String(round)], isLoading:false }; } }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...args: unknown[]) => env.track(...args) } }));
import { HolesSheet, holeAverage } from '@/features/tourhub/tournament-v2/sections/HolesHybridSheet';
const i18n = i18next.createInstance();
void i18n.use(initReactI18next).init({ lng:'en', resources:{ en:{ tourhub:en } }, initAsync:false, interpolation:{ escapeValue:false } });
const hole = (n: number, avg: number, yards: number | null=400): TournamentHole => ({ hole_no:n, par:4, yards, stroke_index:null, rounds:4, avg_to_par:avg, avg_gross:4+avg, dist:{ ace:0, albatross:0, eagle:0, birdie:1, par:2, bogey:1, double:0 } });
const payload = (holes: TournamentHole[], rounds=[1,2,4]): TournamentHoleAnalysis => ({ available:true, total_players:4, rounds_present:rounds, holes });
const baseline = () => payload([hole(1,-.5),hole(2,.25,0),hole(3,.5),hole(10,-.75,null),hole(11,.25)]);
const view = (rounds=[1,2,4], phase: 'live'|'completed'='completed') => render(<QueryClientProvider client={new QueryClient({ defaultOptions:{ queries:{retry:false} } })}><MemoryRouter><I18nextProvider i18n={i18n}><HolesSheet open onClose={()=>{}} tournamentId="event" roundsPresent={rounds} phase={phase} currentRound={2} /></I18nextProvider></MemoryRouter></QueryClientProvider>);
afterEach(()=>{ cleanup(); env.calls.mockClear(); env.track.mockClear(); });
function seed() { env.payloads={ 'null':baseline(), '1':baseline(), '2':baseline(), '4':baseline() }; }
const rows = () => Array.from(document.querySelectorAll('[data-hole-row]')).map(n=>Number(n.getAttribute('data-hole-row')));
describe('Brief 57E holes sheet',()=>{
  it('reseeds at the highest present round and offers only present choices',()=>{
    seed(); view();
    expect(env.calls).toHaveBeenCalledWith(4);
    const group=screen.getByRole('group',{name:'Round'});
    expect(within(group).getAllByRole('button')).toHaveLength(4);
    expect(within(group).queryByRole('button',{name:'R3'})).toBeNull();
    expect(within(group).getByRole('button',{name:'R4'})).toHaveAttribute('aria-pressed','true');
  });
  it('single-round hides round switch and retains four-player hole data',()=>{
    seed(); view([1]);
    expect(screen.queryByRole('group',{name:'Round'})).toBeNull();
    expect(rows()).toEqual([1,2,3,10,11]);
    expect(document.querySelectorAll('[data-holes-summary] [data-hole]')).toHaveLength(18);
  });
  it('live round is labelled only on the active round',()=>{
    seed(); view([1,2],'live');
    expect(screen.getByRole('button',{name:'R2 · live'})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByRole('button',{name:'R1'})).not.toBeDisabled();
  });
  it('round selection replaces rows, split and heat from the selected payload',()=>{
    seed(); env.payloads['1']=payload([{...hole(8,-1),dist:{ace:0,albatross:0,eagle:0,birdie:4,par:0,bogey:0,double:0}}]); view();
    fireEvent.click(screen.getByRole('button',{name:'R1'}));
    expect(env.calls).toHaveBeenLastCalledWith(1);
    expect(rows()).toEqual([8]);
    expect(document.querySelectorAll('[data-holes-summary] [data-split]')).toHaveLength(1);
    expect(document.querySelector('[data-holes-summary] [data-split="birdie"]')).not.toBeNull();
    expect(document.querySelector('[data-holes-summary] [data-hole="8"]')).toHaveAttribute('data-under');
    expect(document.querySelector('[data-holes-summary] [data-hole="1"]')).not.toHaveAttribute('data-under');
    expect(document.querySelector('[data-holes-lead]')).not.toBeNull();
  });
  it('OUT and IN sum only finite present averages',()=>{
    seed(); env.payloads['4']=payload([...baseline().holes,hole(9,NaN)]);view();
    expect(rows()).toEqual([1,2,3,10,11]);
    expect(document.querySelector('[data-holes-group="OUT"] [data-nine-total]')?.textContent).toBe('+0.25');
    expect(document.querySelector('[data-holes-group="IN"] [data-nine-total]')?.textContent).toBe('−0.50');
  });
  it('missing nine is omitted',()=>{
    seed(); env.payloads['4']=payload([hole(1,.25)]);view();
    expect(document.querySelector('[data-holes-group="IN"]')).toBeNull();
  });
  it('hardest first uses descending averages then ascending hole number',()=>{
    seed();view();fireEvent.click(screen.getByRole('button',{name:'Hardest first'}));
    expect(rows()).toEqual([3,2,11,1,10]);
    expect(document.querySelectorAll('[data-holes-group]')).toHaveLength(1);
  });
  it('bars omit zero shares and identify hardest/easiest rows',()=>{
    seed();view();
    expect(document.querySelector('[data-hole-row="3"] .tv57e-tag')).not.toHaveAttribute('data-easy');
    expect(document.querySelector('[data-hole-row="10"] .tv57e-tag')).toHaveAttribute('data-easy');
    expect(document.querySelectorAll('[data-hole-row="1"] [data-hole-share]')).toHaveLength(3);
    expect(document.querySelector('[data-hole-row="1"] [data-hole-share="double"]')).toBeNull();
    expect((document.querySelector('[data-hole-row="1"] [data-hole-share="birdie"]') as HTMLElement)?.style.flexGrow).toBe('0.25');
  });
  it('expanded panel shows all four shares, rank and unchanged analytics payload',()=>{
    seed();view();fireEvent.click(screen.getByRole('button',{name:'Hole 3'}));
    expect(document.querySelectorAll('[data-hole-expanded="3"] .tv57e-panel-grid > div')).toHaveLength(4);
    expect(document.querySelector('[data-hole-expanded="3"] .tv57e-detail b')?.textContent).toBe('1 of 5');
    expect(env.track).toHaveBeenCalledWith('tour_tournament_hole_expanded',{tournament_id:'event',hole_no:3,round:4,from:'sheet'});
    fireEvent.click(screen.getByRole('button',{name:'Hole 3'}));
    expect(document.querySelector('[data-hole-expanded]')).toBeNull();
    expect(env.track).toHaveBeenCalledTimes(1);
  });
  it('scores use true minus, two decimals and zero without E',()=>{
    expect([holeAverage(-.5),holeAverage(0),holeAverage(.25)]).toEqual(['−0.50','0.00','+0.25']);
  });
  it('empty state preserves absence of summary and rows',()=>{
    seed();env.payloads['4']=payload([]);view();
    expect(document.querySelector('[data-holes-summary],[data-hole-row]')).toBeNull();
  });
  it('live selected round uses so-far and updating copy; All and finished rounds do not',()=>{
    seed(); view([1,2],'live');
    expect(document.querySelector('[data-holes-sub]')?.textContent).toBe('4 players so far · round 2 · tap a hole');
    expect(document.querySelector('[data-holes-foot]')?.textContent).toBe('Field average to par in round 2, updating as groups finish holes. Bars: birdie or better, par, bogey, double bogey or worse.');
    fireEvent.click(screen.getByRole('button',{name:/^All$/}));
    expect(document.querySelector('[data-holes-sub]')?.textContent).toBe('4 players · all two rounds · tap a hole');
    expect(document.querySelector('[data-holes-foot]')?.textContent).toBe('Field average to par. Bars: birdie or better, par, bogey, double bogey or worse.');
    fireEvent.click(screen.getByRole('button',{name:/^R1$/}));
    expect(document.querySelector('[data-holes-sub]')?.textContent).toBe('4 players · round 1 · tap a hole');
  });
  it('single-round/no-yardage foot variants and meta omit missing yardages',()=>{
    seed();env.payloads['1']=payload([hole(1,-.5,null),hole(2,.25,0)],[1]);view([1]);
    expect(document.querySelector('[data-holes-sub]')?.textContent).toBe('4 players · one round · tap a hole');
    expect(document.querySelector('[data-holes-foot]')?.textContent).toBe('Average to par from the 4 players’ rounds. Bars: birdie or better, par, bogey, double bogey or worse. No yardages from this event.');
    expect(document.querySelector('[data-hole-row="1"] .tv57e-meta')?.textContent).not.toContain('yds');
    expect(document.querySelector('[data-hole-row="2"] .tv57e-meta')?.textContent).not.toContain('yds');
  });
});
