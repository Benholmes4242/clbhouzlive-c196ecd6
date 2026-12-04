/**
 * The ONE visibility rule for profile post lists (Brief 99): a round post
 * renders the round card or nothing (dropUnresolvedRounds), and a Top 10 post
 * whose block cannot be read is omitted (omitUnreadableTens). LightCardFeed
 * and the golfer grid both read this hook, so the two views can never
 * disagree. Same input → same Top 10 batch key, so no second read.
 */
import { useMemo } from 'react';
import type { FeedPost } from '@/components/media-system/types/media';
import type { PostRound } from '@/hooks/feed/usePostRounds';
import { useTenPostBlocks } from '@/components/topTen/useTenBlocks';
import { omitUnreadableTens } from '@/components/topTen/topTenModel';
import { dropUnresolvedRounds } from '@/components/feed/dropUnresolvedRounds';

export function useVisibleFeedPosts(
  incomingPosts: FeedPost[],
  postScoreIdMap: Map<string, string> | undefined,
  postRoundMap: Map<string, PostRound> | undefined,
  postRoundsSettled: boolean,
) {
  const tenPosts = useTenPostBlocks(incomingPosts.filter(p => p.postType === 'top_ten').map(p => p.id));
  const posts = useMemo(
    () => omitUnreadableTens(dropUnresolvedRounds(incomingPosts, postScoreIdMap, postRoundMap, postRoundsSettled), tenPosts.map, tenPosts.settled),
    [incomingPosts, postScoreIdMap, postRoundMap, postRoundsSettled, tenPosts.map, tenPosts.settled],
  );
  return { posts, tenPosts };
}
