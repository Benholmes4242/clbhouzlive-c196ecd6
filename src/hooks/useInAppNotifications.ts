import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from './useSupabaseSession';
import { useActiveActor } from '@/context/ActiveActorContext';
import {
  handleEngagementNotification,
  type NotificationRealtimeRow,
} from '@/lib/postEngagementRealtime';


/**
 * Brief 159 §6d — the push_notification_queue listener, its toast and sound
 * were removed: that table is readable only by the service role, so the
 * listener could never fire. The two notifications listeners stay unchanged.
 */
export function useInAppNotifications() {
  const { user } = useSupabaseSession();
  const subscriptionRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Subscribe to notification queue + invalidate per-actor unread on any new
  // notification routed to the user OR to a business they manage.
  const queryClient = useQueryClient();
  const { availableActors } = useActiveActor();
  const businessActorIds = availableActors
    .filter(a => a.type === 'business')
    .map(a => a.id);
  const businessKey = businessActorIds.join(',');

  useEffect(() => {
    if (!user) return;

    const invalidateUnread = () => {
      queryClient.invalidateQueries({ queryKey: ['actor-unread-counts'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['activity-unread-count'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['activity-v2'], exact: false });
    };

    /**
     * THE CONTENT HALF OF THE SAME EVENT (BRIEF_REALTIME_COUNTS_AND_MENTION_TAP
     * §A1). `invalidateUnread` refreshes the BADGES; this refreshes the POST the
     * notification is about, on the channel that already exists — no per-post
     * subscription, so a feed of thirty cards still opens zero extra channels.
     *
     * CAVEAT (§A3): the counts are written straight into the caches, so they
     * move whether or not the feed query is mounted; the comment-list
     * invalidation inside `refreshPostEngagement` only acts on a MOUNTED query,
     * because `refetchOnMount: false` is app-wide and is not this brief's job.
     */
    const refreshNotifiedPost = (row: unknown) =>
      handleEngagementNotification(queryClient, (row ?? {}) as NotificationRealtimeRow);



    const channel = supabase
      .channel(`inapp_notifications_${user.id}`)
      // Personal-recipient notification inserts → refresh badges AND the post
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          invalidateUnread();
          refreshNotifiedPost(payload.new);
        },
      );

    // Business-recipient notification inserts (shared inbox) → same two halves
    if (businessActorIds.length > 0) {
      channel.on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_actor_id=in.(${businessActorIds.join(',')})`,
        },
        (payload) => {
          invalidateUnread();
          refreshNotifiedPost(payload.new);
        },
      );
    }


    channel.subscribe();
    subscriptionRef.current = channel;

    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, queryClient, businessKey]);

  return null;
}
