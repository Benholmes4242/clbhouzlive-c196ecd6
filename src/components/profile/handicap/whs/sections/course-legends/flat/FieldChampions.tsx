/** Brief 90: Field owns the cabinet, optional invitation and field comparison.
 * Business/connected fallback/signed-out cards are explicit caller choices.
 * Shared board/rank and fieldRecordComparison remain authoritative. */
import React from 'react';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import type { LegendCategory, LegendWindow } from '@/lib/gam/types';
import { numberWord } from '@/lib/text/numbers';
import { ChampionsCabinet } from './NobodyHasPlayed';
import { BoardSection, type BoardCategoryDescriptor } from './BoardSection';
import { ChampionsWindowSwitch, ChampionsLegend90, ChampionsHint90, ChampionsCta90, ChampionsSignIn90, ChampionsScale90, CHAMPIONS_STYLE90, type FlatRow } from './championsFlatBits';
import type { NoProjection90 } from './champions90Rules';
import { fieldRecordComparison } from './championsField';

export interface FieldChampionsProps {
  categories: BoardCategoryDescriptor[];
  grouped: Map<LegendCategory, { rows: FlatRow[]; total: number }>;
  courseName: string; activeKey: LegendCategory; onSelect: (category: LegendCategory) => void;
  legendWindow: LegendWindow; onWindowChange: (window: LegendWindow) => void;
  canSwitchWindow?: boolean;
  onConnect: () => void; onSignIn?: () => void; onOpenFull: (category: LegendCategory) => void;
  onRowPress?: (row: FlatRow) => void;
  par: number | null; fieldOverPar: number | null; rounds: number | null;
  connectCard?: 'connect' | 'signIn' | 'none'; noProjection?: NoProjection90; differentialCount?: number;
}
export function FieldChampions(props: FieldChampionsProps) {
  const { categories, grouped, courseName, activeKey, legendWindow, par, fieldOverPar, rounds, connectCard = 'connect' } = props;
  const holders = new Map<LegendCategory, { names: string[]; value: string }>();
  for (const category of categories) {
    const champions = grouped.get(category.key)?.rows.filter(row => row.rank === 1) ?? [];
    if (champions.length) holders.set(category.key, { names: champions.map(row => row.name), value: champions[0].valueDisplay });
  }
  const total = categories.length, taken = holders.size, spelled = numberWord(total, false);
  const record = grouped.get(legendWindow === '90d' ? 'lowest_gross_90d' : 'lowest_gross_all_time')?.rows.find(row => row.rank === 1)?.value ?? null;
  const comparison = fieldRecordComparison(record, par, fieldOverPar, rounds);
  const emptyFeats = categories.filter(category => !holders.has(category.key) && /most_(aces|albatrosses)_/.test(category.key));
  return <div className="ch90-root champions-empty" style={CHAMPIONS_STYLE90}>
    <ChampionsWindowSwitch {...props} />
    <Section86><Head86 kicker="The cabinet" title={`${numberWord(taken)} taken, ${numberWord(total - taken, false)} never touched`} />
      <p className="cp86-lede">Every course carries the same {spelled} boards. These are the standing figures at {courseName}.</p>
      <ChampionsCabinet courseTab categories={categories.map(c => c.key)} holders={holders} activeKey={activeKey} onSelect={props.onSelect} />
      <ChampionsLegend90 states={['held', 'never-claimed']} />
      <ChampionsHint90 reason={props.noProjection} count={props.differentialCount} />
      {emptyFeats.length === 2 && rounds != null && rounds > 0 && <p className="cp86-said">Nobody has made an ace or an albatross here in <b>{rounds.toLocaleString('en-GB')} recorded rounds</b>. The first player to do it takes those boards.</p>}
    </Section86>
    {connectCard === 'signIn' ? <ChampionsSignIn90 onSignIn={props.onSignIn ?? props.onConnect} /> : connectCard === 'connect' && !props.noProjection ? <ChampionsCta90 kind="connect" title={`Connect once and you appear on all ${spelled}.`} body={`The rounds you have already played here come with it, not just the ones from today onwards. If you have played ${courseName} before, you may already be on one of these boards without knowing it.`} action="Connect handicap" onPress={props.onConnect} bullets /> : null}
    <BoardSection courseTab categories={categories} grouped={grouped} activeKey={activeKey} onSelectCategory={props.onSelect} legendWindow={legendWindow} canSwitchWindow={false} onWindowChange={props.onWindowChange} coursePar={par} onOpenFull={props.onOpenFull} onRowPress={props.onRowPress} fieldOnly rounds={rounds} />
    {comparison && <Section86><Head86 kicker="What it takes" title={`${numberWord(Math.round(Math.abs(comparison.recordToPar)))} ${comparison.recordToPar < 0 ? 'under' : 'over'} par, on a course that plays ${numberWord(Math.round(Math.abs(comparison.fieldOverPar)), false)} ${comparison.fieldOverPar < 0 ? 'under' : 'over'}`} />
      <div className="cp86-card champions-field-panel"><div className="cp83-big"><b>{comparison.record}</b><div><span>the record</span><small>Lowest gross of {comparison.rounds.toLocaleString('en-GB')} rounds</small></div></div>
        <ChampionsScale90 record={comparison.record} par={comparison.par} field={comparison.fieldGross} />
      </div>
      <div className="cp86-tiles ch90-tiles">{[[`${comparison.fieldOverPar > 0 ? '+' : ''}${comparison.fieldOverPar.toFixed(1)}`, 'Field over par'], [comparison.gap.toFixed(1), 'Record to field'], [comparison.rounds.toLocaleString('en-GB'), 'Rounds here']].map(([value,label]) => <div className="cp86-tile" key={label}><b>{value}</b><span>{label}</span></div>)}</div>
      <p className="cp86-said">An ordinary round here is <b>{comparison.gap.toFixed(1)} shots</b> {comparison.gap < 0 ? 'better' : 'worse'} than the record.</p>
    </Section86>}
  </div>;
}
