import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * BRIEF_CHAMPIONS_TAB_REBUILD — the shared parts of the flat Champions tab.
 *
 * ONE row, ONE champion line, ONE chip row. The tab and the full-board sheet
 * both import from here, so the sheet cannot become richer than the tab again.
 * The sheet's ONLY addition is a per-row deficit, passed as a prop.
 *
 * Nothing here modifies Panel, tokens.tsx, DiscoverSectionHeading or the
 * shared board chip treatment.
 */
import React from 'react';
import { Button } from '@/components/ui/button';
import { Shell87 } from '@/components/courses/course-detail/about/lower86Bits';
import { Ladder89 } from '@/components/courses/course-detail/you/you89Bits';
import '@/components/courses/course-detail/you/you89.css';
import '@/components/courses/course-detail/about/verdict83.css';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import { scale90, type NoProjection90 } from './champions90Rules';
import './champions90.css';
import { A, NUM, SANS } from '@/features/courses/components/holes/analytical/tokens';
import { RailChips } from '@/components/ui/RailChips';
import { CourseLegendsAvatar, formatChampionsWhen, formatToPar, toParColor, hasToPar } from '../drilldown/_shared/boardParts';
import type { LegendCategory, LegendWindow } from '@/lib/gam/types';
import type { TFunction } from 'i18next';

export const CHAMPIONS_STYLE90 = { '--ch90-gold': MEDAL_GOLD, '--ch90-amber': A.AMBER } as React.CSSProperties;

export const MINUS = '\u2212';

/** Lower is better on gross; every other board counts upwards. */
export function lowerIsBetter(cat: string): boolean {
  // BRIEF_STANDING_TAP 2b - net joins gross as a board where lower wins.
  return String(cat).startsWith('lowest_');
}

/** The board's own unit, pluralised for the gap sentence. */
export function unitKey(cat: string): string {
  const base = String(cat).replace(/_(90d|all_time)$/, '');
  switch (base) {
    case 'lowest_gross':
    case 'lowest_gross_women':
    case 'lowest_net':
      return 'shot';
    case 'best_stableford':
      return 'point';
    case 'most_birdies':
      return 'birdie';
    case 'most_eagles':
      return 'eagle';
    case 'most_aces':
      return 'ace';
    case 'most_albatrosses':
      return 'albatross';
    case 'most_rounds':
      return 'round';
    case 'best_score_diff':
      return 'differentialShot';
    default:
      return 'point';
  }
}

export function unitWord(cat: string, n: number, t?: TFunction<'courses'>): string {
  const key = unitKey(cat);
  if (t) return t(`courseDetail.legends.units.${key}`, { count: n });
  const fallback: Record<string, [string, string]> = {
    shot: ['shot', 'shots'], point: ['point', 'points'], birdie: ['birdie', 'birdies'],
    eagle: ['eagle', 'eagles'], ace: ['ace', 'aces'], albatross: ['albatross', 'albatrosses'],
    round: ['round', 'rounds'], differentialShot: ['shot against handicap', 'shots against handicap'],
  };
  const words = fallback[key] ?? fallback.point;
  return n === 1 ? words[0] : words[1];
}

import { numberWord } from '@/lib/text/numbers';
export { numberWord };

/** "HELD 5Y" / "HELD 7M" / "HELD 3D" — how long the champion has stood. */
export function tenureLabel(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return null;
  const days = Math.floor((Date.now() - t) / 86_400_000);
  if (days < 0) return null;
  if (days >= 365) return `HELD ${Math.floor(days / 365)}Y`;
  if (days >= 31) return `HELD ${Math.floor(days / 30)}M`;
  if (days <= 1) return 'HELD 1D';
  return `HELD ${days}D`;
}

/** "since June" for the viewer's own reign. */
export function heldSince(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  return d.getFullYear() === now.getFullYear()
    ? d.toLocaleDateString('en-GB', { month: 'long' })
    : d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export interface FlatRow {
  rank: number;
  name: string;
  photoUrl: string | null;
  value: number;
  valueDisplay: string;
  attained_at: string;
  isSelf: boolean;
  userId?: string | null;
  /** Resolved by useBoardMemberUsernames. Null = the row opens the profile by user id. */
  username?: string | null;
}
/** Brief 252 §3b: a row opens /profile/{username}, falling back to /profile/{userId}; neither = not tappable. */
export function boardRowProfile(row: Pick<FlatRow, 'username' | 'userId'>): string | null {
  const to = row.username || row.userId;
  return to ? `/profile/${to}` : null;
}

/* ------------------------------------------------------------------ CHIPS */

export interface FlatChip {
  key: LegendCategory;
  short: string;
  figure: string;
}

/**
 * One chip per CLAIMED board, each carrying its leading figure. An unclaimed
 * board gets no chip — a dash is not a figure. They are named in Unclaimed.
 */
export const BoardChips: React.FC<{
  chips: FlatChip[];
  activeKey: LegendCategory;
  onSelect: (key: LegendCategory) => void;
  gutter?: number;
}> = ({ chips, activeKey, onSelect, gutter = 20 }) => (
  <RailChips
    ariaLabel="Boards"
    options={chips.map((c) => ({ id: c.key, label: c.short, value: c.figure ?? null }))}
    value={activeKey}
    onChange={(next) => onSelect(next as LegendCategory)}
    style={{ padding: `0 ${gutter}px`, margin: `0 -${gutter}px` }}
  />
);

/* --------------------------------------------------------- CHAMPION LINE */

/**
 * §3.2 — the important addition. Who holds it, for how long, and what it
 * would take, in the board's own unit. Identical on the tab and in the sheet.
 */
export const ChampionLine: React.FC<{
  category: LegendCategory;
  rows: FlatRow[];
  /** The viewer's own value on this board, when they are on it. */
  viewerValue?: number | null;
}> = ({ category, rows, viewerValue = null }) => {
  const champion = rows[0];
  if (!champion) return null;

  const onlyRound = rows.length === 1 && !champion.isSelf ? false : rows.length === 1;
  const tenure = tenureLabel(champion.attained_at);
  const since = heldSince(champion.attained_at);

  let gapLine: string | null = null;
  if (rows.length > 1 || (viewerValue != null && !champion.isSelf)) {
    const chaser = viewerValue != null && !champion.isSelf ? viewerValue : rows[1]?.value ?? null;
    const chaserIsViewer = viewerValue != null && !champion.isSelf;
    if (chaser != null) {
      const diff = Math.abs(Math.round(champion.value - chaser));
      if (diff > 0) {
        const unit = unitWord(category, diff);
        const first = champion.name.split(/\s+/)[0] || champion.name;
        gapLine = chaserIsViewer
          ? `${numberWord(diff)} ${unit} to take the crown from ${first}.`
          : `${numberWord(diff)} ${unit} clear of the next member.`;
      }
    }
  }

  return (
    <div style={{ fontFamily: SANS }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
        <span
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: champion.isSelf ? A.AMBER : A.INK,
            letterSpacing: '-0.01em',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          <InlineProMemberName userId={champion.userId}>{champion.isSelf ? 'You' : champion.name}</InlineProMemberName>
        </span>
        {!onlyRound && tenure && !champion.isSelf ? (
          <span
            style={{
              flexShrink: 0,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: '0.19em',
              textTransform: 'uppercase',
              color: A.AMBER,
            }}
          >
            {tenure}
          </span>
        ) : null}
      </div>
      <div style={{ marginTop: 4, fontSize: 12, fontWeight: 500, color: A.MUTE, lineHeight: 1.45 }}>
        {onlyRound
          ? 'The only round posted here.'
          : champion.isSelf
            ? since
              ? `You have held this since ${since}.`
              : 'You hold this board.'
            : gapLine}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------- ROW */

/**
 * The one board row. No column headers, no tinted band on the viewer's row —
 * the amber IS the statement. The sheet passes `deficit`; the tab does not.
 */
export const FlatBoardRow: React.FC<{
  row: FlatRow;
  pos: string;
  category: LegendCategory;
  coursePar?: number | null;
  rule?: boolean;
  /** SHEET ONLY - "5 from champion" in the board's unit. */
  deficit?: string | null;
  onPress?: () => void;
  recordTone?: string;
  /** CHAMPIONS_STATE_3_T: same row, grid and defaults; never a second home. */
  ghost?: boolean;
  /** State 4 pins the actual member in the same row, never another renderer. */
  pinned?: boolean;
  courseTab?: boolean;
  selfBand?: boolean;
}> = ({ row, pos, category, coursePar = null, rule = true, deficit = null, onPress, recordTone, ghost = false, pinned = false, courseTab = false, selfBand = false }) => {
  const tone = ghost || row.isSelf ? A.AMBER : recordTone && row.rank === 1 ? recordTone : A.INK;
  const showToPar = hasToPar(category) && coursePar != null;
  if (courseTab) {
    const date = new Date(row.attained_at);
    const when = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en', { month: 'short', year: 'numeric' });
    const sub = ghost ? 'Projected, not played' : row.isSelf && row.rank === 1 && heldSince(row.attained_at) ? `Held since ${heldSince(row.attained_at)}` : `${when}${pinned ? ' · your best here' : ''}`;
    return <Button variant="ghost" type="button" className="ch90-row" onClick={onPress}
      data-self={row.isSelf ? '1' : undefined} data-self-band={selfBand && row.isSelf ? '' : undefined}
      data-projection-ghost={ghost ? '' : undefined} data-pinned-row={pinned ? '' : undefined} data-ch90-rule={rule ? 'true' : undefined}>
      <span className="ch90-rank" data-ghost-rank={ghost ? '' : undefined}>{ghost ? '' : pos}</span>
      <span className="ch90-avatar"><CourseLegendsAvatar photoUrl={ghost ? null : row.photoUrl} name={row.name} size={36} ghost={ghost} /></span>
      <span className="ch90-person"><b style={{ color: tone }}><InlineProMemberName userId={row.userId}>{ghost ? 'You would sit here' : row.isSelf ? 'You' : row.name}</InlineProMemberName></b><span className="ch90-sub">{sub}</span>{!ghost && deficit ? <small className="ch90-sub">{deficit}</small> : null}</span>
      <span className="ch90-score"><b style={{ color: tone }}>{row.valueDisplay}</b>
        {ghost && deficit ? <small style={{ color: A.AMBER }}>{deficit}</small> : showToPar && coursePar != null ? <small style={{ color: row.isSelf ? A.AMBER : row.value < coursePar ? A.RED : A.DIM }}>{formatToPar(row.value, coursePar)}</small> : null}
      </span>
    </Button>;
  }
  return (
    <button
      type="button"
      onClick={onPress}
      /* BRIEF_STANDING_TAP 2c - arrival scrolls to the viewer's own row, and
         this is how it is found. Marker only; the amber tone above is what a
         member sees. */
      data-self={row.isSelf ? '1' : undefined}
      data-projection-ghost={ghost ? '' : undefined}
      data-pinned-row={pinned ? '' : undefined}
      style={{
        display: 'grid',
        width: '100%',
        gridTemplateColumns: '26px 34px 1fr auto',
        gap: 10,
        alignItems: 'center',
        padding: '11px 0',
        background: ghost || pinned ? `color-mix(in srgb, ${A.AMBER} 10%, transparent)` : 'transparent',
        border: 'none',
        borderBottom: ghost ? `1px dashed color-mix(in srgb, ${A.AMBER} 34%, transparent)` : undefined,
        borderTop: rule ? `1px solid ${A.HAIRLINE}` : undefined,
        textAlign: 'left',
        fontFamily: SANS,
        cursor: onPress ? 'pointer' : 'default',
      }}
    >
      <span data-ghost-rank={ghost ? '' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        {!ghost && <span style={{ ...NUM, fontSize: 12, color: row.isSelf ? A.AMBER : A.DIM }}>{pos}</span>}
      </span>
      <CourseLegendsAvatar photoUrl={row.photoUrl} name={row.name} size={34} ghost={ghost} />
      <span style={{ minWidth: 0 }}>
        <span
          style={{
            display: 'block',
            fontSize: 14,
            fontWeight: 600,
            color: tone,
            letterSpacing: '-0.01em',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          <InlineProMemberName userId={row.userId}>{ghost ? 'You would sit here' : row.isSelf ? 'You' : row.name}</InlineProMemberName>
        </span>
        <span style={{ display: 'block', marginTop: 3, fontSize: 11, fontWeight: 500, color: ghost ? A.FAINT : A.DIM }}>
          {ghost ? 'Projected, not played' : `${formatChampionsWhen(row.attained_at)}${pinned ? ' · your best here' : ''}`}
        </span>
        {!ghost && deficit ? (
          <span style={{ ...NUM, display: 'block', marginTop: 3, fontSize: 11, fontWeight: 600, color: A.DIM }}>
            {deficit}
          </span>
        ) : null}
      </span>
      <span style={{ textAlign: 'right', minWidth: 0 }}>
        <span style={{ ...NUM, fontSize: 16, fontWeight: 700, color: tone, display: 'block', lineHeight: 1 }}>
          {row.valueDisplay}
        </span>
        {ghost && deficit ? <span style={{ ...NUM, display: 'block', marginTop: 3, fontSize: 11, fontWeight: 600, color: A.AMBER }}>{deficit}</span> : showToPar && coursePar != null ? (
          <span
            style={{
              ...NUM,
              display: 'block',
              marginTop: 3,
              fontSize: 11,
              lineHeight: 1,
              color: row.isSelf ? A.AMBER : toParColor(row.value, coursePar),
            }}
          >
            {formatToPar(row.value, coursePar)}
          </span>
        ) : null}
      </span>
    </button>
  );
};

/** The sheet's per-row deficit, in the board's unit. Champion gets none. */
export function deficitFor(category: LegendCategory, row: FlatRow, champion: FlatRow, t?: TFunction<'courses'>): string | null {
  const diff = Math.abs(Math.round(champion.value - row.value));
  if (diff === 0) return null;
  const unit = unitWord(category, diff, t);
  return t
    ? t('courseDetail.legends.fromChampion', { count: diff, unit })
    : `${diff} ${unit} from champion`;
}

/** Chevron action, matching the Course and You tabs. */
export const FlatAction: React.FC<{ label: string; onPress: () => void }> = ({ label, onPress }) => (
  <button
    type="button"
    onClick={onPress}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      width: '100%',
      padding: '12px 0 0',
      background: 'transparent',
      border: 'none',
      borderTop: `1px solid ${A.HAIRLINE}`,
      marginTop: 12,
      fontFamily: SANS,
      fontSize: 9,
      fontWeight: 700,
      letterSpacing: '0.19em',
      textTransform: 'uppercase',
      color: A.AMBER,
      cursor: 'pointer',
    }}
  >
    {label}
    <span aria-hidden style={{ fontSize: 12, letterSpacing: 0 }}>›</span>
  </button>
);

/** The board's window, stated in the meta so figure and basis travel together. */
export function windowMeta(count: number, legendWindow: LegendWindow, t?: TFunction<'courses'>): string {
  const golfers = t
    ? t('courseDetail.whoPlaysHereMeta', { count })
    : `${count} ${count === 1 ? 'golfer' : 'golfers'}`;
  const period = t
    ? t(legendWindow === '90d' ? 'courseDetail.legends.last90Days' : 'courseDetail.legends.allTime')
    : legendWindow === '90d' ? 'last 90 days' : 'all time';
  return `${golfers} · ${period}`;
}

/** Brief 90: the window changes the entire cabinet, never only its board. */
export function ChampionsWindowSwitch({ canSwitchWindow = true, legendWindow, onWindowChange }: { canSwitchWindow?: boolean; legendWindow: LegendWindow; onWindowChange: (window: LegendWindow) => void }) {
  if (!canSwitchWindow) return null;
  return <div className="ch90-window" data-ch90-window>
    {(['all_time', '90d'] as const).map(window => <Button key={window} variant="ghost" className="ch90-option" aria-pressed={window === legendWindow} onClick={() => onWindowChange(window)}>{window === 'all_time' ? 'All time' : 'Last 90 days'}</Button>)}
  </div>;
}
export function ChampionsLegend90({ states }: { states: string[] }) {
  const labels: Record<string, string> = { yours: 'Yours', 'in-reach': 'In reach', held: 'Held', 'not-started': 'Not started', 'never-claimed': 'Never claimed' };
  return <div className="ch90-legend" aria-label="Board states" style={{ color: A.DIM }}>{states.map(state => <div key={state}><span className="ch90-swatch" data-state={state} />{labels[state]}</div>)}</div>;
}
export function ChampionsHint90({ reason, count }: { reason?: NoProjection90; count?: number }) {
  return <p className="ch90-quiet" data-no-projection={reason}>{reason === 'rating' ? 'No course rating is on file here, so your projection cannot be placed on these boards yet.' : reason === 'index' ? "Your index isn't available yet, so your projection cannot be placed on these boards." : reason === 'rounds' ? `Your projection needs eight rounds on record; you have ${count ?? 0}.` : 'Tap a board to see who holds it.'}</p>;
}
export function ChampionsCta90({ title, body, action, onPress, dark = false, bullets = false, kind }: { title: string; body: string; action: string; onPress: () => void; dark?: boolean; bullets?: boolean; kind?: string }) {
  return <div className="yt89-cta" data-ch90-cta={kind}><h3>{title}</h3><p>{body}</p>
    {bullets && <ul className="ch90-bullets"><li><span>Your <strong>rank on every board</strong>, not just the top of them</span></li><li><span>What each one would take <strong>in your shots</strong>, off your course handicap here</span></li><li><span>The boards at <strong>other courses</strong> your scoring already puts in range</span></li></ul>}
    <div className="yt89-btns"><Button variant="ghost" className={`yt89-btn yt89-${dark ? 'dark' : 'solid'}`} onClick={onPress}>{action}</Button></div>
  </div>;
}
export function ChampionsSignIn90({ onSignIn }: { onSignIn: () => void }) {
  return <ChampionsCta90 kind="signIn" title="Sign in to see where you stand." body="Every board here ranks members’ official scores. Sign in, connect your handicap, and the rounds you have already played here come with it." action="Sign in" onPress={onSignIn} />;
}
export function ChampionsLoading90() {
  return <div className="ch90-root" style={CHAMPIONS_STYLE90} data-ch90-loading aria-busy="true"><div className="ch90-head-bones" aria-hidden="true"><i /><i /></div><div className="ch90-cab" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <div className="ch90-bone" key={i} />)}</div><Shell87 testId="champions-board" card={180} /></div>;
}
export function ChampionsError90({ onRetry }: { onRetry: () => void }) {
  return <div className="ch90-root" style={CHAMPIONS_STYLE90} data-ch90-error><ChampionsCta90 kind="error" title="The boards didn’t load." body="Check your connection and try again. The records themselves are safe." action="Try again" onPress={onRetry} dark /></div>;
}
export { Ladder89 };
export function ChampionsScale90({ record, field, par, projection }: { record: number | null; field: number | null; par?: number | null; projection?: { typicalGross: number; lowGross: number; highGross: number } }) {
  const marks = [record, field, ...(projection ? [projection.lowGross, projection.highGross, projection.typicalGross] : [par])].filter((n): n is number => n != null && Number.isFinite(n));
  if (!marks.length) return null;
  const axis = scale90(marks);
  const recordBelow = projection && record != null && Math.abs(axis.pos(record) - axis.pos(projection.typicalGross)) < 14;
  const dots = [
    ...(projection ? [{ value: projection.typicalGross, label: `You ${projection.typicalGross}`, color: A.AMBER, above: true }] : par != null ? [{ value: par, label: `Par ${par}`, color: A.DIM, above: false }] : []),
    ...(record != null ? [{ value: record, label: `Record ${record}`, color: MEDAL_GOLD, above: !recordBelow }] : []),
    ...(field != null ? [{ value: field, label: `Field ${field.toFixed(1)}`, color: A.INK, above: false }] : []),
  ];
  return <><div className="ch90-scale" role="img" aria-label={projection ? 'Your projected range and the record' : 'Record, par and field average'}>
    {projection && <s style={{ left: `${axis.pos(projection.lowGross)}%`, width: `${axis.pos(projection.highGross) - axis.pos(projection.lowGross)}%` }} />}
    {dots.map(dot => <React.Fragment key={dot.label}><em style={{ left: `${axis.pos(dot.value)}%`, background: dot.color }} /><span className={dot.above ? 'ch90-above' : 'ch90-below'} style={{ left: `${axis.pos(dot.value)}%`, color: dot.color }}>{dot.label}</span></React.Fragment>)}
    </div><div className="cp83-ends"><span>{axis.lo}</span><span>{axis.hi}</span></div></>;
}
