/**
 * BRIEF_YOU_TAB_CONNECT_INVITATION §2.2-2.3, restyled by Brief 89 §4 — the
 * field's chart, verdict and the empty birdie strip for branch B, plus the
 * one field chart branch C's Won and lost also draws (FieldHoleBars, one home).
 *
 * The chart is the Course tab's DefendsPar grammar: neutral bars, the hardest
 * hole A.RED and the easiest A.GREEN (first hole wins a tie, as
 * CourseHolePanel's reduce does). No amber anywhere: there is no "you" yet.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { formatNumber } from '@/i18n/format';
import { signed1 } from './many/manyBits';
import AllHolesSheet from '../about/AllHolesSheet';
import { ordinal } from './youBits';
import { courseTitleName } from '@/features/courses/_shared/courseLabel';
import { Big89, Card89, Lede89, Link89, Said89, Sec89, Tiles89 } from './you89Bits';
import { fieldVerdictForm } from './you89Rules';

/* YOU_TAB_STATE_AUDIT_1 W1 — no visibility floor: the chart renders from ONE
   tracked round; the count drives only the wording. One threshold, one home:
   COURSE_FIELD_MIN_ROUNDS in lib/courseYou/youDerivations.ts. */

const CHART_HEIGHT = 96;

export function hardestEasiest(holes: CourseHole[]): { hardest: CourseHole; easiest: CourseHole } | null {
  if (holes.length === 0) return null;
  return {
    hardest: holes.reduce((m, h) => (h.avg_to_par > m.avg_to_par ? h : m), holes[0]),
    easiest: holes.reduce((m, h) => (h.avg_to_par < m.avg_to_par ? h : m), holes[0]),
  };
}

/** The field's bars and their labelled axis. ONE home: branch B and branch C both draw this. */
export const FieldHoleBars: React.FC<{ holes: CourseHole[] }> = ({ holes }) => {
  const sorted = [...holes].sort((a, b) => a.hole_no - b.hole_no);
  const n = sorted.length;
  const he = hardestEasiest(sorted);
  const maxField = Math.max(0.01, ...sorted.map((h) => Math.max(0, h.avg_to_par)));
  const cols = { gridTemplateColumns: `repeat(${n}, minmax(0,1fr))` };
  const tone = (h: CourseHole) => (h.hole_no === he?.hardest.hole_no ? A.RED : h.hole_no === he?.easiest.hole_no ? A.GREEN : undefined);
  const labelled = new Set([1, 9, n, he?.hardest.hole_no, he?.easiest.hole_no]);
  return (
    <>
      <div className="cp86-chart" aria-hidden="true" style={{ ...cols, height: CHART_HEIGHT }}>
        {sorted.map((h) => (
          <span key={h.hole_no} data-field-bar={tone(h) === A.RED ? 'hardest' : tone(h) === A.GREEN ? 'easiest' : 'other'}
            style={{ height: `${Math.max(4, (Math.max(0, h.avg_to_par) / maxField) * 100)}%`, background: tone(h) ?? 'rgba(248,250,252,.22)' }} />
        ))}
      </div>
      <div className="cp86-axis" style={cols}>
        {sorted.map((h) => (
          <span key={h.hole_no} style={tone(h) ? { color: tone(h) } : undefined}>{labelled.has(h.hole_no) ? h.hole_no : ''}</span>
        ))}
      </div>
    </>
  );
};

/** YOU_TAB_SPARSE_1 N2: the field's chart names the course, never the reader. */
export const FieldShotsSection: React.FC<{ holes: CourseHole[]; totalRounds: number; courseName: string; withFacts?: boolean; courseId?: string }> = ({
  holes,
  totalRounds,
  courseName,
  withFacts = false,
  courseId,
}) => {
  const { t } = useTranslation('courses');
  const [allOpen, setAllOpen] = React.useState(false);
  return (
    <Sec89
      kicker={t('courseDetail.youTab.connect.fieldShotsKicker')}
      title={t('courseDetail.youTab.connect.fieldShotsHeading', { courseName: courseTitleName(courseName) ?? t('courseDetail.thisCourseMid') })}
      testId="you-field-shots"
    >
      <Lede89>{t('courseDetail.youTab.connect.fieldChartLede', { courseName, count: totalRounds, rounds: formatNumber(totalRounds) })}</Lede89>
      <Card89><FieldHoleBars holes={holes} /></Card89>
      {withFacts ? <FieldHoleFacts holes={holes} /> : null}
      {courseId ? (
        <>
          <Link89
            label={t('courseDetail.plays.allHoles', { count: holes.length, holes: formatNumber(holes.length) }).replace(/\s*\u203a$/, '')}
            onPress={() => setAllOpen(true)}
          />
          <AllHolesSheet open={allOpen} onClose={() => setAllOpen(false)} courseId={courseId} courseName={courseName} />
        </>
      ) : null}
    </Sec89>
  );
};

/**
 * Brief 89 §4.3 — eighteen empty pips (none can be lit: no connection), then
 * the 1 · 9 · 18 ends row and the caption. `waiting` is kept for callers.
 */
export const EmptyBirdiesSection: React.FC<{ waiting?: boolean }> = () => {
  const { t } = useTranslation('courses');
  return (
    <Sec89 kicker={t('courseDetail.youTab.sections.birdiesHere')} title={t('courseDetail.youTab.birdiesWaiting.title')} testId="you-birdies">
      <Card89>
        <div className="yt89-pips yt89-wait" aria-hidden="true" style={{ gridTemplateColumns: 'repeat(18, minmax(0,1fr))', marginTop: 0 }}>
          {Array.from({ length: 18 }, (_, i) => <i key={i} />)}
        </div>
        <div className="cp83-ends" style={{ marginTop: 10 }}><span>1</span><span>9</span><span>18</span></div>
      </Card89>
      <Said89>{t('courseDetail.youTab.connect.birdiesCaption')}</Said89>
    </Sec89>
  );
};

/**
 * YOU_TAB_STATE_2 Z4 — three course facts under the field chart, from the SAME
 * hole analysis the chart draws. Hardest / easiest are the highest / lowest
 * avg_to_par; their values take the chart's red and green.
 */
export const FieldHoleFacts: React.FC<{ holes: CourseHole[] }> = ({ holes }) => {
  const { t } = useTranslation('courses');
  const he = hardestEasiest(holes);
  if (!he) return null;
  return (
    <Tiles89
      items={[
        { value: String(he.hardest.hole_no), label: t('courseDetail.youTab.holeFacts.hardest'), color: A.RED },
        { value: String(he.easiest.hole_no), label: t('courseDetail.youTab.holeFacts.letOff'), color: A.GREEN },
        { value: signed1(he.hardest.avg_to_par), label: t('courseDetail.youTab.holeFacts.costs', { ordinal: ordinal(he.hardest.hole_no) }) },
      ]}
    />
  );
};

/**
 * YOU_TAB_STATE_2 Z2/Z3, Brief 89 §4.1 — branch B with tracked rounds: the
 * field's verdict. Inclusive over-par figure (nobody to exclude). Below five
 * rounds it is not yet "the field": title and caption name the rounds.
 */
export const FieldVerdictSection: React.FC<{ overPar: number; rounds: number; courseName: string }> = ({ overPar, rounds, courseName }) => {
  const { t } = useTranslation('courses');
  const shots = (Math.round(overPar * 10) / 10).toFixed(1);
  const form = fieldVerdictForm(rounds);
  const title = form === 'field'
    ? t('courseDetail.youTab.fieldVerdict.title', { shots })
    : form === 'few'
      ? t('courseDetail.youTab.fieldVerdict.titleFew', { shots, rounds: formatNumber(rounds) })
      : t('courseDetail.youTab.fieldVerdict.titleOne', { shots });
  const subject = form === 'field'
    ? t('courseDetail.youTab.fieldVerdict.saidField', { courseName })
    : form === 'few'
      ? t('courseDetail.youTab.fieldVerdict.saidFieldFew', { courseName, rounds: formatNumber(rounds) })
      : t('courseDetail.youTab.fieldVerdict.saidFieldOne', { courseName });
  return (
    <Sec89 kicker={t('courseDetail.youTab.fieldVerdict.kicker')} title={title} testId="you-field-verdict">
      <Card89>
        <Big89
          value={signed1(overPar)}
          line1={form === 'one' ? t('courseDetail.youTab.fieldVerdict.overOne') : t('courseDetail.youTab.fieldVerdict.over')}
          line2={t('courseDetail.youTab.fieldVerdict.across', { count: rounds, rounds: formatNumber(rounds) })}
        />
      </Card89>
      <Said89>
        {t('courseDetail.youTab.fieldVerdict.saidPre')}
        <b>{subject}</b>
        {t('courseDetail.youTab.fieldVerdict.saidMid')}
        <b>{t('courseDetail.youTab.fieldVerdict.saidLine')}</b>
        {t('courseDetail.youTab.fieldVerdict.saidPost')}
      </Said89>
    </Sec89>
  );
};

