/** Brief 235 §1b — the Titles block inside the Honours section: titles held,
 *  this year's races and, before a member is in one, the race closest to its
 *  minimum. HonoursSection owns the sheet; this block only reports the tap. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from '@/features/honours/HonourMedal';
import { barWidth, top100ListRow } from '@/features/honours/honourRules';
import type { MemberTitles, Top100Progress } from '@/features/honours/titleTypes';
import { enteringLine, placeText, raceLine, titleName, titlesPlan, type TitleRowState, type TitleTarget } from './titleRules';
import '@/features/honours/honours.css';
import './titles.css';

interface Props {
  titles: MemberTitles | null | undefined;
  own: boolean;
  onOpen: (target: TitleTarget) => void;
}

const Row: React.FC<{ target: TitleTarget; state: TitleRowState; own: boolean; label: string; line: string; medal: React.ReactNode; bar?: string; onOpen: Props['onOpen'] }> = ({ target, state, own, label, line, medal, bar, onOpen }) => (
  <Pressable as="button" className="tt-row" innerClassName="tt-row-in" innerStyle={{ display: 'flex' }}
    data-title-row={`${target.kind}:${target.scope}:${target.year}`} data-title-state={state} aria-label={`${titleName(label)}, ${line}`}
    onPress={() => { void analyticsEvents.track('title_row_tap', { kind: target.kind, scope: target.scope, year: target.year, state, own }); onOpen(target); }}>
    {medal}
    <span className="tt-grow">
      <b>{titleName(label)}</b>
      <span className="tt-line">{line}</span>
      {bar != null && <span className="hon-bar" aria-hidden="true"><i style={{ width: bar }} /></span>}
    </span>
    <span className="tt-chev" aria-hidden="true">›</span>
  </Pressable>
);

export const TitlesBlock: React.FC<Props> = ({ titles, own, onOpen }) => {
  const plan = titlesPlan(titles, own);
  if (!plan || !titles) return null;
  const races = plan.races.map(({ race, state }) => {
    const target = { kind: race.kind, scope: race.scope_key, year: titles.year };
    const key = `${race.kind}:${race.scope_key}`;
    if (state === 'entering') {
      return <Row key={key} target={target} state={state} own={own} label={race.label} line={enteringLine(race)} onOpen={onOpen}
        bar={barWidth(Number(race.courses) || 0, Number(race.minimum))} medal={<HonourMedal kind="title" tier="gold" size={34} locked />} />;
    }
    if (state === 'leading') {
      return <Row key={key} target={target} state={state} own={own} label={race.label} onOpen={onOpen}
        line={own ? raceLine(race) : `Leading ${titles.year} so far`} medal={<HonourMedal kind="title" tier="gold" size={34} />} />;
    }
    return <Row key={key} target={target} state={state} own={own} label={race.label} line={raceLine(race)} onOpen={onOpen}
      medal={<HonourMedal kind="title" tier="gold" size={34} locked text={placeText(race)} />} />;
  });
  return (
    <div className="tt-block" data-titles={own ? 'own' : 'visitor'}>
      <div className="tt-head">
        <span className="ov48-kicker" data-titles-kicker>{plan.kicker}</span>
        {plan.right && <span className="tt-count" data-titles-right>{plan.right}</span>}
      </div>
      {plan.held.map((held) => (
        <Row key={`${held.kind}:${held.scope_key}:${held.year}`} target={{ kind: held.kind, scope: held.scope_key, year: held.year }} state="held" own={own}
          label={held.label} line={String(held.year)} onOpen={onOpen} medal={<HonourMedal kind="title" tier="gold" size={34} />} />
      ))}
      {plan.soFar ? <div className="tt-sub" data-titles-so-far>
        <span className="ov48-kicker">{plan.soFar}</span>
        {races}
        {plan.note && <p className="tt-note" data-titles-note>{plan.note}</p>}
      </div> : <>
        {races}
        {plan.note && <p className="tt-note" data-titles-note>{plan.note}</p>}
      </>}
    </div>
  );
};

/** Brief 235 §1a, Brief 237 — every Top 100 list the read sends, own profile
 *  only, in the read's order: the Closest next row, locked bronze until the
 *  list is earned, then the tier's own medal towards the next step. */
export const Top100Lists: React.FC<{ rows: Top100Progress[]; onOpen: (row: Top100Progress) => void }> = ({ rows, onOpen }) => (
  <div className="hon-next" data-honours-top100-lists>
    <span className="ov48-kicker">Top 100 lists</span>
    {rows.map((p) => {
      const row = top100ListRow(p);
      if (!row) return null;
      const { line } = row;
      return (
        <Pressable as="button" key={p.scope_key} className="hon-nrow" innerClassName="hon-nrow-in" innerStyle={{ display: 'flex' }}
          data-honour-top100-list={p.scope_key} data-earned={p.tier ?? undefined} aria-label={`${p.label}, ${line}`}
          onPress={() => { void analyticsEvents.track('honour_top100_list_tap', { scope: p.scope_key }); onOpen(p); }}>
          <HonourMedal kind="top100" tier={row.tier} size={34} locked={row.locked} />
          <span className="hon-grow">
            <b>{p.label}</b>
            <span className="hon-nline">{line}</span>
            <span className="hon-bar" aria-hidden="true"><i style={{ width: row.bar }} /></span>
          </span>
        </Pressable>
      );
    })}
  </div>
);

/** Brief 235 §1c — the loading shell: the kicker and two row shells, as drawn. */
export const TitlesShell: React.FC<{ year: number }> = ({ year }) => (
  <div className="tt-block" data-titles="loading">
    <div className="tt-head"><span className="ov48-kicker">Titles · {year}</span></div>
    {[0, 1].map((i) => (
      <div className="tt-shell" key={i} data-title-shell>
        <span className="tt-sk" style={{ width: 34, height: 34, borderRadius: '34%', flex: 'none' }} />
        <span className="tt-grow"><span className="tt-sk" style={{ width: '62%', height: 12 }} /><span className="tt-sk" style={{ width: '40%', height: 10, marginTop: 6 }} /></span>
      </div>
    ))}
  </div>
);

export default TitlesBlock;
