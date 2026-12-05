/**
 * RoundsThatCountSection — PHASE 4 "THE MECHANISM" of
 * BRIEF_HANDICAP_TAB_REBUILD (replaces the Section E grammar).
 *
 * Kicker THE MECHANISM, title "Eight of your last twenty", the §4.1 caption,
 * LastTwentyBars (kept: twenty differentials oldest-left, min-anchored scale,
 * counting state from is_counter via countsTowardIndex — never a client-side
 * comparison), the amber cut line at the eighth-best differential, date axis
 * labels, then THE COUNTING EIGHT chip box ending after its chips.
 *
 * WHAT IS GONE, BY CONSTRUCTION:
 *  - The NEXT ROUND / "{target} CUTS" footer strip (Section C owns that).
 *  - The FALLING OFF SOON readout and the generated caption/fall lines:
 *    phase 3's AgeingOutSection owns the expiry warning now.
 *  - Boundary label and NEXT IN LINE row (BRIEF_HANDICAP_TAB_REBUILD_4A).
 *    The amber rule stays; AgeingOutSection owns replacement advice.
 *
 * BRIEF_MECHANISM_PAIRING_2: the selection defaults to the newest round in the
 * twenty, and a tap only selects — this section never opens RoundDetailSheet.
 * The two-line detail block always renders, so the section never moves.
 * NET comes from gam_round_net via useRoundNetScores, blank when absent.
 *
 * NINE HOLES CARRY NO MARK HERE: WHS states every differential on an
 * eighteen-hole basis, so every point is already on one scale.
 */
import { countsTowardIndex, counterWindow } from '@/lib/whs/counting';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/* Figures use a TRUE MINUS (U+2212), never a hyphen. */
import { fmtDiff } from '@/lib/whs/format';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useAllScores } from '@/lib/whs/hooks';
import { formatDayMonthShortGB } from '@/i18n/format';

import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { Button } from '@/components/ui/button';
import { countingCopy, counterMean, formatIndex, trimMean, r1, words } from '../handicapTab106Rules';
import '../profileHandicap106.css';
import { CHART } from '../charts';
import LastTwentyBars from '../charts/LastTwentyBars';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { MEMBER_PANEL, inkWithAlpha } from '@/lib/tokens/surfaces';
import { useRoundNetScores } from '@/components/explore-tab-new/courseled/hooks/useRoundNetScores';

/** A full rolling window. Below this the section states the sample instead. */
const MIN_ROUNDS = 20;

const FIG: React.CSSProperties = {
  fontVariantNumeric: 'tabular-nums lining-nums',
  letterSpacing: '-0.04em',
};

/** Reserved height of the selection slot: 14/600 name row + 16 figure row. */
const SLOT_H = 40;

interface Props {
  connectionId: string;
  userId?: string | null;
  currentHandicap?: number | null;
}

/** To-par suffix: E, +n, or a true-minus figure. */
const fmtToPar = (n: number) => (n === 0 ? 'E' : n > 0 ? `+${n}` : `\u2212${-n}`);

const RoundsThatCountSection: React.FC<Props> = ({ connectionId, userId = null, currentHandicap = null }) => {
  const { t } = useTranslation(['common']);
  const { data: allScores, isLoading } = useAllScores(connectionId);

  /* BRIEF_MECHANISM_PAIRING: ONE selection, by ROUND ID (never by differential —
     duplicate differentials are real). Bars and chips both read it; it
     persists after the sheet closes; re-tapping re-opens rather than clears. */
  const [selId, setSelId] = useState<string | null>(null);

  const total = allScores?.length ?? 0;

  /**
   * Last 20, OLDEST FIRST. ONE SOURCE FOR THE COUNTER SET: is_counter as it
   * arrives on useAllScores (whs_scores), the same read the posted-history
   * sheet uses.
   */
  const windowBase = useMemo(() => {
    if (!allScores || allScores.length === 0) return [];
    return counterWindow(allScores)
      .sort((a, b) => new Date(a.play_date).getTime() - new Date(b.play_date).getTime())
      .map((r) => ({
        id: r.id,
        play_date: r.play_date,
        diff: r.handicap_differential ?? null,
        is_counter: countsTowardIndex(r),
        course_name: r.course?.name ?? null,
        gross: r.adjusted_gross ?? null,
        par: r.course_par ?? null,
      }));
  }, [allScores]);

  /* ONE batched net read for the whole window, keyed on whs_scores ids. */
  const nets = useRoundNetScores(windowBase.map((r) => r.id));
  const window20 = useMemo(
    () => windowBase.map((r) => ({ ...r, net: nets.get(r.id)?.net ?? null as number | null })),
    [windowBase, nets],
  );

  const withheld = !isLoading && total > 0 && total < MIN_ROUNDS;
  const withheldFired = useRef(false);
  useEffect(() => {
    if (!withheld || withheldFired.current) return;
    withheldFired.current = true;
    analyticsEvents.track('handicap_section_withheld', {
      section: 'rounds_that_count',
      sample: total,
      required: MIN_ROUNDS,
    });
  }, [withheld, total]);

  if (isLoading || total === 0) return null;

  /* THE CUT (§4.4): the highest differential among rounds where is_counter
     is true — the eighth-best. Every counter sits on or under it, every
     non-counter above, so the line and the bar colours cannot disagree.
     Null when the counter set is empty — nothing to rule. */
  const counters = window20.filter((r) => r.is_counter && r.diff != null);
  const cutLine = counters.length ? Math.max(...counters.map((r) => r.diff as number)) : null;
  const countingEight = [...counters].sort((a, b) => (a.diff as number) - (b.diff as number));

  const selIdxRaw = selId != null ? window20.findIndex((r) => r.id === selId) : -1;
  /* AA4: no explicit choice yet → the newest round (rightmost bar). */
  const selIdx = selIdxRaw >= 0 ? selIdxRaw : window20.length ? window20.length - 1 : null;
  const activeId = selIdx != null ? window20[selIdx].id : null;
  const selected = selIdx != null ? window20[selIdx] : null;
  const roundLabel = (r: (typeof window20)[number]) =>
    t(r.is_counter ? 'common:handicap.mechanism.roundLabelCounts' : 'common:handicap.mechanism.roundLabelNotCounting', {
      date: formatDayMonthShortGB(r.play_date),
      course: r.course_name ?? '',
      diff: r.diff != null ? fmtDiff(r.diff) : '',
    });

  const onSelect = (i: number) => {
    const r = window20[i];
    if (!r) return;
    setSelId(r.id);
    analyticsEvents.track('handicap_counting_point_tapped', {
      score_id: r.id,
      counts: r.is_counter,
      position: i + 1,
      of: window20.length,
    });
  };

  const copy = countingCopy(window20.length, counters.length);
  const mean = counterMean(counterWindow(allScores ?? []));
  const next = window20.filter(r => !r.is_counter && r.diff != null).sort((a,b) => (a.diff as number)-(b.diff as number))[0];
  const cutValues = window20.map(r => r.diff).filter((d): d is number => d != null);
  const lo = cutValues.length ? Math.min(...cutValues) : 0, hi = cutValues.length ? Math.max(...cutValues) : 0;
  const cutHeight = cutLine == null ? 0 : hi === lo ? 41 : 10 + (cutLine-lo)/(hi-lo)*62;
  return <section className="ph106-section">
    <div className="ph106-head"><Head86 kicker="Rounds that count" title={copy.title}/><p className="ph106-lead">{copy.lead}</p></div>
    <div data-testid="mechanism-detail" className="ph106-detail">{selected && <>
      <div className="ph106-detail-top"><span data-testid="detail-course" className="ph106-detail-course">{selected.course_name ?? ''}</span><span data-testid="detail-counts" className={`ph106-detail-status ${selected.is_counter ? 'ph106-green' : ''}`}>{selected.is_counter ? t('common:handicap.roundsThatCount.counts') : t('common:handicap.roundsThatCount.doesNotCount')}</span></div>
      <div className="ph106-detail-bottom">{([
        ['gross',selected.gross != null ? `${selected.gross}${selected.par != null ? ` (${fmtToPar(selected.gross-selected.par)})` : ''}` : ''],
        ['net',selected.net != null ? String(selected.net) : ''], ['diff',selected.diff != null ? fmtDiff(selected.diff) : '']
      ] as const).map(([key,value]) => <span key={key}><i>{t(`common:handicap.mechanism.detail.${key}`)}</i><span data-testid={`detail-${key}`}>{value}</span></span>)}<span data-testid="detail-date" className="ph106-detail-date">{formatDayMonthShortGB(selected.play_date)}</span></div>
    </>}</div>
    <div className="ph106-bars"><div className="ph106-bars-chart"><LastTwentyBars rounds={window20.map(r => ({diff:r.diff,counts:r.is_counter}))} cut={cutLine != null ? {value:cutLine} : null} selectedIndex={selIdx} onSelectIndex={onSelect} labels={window20.map(roundLabel)}/></div>
      {cutLine != null && <span data-ph106-cut className="ph106-cut" style={{bottom:cutHeight+18}}>{fmtDiff(cutLine)}</span>}
      <div className="ph106-bars-axis"><span>Oldest · {formatDayMonthShortGB(window20[0].play_date)}</span><span>Newest · {formatDayMonthShortGB(window20[window20.length-1].play_date)}</span></div>
    </div>
    {countingEight.length > 0 && <div className="ph106-card ph106-count-card">
      {countingEight.map(r => { const position=window20.findIndex(w => w.id===r.id)+1; return <Button key={r.id} type="button" variant="ghost" className="ph106-count-row" data-round-id={r.id} aria-label={roundLabel(r)} aria-pressed={activeId===r.id} onClick={() => onSelect(position-1)} style={{opacity:activeId != null && activeId!==r.id && countingEight.some(c => c.id===activeId) ? .55 : 1}}>
        <span className="ph106-count-diff">{fmtDiff(r.diff as number)}</span><span className="ph106-count-course"><b>{r.course_name ?? ''}</b><small>{formatDayMonthShortGB(r.play_date)}</small></span><span className={`ph106-leaves ${position <= 5 ? 'ph106-soon' : ''}`}>{window20.length===20 ? position===1 ? 'Leaves next' : `Leaves in ${position}` : ''}</span>
      </Button>; })}
      {mean != null && currentHandicap != null && r1(mean)===r1(currentHandicap) && <div className="ph106-count-row ph106-summary" data-ph106-index-row><span className="ph106-count-diff">{formatIndex(currentHandicap)}</span><span className="ph106-count-course"><b>Your index</b><small>The average of these {words(counters.length)} is {trimMean(mean)}</small></span></div>}
      {window20.length===20 && next && <div className="ph106-count-row ph106-next-line" data-ph106-next-line><span className="ph106-count-diff">{fmtDiff(next.diff as number)}</span><span className="ph106-count-course"><b>Next in line</b><small>{next.course_name} · {formatDayMonthShortGB(next.play_date)}</small></span></div>}
    </div>}
  </section>;
};
export default RoundsThatCountSection;
