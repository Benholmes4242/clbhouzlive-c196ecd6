/**
 * CRM1 — WHAT PEOPLE SAY reads the Reviews tab's source.
 *
 * Every figure comes from the SAME community sample the Reviews tab uses:
 * useCourseReviewSample + reviewsCommunitySample, wired exactly as
 * CourseReviewsTab wires it. The sample EXCLUDES the viewer, whose own score
 * appears separately as the amber YOU pill — so both tabs print the same
 * numbers for the same course. useCourseRatingAggregates and
 * useUserCourseRating are no longer read here.
 *
 * FIGURE BLOCK (CRM1.3/1.4, gated by CRM2.1): the Reviews tab's arrangement —
 * 48px ink score, tier word over the numeral rating count beside it, both ink
 * (no courseSubScoreTone), and the amber YOU pill at the right-hand end when
 * the viewer has rated and a delta exists. The tier word renders only at two
 * or more community ratings (hasCommunityAverage, the same gate the Reviews
 * tab enforces); at one community rating its slot collapses entirely.
 *
 * ERROR (CRM2.2): a failed fetch renders NOTHING, exactly like loading — the
 * "No one's scored yet" invitation may only run on a successful empty fetch.
 *
 * CATEGORY BARS (CRM1.5/1.6, 2×2 grid): the shared CategoryBarGrid renders
 * directly beneath the figure block whenever there are at least two community
 * ratings, at every count above; below two, nothing takes its place. The
 * CategoryScores "pairs" block is removed from this component only.
 *
 * BRIEF 86 (Part B): the full state is one ov48 card — 56px overall, band word,
 * count, the viewer's amber rating with YOU and a gap word (RATING_IN_LINE_DELTA),
 * category bars with amber ticks where the viewer scored, and two tile buttons.
 * The title names the best-rated category. The YOU pill and caption are gone.
 * The bars keep the CRM2.1 two-rating gate (hasCommunityAverage via fewReviewFacts).
 *
 * ONLY-RATER STATE (CRM1.7b): when the single rating is the viewer's own,
 * there is no community figure — the section says so and shows the viewer's
 * score in amber instead.
 */
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useCourseReviewSample } from '@/hooks/useCourseReviewSample';
import { reviewsCommunitySample } from '@/lib/reviews/communitySample';
import { fewReviewFacts } from '@/lib/reviews/fewReviews';
import { hasCommunityAverage } from '@/lib/reviews/sampleRules';
import { getRatingTierLabel } from '@/lib/ratingTier';
import { SURFACE } from '@/lib/tokens/surface';
import { A, SANS, FIGS } from '@/features/courses/components/holes/analytical/tokens';
import { CategoryBarGrid } from '@/components/shared/CategoryBarGrid';
import AboutSection, { AboutHairline } from './AboutSection';
import { shotsInWords } from './courseVerdict';
import { Head86, Section86, Shell87 } from './lower86Bits';

/** Brief 87 S17 — the smallest settled card (the 1–2 rating card) is taller. */
export const WPS_SHELL_CARD = 56;
import { ratingsTitle, viewerGap } from './lower86Rules';
import { formatNumber } from '@/i18n/format';
import './states87.css';

interface WhatPeopleSayProps {
  courseId: string;
  courseName: string;
  onRateClick: () => void;
  /** Opens the Reviews tab, where the same community figures live beside reviews. */
  onSeeAllReviews?: () => void;
}

const WhatPeopleSay: React.FC<WhatPeopleSayProps> = ({
  courseId,
  courseName,
  onRateClick,
  onSeeAllReviews,
}) => {
  const { t } = useTranslation('courses');
  const { user } = useSupabaseSession();
  const { data: sampleRows, isLoading, isError } = useCourseReviewSample(courseId, user?.id);
  const community = useMemo(() => reviewsCommunitySample(sampleRows ?? [], user?.id), [sampleRows, user?.id]);

  const heading = t('courseDetail.sections.whatPeopleSay');
  const total = community.totalRatingCount;
  const count = community.ratingCount;
  const score = community.score;
  const yours = community.viewerScore;

  const rateAction = (
    <button
      type="button"
      onClick={onRateClick}
      style={{
        display: 'inline-block',
        marginTop: 14,
        background: 'rgba(255,255,255,0.06)',
        border: `1px solid ${A.BORDER}`,
        borderRadius: 11,
        padding: '8px 14px',
        cursor: 'pointer',
        fontFamily: SANS,
        fontSize: 13,
        fontWeight: 700,
        color: A.INK,
        textAlign: 'left',
      }}
    >
      {yours != null ? t('courseDetail.place.editRating') : t('courseDetail.communityScore.rateThis')}
    </button>
  );

  const seeAll = onSeeAllReviews ? (
    <>
      <AboutHairline style={{ marginTop: 18 }} />
      <button
        type="button"
        onClick={onSeeAllReviews}
        style={{
          display: 'block',
          width: '100%',
          textAlign: 'left',
          background: 'transparent',
          border: 0,
          padding: '14px 0 0',
          cursor: 'pointer',
          fontFamily: SANS,
        }}
      >
        <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: A.INK }}>
          {t('courseDetail.communityScore.seeAllReviews')} ›
        </span>
        <span style={{ display: 'block', marginTop: 5, fontSize: 11, lineHeight: 1.5, color: A.DIM }}>
          {t('courseDetail.rating.allReviewsSub')}
        </span>
      </button>
    </>
  ) : null;

  // The sample is in flight: 0 would state something untrue.
  if (isLoading) return <Shell87 testId="what-people-say" card={WPS_SHELL_CARD} />;

  // CRM2.2 — an error is not an absence: a failed fetch renders nothing, so
  // the "No one's scored yet" invitation below can only mean a genuinely
  // empty, successfully fetched sample.
  if (isError) return null;

  /* Brief 87 S11 — NO RATINGS: one line and one filled ink button (not amber). */
  if (total === 0) {
    return (
      <Section86 testId="what-people-say">
        <Head86 kicker={t('courseDetail.reviewsHead.kicker')} title={t('courseDetail.reviewsHead.none87', { defaultValue: 'No ratings yet' })} />
        <p className="cp87-cap" data-wps-none>{t('courseDetail.reviewsHead.beFirst87', { defaultValue: 'Be the first to rate it.' })}</p>
        <div className="cp87-fillrow">
          <button type="button" className="cp87-fill" onClick={onRateClick} data-wps-rate>
            {t('courseDetail.communityScore.rateThis')}
          </button>
        </div>
      </Section86>
    );
  }

  /* Brief 87 S10 — 1–2 RATINGS: no average (the 3-rating rule), the count, the
     viewer's own rating in amber when given (no gap word), no category bars.
     Replaces the CRM2.1 two-rating bar gate and the CRM1.7b only-rater state. */
  if (total < 3) {
    return (
      <Section86 testId="what-people-say">
        <Head86 kicker={t('courseDetail.reviewsHead.kicker')} title={t('courseDetail.reviewsHead.notEnough87', { defaultValue: 'Not enough ratings yet' })} />
        <div className="cp86-card" data-wps-card data-wps-few={total}>
          <div className="cp86-rate">
            <div className="cp87-few">
              <b data-wps-few-count>{total === 1 ? '1 rating so far' : `${formatNumber(total)} ratings so far`}</b>
              <small>The average shows from 3</small>
            </div>
            {yours != null ? (
              <div className="cp86-ryou" data-viewer-delta>
                <b>{yours.toFixed(1)}</b>
                <span>{t('courseDetail.records.you', { defaultValue: 'You' })}</span>
              </div>
            ) : null}
          </div>
        </div>
        <div className="cp86-btns" data-wps-buttons style={onSeeAllReviews ? undefined : { gridTemplateColumns: 'auto' }}>
          <button type="button" className="cp86-btn" onClick={onRateClick} data-wps-rate>
            {yours != null ? t('courseDetail.place.editRating') : t('courseDetail.communityScore.rateThis')}
          </button>
          {onSeeAllReviews ? (
            <button type="button" className="cp86-btn cp86-row" onClick={onSeeAllReviews} data-wps-see-all>
              <span>{total === 2 ? 'See both reviews' : 'See the review'}</span>
              <span aria-hidden="true">›</span>
            </button>
          ) : null}
        </div>
      </Section86>
    );
  }

  /* Brief 86 B1 — the title names the best-rated category; with no category
     figures yet it keeps the CRM1.2 headline (states are Brief 87). */
  const facts = fewReviewFacts(community);
  const named = facts ? ratingsTitle(facts.bands) : null;
  const title = !named
    ? t('courseDetail.reviewsHead.title', { count, score: (score ?? 0).toFixed(1), golfers: shotsInWords(count) })
    : named.kind === 'one'
      ? t('courseDetail.reviewsHead.highestOne', { a: named.a, defaultValue: `${named.a} rates highest` })
      : named.kind === 'two'
        ? t('courseDetail.reviewsHead.highestTwo', { a: named.a, b: named.b.toLowerCase(), defaultValue: `${named.a} and ${named.b.toLowerCase()} rate highest` })
        : t('courseDetail.reviewsHead.highestEven', { defaultValue: 'Rated evenly across the board' });

  const ratedViewer = yours != null;
  const viewerRow = ratedViewer && user?.id
    ? (sampleRows ?? []).find((r) => r.user_id === user.id && r.rating != null && Number.isFinite(r.rating))
    : undefined;
  const youBy: Record<string, number | null | undefined> = {
    design: viewerRow?.design_score,
    condition: viewerRow?.condition_score,
    clubhouse: viewerRow?.clubhouse_score,
    facilities: viewerRow?.facilities_score,
  };
  const gap = ratedViewer && score != null ? viewerGap(yours as number, score) : null;
  const gapText = !gap
    ? null
    : gap.kind === 'inLine'
      ? t('courseDetail.reviewsHead.inLine', { defaultValue: 'In line' })
      : gap.kind === 'below'
        ? t('courseDetail.reviewsHead.below', { d: gap.d, defaultValue: `${gap.d} below` })
        : t('courseDetail.reviewsHead.above', { d: gap.d, defaultValue: `${gap.d} above` });

  return (
    <Section86 testId="what-people-say">
      <Head86 kicker={t('courseDetail.reviewsHead.kicker')} title={title} />
      <div className="cp86-card" data-wps-card>
        <div className="cp86-rate">
          <b data-community-score>{score?.toFixed(1)}</b>
          <div className="cp86-rl">
            {/* CRM2.1 — the band word needs two community ratings; below that its slot collapses. */}
            {hasCommunityAverage(count) && <span data-wps-band>{getRatingTierLabel(score)}</span>}
            <small data-community-rater-count={count}>{count} {count === 1 ? 'rating' : 'ratings'}</small>
          </div>
          {ratedViewer ? (
            <div className="cp86-ryou" data-viewer-delta>
              <b>{(yours as number).toFixed(1)}</b>
              <span>{t('courseDetail.records.you', { defaultValue: 'You' })}</span>
              {gapText ? <small data-viewer-gap={gap?.kind}>{gapText}</small> : null}
            </div>
          ) : null}
        </div>

        {/* CRM1.6 — the shared 2×2 category bars, two community ratings and up. */}
        {facts && facts.bands.length > 0 && (
          <div className="cp86-cats">
            <CategoryBarGrid
              viewerTicks
              items={facts.bands.map((b) => ({ key: b.key, label: b.label, value: b.mean, you: ratedViewer ? youBy[b.key] ?? null : null }))}
            />
          </div>
        )}
      </div>

      <div className="cp86-btns" data-wps-buttons style={onSeeAllReviews ? undefined : { gridTemplateColumns: 'auto' }}>
        <button type="button" className="cp86-btn" onClick={onRateClick} data-wps-rate>
          {yours != null ? t('courseDetail.place.editRating') : t('courseDetail.communityScore.rateThis')}
        </button>
        {onSeeAllReviews ? (
          <button type="button" className="cp86-btn cp86-row" onClick={onSeeAllReviews} data-wps-see-all>
            <span>{t('courseDetail.reviewsHead.seeAllN', { count, n: formatNumber(count), defaultValue: `See all ${formatNumber(count)} reviews` })}</span>
            <span aria-hidden="true">›</span>
          </button>
        ) : null}
      </div>
    </Section86>
  );
};

export default WhatPeopleSay;
