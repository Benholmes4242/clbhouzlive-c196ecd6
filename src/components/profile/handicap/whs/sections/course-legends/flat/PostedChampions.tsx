import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/** CHAMPIONS_STATE_4: connected member with tracked rounds at this course.
 * Reach uses the explicit 'posted' basis; the member's posted value is their
 * own row on each board (CHAMPIONS_NET_SOURCE_1 RA1), never a recomputation.
 * Categories arrive already filtered to available sources, so every count
 * below follows what is drawn. No ghost row: a tracked card ends State 3.
 */
import React from 'react';
import { Button } from '@/components/ui/button';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { ChampionsWindowSwitch, ChampionsLegend90, ChampionsHint90, Ladder89, CHAMPIONS_STYLE90 } from './championsFlatBits';
import { postedTitle90, rivalFirst90 } from './champions90Rules';
import type { LegendCategory } from '@/lib/gam/types';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { numberWord } from '@/lib/text/numbers';
import { ChampionsCabinet, type CabinetState } from './NobodyHasPlayed';
import { BoardSection } from './BoardSection';
import type { FieldChampionsProps } from './FieldChampions';
import { championsReach, type PostedBoard } from './championsReach';
import { boardDefence, type Defence } from './championsPosted';
import { CHAMPIONS_BOARD_DATA } from '../_shared/championsOrder';
import type { FlatRow } from './championsFlatBits';
import { courseHandicap, type CoursePlayInputs } from '@/lib/whs/coursePlay';

export type PostedChampionsProps = Omit<FieldChampionsProps, 'onConnect'> & { onConnect?: () => void; inputs?: CoursePlayInputs | null; onOpenYouTab?: () => void };

/** The 90-day counterpart of a board, or null when that window has none. */
export function ninetyDayCounterpart(category: LegendCategory): LegendCategory | null {
  if (category.endsWith('_90d')) return category;
  if (category === 'lowest_net_all_time') return null;
  return category.replace(/_all_time$/, '_90d') as LegendCategory;
}

export function postedStates(categories: readonly LegendCategory[], grouped: FieldChampionsProps['grouped']) {
  return new Map<LegendCategory, { state: CabinetState; gap?: number }>(categories.map(category => {
    const rows = grouped.get(category)?.rows ?? [];
    const standing = rows.find(row => row.rank === 1)?.value ?? null;
    const self = rows.find(row => row.isSelf);
    const posted: PostedBoard = self ? { value: self.value, low: self.value, high: self.value } : { value: null, low: null, high: null };
    const result = championsReach('posted', category, standing, { posted, owns: self?.rank === 1 });
    return [category, result];
  }));
}

export function selectedDefence(category: LegendCategory, grouped: FieldChampionsProps['grouped'], now = new Date()): { rival: FlatRow | null; defence: Defence | null; own90: number | null; rival90: number | null } | null {
  const rows = [...(grouped.get(category)?.rows ?? [])].sort((a, b) => a.rank - b.rank);
  const viewer = rows.find(row => row.isSelf && row.rank === 1);
  if (!viewer) return null;
  const rival = rows.find(row => !row.isSelf) ?? null;
  const counterpart = ninetyDayCounterpart(category);
  const recent = counterpart ? grouped.get(counterpart)?.rows ?? [] : [];
  // Absence from the 90-day board is unknown, not zero.
  const own90 = recent.find(row => row.isSelf)?.value ?? null;
  const rival90 = rival ? recent.find(row => row.userId && row.userId === rival.userId)?.value ?? null : null;
  return { rival, own90, rival90, defence: rival ? boardDefence(category, viewer, rival, own90, rival90, now) : null };
}

const LEGEND: Array<[string, string | null]> = [['Yours', MEDAL_GOLD], ['In reach', A.AMBER], ['Held', A.DIM], ['Never claimed', null]];

const SINGULAR: Record<string, string> = { birdies: 'birdie', eagles: 'eagle', aces: 'ace', albatrosses: 'albatross', rounds: 'round' };
const article = (noun: string) => (/^[aeiou]/.test(noun) ? 'an ' : 'a ') + noun;
/** CHAMPIONS_STATE_4_COPY_R UA6: the board's own noun. Differential has none. */
function boardUnit(category: LegendCategory): string | null {
  const data = CHAMPIONS_BOARD_DATA[category];
  if (data.kind === 'cumulative') return data.name;
  if (data.kind === 'not-projectable') return 'points';
  return data.projection === 'differential' ? null : 'shots';
}
const monthName = (date: Date) => date.toLocaleDateString('en-GB', { month: 'long', timeZone: 'Europe/London' });
function heldFor(since: string | null | undefined, now = new Date()): string | null {
  if (!since) return null;
  const days = Math.max(0, Math.floor((now.getTime() - new Date(since).getTime()) / 86400000));
  if (days < 14) return `${numberWord(days, false)} ${days === 1 ? 'day' : 'days'}`;
  if (days < 60) { const w = Math.floor(days / 7); return `${numberWord(w, false)} weeks`; }
  const months = Math.floor(days / 30.44);
  if (months < 24) return `${numberWord(months, false)} months`;
  const years = Math.floor(months / 12);
  return `${numberWord(years, false)} years`;
}

/** CHAMPIONS_STATE_4_COPY TB3: in-reach clause, then never-claimed clause. */
export function cabinetLede(categories: readonly LegendCategory[], states: Map<LegendCategory, { state: CabinetState; gap?: number }>): string | null {
  const reach = categories.filter(key => states.get(key)?.state === 'in-reach');
  const open = categories.filter(key => states.get(key)?.state === 'never-claimed');
  const clauses: string[] = [];
  if (reach.length === 1 && CHAMPIONS_BOARD_DATA[reach[0]].kind === 'cumulative' && states.get(reach[0])?.gap === 1) {
    clauses.push(`One more is a single ${SINGULAR[CHAMPIONS_BOARD_DATA[reach[0]].name]} away`);
  } else if (reach.length) clauses.push(`${numberWord(reach.length)} more ${reach.length === 1 ? 'is' : 'are'} within reach`);
  if (open.length) clauses.push(`${clauses.length ? numberWord(open.length, false) : numberWord(open.length)} ${open.length === 1 ? 'has' : 'have'} never been claimed by anybody`);
  return clauses.length ? `${clauses.join(', and ')}.` : null;
}

export function PostedChampions(props: PostedChampionsProps) {
  const { categories, grouped, activeKey, legendWindow, rounds } = props;
  const keys = categories.map(category => category.key);
  const holders = new Map(keys.flatMap(key => {
    const rows = grouped.get(key)?.rows.filter(row => row.rank === 1) ?? [];
    return rows.length ? [[key, { names: rows.map(row => row.name), value: rows[0].valueDisplay }] as const] : [];
  }));
  const states = postedStates(keys, grouped);
  const yours = keys.filter(key => states.get(key)?.state === 'yours');
  const lede = cabinetLede(keys, states);
  const openFeats = keys.filter(key => states.get(key)?.state === 'never-claimed' && CHAMPIONS_BOARD_DATA[key].kind === 'cumulative');
  const openNames = new Intl.ListFormat('en-GB', { style: 'long', type: 'disjunction' }).format(openFeats.map(key => article(SINGULAR[CHAMPIONS_BOARD_DATA[key].name])));
  const owned = selectedDefence(activeKey, grouped);
  return <div className="ch90-root champions-empty champions-posted" style={CHAMPIONS_STYLE90}>
    <ChampionsWindowSwitch {...props} />
    <Section86><Head86 kicker="Your cabinet here" title={postedTitle90(yours.length, keys.length)} />
      {lede && <p className="cp86-lede" data-yours-count={yours.length} data-board-count={keys.length}>{lede}</p>}
      <ChampionsCabinet courseTab categories={keys} holders={holders} states={states} activeKey={activeKey} onSelect={props.onSelect} />
      <ChampionsLegend90 states={['yours', 'in-reach', 'held', 'never-claimed']} /><ChampionsHint90 />
      {openFeats.length > 0 && rounds != null && <p className="cp86-said">Nobody has made {openNames} here in <b>{rounds.toLocaleString('en-GB')} recorded rounds</b>. {openFeats.length === 1 ? 'That one has been open since the course was added, and the first player to do it takes it outright.' : `Those ${numberWord(openFeats.length, false)} have been open since the course was added, and the first player to do it takes them outright.`}</p>}
    </Section86>
    <BoardSection courseTab categories={categories} grouped={grouped} activeKey={activeKey} onSelectCategory={props.onSelect} legendWindow={legendWindow} canSwitchWindow={false} onWindowChange={props.onWindowChange} coursePar={props.par} onOpenFull={props.onOpenFull} onRowPress={props.onRowPress} hasTrackedRounds postedScreen rounds={rounds} />
    {owned && <DefencePanel category={activeKey} attainedAt={grouped.get(activeKey)?.rows.find(row => row.isSelf)?.attained_at ?? null} viewerTotal={grouped.get(activeKey)?.rows.find(row => row.isSelf)?.valueDisplay ?? null} {...owned} />}
    {props.onOpenYouTab && <div data-section="champions-you-link" className="ch90-you-link"><div className="cp86-lnks"><Button variant="ghost" onClick={props.onOpenYouTab} className="ch90-you-door"><span>What you could take here</span><span>You tab ›</span></Button></div></div>}
  </div>;
}

/* CHAMPIONS_STATE_4_COPY_R UA2-UA4: score boards show three stats (record,
 * best here, course handicap); counting boards show two (record, total here).
 * No last-20 and no monument sentence: those need round history, which is a
 * You tab fact and is never fetched into the Champions tree. */
// CH1: retained for now, but never rendered by the posted state; You owns reach.
export function WhatItTakes({ category, grouped, inputs }: { category: LegendCategory; grouped: FieldChampionsProps['grouped']; inputs: CoursePlayInputs | null }) {
  const rows = grouped.get(category)?.rows ?? [];
  const record = rows.find(row => row.rank === 1);
  const self = rows.find(row => row.isSelf);
  const cumulative = CHAMPIONS_BOARD_DATA[category].kind === 'cumulative';
  const gap = record && self ? Math.round(Math.abs(record.value - self.value)) : null;
  const differential = CHAMPIONS_BOARD_DATA[category].projection === 'differential';
  const title = cumulative ? 'more than you have ever made here' : differential ? 'lower than you have ever played here' : 'shots better than you have ever played here';
  const stats: Array<[string, string]> = cumulative
    ? [[record?.valueDisplay ?? '\u2014', 'The record'], [self?.valueDisplay ?? '\u2014', 'Your total here']]
    : [[record?.valueDisplay ?? '\u2014', 'The record'], [self?.valueDisplay ?? '\u2014', 'Your best here'], [inputs ? String(courseHandicap(inputs)) : '\u2014', 'Course handicap']];
  return <Section86 testId="what-it-takes"><Head86 kicker="What it takes" title={gap != null && gap > 0 ? `${numberWord(gap)} ${title}` : 'The record here'} />
    <div className="cp86-tiles ch90-tiles">{stats.map(([value, label]) => <div className="cp86-tile" key={label}><b>{value}</b><span>{label}</span></div>)}</div>
  </Section86>;
}

export function DefencePanel({ category, rival, defence, own90, rival90, attainedAt, viewerTotal }: { category: LegendCategory; rival: FlatRow | null; defence: Defence | null; own90: number | null; rival90: number | null; attainedAt: string | null; viewerTotal: string | null }) {
  const unit = boardUnit(category), closing = defence?.trend === 'closing';
  const max = Math.max(own90 ?? 0, rival90 ?? 0, 1);
  const since = new Date(Date.now() - 90 * 86400000);
  // attained_at remains the record-card proxy, never a new read of tenure.
  const held = heldFor(attainedAt);
  const title = !rival ? 'Nobody else is on this board' : closing ? `${rival.name} is closing` : 'Nobody is closing on you';
  const first = rival ? rivalFirst90(rival.name) : '';
  return <Section86 testId="your-defence"><div className="ch90-defence" data-section="your-defence" data-trend={defence?.trend ?? 'no-rival'}>
    <Head86 kicker="Your defence" title={title} />
    {rival && <div className="cp86-card"><div className="cp83-big"><b>{defence?.margin}</b><div><span>{unit ? `${unit} clear` : 'clear'}</span><small>You {viewerTotal} · <InlineProMemberName userId={rival.userId}>{rival.name}</InlineProMemberName> {rival.valueDisplay}</small></div></div>
      {CHAMPIONS_BOARD_DATA[category].kind === 'cumulative' && own90 != null && rival90 != null && <><span className="ch90-k2">Last 90 days</span><Ladder89 rows={[
        { key: 'you', label: 'You', value: `+${own90}`, width: own90 / max * 100, fill: A.AMBER, amber: A.AMBER },
        { key: 'rival', label: <InlineProMemberName userId={rival.userId}>{rival.name}</InlineProMemberName>, value: `+${rival90}`, width: rival90 / max * 100, fill: A.FAINT },
      ]} /></>}
    </div>}
    {closing && rival && defence?.date && <div className="cp86-tiles ch90-tiles">{[[`+${defence.gain90}`, `${first} gains a quarter`], [monthName(defence.date), `${first} passes you`], [held ?? '—', 'You have held it']].map(([value,label]) => <div className="cp86-tile" key={label}><b>{value}</b><span data-ch90-defence-label>{label}</span></div>)}</div>}
    {closing && rival && rival90 != null && own90 != null && defence?.date ? <><p className="cp86-said"><InlineProMemberName userId={rival.userId}>{rival.name}</InlineProMemberName> has added {rival90}{unit ? ` ${unit}` : ''} here since {monthName(since)} to your {own90}. At that rate <InlineProMemberName userId={rival.userId}>{rival.name}</InlineProMemberName> takes this board in {monthName(defence.date)}.</p><p className="ch90-quiet">A rate is not a promise — it is the last ninety days carried forward.</p></> : <p className="cp86-said">{defence?.trend === 'unknown' ? 'There is no honest pace for this board, so no date is given.' : rival ? 'Over the last 90 days nobody is closing on you.' : 'The first card from anyone else starts the chase.'}</p>}
  </div></Section86>;
}
