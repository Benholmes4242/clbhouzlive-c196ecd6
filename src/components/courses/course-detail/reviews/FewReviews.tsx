import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/** Brief 91: the one rated page for every total from two up (2–4 few, 5–9
 * five-to-nine, 10+ ten-plus). Sections: score, what they scored, your review,
 * people you know, the list with sort from eight, add yours. Aggregates stay
 * viewer-excluding through communitySample.
 * The existing course circle means outgoing follows; it marks only
 * already-visible, blocked-filtered prose rows. Missing identities stay unnamed.
 * Reviews States 3/4 share FewReviews and RatingTierDistribution to prevent population drift. */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { courseTitleName } from '@/features/courses/_shared/courseLabel';
import type { CourseReview } from '@/hooks/useCourseReviews';
import { useMembersWhoPlayedCourse } from '@/hooks/useMembersWhoPlayedCourse';
import { hasRatingDistribution, isFewReviews, isFiveToNineReviews, isTenPlusReviews } from '@/lib/reviews/sampleRules';
import { capitalizedRatings, fewReviewFacts, partitionKnownReviews, type ReviewsCommunity } from '@/lib/reviews/fewReviews';
import { ctaBody, knownTitle, listHead } from '@/lib/reviews/reviews91Rules';
import { Head86, Section86 } from '../about/lower86Bits';
import { TheScore } from './TheScore';
import { WhatTheyScored } from './WhatTheyScored';
import { RaterReviewRow } from './SingleReview';
import '../you/you89.css';
import './reviews91.css';

interface FewReviewsProps {
  community: ReviewsCommunity;
  reviews: CourseReview[];
  viewerId?: string;
  courseId: string;
  courseName: string;
  highlightedReviewId?: string | null;
  onMediaClick: (review: CourseReview, index: number, el: HTMLElement | null) => void;
  /** Section C, built by the tab. */
  ownReview: React.ReactNode;
  onWrite: () => void;
  renderReview?: (review: CourseReview) => React.ReactNode;
  /** The sort control, shown as the list head's meta. */
  listMeta?: React.ReactNode;
  /** The open sort tile, directly under the list head. */
  listTop?: React.ReactNode;
}

const firstName = (review: CourseReview) => {
  const profile = review.user_profiles;
  const full = profile?.display_name?.trim() || profile?.username?.trim();
  return full ? full.split(/\s+/)[0] : null;
};

export function FewReviews({ community, reviews, viewerId, courseId, courseName, highlightedReviewId, onMediaClick, ownReview, onWrite, renderReview, listMeta, listTop }: FewReviewsProps) {
  const { t } = useTranslation('courses');
  const titleName = courseTitleName(courseName) ?? t('courseDetail.thisCourse');
  const { data: members } = useMembersWhoPlayedCourse(viewerId ? courseId : undefined, viewerId);
  const total = community.totalRatingCount;
  const few = isFewReviews(total);
  const stateFour = isFiveToNineReviews(total);
  if (!few && !stateFour && !isTenPlusReviews(total)) return null;
  const ids = new Set(community.communityRows.map(row => row.id));
  const visible = reviews.filter(review => ids.has(review.id));
  const { known, others } = partitionKnownReviews(visible, new Set(members?.members.filter(member => member.in_circle).map(member => member.user_id) ?? []));
  const facts = fewReviewFacts(community);
  const ratedViewer = community.viewerScore != null;
  const mine = viewerId ? reviews.find(review => review.user_id === viewerId) : undefined;
  const ownScores = mine ? { design: mine.design_score ?? null, condition: mine.condition_score ?? null, clubhouse: mine.clubhouse_score ?? null, facilities: mine.facilities_score ?? null } : null;
  const render = (review: CourseReview) => <React.Fragment key={review.id}>{renderReview
    ? renderReview(review)
    : <RaterReviewRow review={review} isHighlighted={review.id === highlightedReviewId} onMediaClick={(index, el) => onMediaClick(review, index, el)} />}</React.Fragment>;

  const identities = community.communityRows.map(row => {
    const review = visible.find(review => review.id === row.id);
    return { name: review ? firstName(review) ?? undefined : undefined, userId: review?.user_id, rating: row.rating };
  });
  const names = few ? <>
    {identities.every(person => person.name) && <>{new Intl.ListFormat('en-GB').formatToParts(identities.map(person => person.name ?? '')).map((part, index, parts) => part.type === 'element' ? <InlineProMemberName key={index} userId={identities[parts.slice(0, index).filter(previous => previous.type === 'element').length]?.userId}>{part.value}</InlineProMemberName> : part.value)} · </>}
    <span data-individual-scores>{new Intl.ListFormat('en-GB').format(identities.map(person => person.rating?.toFixed(1) ?? ''))}</span>
  </> : undefined;

  const kicker = `${capitalizedRatings(total)} golfers have rated it`;
  const showList = others.length > 0;
  const head = listHead({ preceded: !!ownReview || known.length > 0, count: others.length });
  const cta = !ownReview && !ratedViewer ? ctaBody(community.ratingCount, titleName, community.score) : null;

  return <div className="rv91-page" data-reviews-state={few ? 'few' : stateFour ? 'five-to-nine' : 'ten-plus'} data-community-count={facts?.count} data-community-spread={facts?.spread}>
    <Section86 testId="reviews-score">
      {facts ? <>
        <div data-community-headline><Head86 kicker={kicker} title={`${titleName} sits at ${community.score?.toFixed(1)}`} /></div>
        <TheScore score={community.score} ratingCount={community.ratingCount} viewerScore={community.viewerScore} names={names}
          distribution={!few && hasRatingDistribution(community.ratingCount) ? community.distribution : null} />
      </> : <>
        <Head86 kicker={kicker} title="The score builds from here" />
        <p className="cp86-lede">One more rating and {titleName} has a community score.</p>
      </>}
    </Section86>
    {facts && <WhatTheyScored aggregates={community.categories} you={ownScores} />}
    {ownReview}
    {known.length > 0 && <Section86 testId="reviews-known">
      <Head86 kicker="People you know" title={knownTitle(known.map(review => ({ name: firstName(review), rating: review.rating ?? null })))} meta={showList ? undefined : listMeta} />
      {!showList && listTop}
      {known.map(render)}
    </Section86>}
    {showList && <Section86 testId="reviews-list">
      <Head86 kicker={head.kicker} title={head.title} meta={listMeta} />
      {listTop}
      {others.map(render)}
    </Section86>}
    {!ownReview && !ratedViewer && <div className="yt89-cta" data-reviews-cta>
      <h3>Played it? Add yours.</h3>
      {cta && <p>{cta}</p>}
      <div className="yt89-btns"><button type="button" className="yt89-btn yt89-solid" onClick={onWrite}>Write a review</button></div>
    </div>}
  </div>;
}
