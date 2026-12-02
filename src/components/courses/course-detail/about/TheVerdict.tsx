/**
 * BRIEF_COURSE_TAB_1A Phase 1 — THE VERDICT, the first section under the tabs.
 *
 * Figure and caption: get_course_stats_detail.avg_over_par over rounds_tracked
 * (every member, all time, 18 holes — D1). Placing bar: harder_than_pct, which
 * is NOT regional (D2) — never print a geography beside it.
 * Fact tiles and observation: deriveCourseVerdict over get_course_hole_analysis
 * ONLY (F2/F3); hardest_hole_* from the stats RPC is never read here.
 * Nothing here is about the viewer (V1): no viewer columns, no viewer RPCs.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { useCourseStatsDetail } from '@/hooks/feed/useCourseStatsDetail';
import { useCourseHoleAnalysis } from '@/hooks/gam/useCourseHoleAnalysis';
import { deriveCourseVerdict, shotsInWords, signed } from './courseVerdict';
import '@/styles/tour-overview-hybrid.css';
import './verdict83.css';
import { courseTitleName } from '@/features/courses/_shared/courseLabel';

/** VERDICT_COPY_1 VC4: at or above this percentile the right end claims "Harder than". */
export const VERDICT_HARDER_CLAIM_MIN = 80;
/** VERDICT_COPY_1 VC4: at or below this percentile the left end claims "Easier than". */
export const VERDICT_EASIER_CLAIM_MAX = 20;

const TheVerdict: React.FC<{ courseId: string; courseName: string }> = ({ courseId, courseName }) => {
  const { t } = useTranslation('courses');
  const { data: stats } = useCourseStatsDetail(courseId, true);
  const { data: analysis } = useCourseHoleAnalysis(courseId);

  const avg = stats?.avg_over_par;
  const rounds = Number(stats?.rounds_tracked ?? 0);
  const verdict = React.useMemo(
    () => (analysis && Number(analysis.total_rounds ?? 0) > 0 ? deriveCourseVerdict(analysis.holes) : null),
    [analysis],
  );
  if (avg == null || !Number.isFinite(avg) || rounds <= 0) return null;

  const r = Math.round(avg);
  const shortTitleName = courseTitleName(courseName);
  const title =
    r >= 1
      ? t('courseDetail.verdict.titleOver', { count: r, words: shotsInWords(r), courseName: shortTitleName ?? t('courseDetail.thisCourse') })
      : r <= -1
        ? t('courseDetail.verdict.titleUnder', { courseName: shortTitleName ?? t('courseDetail.thisCourseMid') })
        : t('courseDetail.verdict.titleLevel', { courseName: shortTitleName ?? t('courseDetail.thisCourse') });

  const harder = stats?.harder_than_pct;
  const pct = harder != null && Number.isFinite(harder) ? Math.max(0, Math.min(100, harder)) : null;
  const parLabel = (p: number) => t('courseDetail.verdict.parType', { par: p });

  const rp = pct != null ? Math.round(pct) : null;
  const claim = rp == null ? null
    : rp >= VERDICT_HARDER_CLAIM_MIN ? { before: t('courseDetail.verdict.claimHarderBefore', { defaultValue: 'Harder than ' }), fig: `${rp}%`, side: 'harder' as const }
    : rp <= VERDICT_EASIER_CLAIM_MAX ? { before: t('courseDetail.verdict.claimEasierBefore', { defaultValue: 'Easier than ' }), fig: `${100 - rp}%`, side: 'easier' as const }
    : null;

  return (
    <section className="cp83" data-verdict-section>
      <div className="cp83-head">
        <span className="ov48-kicker">{t('courseDetail.verdict.kicker')}</span>
        <h2 className="cp83-title">{title}</h2>
      </div>
      <div className="cp83-card" data-verdict-card>
        <div className="cp83-big">
          <b>{signed(avg)}</b>
          <div>
            <span>{t('courseDetail.verdict.overPar')}</span>
            <small>{t('courseDetail.verdict.roundsCount', { count: rounds, rounds: formatNumber(rounds), defaultValue: `${formatNumber(rounds)} rounds` })}</small>
            <small>{t('courseDetail.verdict.everyHandicap', { defaultValue: 'every handicap' })}</small>
          </div>
        </div>
        {pct != null ? (
          <div className="cp83-scale" data-testid="verdict-placing">
            <div className="cp83-track" aria-hidden="true">
              <i data-verdict-fill style={{ width: `${pct}%` }} />
              <em data-verdict-marker style={{ left: `${pct}%` }} />
            </div>
            <div className="cp83-ends">
              <span>{t('courseDetail.verdict.easiest')}</span>
              <span>{t('courseDetail.verdict.hardest')}</span>
            </div>
            {claim ? (
              <p className="cp83-claim" data-verdict-claim={claim.side}>
                {claim.before}<b>{claim.fig}</b>{t('courseDetail.verdict.claimAfter', { defaultValue: ' of courses on clbhouz' })}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {verdict ? (
        <>
          <div className="ov48-tiles cp83-tiles" data-verdict-tiles style={{ gridTemplateColumns: `repeat(${verdict.defender ? 3 : 2},minmax(0,1fr))` }}>
            <div className="ov48-tile" data-verdict-tile="hardest">
              <b>{verdict.hardest.hole_no}</b>
              <span className="ov48-tile-label">{t('courseDetail.verdict.hardestHole')}</span>
              <small>{verdictAvgSub(verdict.hardest.avg_to_par)}</small>
            </div>
            <div className="ov48-tile" data-verdict-tile="easiest">
              <b>{verdict.easiest.hole_no}</b>
              <span className="ov48-tile-label">{t('courseDetail.verdict.letOff')}</span>
              <small>{verdictAvgSub(verdict.easiest.avg_to_par)}</small>
            </div>
            {verdict.defender ? (
              <div className="ov48-tile" data-verdict-tile="defender">
                <b>{parLabel(verdict.defender.par)}</b>
                <span className="ov48-tile-label">{t('courseDetail.verdict.defendsShort', { defaultValue: 'Defends it' })}</span>
                <small>{verdictHoleSub(verdict.defender.perHole)}</small>
              </div>
            ) : null}
          </div>
          <p className="cp83-said" data-verdict-summary>
            <b>{t('courseDetail.verdict.saidHardest', { hole: verdict.hardest.hole_no })}</b>
            {verdict.defender ? (
              <>
                {t('courseDetail.verdict.saidJoin')}
                <b>{t('courseDetail.verdict.saidDefender', { par: verdict.defender.par })}</b>
                {t('courseDetail.verdict.saidEnd')}
              </>
            ) : (
              t('courseDetail.verdict.saidEndOnly')
            )}
          </p>
        </>
      ) : null}
    </section>
  );
};

/** Brief 83 §3: tile sub-lines, sign plus two decimals, true minus. */
export const verdictAvgSub = (v: number) => `${signed(v, 2)} avg`;
export const verdictHoleSub = (v: number) => `${signed(v, 2)} a hole`;

export default TheVerdict;
