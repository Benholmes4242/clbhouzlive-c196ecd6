/**
 * Brief 181 — comments on the course Reviews tab.
 *
 * ONE OWNER: CourseReviewsTab is the only provider. It batches every rendered
 * review's comment count in a single useStoryEngagement('review', ids) read and
 * renders the tab's one comments sheet; a card only asks for its count and asks
 * the tab to open. A FlatReviewRow rendered outside the provider gets null and
 * draws no comment button, so other surfaces cannot grow a per-card read.
 */
import { createContext, useContext } from 'react';

export interface ReviewCommentsValue {
  /** Comment count for one review; 0 when unknown. */
  countFor(reviewId: string): number;
  /** Open the tab's comments sheet on a review, optionally on one comment. */
  open(reviewId: string, commentId?: string | null): void;
}

export const ReviewCommentsContext = createContext<ReviewCommentsValue | null>(null);

export const useReviewComments = (): ReviewCommentsValue | null => useContext(ReviewCommentsContext);
