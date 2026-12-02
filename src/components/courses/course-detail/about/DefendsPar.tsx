/**
 * BRIEF_COURSE_TAB_1A Phase 2 — HOW IT DEFENDS PAR.
 *
 * ONE source: get_course_hole_analysis. F1: the lede states total_rounds
 * (rounds logged with hole-by-hole detail), never rounds_tracked; with
 * total_rounds 0 or no holes the whole section is absent, with no fallback.
 * Brief 86: one-line lede, chart card with a key, Front/Back/Toughest run
 * tiles, plain caption, by-par card and a white All 18 holes link.
 * The red/green bars and the observation read
 * deriveCourseVerdict, the same computation as the verdict's fact tiles.
 * D4: no cross-course par-type comparison exists, so none is drawn.
 * Replaces HowItPlays on this tab (HowItPlays.tsx is left on disk).
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { formatNumber } from '@/i18n/format';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { A, RAMP_TOPAR } from '@/features/courses/components/holes/analytical/tokens';
import { useCourseHoleAnalysis } from '@/hooks/gam/useCourseHoleAnalysis';
import { Head86, Section86 } from './lower86Bits';
import { signedFig, toughestRun } from './lower86Rules';
import AllHolesSheet from './AllHolesSheet';
import { deriveCourseVerdict, sharePct, signed } from './courseVerdict';

/** Brief 86 A2 — chart colours: hardest red, easiest green, others neutral. */
export const DEFENDS86 = { HARD: A.RED, EASY: A.GREEN, NEUTRAL: 'rgba(248,250,252,0.22)', INK: '#F8FAFC' } as const;

/* PTR1.1 — the par-type rows share ONE FIXED scale, −0.20 to +1.20 shots over
   par. It is a constant, never derived from the data: a dot in the same place
   means the same thing on every course, which the old normalise-to-maximum
   bars could never claim. Out-of-range values clamp the DOT to the track end;
   the printed figure always shows the true value. */
export const PAR_SCALE_MIN = -0.2;
export const PAR_SCALE_MAX = 1.2;

/* PTR1.5 (corrected) — the minimum lead before the block may call one par
   type the hardest and paint it red. It governs TWO FIELD AVERAGES being
   close to each other. It deliberately does NOT share LEVEL_EDGE from
   youDerivations (a player's edge against the field on one hole) even though
   both are 0.05 today: tuning the You tab's edge chart must never change when
   the Course tab claims a hardest par type. */
export const HARDEST_MIN_GAP = 0.05;

export interface ParTypeRowInput {
  par: number;
  holes: number;
  perHole: number;
}

/** PTR1.1/PTR1.3 — clamped 0–100 position of a value on the fixed scale. */
export const parTypeTrackPct = (value: number): number =>
  Math.min(100, Math.max(0, ((value - PAR_SCALE_MIN) / (PAR_SCALE_MAX - PAR_SCALE_MIN)) * 100));

/** The level tick's position: where zero sits on the fixed scale. */
export const LEVEL_TICK_PCT = parTypeTrackPct(0);

/** PTR1.4 — hardest first; an exact tie goes to the type with more holes,
 *  then to the lower par number. */
export function orderParTypes(rows: ParTypeRowInput[]): ParTypeRowInput[] {
  return [...rows].sort((a, b) => b.perHole - a.perHole || b.holes - a.holes || a.par - b.par);
}

/** PTR1.5 — the par type that may take red, or null when the leader's gap
 *  over the second is under HARDEST_MIN_GAP (a near-tie claims no hardest). */
export function hardestParType(ordered: ParTypeRowInput[]): ParTypeRowInput | null {
  const [top, second] = ordered;
  if (!top) return null;
  if (second && top.perHole - second.perHole < HARDEST_MIN_GAP) return null;
  return top;
}

const DefendsPar: React.FC<{ courseId: string; courseName?: string | null }> = ({ courseId, courseName }) => {
  const { t } = useTranslation('courses');
  const [searchParams, setSearchParams] = useSearchParams();
  const { data } = useCourseHoleAnalysis(courseId);
  const sample = Number(data?.total_rounds ?? 0);
  const v = React.useMemo(() => (sample > 0 ? deriveCourseVerdict(data?.holes) : null), [data?.holes, sample]);
  const open = searchParams.get('sheet') === 'holes';

  const setSheet = (on: boolean) => {
    const next = new URLSearchParams(searchParams);
    if (on) next.set('sheet', 'holes');
    else next.delete('sheet');
    setSearchParams(next, { replace: true });
  };

  if (!v) return null;

  const max = Math.max(0.01, ...v.holes.map((h) => Math.max(0, h.avg_to_par)));
  const parRows = orderParTypes(v.parTypes);
  const hardestPar = hardestParType(parRows)?.par ?? null;
  const labelled = new Set([v.holes[0].hole_no, 9, v.easiest.hole_no, v.hardest.hole_no]);
  const run = toughestRun(v.holes);
  const tone = (n: number) =>
    n === v.hardest.hole_no ? DEFENDS86.HARD : n === v.easiest.hole_no ? DEFENDS86.EASY : null;

  let nineLine: React.ReactNode = null;
  if (v.front != null && v.back != null) {
    const d = v.back - v.front;
    const hardestClause =
      v.hardest.hole_no === v.holes[v.holes.length - 1].hole_no
        ? t('courseDetail.defends.lastHardest', { hole: v.hardest.hole_no })
        : t('courseDetail.defends.hardest', { hole: v.hardest.hole_no });
    nineLine =
      Math.abs(d) < 0.05 ? (
        <>
          {t('courseDetail.defends.ninesLevel')}
          <b>{hardestClause}</b>.
        </>
      ) : (
        <>
          {t(d > 0 ? 'courseDetail.defends.backCosts' : 'courseDetail.defends.frontCosts')}
          <b>{t('courseDetail.defends.shotsMore', { shots: Math.abs(d).toFixed(1) })}</b>
          {t(d > 0 ? 'courseDetail.defends.thanFront' : 'courseDetail.defends.thanBack')}
          <b>{hardestClause}</b>.
        </>
      );
  }

  const o = v.outcomes;
  const bands = o
    ? [
        { key: 'birdie', n: o.birdie, color: RAMP_TOPAR.birdie, label: t('holes.preview.legendBirdie') },
        { key: 'par', n: o.par, color: RAMP_TOPAR.par, label: t('holes.preview.legendPar') },
        { key: 'bogey', n: o.bogey, color: RAMP_TOPAR.bogey, label: t('holes.preview.legendBogey') },
        { key: 'double', n: o.double, color: RAMP_TOPAR.double, label: t('holes.preview.legendDouble') },
      ]
    : [];

  const tiles: { key: string; v: string; l: string; sub: string | null }[] = [
    ...(v.front != null && v.back != null
      ? [
          { key: 'front', v: signed(v.front), l: t('courseDetail.defends.front'), sub: null },
          { key: 'back', v: signed(v.back), l: t('courseDetail.defends.back'), sub: null },
        ]
      : []),
    /* Brief 87 S9 — a 9-hole course: the nine's total to par, no front/back. */
    ...(v.holes.length === 9 && (v.front == null || v.back == null)
      ? [{ key: 'nine', v: signed(v.holes.reduce((n, h) => n + h.avg_to_par, 0)), l: t('courseDetail.defends.nineHoles', { defaultValue: 'Nine holes' }), sub: null }]
      : []),
    ...(run
      ? [{
          key: 'run',
          v: `${run.from}\u2013${run.to}`,
          l: t('courseDetail.defends.toughestRun', { defaultValue: 'Toughest run' }),
          sub: t('courseDetail.defends.runSub', { sum: signedFig(run.sum, 2), defaultValue: `${signedFig(run.sum, 2)} over 3` }),
        }]
      : []),
  ];
  const cols = `repeat(${v.holes.length}, minmax(0, 1fr))`;
  const ledeFallback = `The field's average over par on each hole, from ${formatNumber(sample)} ${sample === 1 ? 'round' : 'rounds'} with hole-by-hole detail.`;

  return (
    <Section86 testId="defends">
      <Head86 kicker={t('courseDetail.defends.kicker')} title={t('courseDetail.defends.title')} />
      <p className="cp86-lede" data-defends-lede>
        {t('courseDetail.defends.lede86', { count: sample, rounds: formatNumber(sample), defaultValue: ledeFallback })}
      </p>

      <div className="cp86-card" data-defends-chart>
        <div className="cp86-chart" style={{ gridTemplateColumns: cols }} aria-hidden="true">
          {v.holes.map((h) => (
            <span
              key={h.hole_no}
              data-testid={`defends-bar-${h.hole_no}`}
              style={{
                height: `${Math.max(2, (Math.max(0, h.avg_to_par) / max) * 100)}%`,
                background: tone(h.hole_no) ?? DEFENDS86.NEUTRAL,
              }}
            />
          ))}
        </div>
        <div className="cp86-axis" style={{ gridTemplateColumns: cols }} aria-hidden="true">
          {v.holes.map((h) => {
            const hi = tone(h.hole_no);
            return (
              <span key={h.hole_no} data-defends-axis={h.hole_no} style={hi ? { color: hi } : undefined}>
                {labelled.has(h.hole_no) ? h.hole_no : ''}
              </span>
            );
          })}
        </div>
        <div className="cp86-key" data-defends-key>
          <span><i style={{ background: DEFENDS86.HARD }} />{t('courseDetail.defends.keyHardest', { defaultValue: 'Hardest' })}</span>
          <span><i style={{ background: DEFENDS86.EASY }} />{t('courseDetail.defends.keyEasiest', { defaultValue: 'Easiest' })}</span>
        </div>
      </div>

      {tiles.length > 0 ? (
        <div className="cp86-tiles" data-defends-tiles style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}>
          {tiles.map((c) => (
            <div key={c.key} className="cp86-tile" data-defends-tile={c.key}>
              <b>{c.v}</b>
              <span>{c.l}</span>
              <small>{c.sub ?? '\u00A0'}</small>
            </div>
          ))}
        </div>
      ) : null}
      {nineLine ? <p className="cp86-said" data-defends-said>{nineLine}</p> : null}

      <div className="cp86-card" data-defends-par>
        <div className="cp86-label">{t('courseDetail.defends.parScaleLabel')}</div>
        {parRows.map((p) => {
          const hard = p.par === hardestPar;
          const ink = hard ? DEFENDS86.HARD : DEFENDS86.INK;
          return (
            <div key={p.par} className="cp86-pr" data-testid={`par-type-row-${p.par}`}>
              <div className="cp86-pl">
                <b>{t('courseDetail.verdict.parType', { par: p.par })}</b>
                <span>{t('courseDetail.defends.parHoles', { count: p.holes, holes: formatNumber(p.holes) })}</span>
              </div>
              <div className="cp86-pt">
                <i className="cp86-z" aria-hidden="true" style={{ left: `${LEVEL_TICK_PCT}%` }} />
                <em data-testid={`par-type-dot-${p.par}`} style={{ left: `${parTypeTrackPct(p.perHole)}%`, background: ink }} />
              </div>
              <div className="cp86-pv" data-testid={`par-type-figure-${p.par}`} style={{ color: ink }}>
                {signedFig(p.perHole, 2)}
              </div>
            </div>
          );
        })}
        <div className="cp86-pax" aria-hidden="true">
          <span />
          <div>
            <span>{signedFig(PAR_SCALE_MIN, 2)}</span>
            <span>{t('courseDetail.defends.parScaleLevel')}</span>
            <span>{signedFig(PAR_SCALE_MAX, 2)}</span>
          </div>
          <span />
        </div>

        {o ? (
          <>
            <div className="cp86-dist" aria-hidden="true">
              {bands.map((b) => (
                <i key={b.key} style={{ display: 'block', width: `${(b.n / o.total) * 100}%`, background: b.color }} />
              ))}
            </div>
            <div className="cp86-dl">
              {bands.map((b) => (
                <div key={b.key}>
                  <b style={{ color: b.key === 'par' ? DEFENDS86.INK : b.color }}>{sharePct(b.n, o.total)}%</b>
                  <span>{b.label}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>

      <button
        type="button"
        className="cp86-link"
        data-defends-all
        onClick={() => {
          analyticsEvents.track('course_all_18_holes', { course_id: courseId, holes: v.holes.length });
          setSheet(true);
        }}
      >
        {t('courseDetail.plays.allHoles', { count: v.holes.length, holes: formatNumber(v.holes.length) })} ›
      </button>
      <AllHolesSheet open={open} onClose={() => setSheet(false)} courseId={courseId} courseName={courseName ?? ''} />
    </Section86>
  );
};

export default DefendsPar;
