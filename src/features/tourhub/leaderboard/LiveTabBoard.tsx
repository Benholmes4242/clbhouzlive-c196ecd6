/** Brief 63: the Leaderboards tab's live board (signed-off mock63). Opt-in for
 * the tab only; FullBoardSheet keeps LiveBoard/BoardTable. Follows, picks,
 * movement, tee times and cut authority come from their canonical owners;
 * row taps hand the entry to the parent's existing ScorecardSheet. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import CountryFlag from '@/components/ui/country-flag';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { useDockedStuck } from '@/lib/useDockedStuck';
import { ClbhouzPickMark } from '../_shared/ClbhouzPickMark';
import { isDemotedStatus } from '../_shared/resultStatus';
import { fmtScore } from '../utils/fmtScore';
import { fmtThru, statusWord, todayFromEntry, type BoardEntry } from './BoardTable';
import { movementFromRounds } from './movementFromRounds';
import { hybridRoundValue } from '../components/overview-v3/hybridOverviewRules';
import { liveTabMovement, liveTabRoundColumns } from './liveTabRules';

export function useNarrowBoard(): boolean {
  const query = '(max-width: 340px)';
  const get = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  const [narrow, setNarrow] = useState(get);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const list = window.matchMedia(query);
    const on = () => setNarrow(list.matches);
    list.addEventListener?.('change', on);
    return () => list.removeEventListener?.('change', on);
  }, []);
  return !!narrow;
}

export function scoreTone(v: number | null | undefined): 'under' | 'even' | 'over' | 'none' {
  if (v == null) return 'none';
  return v < 0 ? 'under' : v === 0 ? 'even' : 'over';
}

export interface LiveTabRowsProps {
  rows: BoardEntry[];
  movementEntries: BoardEntry[];
  currentRound: number | null;
  followedIds: Set<string>;
  pickIds: Set<string>;
  teeTimes?: Record<string, string>;
  onRow: (entry: BoardEntry) => void;
  header?: boolean;
  cutIndex?: number | null;
  cutRow?: ReactNode;
  below?: (entry: BoardEntry) => boolean;
  onDockChange?: (stuck: boolean, height: number) => void;
  /** Brief 63A: between rounds THRU becomes TEE (next-round tee times); currentRound is the round just finished. */
  between?: boolean;
}

export function LiveTabRows({ rows, movementEntries, currentRound, followedIds, pickIds, teeTimes, onRow, header = false, cutIndex = null, cutRow, below, onDockChange, between = false }: LiveTabRowsProps) {
  const { t } = useTranslation('tourhub');
  const narrow = useNarrowBoard();
  const rounds = liveTabRoundColumns(currentRound, narrow);
  const columns = `26px 22px minmax(0,1fr) 34px ${rounds.map(() => '26px').join(' ')} 38px`;
  const moves = movementFromRounds(movementEntries.map(e => ({ id: e.id, playerId: e.player?.id, position: e.position, status: e.status, round_1: e.round_1, round_2: e.round_2, round_3: e.round_3, round_4: e.round_4 })), currentRound);
  const headRef = useRef<HTMLDivElement>(null);
  const stuck = useDockedStuck(headRef, header && !!onDockChange);
  useEffect(() => {
    const el = headRef.current;
    if (!header || !el || !onDockChange) return;
    const report = () => onDockChange(stuck, el.getBoundingClientRect().height);
    report();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(report) : null;
    observer?.observe(el);
    return () => { observer?.disconnect(); onDockChange(false, 0); };
  }, [header, stuck, onDockChange]);

  const row = (e: BoardEntry) => {
    const pid = e.player?.id ?? null;
    const demoted = isDemotedStatus(e.status);
    const today = todayFromEntry(e, currentRound);
    const tee = between ? (!demoted && pid ? teeTimes?.[pid] ?? '' : undefined) : today == null && pid ? teeTimes?.[pid] : undefined;
    const mv = liveTabMovement(demoted ? null : pid ? moves.get(pid) : null, currentRound);
    const pos = demoted ? statusWord(e.status) : e.position == null ? '' : `${e.position_tied ? 'T' : ''}${e.position}`;
    const leader = !demoted && e.position === 1;
    const tappable = !!pid;
    const open = () => { if (tappable) onRow(e); };
    const onKey = (ev: KeyboardEvent) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } };
    const cls = ['lb63-row', leader ? 'lb63-lead' : '', below?.(e) || (between && demoted) ? 'lb63-out' : ''].filter(Boolean).join(' ');
    return <div key={e.id} className={cls} style={{ gridTemplateColumns: columns }} data-lb63-row={pid ?? e.id} data-leader={leader || undefined} data-below-cut={below?.(e) || undefined}
      role={tappable ? 'button' : undefined} aria-label={tappable ? e.player?.full_name ?? undefined : undefined} tabIndex={tappable ? 0 : undefined} onClick={open} onKeyDown={tappable ? onKey : undefined}>
      <span className="lb63-pos">{pos}</span>
      <span className={`lb63-mv lb63-mv-${mv.tone}`} data-movement={mv.tone}>{mv.text}</span>
      <span className="lb63-who">
        <span className="lb63-name">{e.player?.full_name ?? e.team?.display_name ?? ''}</span>
        {(e.player?.country_code ?? e.player?.country) ? <span className="lb63-flag"><CountryFlag country={e.player?.country_code ?? e.player?.country} size="sm" /></span> : null}
        {pid && followedIds.has(pid) ? <i className="lb63-star" data-following aria-label={t('rebuilt.following')}>★</i> : null}
        {pid && pickIds.has(pid) ? <span className="lb63-pick" data-pick><ClbhouzPickMark size={11} label={t('overview.board.clbhouzPick')} /></span> : null}
      </span>
      <span className={tee || between ? 'lb63-thru lb63-tee' : 'lb63-thru'} data-tee={between || undefined}>{demoted ? '' : tee ?? (today != null ? fmtThru(e.thru) : '')}</span>
      {rounds.map(r => { const v = hybridRoundValue(e, r); return <span key={r} className={`lb63-rd lb63-${scoreTone(v)}`} data-round={r}>{v == null ? '\u2013' : fmtScore(v)}</span>; })}
      <span className={`lb63-tot lb63-${scoreTone(e.score)}`}>{e.score == null ? '' : fmtScore(e.score)}</span>
    </div>;
  };

  return <>
    {header ? <div ref={headRef} className="lb63-row lb63-head" data-lb63-head data-dock-blur-enabled={!!onDockChange} style={{ gridTemplateColumns: columns, top: CHROME_CLEARANCE, background: 'transparent' }}>
      <span>{t('liveTab.columns.pos')}</span><span aria-hidden />
      <span>{t('liveTab.columns.player')}</span><span>{between ? t('liveTab.between.teeColumn') : t('liveTab.columns.thru')}</span>
      {rounds.map(r => <span key={r}>{t('liveTab.columns.round', { n: r })}</span>)}
      <span>{t('liveTab.columns.tot')}</span>
    </div> : null}
    {rows.map((e, i) => <FragmentRow key={e.id} cut={cutIndex === i ? cutRow : null}>{row(e)}</FragmentRow>)}
    {cutIndex != null && cutIndex >= rows.length ? cutRow : null}
  </>;
}
function FragmentRow({ cut, children }: { cut: ReactNode; children: ReactNode }) { return <>{cut}{children}</>; }
