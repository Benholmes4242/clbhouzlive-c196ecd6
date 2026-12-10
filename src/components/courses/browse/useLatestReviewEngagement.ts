/**
 * Brief 145 — like and comment for the Latest reviews rail. Reads only the ids
 * the rail shows (isCompleteReview → railReviews, cap 20) through the SAME
 * hooks the review card uses (useContentReactions, useStoryEngagement), so a
 * like on a tile and the card agree: the reactions mutation patches every
 * window holding the id and invalidates the whole family on settle.
 */
import { useMemo, useState } from 'react';
import type { LatestReview } from '@/components/explore-tab-new/courseled/hooks/useLatestReviews';
import { useContentReactions } from '@/components/explore-tab-new/courseled/hooks/useContentReactions';
import { useStoryEngagement } from '@/features/stories/useStoryEngagement';
import { railReviews, type RailEngagement } from '../ReviewRailSlot';
import { isCompleteReview } from './LatestReviewsSection';

export function latestReviewRailIds(reviews: readonly LatestReview[]): string[] {
  return railReviews(reviews.filter(isCompleteReview)).map((r) => r.reviewId).filter((id): id is string => !!id);
}

export function useLatestReviewEngagement(reviews: readonly LatestReview[]): { engagement: RailEngagement; commentsId: string | null; closeComments: () => void } {
  const ids = useMemo(() => latestReviewRailIds(reviews), [reviews]);
  const targets = useMemo(() => ids.map((id) => ({ type: 'review' as const, id })), [ids]);
  const reactions = useContentReactions(targets);
  const counts = useStoryEngagement('review', ids);
  const [commentsId, setCommentsId] = useState<string | null>(null);
  const engagement = useMemo<RailEngagement>(() => ({
    hidden: !reactions.viewerId || reactions.unavailable,
    viewerId: reactions.viewerId,
    stateFor: (id) => reactions.stateFor('review', id),
    toggle: (id) => reactions.toggle('review', id),
    commentCountFor: (id) => counts.engagementFor(id).commentCount,
    openComments: (id) => setCommentsId(id),
  }), [reactions, counts]);
  return { engagement, commentsId, closeComments: () => setCommentsId(null) };
}
