/**
 * BRIEF_YOU_TAB_BRANCH_C_SCOUTING_REPORT §4 / §10, restyled by Brief 89 §3.1.
 *
 * States, chosen by the caller in this order: COMPARE (no index or no
 * CR / slope / par -> field vs the member's own average), HANDICAP ONLY (fewer
 * than eight differentials -> a round played TO handicap), FULL (typical round
 * from the median differential). Brief 89 adds ZERO (a course with no tracked
 * rounds draws the handicap-only card with open-board tiles), selected by
 * projectionForm. "typically" and "off your handicap" are different claims and
 * are never swapped. Every figure here comes from coursePlay.ts.
 *
 * Amber marks the member only: the band (35% mix), the typical dot and label,
 * the Course handicap tile value and the compare "You" row.
 */
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import { formatNumber } from '@/i18n/format';
import {
  axisScale,
  courseHandicap,
  type CoursePlayInputs,
  type CourseProjection,
} from '@/lib/whs/coursePlay';
import { recordProjectionForm } from '@/lib/whs/recordProjectionForm';
import { courseTitleName } from '@/features/courses/_shared/courseLabel';
import { Big89, Card89, Ladder89, Quiet89, Said89, Sec89, Tiles89 } from './you89Bits';
import { ladderWidth, projectionForm } from './you89Rules';

export type ProjectionState =
  | { kind: 'full'; inputs: CoursePlayInputs; projection: CourseProjection; differentials: number[] }
  | { kind: 'handicap_only'; inputs: CoursePlayInputs; sample: number }
  | { kind: 'compare'; fieldOverPar: number; yourOverPar: number; courseCount: number }
  | { kind: 'none' };

const signed1 = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}`;

/* The band is the member's amber at 35%, mixed from the token. */
const BAND = `color-mix(in srgb, ${A.AMBER} 35%, transparent)`;

interface Props {
  courseName: string;
  state: ProjectionState;
  recordGross: number | null;
  /** Tracked rounds at the course, when known. */
  fieldRounds?: number | null;
  /**
   * YOU_TAB_THIN_COURSE_1 P2 — true below COURSE_FIELD_MIN_ROUNDS: the
   * honest thin-course record sentence.
   */
  thinField?: boolean;
  /** Brief 89 — open boards, for the zero-round tiles. */
  openBoards?: number | null;
}

/** AB1 — which of the three record sentences applies. Gross: lower is better. */
export function recordAgainstRange(record: number, low: number, high: number): 'rangeRecordAbove' | 'rangeRecordInside' | 'rangeRecordBelow' {
  const form = recordProjectionForm(record, { lowGross: low, highGross: high }, false);
  return form === 'range' || form === 'rangeWithRecordThin' ? 'rangeRecordInside' : form;
}

const ProjectionSection: React.FC<Props> = ({ courseName, state, recordGross, fieldRounds = null, thinField = false, openBoards = null }) => {
  const { t } = useTranslation('courses');
  if (state.kind === 'none') return null;
  const kicker = t('courseDetail.youTab.projection.kicker');
  const heading = t('courseDetail.youTab.projection.heading', { courseName: courseTitleName(courseName) ?? t('courseDetail.thisCourseMid') });

  if (state.kind === 'compare') {
    const values = [state.fieldOverPar, state.yourOverPar];
    return (
      <Sec89 kicker={kicker} title={t('courseDetail.youTab.projection.compareTitle')} testId="you-projection">
        <Card89>
          <Ladder89 rows={[
            { key: 'field', label: t('courseDetail.youTab.projection.fieldLead'), value: signed1(state.fieldOverPar), width: ladderWidth(state.fieldOverPar, values), fill: 'rgba(248,250,252,.2)' },
            { key: 'you', label: <>You,<br />everywhere</>, value: signed1(state.yourOverPar), width: ladderWidth(state.yourOverPar, values), fill: A.AMBER, amber: A.AMBER },
          ]} />
        </Card89>
        <Said89>
          {t('courseDetail.youTab.projection.compare', {
            field: state.fieldOverPar.toFixed(1),
            yours: state.yourOverPar.toFixed(1),
            count: state.courseCount,
          })}
        </Said89>
        <Quiet89>{t('courseDetail.youTab.projection.compareBasis')}</Quiet89>
      </Sec89>
    );
  }

  const { inputs } = state;
  const working = t('courseDetail.youTab.projection.working', {
    index: inputs.index.toFixed(1),
    cr: inputs.cr.toFixed(1),
    slope: Math.round(inputs.slope),
    par: Math.round(inputs.par),
  });
  const form = projectionForm(state.kind, fieldRounds);
  const chLabel = t('courseDetail.youTab.projection.courseHandicapTile');

  if (form === 'zero' || state.kind === 'handicap_only') {
    const ch = courseHandicap(inputs);
    const toHandicap = inputs.par + ch;
    const sample = state.kind === 'handicap_only' ? state.sample : state.differentials.length;
    const recordLine =
      recordGross == null
        ? null
        : toHandicap <= recordGross
          ? t('courseDetail.youTab.projection.handicapOnlyRecord', { record: recordGross })
          : t('courseDetail.youTab.projection.handicapOnlyRecordAbove', { record: recordGross, gap: toHandicap - recordGross });
    return (
      <Sec89 kicker={kicker} title={heading} testId="you-projection">
        <Card89>
          <Big89 value={String(toHandicap)} line1={t('courseDetail.youTab.projection.offHandicap')} line2={working} />
        </Card89>
        {form === 'zero' ? (
          <>
            <Tiles89 items={[
              { value: String(ch), label: chLabel, color: A.AMBER },
              ...(openBoards != null ? [{ value: formatNumber(openBoards), label: t('courseDetail.youTab.projection.boardsOpen'), color: MEDAL_GOLD }] : []),
              { value: '0', label: t('courseDetail.youTab.projection.roundsLogged') },
            ]} />
            <Quiet89>{t('courseDetail.youTab.projection.zeroBasis', { index: inputs.index.toFixed(1) })}</Quiet89>
          </>
        ) : (
          <>
            <Tiles89 items={[
              { value: String(ch), label: chLabel, color: A.AMBER },
              ...(recordGross != null ? [{ value: String(recordGross), label: t('courseDetail.youTab.projection.lowestGross') }] : []),
              { value: formatNumber(sample), label: t('courseDetail.youTab.projection.yourRounds') },
            ]} />
            {recordLine ? <Said89>{recordLine}</Said89> : null}
            <Quiet89>{t('courseDetail.youTab.projection.handicapOnlyBasis', { index: inputs.index.toFixed(1), sample })}</Quiet89>
          </>
        )}
      </Sec89>
    );
  }

  const { projection: p } = state;
  const { lo, hi, pos } = axisScale(p.lowGross, p.highGross, recordGross);
  const bold = { b: <b /> };
  /* YOU_TAB_STATE_3 AB1/AB2 — the thin-course wording is checked first. */
  const payoff =
    recordGross == null
      ? t('courseDetail.youTab.projection.range', { low: p.lowGross, high: p.highGross })
      : recordProjectionForm(recordGross, p, thinField) === 'rangeWithRecordThin'
        ? t('courseDetail.youTab.projection.rangeWithRecordThin', {
            low: p.lowGross,
            high: p.highGross,
            record: recordGross,
            count: fieldRounds ?? 0,
          })
        : (
          <Trans
            t={t}
            i18nKey={`courseDetail.youTab.projection.${recordAgainstRange(recordGross, p.lowGross, p.highGross)}`}
            values={{ low: p.lowGross, high: p.highGross, record: recordGross }}
            components={bold}
          />
        );
  const close = recordGross != null && Math.abs(pos(recordGross) - pos(p.typicalGross)) < 14;

  return (
    <Sec89 kicker={kicker} title={heading} testId="you-projection">
      <Card89>
        <Big89 value={String(p.typicalGross)} line1={t('courseDetail.youTab.projection.typically')} line2={working} />
        <div className={`yt89-band${close ? ' yt89-low' : ''}`} aria-hidden="true">
          <s style={{ left: `${pos(p.lowGross)}%`, right: `${100 - pos(p.highGross)}%`, background: BAND }} />
          {recordGross != null ? <em style={{ left: `${pos(recordGross)}%`, background: A.INK }} /> : null}
          <em style={{ left: `${pos(p.typicalGross)}%`, background: A.AMBER }} />
          <span className="yt89-up" style={{ left: `${pos(p.typicalGross)}%`, color: A.AMBER }}>
            {t('courseDetail.youTab.projection.youMark', { gross: p.typicalGross })}
          </span>
          {recordGross != null ? (
            <span className={close ? 'yt89-down' : 'yt89-up'} style={{ left: `${pos(recordGross)}%`, color: 'rgba(248,250,252,.7)' }}>
              {t('courseDetail.youTab.projection.recordMark', { gross: recordGross })}
            </span>
          ) : null}
        </div>
        <div className="cp83-ends"><span>{lo}</span><span>{hi}</span></div>
      </Card89>
      <Tiles89 items={[
        { value: String(p.courseHcp), label: chLabel, color: A.AMBER },
        { value: `${p.lowGross}\u2013${p.highGross}`, label: t('courseDetail.youTab.projection.yourRange') },
        ...(recordGross != null ? [{ value: String(recordGross), label: t('courseDetail.youTab.projection.lowestGross') }] : []),
      ]} />
      <Said89>{payoff}</Said89>
      <Quiet89>{t('courseDetail.youTab.projection.fullBasis', { sample: p.sampleSize })}</Quiet89>
    </Sec89>
  );
};

export default ProjectionSection;
