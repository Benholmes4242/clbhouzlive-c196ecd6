// Architecture note (moved from AGENTS.md): Every Reviews state renders FlatReviewRow; RaterReviewRow is its handler-less wrapper.
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/** REVIEWS_STATE_2 signed-off person-led exception to the flat multi-review row.
 * A review owns its overall score; calibration refers to that same source.
 * REVIEWS_FIRST_RATING_1: shows the Course tab aggregate with its count beside it
 * (courseRatingFloor display rule); still no bars, distribution or categories.
 * playedMonth is a review-owned input only: current stored reviews omit it.
 * Brief 91: Head86 kicker/title, cp86 score card and captions, the shared review
 * card and a yt89 CTA; the existing tab owns the top seam.
 * Rater-context reads are isolated to person rows, never used as community data.
 * Reviews state-local rater context stays isolated from communitySample; module headers own each state contract to prevent context from becoming aggregate data. */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { courseTitleName } from '@/features/courses/_shared/courseLabel';
import type { CourseReview } from '@/hooks/useCourseReviews';
import { useSingleReviewContext } from '@/hooks/useSingleReviewContext';
import { calibrationFacts, isSingleReview, type RaterContext } from '@/lib/reviews/singleReview';
import { FIGS } from '@/features/courses/components/holes/analytical/tokens';
import { Head86 } from '../about/lower86Bits';
import { FlatReviewRow } from './reviewFlatBits';
import '../about/verdict83.css';
import '../you/you89.css';
import './reviews91.css';

interface SingleReviewProps {
  totalRatings: number;
  review?: CourseReview;
  isHighlighted?: boolean;
  /** Only the review's own known played month; no derived date is accepted. */
  playedMonth?: number | null;
  context?: RaterContext | null;
  onMediaClick: (index: number, el: HTMLElement | null) => void;
  onAddYours: () => void;
  /** RF3R: Course tab aggregate (course_rating_aggregates); shown with its count beside it. */
  communityScore?: number | null;
  communityCount?: number | null;
  /** RF5: the single rating is the viewer's own. */
  isViewerOwn?: boolean;
  courseName?: string;
  /** Brief 91: the tab's full card (like, report, read more, highlight, reply). */
  renderReview?: (review: CourseReview) => React.ReactNode;
}

export function SingleReview({ totalRatings, review, isHighlighted, playedMonth, context, onMediaClick, onAddYours, communityScore = null, communityCount = null, isViewerOwn = false, courseName = '', renderReview }: SingleReviewProps) {
  const { t } = useTranslation('courses');
  const titleName = courseTitleName(courseName) ?? t('courseDetail.thisCourse');
  const { data: fetchedContext } = useSingleReviewContext(context === undefined ? review?.user_id : undefined, review?.course_id ?? '');
  if (!isSingleReview(totalRatings)) return null;
  const facts = context === undefined ? fetchedContext : context;
  const calibration = review ? calibrationFacts(review, facts) : null;
  const gender = facts?.gender?.toLowerCase();
  const subject = gender === 'male' ? 'He' : gender === 'female' ? 'She' : 'They';
  const verb = subject === 'They' ? 'have' : 'has';
  const person = subject === 'He' ? 'a man' : subject === 'She' ? 'a woman' : 'someone';
  // RF6: first word of the same resolved name the rater row shows; pronoun from the calibration source.
  const object = subject === 'He' ? 'him' : subject === 'She' ? 'her' : 'them';
  const resolvedName = review?.user_profiles?.display_name || review?.user_profiles?.username || null;
  const firstName = resolvedName?.trim().split(/\s+/)[0] || null;
  const rest = ` got here first. Every golfer who rates it from now moves the number with ${object}.`;
  return <section className="rv91-page" data-reviews-state="one" aria-labelledby="reviews-one-title">
    <Head86 id="reviews-one-title" kicker="The first rating" title={`${titleName} is on the board`} />
    {communityScore != null && communityCount != null && <div className="cp86-card">
      <div className="cp83-big">
        <b data-community-score style={FIGS}>{Number(communityScore).toFixed(1)}</b>
        <div>
          <span>The community score</span>
          <small>{communityCount} {communityCount === 1 ? 'rating' : 'ratings'}</small>
        </div>
      </div>
    </div>}
    {isViewerOwn
      ? <p className="cp86-said"><b>You got here first.</b> The next golfer to rate it makes the score an average of two.</p>
      : <p className="cp86-lede">{firstName ? <InlineProMemberName userId={review?.user_id}>{firstName}</InlineProMemberName> : 'A golfer'}{rest}</p>}
    {review && (renderReview
      ? renderReview(review)
      : <RaterReviewRow review={review} isHighlighted={isHighlighted} context={facts} playedMonth={playedMonth} onMediaClick={onMediaClick} />)}
    {calibration && <p className="cp86-said" data-review-calibration>
      {calibration.everyCategory && <>{subject} gave it <b style={FIGS}>{review?.rating?.toFixed(1)}</b> on every category. </>}
      <b style={FIGS}>{subject} {verb} rated {calibration.coursesRated} courses and given {calibration.perfectTens} of them a ten</b> — so this is not {person} who hands them out.
    </p>}
    <div className="yt89-cta">
      <h3 data-first-rating-close>{isViewerOwn ? 'Change your rating?' : 'Add yours and the score becomes an average of two.'}</h3>
      <div className="yt89-btns">
        <button type="button" className={isViewerOwn ? 'yt89-btn yt89-dark' : 'yt89-btn yt89-solid'} onClick={onAddYours}>{isViewerOwn ? 'Edit yours' : 'Write a review'}</button>
      </div>
    </div>
  </section>;
}
/** Every Reviews state renders FlatReviewRow; this is its handler-less wrapper
 *  (standalone renders and pro-label checks). Context never feeds aggregates. */
export function RaterReviewRow({ review, context, playedMonth, onMediaClick, isHighlighted = false }: {
  review: CourseReview; context?: RaterContext | null; playedMonth?: number | null;
  isHighlighted?: boolean;
  onMediaClick: (index: number, el: HTMLElement | null) => void;
}) {
  const profile = review.user_profiles;
  return <FlatReviewRow review={review} displayName={profile?.display_name || profile?.username || 'Anonymous'} avatarUrl={profile?.profile_photo_url || null}
    context={context} playedMonth={playedMonth} isHighlighted={isHighlighted} onMediaClick={onMediaClick} />;
}
