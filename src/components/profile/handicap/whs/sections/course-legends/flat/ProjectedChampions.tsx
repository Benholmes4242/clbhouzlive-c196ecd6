/** CHAMPIONS_STATE_3_R: never-played connected members only. Null projection
 * delegates verbatim to FieldChampions; cabinet and leaderboard remain shared.
 * All score conversion comes from coursePlay; record grammar from the shared
 * selector, with the existing youTab namespace deliberately retained.
 */
import React from 'react';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { ChampionsWindowSwitch, ChampionsLegend90, ChampionsHint90, ChampionsScale90, CHAMPIONS_STYLE90 } from './championsFlatBits';
import { Trans, useTranslation } from 'react-i18next';
import type { CourseProjection, CoursePlayInputs } from '@/lib/whs/coursePlay';
import { recordProjectionForm } from '@/lib/whs/recordProjectionForm';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { numberWord } from '@/lib/text/numbers';
import { COURSE_FIELD_MIN_ROUNDS } from '@/lib/courseYou/youDerivations';
import { ChampionsCabinet } from './NobodyHasPlayed';
import { FieldChampions, type FieldChampionsProps } from './FieldChampions';
import { BoardSection } from './BoardSection';
import { projectedBoardRange, projectedTile } from './championsProjection';
import { CHAMPIONS_BOARD_DATA } from '../_shared/championsOrder';

export interface ProjectedChampionsProps extends FieldChampionsProps {
  projection: CourseProjection | null;
  inputs: CoursePlayInputs | null;
  viewer?: { name: string; photoUrl: string | null };
}
export { recordProjectionForm as championsRecordForm } from '@/lib/whs/recordProjectionForm';

export function ProjectedChampions(props: ProjectedChampionsProps) {
  const { t } = useTranslation('courses');
  const { projection: p, inputs, categories, grouped, activeKey, legendWindow, rounds } = props;
  if (!p || !inputs) return <FieldChampions {...props} connectCard="none" noProjection={props.noProjection ?? (!inputs ? 'rating' : 'rounds')} />;
  const holders = new Map(categories.flatMap(category => {
    const rows = grouped.get(category.key)?.rows.filter(row => row.rank === 1) ?? [];
    return rows.length ? [[category.key, { names: rows.map(row => row.name), value: rows[0].valueDisplay }] as const] : [];
  }));
  const states = new Map(categories.map(category => [category.key, projectedTile(category.key, grouped.get(category.key)?.rows.find(row => row.rank === 1)?.value ?? null, p, inputs)]));
  const reached = categories.filter(category => states.get(category.key)?.state === 'in-reach');
  const names = reached.map(category => CHAMPIONS_BOARD_DATA[category.key].name);
  const named = new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' }).format(names);
  const range = projectedBoardRange(activeKey, p, inputs);
  const record = grouped.get(legendWindow === '90d' ? 'lowest_gross_90d' : 'lowest_gross_all_time')?.rows.find(row => row.rank === 1)?.value ?? null;
  const thin = rounds != null && rounds < COURSE_FIELD_MIN_ROUNDS;
  const form = recordProjectionForm(record, p, thin);
  const headingForm = recordProjectionForm(record, p, false);
  const heading = headingForm === 'rangeRecordAbove' ? 'On your ordinary golf you would hold it' : headingForm === 'rangeRecordInside' ? 'It is yours on a good day' : headingForm === 'rangeRecordBelow' ? 'It would take better than your best here' : 'Your scoring carried onto this course';
  return <div className="ch90-root champions-empty champions-projected" style={CHAMPIONS_STYLE90}>
    <ChampionsWindowSwitch {...props} />
    <Section86><Head86 kicker="You have never played here" title={`Your golf reaches ${numberWord(reached.length, false)} of these`} />
      <p className="cp86-lede" data-reached-count={reached.length}>Off a course handicap of {p.courseHcp} you project {p.typicalGross}. {names.length ? `That is enough for the ${named} ${names.length === 1 ? 'board' : 'boards'} here.` : 'No standing projectable board is within your range here yet.'}</p>
      <ChampionsCabinet courseTab categories={categories.map(category => category.key)} holders={holders} states={states} activeKey={activeKey} onSelect={props.onSelect} />
      <ChampionsLegend90 states={['in-reach', 'held', 'not-started', 'never-claimed']} /><ChampionsHint90 />
      {rounds != null && rounds > 0 && rounds < MIN_THIN_PITCH_ROUNDS && reached.length > 0 && <p className="cp86-said">Only <b>{numberWord(rounds, false)} {rounds === 1 ? 'round has' : 'rounds have'}</b> ever been logged here, which is why so much of it is within you. <b>Thinly played courses are where the boards are</b>, not the famous ones everybody has beaten up.</p>}
      <p className="ch90-quiet">Birdies, eagles, aces, albatrosses and rounds accumulate, and you have none here yet. Stableford depends on where the shots fall, so no honest projection exists.</p>
    </Section86>
    <BoardSection courseTab categories={categories} grouped={grouped} activeKey={activeKey} onSelectCategory={props.onSelect} legendWindow={legendWindow} canSwitchWindow={false} onWindowChange={props.onWindowChange} coursePar={props.par} onOpenFull={props.onOpenFull} onRowPress={props.onRowPress} fieldOnly projectedScreen rounds={rounds} ghost={range && (activeKey === 'lowest_gross_all_time' || activeKey === 'lowest_gross_90d') ? { value: p.typicalGross, name: props.viewer?.name ?? 'You', photoUrl: props.viewer?.photoUrl ?? null } : undefined} />
    <Section86><Head86 kicker="What it takes" title={heading} />
      <div className="cp86-card champions-field-panel">
        {record != null && <div className="cp83-big"><b>{record}</b><div><span>the record</span><small>Lowest gross of {rounds?.toLocaleString('en-GB') ?? '—'} rounds</small></div></div>}
        <ChampionsScale90 projection={p} record={record} field={props.fieldOverPar != null ? inputs.par + props.fieldOverPar : null} />
      </div>
      <div className="cp86-tiles ch90-tiles">{[[p.typicalGross, 'You project', A.AMBER], [`${p.lowGross}–${p.highGross}`, 'Your range', A.INK], [p.courseHcp, 'Course handicap', A.AMBER]].map(([value,label,tone]) => <div className="cp86-tile" key={label}><b style={{ color: String(tone) }}>{value}</b><span>{label}</span></div>)}</div>
      <p className="cp86-said" data-record-form={form}>{form === 'range' || form === 'rangeWithRecordThin' ? t(`courseDetail.youTab.projection.${form}`, form === 'range' ? { low: p.lowGross, high: p.highGross } : { low: p.lowGross, high: p.highGross, record, count: rounds ?? 0 }) : <Trans t={t} i18nKey={`courseDetail.youTab.projection.${form}`} values={{ low: p.lowGross, high: p.highGross, record }} components={{ b: <b /> }} />}</p>
      <p className="ch90-quiet">A projection is your scoring carried onto this course’s rating and slope. It is not a forecast of the day you will actually have.</p>
    </Section86>
  </div>;
}
// This pitch is shown only for genuinely sparse courses, not every populated course.
const MIN_THIN_PITCH_ROUNDS = COURSE_FIELD_MIN_ROUNDS;

