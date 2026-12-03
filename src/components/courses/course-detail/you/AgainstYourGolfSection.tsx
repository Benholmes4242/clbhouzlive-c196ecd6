/**
 * BRIEF_YOU_TAB_BRANCH_C_SCOUTING_REPORT §6, restyled by Brief 89 §3.3 —
 * "Against the golf you play". Both percentages are derived by CourseYouTab
 * and passed in. The title is againstTitle (±5 points); "You, so far" is the
 * member's amber, set against "Here".
 */
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { formatNumber } from '@/i18n/format';
import { Card89, Ladder89, Said89, Sec89 } from './you89Bits';
import { againstTitle, ladderWidth } from './you89Rules';

interface Props {
  /** The field's par-or-better rate here; null only without any hole analysis. */
  fieldParOrBetterPct: number | null;
  yourParOrBetterPct: number;
  courseCount: number;
  harderThanPct: number | null;
}

const AgainstYourGolfSection: React.FC<Props> = ({ fieldParOrBetterPct, yourParOrBetterPct, courseCount, harderThanPct }) => {
  const { t } = useTranslation(['courses', 'common']);
  const values = [fieldParOrBetterPct ?? 0, yourParOrBetterPct];
  const title = fieldParOrBetterPct != null ? againstTitle(fieldParOrBetterPct, yourParOrBetterPct) : 'titleSame';
  return (
    <Sec89 kicker={t('courseDetail.youTab.againstYourGolf.kicker')} title={t(`courseDetail.youTab.againstYourGolf.${title}`)} testId="you-against">
      <Card89>
        <Ladder89 rows={[
          ...(fieldParOrBetterPct != null
            ? [{ key: 'here', label: t('courseDetail.youTab.againstYourGolf.here'), value: `${Math.round(fieldParOrBetterPct)}%`, width: ladderWidth(fieldParOrBetterPct, values), fill: 'rgba(248,250,252,.35)' }]
            : []),
          { key: 'you', label: t('courseDetail.youTab.againstYourGolf.you'), value: `${Math.round(yourParOrBetterPct)}%`, width: ladderWidth(yourParOrBetterPct, values), fill: A.AMBER, amber: A.AMBER },
        ]} />
        <div className="cp83-ends" style={{ marginTop: 12 }}>
          <span>{t('courseDetail.youTab.againstYourGolf.basis').replace(/\.$/, '')}</span>
          <span>{t('courseDetail.youTab.againstYourGolf.meta', { count: courseCount, courses: formatNumber(courseCount) })}</span>
        </div>
      </Card89>
      {harderThanPct != null ? (
        <Said89>
          <Trans t={t} i18nKey="courseDetail.youTab.againstYourGolf.harderThan" values={{ pct: Math.round(harderThanPct) }} components={{ b: <b /> }} />
        </Said89>
      ) : null}
    </Sec89>
  );
};

export default AgainstYourGolfSection;
