import { handicapTabRoute } from '@/lib/handicap/handicapTabRoute';
/**
 * useMemberTapResolver — tapping another member inside the handicap area
 * resolves DIRECTLY to one of two destinations. There is no intermediate
 * sheet on this path any more, because another member's handicap page is
 * private to them.
 *
 *   clbhouz_synced_full | _duelsOnly | _empty -> COMPARE SHEET
 *   clbhouz_not_synced                        -> NUDGE TO SYNC
 *
 * THIS HIDES A SURFACE, IT IS NOT A DATA-PRIVACY CHANGE. The compare sheet
 * still reads the other member's WHS figures through
 * whs_connection_publicly_visible(); nothing here narrows what may be read.
 *
 * THE STATE IS NOT RE-DERIVED HERE. It comes from the same
 * deriveSheetStateFromSnapshot rule the retired friend sheet used. The rivalry argument is
 * deliberately omitted: full and duels-only both land on compare, so
 * fetching rivalries would cost a round trip that cannot change the answer.
 *
 * UNRESOLVABLE MEANS NOTHING HAPPENS. A failed lookup, a missing user id or
 * a snapshot the RPC declines to return leaves the tap inert. We never fall
 * back to the handicap page, and never open compare against an id we could
 * not confirm.
 */
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import {
  friendHybridSnapshotKey,
  type FriendHybridSnapshot,
} from '@/lib/whs/hooks/useFriendHybridSnapshot';
import { useStartConversation } from '@/hooks/messaging/useStartConversation';
import { getFirstName } from './parts/_shared/formatName';
import { deriveSheetStateFromSnapshot } from './parts/_shared/deriveSheetState';

/**
 * WHICH DOOR OPENED. Returned additively so a caller can instrument the
 * outcome without re-deriving the state — a second derivation is a second
 * resolver. 'unresolved' means nothing happened: no id, no snapshot, no
 * passport, or a failed lookup.
 */
export type MemberTapOutcome = 'compare' | 'nudge' | 'unresolved';

export interface MemberTapArgs {
  /** For clbhouz members. */
  targetUserId?: string | null;
}

/** The compare destination. One string, one place. */
export function compareRouteFor(userId: string): string {
  return handicapTabRoute({ compare: userId });
}

export function useMemberTapResolver() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSupabaseSession();
  const { t } = useTranslation('common');
  const { start: startConversation } = useStartConversation();
  const viewerId = user?.id ?? null;

  const resolve = useCallback(
    async (args: MemberTapArgs): Promise<MemberTapOutcome> => {
      const targetUserId = args.targetUserId ?? null;

      // No clbhouz identity to resolve: nothing to open.
      if (!targetUserId) return 'unresolved';

      // SELF IS NEVER ROUTED THROUGH HERE. A member's own handicap page is
      // untouched by this change; callers guard, and this is the backstop.
      if (viewerId && targetUserId === viewerId) {
        navigate('/handicap');
        return 'unresolved';
      }
      if (!viewerId) return 'unresolved';

      let snapshot: FriendHybridSnapshot | null = null;
      try {
        snapshot = await queryClient.fetchQuery({
          queryKey: friendHybridSnapshotKey(viewerId, targetUserId),
          staleTime: 30_000,
          gcTime: 5 * 60_000,
          queryFn: async () => {
            const { data, error } = await supabase.rpc('get_friend_hybrid_snapshot', {
              p_viewer_id: viewerId,
              p_target_user_id: targetUserId,
            } as never);
            if (error) throw error;
            return (data as unknown as FriendHybridSnapshot) ?? null;
          },
        });
      } catch {
        // Inert on failure — see the header note.
        return 'unresolved';
      }
      if (!snapshot) return 'unresolved';

      const state = deriveSheetStateFromSnapshot({ snapshot, rivalry: undefined });

      if (state.kind === 'clbhouz_not_synced') {
        // ALREADY A MEMBER, just no official handicap connected. An
        // invite-to-clbhouz sheet here would be telling an existing member
        // to join, so this opens a direct thread with an editable draft
        // instead. The draft is never sent automatically.
        //
        // THE SENDER IS FORCED PERSONAL. The member may be acting as a
        // business elsewhere in the app; a nudge about someone's handicap can
        // only come from the person.
        await startConversation(
          { actorType: 'personal', actorId: targetUserId },
          t('handicap.circle.nudge.draft', {
            name: getFirstName(snapshot.profile.display_name ?? snapshot.profile.username ?? ''),
          }),
          { asActor: { actorType: 'personal', actorId: viewerId } },
        );
        return 'nudge';
      }


      navigate(compareRouteFor(targetUserId));
      return 'compare';
    },
    [navigate, queryClient, startConversation, t, viewerId],
  );

  return { resolve };
}
