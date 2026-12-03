/**
 * BRIEF_YOU_TAB_BRANCH_C_SCOUTING_REPORT §5, restyled by Brief 89 §3.2 —
 * "Where it is won and lost". The field's bars (FieldHoleBars, one home) and
 * the three costliest holes that clear a plays floor. The right figure is ink.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import { formatNumber } from '@/i18n/format';
import { FieldHoleBars } from './NotConnectedInvitation';
import type { FieldSample } from '@/lib/courseYou/youDerivations';
import { Card89, Lede89, Link89, Sec89 } from './you89Bits';

interface Props {
  holes: CourseHole[];
  totalRounds: number;
  /**
   * YOU_TAB_NO_GATE_1 U2/U5 — which noun the hole rows get and how precise
   * the figures may be. Below five rounds the noun names the rounds and
   * figures render to ONE decimal; at five or more, "the field" and two.
   */
  sample: FieldSample;
  onAllHoles: () => void;
}

const WonAndLostSection: React.FC<Props> = ({ holes, totalRounds, sample, onAllHoles }) => {
  const { t } = useTranslation('courses');
  const floor = Math.max(5, totalRounds * 0.25);
  const ranked = holes
    .filter((h) => h.rounds >= floor)
    .sort((a, b) => b.avg_to_par - a.avg_to_par)
    .slice(0, 3);
  const rows = ranked.length >= 3 ? ranked : [];
  /* U5 — precision must not outrun the sample. */
  const dp = sample === 'field' ? 2 : 1;
  const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '\u2212' : ''}${Math.abs(v).toFixed(dp)}`;
  const rounds = formatNumber(totalRounds);

  return (
    <Sec89 kicker={t('courseDetail.youTab.wonAndLost.kicker')} title={t('courseDetail.youTab.wonAndLost.title')} testId="you-won-lost">
      <Lede89>
        {sample === 'field'
          ? t('courseDetail.youTab.connect.fieldChartLede', { count: totalRounds, rounds })
          : sample === 'one'
            ? t('courseDetail.youTab.wonAndLost.ledeOne')
            : t('courseDetail.youTab.wonAndLost.ledeFew', { count: totalRounds, rounds })}
      </Lede89>
      <Card89><FieldHoleBars holes={holes} /></Card89>
      {rows.length > 0 ? (
        <div className="cp86-rbk">
          {rows.map((h) => {
            const shots = Math.max(0, h.avg_to_par).toFixed(dp);
            const subKey =
              sample === 'one'
                ? h.yards != null ? 'holeSubOne' : 'holeSubOneNoYards'
                : sample === 'few'
                  ? h.yards != null ? 'holeSubFew' : 'holeSubFewNoYards'
                  : h.yards != null ? 'holeSub' : 'holeSubNoYards';
            return (
              <div key={h.hole_no} className="yt89-li" data-won-lost-hole={h.hole_no}>
                <span className="yt89-num">{h.hole_no}</span>
                <div>
                  <div className="yt89-nm">
                    {h.stroke_index != null
                      ? t('courseDetail.youTab.wonAndLost.holeTitle', { par: h.par, si: h.stroke_index })
                      : t('courseDetail.youTab.wonAndLost.holeTitleNoIndex', { par: h.par })}
                  </div>
                  <div className="yt89-sub">
                    {t(`courseDetail.youTab.wonAndLost.${subKey}`, {
                      yards: h.yards != null ? formatNumber(h.yards) : undefined,
                      shots,
                      count: totalRounds,
                      rounds,
                    })}
                  </div>
                </div>
                <span className="yt89-v17">{signed(h.avg_to_par)}</span>
              </div>
            );
          })}
        </div>
      ) : null}
      <Link89 label={t('courseDetail.youTab.wonAndLost.allHoles')} onPress={onAllHoles} />
    </Sec89>
  );
};

export default WonAndLostSection;
