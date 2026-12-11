/**
 * IndexGlance — the handicap index glance card (BRIEF_ISLANDS_NAV §3).
 *
 * Tapping the connected index cell in the right island opens this card
 * portalled to body; it no longer navigates. (The disconnected variant uses the same GlanceShell without loading WHS data.)
 *
 * DATA LOADS ONLY WHILE OPEN: HcpCell mounts this component only when the
 * glance is open, so useHandicapHistory / useLastRound / the last-five rounds run
 * exclusively for the glance's lifetime. No skeletons — each block appears
 * when its data settles.
 *
 * Position: 300 wide, top = right island bottom + 10px, right edge aligned to
 * the island's right edge. The island host is found via [data-island-right];
 * non-island hosts (AppHeader, NewsChromeBridge) fall back to the index
 * cell's own rect, so the glance works everywhere HcpCell renders.
 *
 * A11y: role dialog + aria-modal, focus moves to the card on open and back to
 * the index cell on close, and the rest of the app is hidden with hideOthers
 * (the ScorecardGlassOverlay pattern). The right island stays VISUALLY sharp
 * above the backdrop via z-index.
 */

import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlanceShell } from './GlanceShell';
import { useHandicapHistory, useLastRound } from '@/lib/whs/hooks';
import type { HcpMoveDetail } from './ChromeIsland';
import { IndexWindowChart } from '@/components/handicap/IndexWindowChart';
import { indexWindow, indexDirection, indexToneOf, windowSpanLabel } from '@/lib/whs/indexWindow';
import { useLastFiveChartRounds } from '@/lib/whs/lastFive';

const INK = '#F8FAFC';
const DIM = 'rgba(248,250,252,0.42)';
const MOVE_IMPROVING = '#34D77F';
const MOVE_DRIFTING = '#FF5A4E';
const NUM: React.CSSProperties = { fontVariantNumeric: 'tabular-nums' };

export interface IndexGlanceProps {
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  connectionId: string;
  /** Signed-in member: the shared last five dots on the chart. */
  userId?: string | null;
  currentIndex: number;
  move: HcpMoveDetail;
}

/** "▾ 0.2 this month" when the last move landed in the current calendar
 *  month, otherwise "▾ 0.2 on 12 Sep". Null when there is no move. */
export function glanceMoveText(move: HcpMoveDetail, now: Date = new Date()): string | null {
  if (move.direction === 'none' || move.size == null || move.movedAt == null) return null;
  const triangle = move.direction === 'improving' ? '▾' : '▴';
  const size = move.size.toFixed(1);
  const moved = new Date(move.movedAt);
  const sameMonth =
    moved.getFullYear() === now.getFullYear() && moved.getMonth() === now.getMonth();
  if (sameMonth) return `${triangle} ${size} this month`;
  const date = moved.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${triangle} ${size} on ${date}`;
}

/** BRIEF_ONE_INDEX_CHART: the headline reads the 90-day window's net, the same net that tones the chart. */
export function glanceNinetyDayText(net: number, span = '90 days'): { text: string; color: string } {
  const d = indexDirection(net);
  if (d === 'flat') return { text: `Level in ${span}`, color: 'rgba(248,250,252,0.62)' };
  return { text: `${d === 'down' ? '▼' : '▲'} ${Math.abs(net).toFixed(1)} in ${span}`, color: indexToneOf(net) };
}

/** adjusted_gross − course_par, written +1, E or −2. Null when either side is missing. */
export function formatVsPar(adjustedGross: number | null | undefined, coursePar: number | null | undefined): string | null {
  if (adjustedGross == null || coursePar == null) return null;
  const diff = adjustedGross - coursePar;
  if (diff === 0) return 'E';
  return diff > 0 ? `+${diff}` : `−${Math.abs(diff)}`;
}

export const IndexGlance: React.FC<IndexGlanceProps> = ({
  onClose,
  anchorRef,
  connectionId,
  userId = null,
  currentIndex,
  move,
}) => {
  const navigate = useNavigate();

  const { data: history } = useHandicapHistory(connectionId, 'all');
  const { data: lastRound } = useLastRound(connectionId);

  // BRIEF_ONE_INDEX_CHART: the shared 90-day window and the shared last five.
  const win90 = useMemo(() => indexWindow(history, 90), [history]);
  const chartPoints = useMemo(() => win90.pts.map((p) => ({ value: p.v, observed_at: new Date(p.ts).toISOString() })), [win90]);
  // Brief 153 ruling: full-history observations, never synthetic window edges,
  // own chart eligibility; older histories retain their flat 90-day window.
  const realObservations = useMemo(() => (history ?? []).filter(p =>
    Number.isFinite(new Date(p.observed_at).getTime()) &&
    Number.isFinite(p.handicap_index == null ? NaN : Number(p.handicap_index)),
  ).length, [history]);
  const showChart = realObservations >= 2 && chartPoints.length >= 2;
  const rounds = useLastFiveChartRounds(userId);

  // Low index: the lowest handicap_index over the last 365 days.
  const lowIndex = useMemo(() => {
    if (!history || history.length === 0) return null;
    const cutoff = Date.now() - 365 * 86_400_000;
    const values = history
      .filter((p) => new Date(p.observed_at).getTime() >= cutoff)
      .map((p) => Number(p.handicap_index))
      .filter((v) => Number.isFinite(v));
    if (values.length === 0) return null;
    return Math.min(...values).toFixed(1);
  }, [history]);

  const lastRoundGross = lastRound?.adjusted_gross ?? null;
  const vsPar = formatVsPar(lastRound?.adjusted_gross, lastRound?.course_par);

  const stats: { value: string; label: string }[] = [];
  if (lowIndex != null) stats.push({ value: lowIndex, label: 'Year low' });
  if (lastRoundGross != null) stats.push({ value: String(lastRoundGross), label: 'Last round' });
  if (vsPar != null) stats.push({ value: vsPar, label: 'vs par' });

  const windowMove = showChart ? glanceNinetyDayText(win90.net, windowSpanLabel(win90)) : null;
  const moveText = windowMove?.text ?? glanceMoveText(move);
  const moveColor = windowMove?.color ?? (move.direction === 'improving' ? MOVE_IMPROVING : MOVE_DRIFTING);

  const lastRoundDate = lastRound?.play_date ? new Date(`${lastRound.play_date.slice(0, 10)}T12:00:00`) : null;
  const lastRoundLabel = lastRoundDate && Number.isFinite(lastRoundDate.getTime())
    ? lastRoundDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(lastRoundDate.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' as const } : {}) })
    : null;
  const lastRoundLine = lastRoundLabel && lastRound?.is_counter != null
    ? `Your ${!showChart && lastRound.is_counter ? 'first' : 'last'} round on ${lastRoundLabel} ${lastRound.is_counter ? 'counts' : "doesn't count"} towards your index.`
    : null;

  const openHandicap = () => {
    onClose();
    navigate('/handicap');
  };

  return (
    <GlanceShell onClose={onClose} anchorRef={anchorRef} label="Your handicap index" cardStyle={{ fontFamily: 'inherit' }}>
        <div data-eyebrow="index-glance-1"
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: INK,
          }}
        >
          Your handicap index
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: '-0.03em', color: INK, lineHeight: 1, ...NUM }}>
            {currentIndex.toFixed(1)}
          </div>
          {moveText && (
            <div data-glance-move style={{ fontSize: 13, fontWeight: 700, color: moveColor, ...NUM }}>
              {moveText}
            </div>
          )}
        </div>

        {showChart && (
          <div data-testid="index-glance-chart" style={{ marginTop: 16 }}>
            <IndexWindowChart points={chartPoints} windowDays={90} spanLabel={windowSpanLabel(win90)} rounds={rounds} height={60} />
          </div>
        )}

        {stats.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              marginTop: 16,
              paddingTop: 14,
              borderTop: '1px solid var(--glance-rule)',
            }}
            data-glance-stats
          >
            {stats.map((s) => (
              <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ fontSize: 19, fontWeight: 700, color: INK, lineHeight: 1, ...NUM }}>{s.value}</div>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.13em',
                    textTransform: 'uppercase',
                    color: DIM,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {lastRoundLine && <div data-glance-last-round className="index-glance-last-round">
          <span aria-hidden className={`index-glance-round-dot${lastRound?.is_counter ? ' index-glance-round-dot-counts' : ''}`} />
          <span>{lastRoundLine}</span>
        </div>}

        <button
          type="button"
          onClick={openHandicap}
          style={{
            marginTop: 16,
            height: 44,
            width: '100%',
            borderRadius: 12,
            background: 'rgba(255,255,255,0.07)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            fontSize: 15,
            fontWeight: 600,
            color: INK,
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          Open your handicap
          <svg
            width={15}
            height={15}
            viewBox="0 0 24 24"
            fill="none"
            stroke={INK}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
    </GlanceShell>
  );
};

export default IndexGlance;
