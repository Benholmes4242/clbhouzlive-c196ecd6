/**
 * Brief 105 §2 — The year / The years. Plain SVG (no chart library). Future
 * months are 3px stubs, never zero; the average line breaks across columns
 * with no full-18 score and a lower average plots lower. No amber.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import type { ProfileRound } from '../useProfileRounds';
import { monthHighlights, monthStats, yearStats } from '../roundsDerivations';
import { SR_ONLY, TAB, fmt1 } from './roundsTokens';
import { yearNoteMissing, yearsChartTitle, type Period, type Voice } from '../roundsTab101Rules';

interface Props { rounds: ProfileRound[]; period: Period; today: Date; voice: Voice }

const INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const W = 329; const BASE = 82; const BAR_TOP = 8; const LINE_TOP = 10; const LINE_BOTTOM = 60;
const BAR = 'rgba(248,250,252,.2)'; const STUB = 'rgba(255,255,255,.08)'; const BASELINE = 'rgba(255,255,255,.14)';
const INK = '#F8FAFC'; const LABEL = 'rgba(248,250,252,.45)'; const AXIS = 'rgba(248,250,252,.35)';

const YearSection: React.FC<Props> = ({ rounds, period, today, voice }) => {
  const { t } = useTranslation('common');
  const all = period === 'all';
  const ys = yearStats(rounds);
  const years = [...ys.keys()].sort((a, b) => a - b);
  const year = all ? today.getFullYear() : period;
  const ms = monthStats(rounds, year as number);
  const cols = all ? years.map((y) => ({ label: String(y), ...ys.get(y)!, future: false }))
    : ms.map((m, i) => ({ label: INITIALS[i], ...m, future: today.getFullYear() === year && i > today.getMonth() }));
  const n = cols.length; const GAP = all ? 14 : 5; const BW = (W - GAP * (n - 1)) / n;
  const x0 = (i: number) => i * (BW + GAP); const cx = (i: number) => x0(i) + BW / 2;
  const maxN = Math.max(0, ...cols.map((c) => c.rounds));
  const avgs = cols.map((c) => c.avg).filter((a): a is number => a != null);
  const lo = avgs.length ? Math.min(...avgs) : 0; const hi = avgs.length ? Math.max(...avgs) : 0;
  const y = (a: number) => (hi === lo ? (LINE_TOP + LINE_BOTTOM) / 2 : LINE_TOP + ((hi - a) / (hi - lo)) * (LINE_BOTTOM - LINE_TOP));
  const segments: string[] = []; let cur: string[] = [];
  cols.forEach((c, i) => {
    if (c.avg == null) { if (cur.length) segments.push(cur.join(' ')); cur = []; }
    else cur.push(`${cur.length ? 'L' : 'M'}${cx(i).toFixed(2)},${y(c.avg).toFixed(2)}`);
  });
  if (cur.length) segments.push(cur.join(' '));
  const hl = all ? null : monthHighlights(rounds, year as number);
  const voiceKey = voice.own ? 'Own' : voice.name ? 'Friend' : 'Other';
  const title = all ? yearsChartTitle(rounds)
    : hl ? t(`profile.rounds.yearHighlights${voiceKey}`, { name: voice.name, busiest: MONTHS[hl.busiest], best: MONTHS[hl.best] }) : null;

  return (
    <section data-pr101-year style={{ marginTop: 34 }}>
      <Head86 kicker={all ? 'The years' : 'The year'} title={title ?? ''} />
      <div className="pr101-panel">
        <svg viewBox="0 0 353 112" width="100%" height={112} style={{ display: 'block' }} aria-hidden>
          <line x1={0} x2={W} y1={BASE + 0.5} y2={BASE + 0.5} stroke={BASELINE} strokeWidth={1} />
          {cols.map((c, i) => {
            if (c.future) return <rect key={i} x={x0(i)} y={BASE - 3} width={BW} height={3} rx={1} fill={STUB} />;
            if (!c.rounds || !maxN) return null;
            const h = (c.rounds / maxN) * (BASE - BAR_TOP);
            return <rect key={i} data-pr101-bar x={x0(i)} y={BASE - h} width={BW} height={h} rx={3} fill={BAR} />;
          })}
          {segments.map((d, k) => <path key={k} d={d} fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />)}
          {cols.map((c, i) => (c.avg != null ? <circle key={i} cx={cx(i)} cy={y(c.avg)} r={2.2} fill={INK} /> : null))}
          {avgs.length ? <>
            <text x={353} y={LINE_TOP + 3} textAnchor="end" fontSize={8.5} fontWeight={700} fill={LABEL} style={TAB}>{fmt1(hi)}</text>
            {hi !== lo ? <text x={353} y={LINE_BOTTOM + 3} textAnchor="end" fontSize={8.5} fontWeight={700} fill={LABEL} style={TAB}>{fmt1(lo)}</text> : null}
          </> : null}
          {cols.map((c, i) => <text key={i} x={cx(i)} y={104} textAnchor="middle" fontSize={8.5} fontWeight={700} letterSpacing="0.06em" fill={AXIS}>{c.label}</text>)}
        </svg>
      </div>
      {!all ? (
        <ul style={SR_ONLY}>
          {ms.map((m, i) => (m.rounds > 0 ? (
            <li key={i}>
              {`${MONTHS[i]} ${year}: ${m.rounds} ${m.rounds === 1 ? 'round' : 'rounds'} played`}
              {m.avg != null ? `, scoring average ${fmt1(m.avg)} over ${m.scoringRounds} full ${m.scoringRounds === 1 ? 'round' : 'rounds'}` : ''}
            </li>
          ) : null))}
        </ul>
      ) : null}
      <div className="pr101-legend" aria-hidden><span><i />Rounds</span><span><i className="pr101-line" />Scoring average</span></div>
      {!all && !hl ? <p className="pr101-note" data-pr101-year-note>{yearNoteMissing(voice.own)}</p> : null}
    </section>
  );
};

export default YearSection;
