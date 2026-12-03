/**
 * BRIEF_YOU_TAB_1 P4.2, extended by Brief 89 §2.6 — Your form here. From
 * twenty scored rounds: the last twenty against the twenty before. From five:
 * every round, its average and the latest. Under five: absent (formState).
 * The sparkline's y-scale spans at least 14 strokes (sparkDomain) so a flat
 * run looks flat; a higher score sits lower. Points open RoundDetailSheet.
 */
import React from 'react';
import { formatDate } from '@/i18n/format';
import { LAST_N, mean, round1, type YouRoundInput } from '@/lib/courseYou/youDerivations';
import { Big89, Card89, Quiet89, Sec89 } from '../you89Bits';
import { formState, sparkDomain } from '../you89Rules';
import { words } from './manyBits';

interface Props {
  last: { avg: number; rounds: YouRoundInput[] } | null;
  previous: number | null;
  firstTwenty: number | null;
  /** Every scored round, newest first. */
  scored: YouRoundInput[];
  onOpenRound: (scoreId: string) => void;
}

const f1 = (v: number) => round1(v).toFixed(1);
const H = 84;

const halves = (v: number) => {
  const h = Math.round(Math.abs(v) * 2) / 2;
  const whole = Math.floor(h);
  return h % 1 ? `${whole === 0 ? 'half a' : `${words(whole)} and a half`}` : words(whole);
};

const dayMonth = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(d));

const Spark: React.FC<{ rounds: YouRoundInput[]; onOpen: (id: string) => void }> = ({ rounds, onOpen }) => {
  const values = rounds.map((r) => r.grossScore as number);
  const { lo, hi } = sparkDomain(values);
  const pad = 6;
  const y = (v: number) => pad + ((v - lo) / (hi - lo)) * (H - pad * 2);
  const x = (i: number) => (rounds.length === 1 ? 50 : (i / (rounds.length - 1)) * 100);
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  return (
    <div className="yt89-spark" data-yt89-spark>
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <polyline points={pts} fill="none" stroke="rgba(248,250,252,.75)" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {rounds.map((r, i) => (
        <button key={r.whsScoreId} type="button" className="yt89-pt" style={{ left: `${x(i)}%`, top: y(values[i]) }}
          aria-label={`${formatDate(r.playDate)}, ${r.grossScore}`} onClick={() => onOpen(r.whsScoreId)}>
          <i />
        </button>
      ))}
    </div>
  );
};

const FormLast20Section: React.FC<Props> = ({ last, previous, firstTwenty, scored, onOpenRound }) => {
  const state = formState(scored.length);
  if (state === 'none') return null;
  const twenty = state === 'twenty' && last != null;
  const drawn = [...(twenty ? last!.rounds : scored)].reverse();
  const values = drawn.map((r) => r.grossScore as number);
  const best = Math.min(...values);
  const worst = Math.max(...values);
  const flat = twenty && previous != null && Math.abs(last!.avg - previous) < 0.5;
  const belowFirst = twenty && firstTwenty != null && previous != null ? firstTwenty - (last!.avg + previous) / 2 : null;
  const latest = scored[0];
  return (
    <Sec89 kicker="Your form here" title={twenty ? `Last ${LAST_N} rounds` : `Your ${scored.length} rounds here`} testId="you-form">
      <Card89 className="yt89-card44">
        {twenty ? (
          <Big89 value={f1(last!.avg)} line1={`your last ${LAST_N} here`}
            line2={previous != null ? `the ${words(LAST_N)} before averaged ${f1(previous)}` : undefined} />
        ) : (
          <Big89 value={f1(mean(values) as number)} line1="your average here"
            line2={`latest ${latest.grossScore} \u00b7 ${dayMonth(latest.playDate)}`} />
        )}
        <Spark rounds={drawn} onOpen={onOpenRound} />
        <div className="yt89-bw"><span>Best {best}</span><span>Worst {worst}</span></div>
      </Card89>
      {flat ? (
        <p className="cp86-said">
          Flat across {words(LAST_N * 2)} rounds
          {belowFirst != null && belowFirst >= 0.5 ? `, and ${halves(belowFirst)} shots below your first ${words(LAST_N)}. You improved, then held it.` : '.'}
        </p>
      ) : null}
      <Quiet89>Tap a point for that round’s card.</Quiet89>
    </Sec89>
  );
};

export default FormLast20Section;
