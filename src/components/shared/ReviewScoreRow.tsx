/**
 * ReviewScoreRow — ONE review's overall and breakdown, in shared variants so
 * single-review surfaces cannot drift. Figures are always #FFFFFF; a null
 * value drops its cell; all-null renders nothing. Course aggregates are out
 * of scope.
 *  - 'card' (default, signed-off option A): grid `auto 1fr`, left edge,
 *    overall 26px leads behind a 1px hairline, then DESIGN, CONDITION,
 *    CLUBHOUSE, FACILITIES at 16px spread with even gaps (flex
 *    space-between, minimum columnGap 8), each figure centred over its own
 *    label; only present cells render; labels 9px. No

 *    overall → no block/divider, breakdown takes the width; no breakdown →
 *    overall alone, no divider.
 *  - 'feed' (Brief 142, media-first review cards): plain left-aligned row,
 *    all figures 17px centred over 8.5px labels, with an overall divider
 *    only when breakdown cells exist. Responsive gaps live in feed-media-chrome.css.
 *  - 'band' (Brief 99; now used by DossierCard100): the breakdown only,
 *    one equal centred column per present cell, figure 14px over a 7.5px
 *    label; no dividers or box. Brief 103 removed the profile photo band and
 *    its 'bandOverall' variant; profile review cards use 'feed'.
 *  - 'caption': the fullscreen viewer's small row (13.5px figures, 7px
 *    labels, gap 15) with the align and textShadow props. Also used by the
 *    narrow non-featured Explore ReviewTile for now.
 */
import React from 'react';
import { formatRatingValue } from '@/utils/formatters';
import { ScoreFigureRow } from './ScoreFigureRow';
import '@/components/feed/feed-media-chrome.css';
import '@/components/posts-tab/golfer/profilePosts99.css';

export interface ReviewScoreBreakdown {
  design: number | null;
  condition: number | null;
  clubhouse: number | null;
  facilities: number | null;
}

export interface ReviewScoreRowProps {
  overall: number | null;
  breakdown: ReviewScoreBreakdown;
  variant?: 'card' | 'caption' | 'feed' | 'band';
  align?: 'center' | 'left';
  textShadow?: string;
  style?: React.CSSProperties;
  /** Card variant only: the lead (overall) figure colour. Default #FFFFFF. */
  overallColor?: string;
}

const LABEL = 'rgba(255,255,255,0.50)';
const num = (v: number | null | undefined): number | null =>
  v == null || !Number.isFinite(Number(v)) ? null : Number(v);

export const ReviewScoreRow: React.FC<ReviewScoreRowProps> = ({ overall, breakdown, variant = 'card', align = 'center', textShadow, style, overallColor }) => {
  const cells = ([
    ['overall', 'OVERALL', num(overall)],
    ['design', 'DESIGN', num(breakdown.design)],
    ['condition', 'CONDITION', num(breakdown.condition)],
    ['clubhouse', 'CLUBHOUSE', num(breakdown.clubhouse)],
    ['facilities', 'FACILITIES', num(breakdown.facilities)],
  ] as const).filter((c) => c[2] != null) as [string, string, number][];
  if (cells.length === 0) return null;
  if (variant === 'band') {
    const rest = cells.filter((c) => c[0] !== 'overall');
    if (!rest.length) return null;
    return (
      <div data-review-score-row data-variant="band" className="pp99-band-row" style={{ gridTemplateColumns: `repeat(${rest.length}, minmax(0, 1fr))`, ...style }}>
        {rest.map(([key, label, value]) => (
          <div key={key} data-score-cell={key} className="pp99-band-cell">
            <span data-score-figure className="pp99-band-figure">{formatRatingValue(value)}</span>
            <span data-score-label className="pp99-band-label">{label}</span>
          </div>
        ))}
      </div>
    );
  }
  if (variant === 'feed') {
    const ov = cells[0][0] === 'overall' ? cells[0] : null;
    const rest = ov ? cells.slice(1) : cells;
    const cell = ([key, label, value]: [string, string, number]) => (
      <div key={key} data-score-cell={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', flex: 'none' }}>
        <span data-score-figure style={{ fontSize: 17, fontWeight: 700, lineHeight: 1, color: '#FFFFFF', fontVariantNumeric: 'tabular-nums lining-nums' }}>{formatRatingValue(value)}</span>
        <span data-score-label style={{ marginTop: 5, fontSize: 8.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(248,250,252,0.55)', whiteSpace: 'nowrap' }}>{label}</span>
      </div>
    );
    return (
      <div data-review-score-row data-review-score-container data-variant="feed" style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'flex-start', flexWrap: 'nowrap', minWidth: 0, ...style }}>
        {ov ? cell(ov) : null}
        {ov && rest.length ? <i aria-hidden data-score-divider style={{ width: 1, flex: 'none', alignSelf: 'stretch', background: 'rgba(255,255,255,0.12)' }} /> : null}
        {rest.map(cell)}
      </div>
    );
  }
  if (variant === 'card') {
    const ov = cells[0][0] === 'overall' ? cells[0] : null;
    const rest = ov ? cells.slice(1) : cells;
    return (
      <ScoreFigureRow
        name="review-score"
        lead={ov ? { key: ov[0], label: ov[1], value: formatRatingValue(ov[2]), ...(overallColor ? { color: overallColor } : {}) } : null}
        cells={rest.map(([key, label, value]) => ({ key, label, value: formatRatingValue(value) }))}
        dividerColor="rgba(255,255,255,0.10)"
        cellWeight={600}
        style={style}
      />
    );
  }
  return (
    <div
      data-review-score-row
      data-variant="caption"
      style={{ display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: 15, ...(textShadow ? { textShadow } : null), ...style }}
    >
      {cells.map(([key, label, value]) => (
        <div key={key} data-score-cell={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <span data-score-figure style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1, color: '#FFFFFF', fontVariantNumeric: 'tabular-nums lining-nums' }}>
            {formatRatingValue(value)}
          </span>
          <span data-score-label style={{ marginTop: 3, fontSize: 7, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: LABEL, whiteSpace: 'nowrap' }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
};

export default ReviewScoreRow;
