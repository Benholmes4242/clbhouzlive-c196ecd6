import { ReviewRailSlot, type RailEngagement } from '../ReviewRailSlot';
import type { LatestReview } from '@/components/explore-tab-new/courseled/hooks/useLatestReviews';

import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import './coursesTab118.css';
import { LatestReviewsShell } from './sectionShells';

export { isCompleteReview } from './completeReview';
import { isCompleteReview } from './completeReview';

/** Kept as an export for existing callers; Brief 118 owns the class geometry. */
export const LATEST_REVIEWS_WRAP = { marginTop: 34 };

/** LATEST REVIEWS — the page ends at these rails; no sheet (BRIEF_COURSES_PAGE_DEVICE_REVISION §2).
 *  LATEST_REVIEWS_MAGAZINE: kicker "In golfers' words", then the two rails. */
export function LatestReviewsSection({ reviews, onReviewPress, loading = false, engagement }: {
  reviews: LatestReview[];
  /** Waiting for reviews: draw the shell rather than nothing. */
  loading?: boolean;
  onReviewPress: (r: LatestReview) => void;
  /** Brief 145: like/comment wiring from the page; absent → no actions. */
  engagement?: RailEngagement;
}) {
  // 80C: this section shows only complete reviews; other surfaces keep every review.
  const complete = reviews.filter(isCompleteReview);
  if (complete.length === 0) return loading ? <LatestReviewsShell /> : null;
  return (
    <section className="ct118-section" style={LATEST_REVIEWS_WRAP}>
      <Head86 kicker="In golfers’ words" title="Latest reviews" />
      <div style={{ marginTop: 14 }}>
        <ReviewRailSlot reviews={complete} onReviewPress={onReviewPress} engagement={engagement} />
      </div>
    </section>
  );
}
