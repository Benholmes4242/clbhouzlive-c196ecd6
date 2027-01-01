/** Standalone featured slots own canonical actor-aware follow reads/mutations.
 * FeedCard instead passes its existing gated score-post handler directly.
 * Keeping this adapter outside FeaturedRoundCard preserves isolated rendering.
 * Brief 289: the standalone slots show the WEEK'S PICK (Home rail, Explore),
 * so they render the award. FeedCard's inline Featured heroes keep
 * FeaturedRoundCard.
 */
import type { ComponentProps } from 'react';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useFollowState } from '@/hooks/useFollowState';
import { useToggleFollow } from '@/hooks/useToggleFollow';
import type { FeaturedRoundCard } from './FeaturedRoundCard';
import { RoundOfTheWeekAward } from './RoundOfTheWeekAward';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';

export function ConnectedFeaturedRoundCard(props: ComponentProps<typeof FeaturedRoundCard>) {
  const { activeActor } = useActiveActor();
  const viewerActorType = activeActor?.type ?? 'personal';
  const viewerActorId = activeActor?.id ?? props.viewerId;
  const mine = props.viewerId === props.round.user_id;
  const { isFollowing } = useFollowState({ viewerActorType, viewerActorId, targetActorType: 'personal', targetActorId: mine ? undefined : props.round.user_id });
  const toggle = useToggleFollow();
  return <RoundOfTheWeekAward {...props} isFollowed={isFollowing ?? props.isFollowed} onFollow={props.viewerId && !mine ? () => {
    if (gateGuestActionNow('follow', { firstName: props.round.display_name?.trim().split(/\s+/)[0] || undefined })) return; // Brief 288
    if (!props.viewerId || !viewerActorId || toggle.isPending || isFollowing === undefined) return;
    toggle.mutate({ viewerActorType, viewerActorId, viewerUserId: props.viewerId, targetActorType: 'personal', targetActorId: props.round.user_id, targetUserId: props.round.user_id, isFollowing });
  } : undefined} />;
}