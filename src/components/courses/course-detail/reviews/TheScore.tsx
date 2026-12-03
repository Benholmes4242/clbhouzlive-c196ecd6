/**
 * Brief 91 — THE SCORE, as a cp86-card under the rated page's first head.
 *
 * Left: the community score (viewer-excluding, REVIEWS_SAMPLE_1), its tier and
 * count ("3 ratings", or "3 other ratings" once you have rated). Right (only
 * when the viewer has rated): You in amber and its signed difference from the
 * community, coloured by sign (green above, red below, muted "Level" inside
 * |delta| < 0.05). No other raters means no community figure or comparison.
 * Optional names line (2–4) and distribution (from five, viewer-excluding).
 * The "/10" and the "Community" eyebrow stay gone.
 */
import React from 'react';
import { A, FIGS, courseSubScoreTone } from '@/features/courses/components/holes/analytical/tokens';
import { getRatingTier, getRatingTierLabel } from '@/lib/ratingTier';
import {
  RatingTierDistribution,
  type RatingTierDistributionData,
} from '@/components/courses/review/RatingTierDistribution';
import '../about/verdict83.css';
import '../about/lower86.css';
import './reviews91.css';

interface TheScoreProps {
  score: number | null;
  ratingCount: number;
  /** The viewer's own overall rating, or null when they have not rated. */
  viewerScore?: number | null;
  /** Five-band counts; passed only when the sample allows them. */
  distribution?: RatingTierDistributionData | null;
  /** 2–4: the raters' names and individual scores. */
  names?: React.ReactNode;
}

const Triangle: React.FC<{ up: boolean }> = ({ up }) => (
  <span
    aria-hidden
    style={{
      display: 'inline-block', width: 0, height: 0,
      borderLeft: '4px solid transparent', borderRight: '4px solid transparent',
      ...(up ? { borderBottom: '6px solid currentColor' } : { borderTop: '6px solid currentColor' }),
    }}
  />
);

const DeltaLine: React.FC<{ delta: number }> = ({ delta }) => {
  if (Math.abs(delta) < 0.05) {
    return (
      <div className="rv91-delta">
        <span aria-hidden style={{ display: 'inline-block', width: 8, height: 1.5, background: 'rgba(248,250,252,.55)' }} />
        Level
      </div>
    );
  }
  const up = delta > 0;
  return (
    <div className="rv91-delta">
      <span data-delta-figure style={{ ...FIGS, display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, color: up ? A.GREEN : A.RED }}>
        <Triangle up={up} />
        {Math.abs(delta).toFixed(1)}
      </span>
      {up ? 'above' : 'below'}
    </div>
  );
};

export const TheScore: React.FC<TheScoreProps> = ({ score, ratingCount, viewerScore, distribution, names }) => {
  const hasYou = viewerScore != null;
  return (
    <div className="cp86-card rv91-score">
      <div className="rv91-sc">
        {score != null && (
          <div className="rv91-l">
            <div className="cp83-big">
              <b data-community-score style={{ color: courseSubScoreTone(score) }}>{score.toFixed(1)}</b>
              <div>
                <span>{getRatingTierLabel(score)}</span>
                <small data-community-rater-count={ratingCount}>{ratingCount} {hasYou ? 'other ' : ''}{ratingCount === 1 ? 'rating' : 'ratings'}</small>
              </div>
            </div>
          </div>
        )}
        {hasYou && (
          <>
            {score != null && <i className="rv91-dv" aria-hidden />}
            <div className="rv91-you" data-viewer-delta>
              <span>You</span>
              <b>{viewerScore.toFixed(1)}</b>
              {score != null && <DeltaLine delta={Math.round((viewerScore - score) * 10) / 10} />}
            </div>
          </>
        )}
      </div>
      {names ? <div className="rv91-names">{names}</div> : null}
      {distribution && score != null ? (
        <div className="rv91-dist">
          <RatingTierDistribution distribution={distribution} activeTier={getRatingTier(score)} appearance="sample" />
        </div>
      ) : null}
    </div>
  );
};

export default TheScore;
