/**
 * PostGolfContext (PF1B) — the hole chip and attached-round row/pill for a
 * post that carries golf context. Data arrives batched from the host
 * (usePostGolfContext); nothing here reads per card.
 *
 * Mock pf1b-feed-golf-context.html is the signed-off spec:
 *  - Hole chip: ONE HoleChip on CHIP_GLASS (FEED MEDIA CHROME), top-left 12px
 *    on feed media (FeedHoleChip, tap to expand into HoleCard);
 *    below the top bar in fullscreen. "{NTH}" in ink, then "· PAR p · y YDS"
 *    in mute — only the parts that exist, "{NTH}" alone with no hole data.
 *  - Feed round row: between the media and the action row; gross + to-par,
 *    the 18- or 9-bar strip with the post's hole outlined, chevron. The whole
 *    row is a button opening the scorecard sheet — never the fullscreen viewer.
 *  - Fullscreen round pill: one glass pill in the caption block, no strip.
 * Tags are NOT shown on the card: they power search, course pages and Explore.
 */
import React from 'react';
import { ordinal, signedScore } from '@/features/post-v2/lib/composerGolfRules';
import type { TeeHole } from '@/features/courses/hooks/useCourseTeeSets';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import { mediaHoleNo, type PostGolfContext } from '@/hooks/feed/usePostGolfContext';
import { CHIP_GLASS } from '@/lib/tokens/glass';
import { SC_FILL_BIRDIE_DK, SC_FILL_BOGEY_DK, SC_FILL_DOUBLE_DK, SC_FILL_DOUBLE_GROUND_DK, SC_FILL_GOLD, SC_FILL_TRIPLE_DK } from '@/features/courses/components/holes/_constants';
import { holeFacts, holeFactsTitle, type HoleFacts } from '@/lib/courseMedia/holeFacts';
import { useCourseHoleFacts } from '@/hooks/feed/useCourseHoleFacts';
import './feed-media-chrome.css';

const INK = '#F8FAFC';
const MUTE = 'rgba(248,250,252,0.62)';
const DIM = 'rgba(248,250,252,0.42)';

/** Brief 279: the strip speaks the scorecard's dark grammar (ScoreMark, surface dark), one bar per hole —
 *  eagle or better gold, birdie red, par the quiet baseline, bogey an outline, double a bright blue edge over
 *  a soft blue ground, triple or worse the same edge over a deeper ground (Brief 290); an unplayed hole is fainter than par. */
export function barStyle(delta: number | null): React.CSSProperties {
  if (delta == null) return { background: 'rgba(255,255,255,0.08)' };
  if (delta <= -2) return { background: SC_FILL_GOLD };
  if (delta === -1) return { background: SC_FILL_BIRDIE_DK };
  if (delta === 0) return { background: 'rgba(255,255,255,0.22)' };
  if (delta === 1) return { background: 'transparent', boxShadow: `inset 0 0 0 1px ${SC_FILL_BOGEY_DK}` };
  /* Brief 290 — the bright marks: a bright blue edge over a 22% / 45% blue ground. */
  if (delta === 2) return { background: SC_FILL_DOUBLE_GROUND_DK, boxShadow: `inset 0 0 0 1px ${SC_FILL_DOUBLE_DK}` };
  return { background: SC_FILL_TRIPLE_DK, boxShadow: `inset 0 0 0 1px ${SC_FILL_DOUBLE_DK}` };
}

/** "{NTH}" plus whatever hole data exists: "· PAR 3 · 166 YDS". */
export function holeChipText(holeNo: number, hole: TeeHole | null | undefined): { lead: string; rest: string } {
  const parts: string[] = [];
  if (hole?.par != null && hole.par > 0) parts.push(`PAR ${hole.par}`);
  if (hole?.yards != null && hole.yards > 0) parts.push(`${hole.yards} YDS`);
  return { lead: ordinal(holeNo).toUpperCase(), rest: parts.length ? `· ${parts.join(' · ')}` : '' };
}

export function HoleChip({ holeNo, hole, style, onClick, expanded, compact = false }: { holeNo: number; hole?: TeeHole | null; style?: React.CSSProperties; onClick?: (e: React.MouseEvent) => void; expanded?: boolean; compact?: boolean }) {
  const { lead, rest: defaultRest } = holeChipText(holeNo, hole);
  const rest = compact ? (hole?.par != null && hole.par > 0 ? ` · PAR ${hole.par}` : '') : defaultRest;
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag
      data-testid="post-hole-chip"
      data-compact={compact ? 'true' : undefined}
      {...(onClick ? { type: 'button' as const, onClick, 'aria-expanded': !!expanded, 'aria-label': `${lead} ${rest}`.trim() } : {})}
      style={{
        height: compact ? 20 : 28,
        padding: compact ? '0 7px' : '0 10px',
        borderRadius: compact ? 7 : 9,
        ...CHIP_GLASS,
        boxSizing: 'border-box',
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 4 : 6,
        fontSize: compact ? 8.5 : 10.5,
        fontWeight: 700,
        letterSpacing: compact ? '0.08em' : '0.1em',
        whiteSpace: 'nowrap',
        color: INK,
        fontFamily: 'inherit',
        margin: 0,
        ...(compact ? { maxWidth: 'calc(100% - 12px)', overflow: 'hidden' } : null),
        ...(onClick ? { cursor: 'pointer' } : null),
        ...style,
      }}
    >
      <span style={{ flex: 'none' }}>{lead}</span>
      {rest ? <i style={{ fontStyle: 'normal', color: MUTE, fontWeight: 700, ...(compact ? { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' } : null) }}>{rest}</i> : null}
    </Tag>
  );
}

/** The expanded hole card (FEED MEDIA CHROME §2): kicker + par/yards, a
 *  divider, then STROKE INDEX and FIELD LOSES only when they exist. */
export function HoleCard({ facts, onClick }: { facts: HoleFacts; onClick?: (e: React.MouseEvent) => void }) {
  const title = holeFactsTitle(facts);
  const stats = [
    facts.strokeIndex != null ? { key: 'si', value: String(facts.strokeIndex), label: 'Stroke index' } : null,
    facts.field != null ? { key: 'field', value: facts.field, label: 'Field loses' } : null,
  ].filter((x): x is { key: string; value: string; label: string } => !!x);
  return (
    <button
      type="button"
      data-hole-card
      data-testid="post-hole-card"
      aria-expanded
      onClick={onClick}
      style={{
        position: 'absolute', left: 12, right: 12, top: 12, zIndex: 31,
        borderRadius: 18, ...CHIP_GLASS, boxSizing: 'border-box', margin: 0,
        display: 'flex', alignItems: 'center', gap: 14, color: INK, textAlign: 'left',
        fontFamily: 'inherit', cursor: 'pointer',
      }}
    >
      <span style={{ flex: 1, minWidth: 0, display: 'block' }}>
        <span style={{ display: 'block', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.16em', color: MUTE, textTransform: 'uppercase' }}>{facts.kicker}</span>
        {title ? <span data-hole-card-title style={{ display: 'block', marginTop: 3, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span> : null}
      </span>
      {stats.length ? <i aria-hidden data-hole-card-divider style={{ width: 1, height: 36, flex: 'none', background: 'rgba(255,255,255,0.14)' }} /> : null}
      {stats.map((c) => (
        <span key={c.key} data-hole-card-stat={c.key} style={{ display: 'block', flex: 'none', textAlign: 'center' }}>
          <b style={{ display: 'block', fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{c.value}</b>
          <span data-hole-card-label style={{ display: 'block', marginTop: 3, fontWeight: 700, color: MUTE, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{c.label}</span>
        </span>
      ))}
    </button>
  );
}

/** Feed media hole chip, tap to expand (FEED MEDIA CHROME §2). Chip at
 *  left/top 12; a tap expands it in place to the hole card, a second tap or a
 *  slide change (`resetKey`) collapses it. Both stop propagation so they never
 *  open the viewer or toggle play. Hole facts are read only after a tap
 *  (shared useCourseHoleFacts, cache reused). */
export function FeedHoleChip({ holeNo, hole, courseId, resetKey, onOpenChange }: { holeNo: number; hole?: TeeHole | null; courseId?: string | null; resetKey?: unknown; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => { setOpen(false); }, [resetKey, holeNo]);
  // FOLLOW-UP RULINGS §2(1): the media frame hides the video length while the card is open.
  React.useEffect(() => { onOpenChange?.(open); }, [open, onOpenChange]);
  React.useEffect(() => () => onOpenChange?.(false), [onOpenChange]);
  const { walk } = useCourseHoleFacts(courseId, open);
  const toggle = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); setOpen((v) => !v); };
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <span data-feed-hole-chip onPointerDown={stop} onDoubleClick={stop} onTouchStart={stop} style={{ display: 'contents' }}>
      {open
        ? <HoleCard facts={holeFacts(walk, holeNo, hole ? { par: hole.par, yards: hole.yards } : null)} onClick={toggle} />
        : <HoleChip holeNo={holeNo} hole={hole} onClick={toggle} expanded={false} style={{ position: 'absolute', left: 12, top: 12, zIndex: 31 }} />}
    </span>
  );
}

/** Feed card round row (mock A): score block, hole strip, chevron. The whole
 *  row is the scorecard door; it must never open the fullscreen viewer. */
export function FeedRoundRow({
  gross,
  toPar,
  shape,
  roundHoles,
  activeHole,
  onOpen,
}: {
  gross: number | null;
  toPar: number | null;
  /** Hole detail for the strip; null hides the strip and keeps the score. */
  shape: HoleShape | null;
  /** Declared round length (18 or 9) — the strip's column count. */
  roundHoles: number | null;
  /** The post's hole, outlined on the strip when present. */
  activeHole: number | null;
  onOpen: () => void;
}) {
  const cols = roundHoles === 9 ? 9 : 18;
  return (
    <button
      type="button"
      data-testid="post-round-row"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '11px 14px',
        width: '100%',
        background: 'transparent',
        border: 'none',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ flex: 'none' }}>
        <b style={{ display: 'block', fontSize: 13.5, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: INK }}>
          {gross ?? ''}
          {toPar != null && (
            <em style={{ fontStyle: 'normal', color: MUTE, fontWeight: 600, marginLeft: 4 }}>{signedScore(toPar)}</em>
          )}
        </b>
        <span style={{ display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: DIM, marginTop: 2 }}>
          ROUND
        </span>
      </div>
      {shape && (
        <div
          data-testid="post-round-strip"
          style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 2, alignItems: 'end', minWidth: 0 }}
        >
          {shape.holes.map((h) => {
            const delta = h.strokes != null && h.par != null ? h.strokes - h.par : null;
            return (
              <i
                key={h.holeNo}
                data-hole={h.holeNo}
                data-active={activeHole === h.holeNo ? 'true' : undefined}
                style={{
                  display: 'block',
                  height: 6,
                  borderRadius: 2,
                  ...barStyle(delta),
                  ...(activeHole === h.holeNo ? { outline: `1.5px solid ${INK}`, outlineOffset: 1 } : {}),
                }}
              />
            );
          })}
        </div>
      )}
      <span aria-hidden style={{ flex: 'none', fontSize: 16, color: DIM }}>›</span>
    </button>
  );
}

/** Fullscreen round pill (mock B): one glass pill in the caption block. */
export function FullscreenRoundPill({ gross, toPar, onOpen }: { gross: number | null; toPar: number | null; onOpen: () => void }) {
  return (
    <button
      type="button"
      data-testid="post-round-pill"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      style={{
        marginTop: 10,
        display: 'inline-flex',
        alignItems: 'center',
        height: 34,
        padding: '0 12px',
        borderRadius: 11,
        background: 'rgba(14,14,16,0.55)',
        border: '1px solid rgba(255,255,255,0.14)',
        width: 'max-content',
        maxWidth: '100%',
        fontSize: 12.5,
        fontWeight: 700,
        color: INK,
        cursor: 'pointer',
        pointerEvents: 'auto',
        fontFamily: 'inherit',
        textShadow: 'none',
      }}
    >
      <span>
        Round {gross ?? ''}
        {toPar != null && <em style={{ fontStyle: 'normal', color: MUTE, fontWeight: 600 }}> {signedScore(toPar)}</em>}
      </span>
      <span style={{ color: MUTE, fontWeight: 600 }}>{' · '}Scorecard ›</span>
    </button>
  );
}

/** Fullscreen hole chip (mock B): below the viewer's top bar, left aligned
 *  with the caption block, first slide only. Mounts INSIDE the chrome's fixed
 *  top container so `top: 100%` tracks the bar's real height (chevron-only vs
 *  course header) instead of a guessed offset. */
export function FullscreenHoleChipSlot({
  context,
  hole,
  activeSlide,
  item,
  holes,
}: {
  context: PostGolfContext | null | undefined;
  hole: TeeHole | null | undefined;
  activeSlide: number;
  item?: { id: string; displayOrder?: number };
  holes?: readonly TeeHole[];
}) {
  const holeNo = mediaHoleNo(context, item, activeSlide);
  if (holeNo == null) return null;
  const detail = holes?.find(h => h.hole_no === holeNo) ?? (hole?.hole_no === holeNo ? hole : null);
  return (
    <div
      data-testid="post-hole-chip-fs"
      style={{
        position: 'absolute',
        top: '100%',
        left: 'max(14px, env(safe-area-inset-left, 0px))',
        marginTop: 4,
        pointerEvents: 'none',
      }}
    >
      <HoleChip holeNo={holeNo} hole={detail} />
    </div>
  );
}
