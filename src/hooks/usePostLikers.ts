/**
 * usePostLikers — the ordered, enriched likers list behind the "Liked by" row
 * and the Likes sheet.
 *
 * READ ONLY. This hook never touches a like write path.
 *
 * Data source is `usePostLikes` (already the canonical likers list: it reads
 * content_reactions for round-backed posts and folds in business-actor likes
 * from post_likes). This hook adds three things on top, and nothing else:
 *
 *   1. ORDERING — people the viewer follows first, then everyone else, each
 *      group most recent first. usePostLikes already returns most-recent-first,
 *      so a stable partition preserves recency inside each group.
 *   2. ENRICHMENT — handicap index for personal actors (WHS wins over manual,
 *      matching the rest of the app) and business type for business actors.
 *   3. ONE ORDER FOR BOTH SURFACES — the avatar row shows the first names of
 *      the first entries of this same array, so preview and sheet can never
 *      disagree.
 *
 * The COUNT shown to the member is always the surface's own like count, never
 * `likers.length`: excluded (deleted) members must not change the count.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { usePostLikes, type LikeSource, type PostLiker } from '@/hooks/usePostLikes';
import { useBlockedUserIds } from '@/hooks/useBlockedUserIds';
import { useActiveActor } from '@/context/ActiveActorContext';

export interface PostLikerEnriched extends PostLiker {
  /** Handicap index for personal actors. Null for business actors and for
   *  members with no index — the row must not render an empty handicap line. */
  handicapIndex: number | null;
  /** Business type label for business actors (shown instead of a handicap). */
  businessType: string | null;
  isFollowing: boolean;
  /** This entry is the viewing actor — LikedByRow renders it as "you". */
  isViewer: boolean;
}

function firstName(name: string): string {
  const trimmed = (name ?? '').trim();
  if (!trimmed) return '';
  return trimmed.split(/\s+/)[0];
}

/** First names, in list order — used by the avatar row's copy. */
export function likerFirstNames(likers: PostLikerEnriched[], take: number): string[] {
  return likers.slice(0, take).map((l) => firstName(l.displayName) || l.username || 'Golfer');
}

/** BRIEF 208 §1 — THE LINE CANNOT DISAGREE WITH THE BUTTON. `mine` is the
 *  viewer's reaction as the like button on the same card reads it. True with
 *  no viewer in the roster puts the viewer first; false with the viewer in the
 *  roster drops them; undefined leaves the roster as read. Pure. */
export function applyViewerReaction(
  likers: PostLikerEnriched[],
  mine: boolean | undefined,
  viewer: { id: string; type: 'personal' | 'business'; userId: string; name: string | null; avatarUrl: string | null; slug?: string | null } | null,
): PostLikerEnriched[] {
  if (mine === undefined) return likers;
  if (!mine) return likers.some((l) => l.isViewer) ? likers.filter((l) => !l.isViewer) : likers;
  if (likers.some((l) => l.isViewer) || !viewer) return likers;
  return [{
    userId: viewer.userId,
    displayName: viewer.name ?? '',
    username: (viewer.type === 'business' ? viewer.slug : null) ?? viewer.name ?? '',
    avatarUrl: viewer.avatarUrl ?? null,
    actorType: viewer.type,
    actorId: viewer.id,
    handicapIndex: null,
    businessType: null,
    isFollowing: false,
    isViewer: true,
  }, ...likers];
}

export function usePostLikers(
  postId: string | null,
  enabled: boolean,
  source: LikeSource = 'post',
  /** The like button's own "mine" on the same card; see applyViewerReaction. */
  mine?: boolean,
) {
  const { user } = useSupabaseSession();
  const blockedIds = useBlockedUserIds(user?.id ?? null);
  const { activeActor, availableActors } = useActiveActor();
  const viewerType = activeActor?.type ?? 'personal';
  const viewerId = activeActor?.id ?? user?.id ?? null;
  const base = usePostLikes(postId, enabled, source);
  const likers = base.data ?? [];

  const personalIds = useMemo(
    () =>
      Array.from(
        new Set(
          likers
            .filter((l) => (l.actorType ?? 'personal') === 'personal')
            .map((l) => l.actorId ?? l.userId),
        ),
      ).sort(),
    [likers],
  );
  const businessIds = useMemo(
    () =>
      Array.from(
        new Set(
          likers
            .filter((l) => l.actorType === 'business')
            .map((l) => l.actorId ?? l.userId),
        ),
      ).sort(),
    [likers],
  );

  const enrichment = useQuery({
    queryKey: ['post-likers-meta', postId, source, user?.id ?? null, personalIds, businessIds],
    enabled: enabled && !!postId && (personalIds.length > 0 || businessIds.length > 0),
    staleTime: 60_000,
    queryFn: async () => {
      const [profilesRes, businessesRes, followsRes] = await Promise.all([
        personalIds.length > 0
          ? /* PRIVACY: gated server-side on can_view_handicap. A withheld or
               absent index returns NO ROW, so the two are indistinguishable.
               Never select eg_/manual_handicap_index on another member. */
            (supabase as any).rpc('get_visible_handicaps', { p_ids: personalIds })
          : Promise.resolve({ data: [] as any[], error: null }),
        businessIds.length > 0
          ? supabase
              .from('business_accounts')
              // The column is `category`; `business_type` does not exist on
              // business_accounts and made this read fail with a 400.
              .select('id, category')
              .in('id', businessIds)
          : Promise.resolve({ data: [] as any[], error: null }),
        user?.id && personalIds.length > 0
          ? supabase
              .from('user_follows')
              .select('following_id')
              .eq('follower_actor_type', 'personal')
              .eq('follower_actor_id', user.id)
              .in('following_id', personalIds)
          : Promise.resolve({ data: [] as any[], error: null }),
      ]);

      const hcp = new Map<string, number | null>();
      for (const p of (profilesRes.data ?? []) as any[]) {
        const value = p.handicap_index ?? null;
        hcp.set(p.user_id, value === null ? null : Number(value));
      }
      const types = new Map<string, string | null>();
      for (const b of (businessesRes.data ?? []) as any[]) {
        types.set(b.id, b.category ?? null);
      }
      const following = new Set<string>(
        ((followsRes.data ?? []) as any[]).map((f) => f.following_id),
      );

      return { hcp, types, following };
    },
  });

  const ordered = useMemo<PostLikerEnriched[]>(() => {
    const meta = enrichment.data;
    const enrichedList = likers
      // Blocked members are excluded from the LIST only. The count shown to the
      // member comes from the surface's own like count, so it does not move.
      .filter((l) => (l.actorType === 'business' ? true : !blockedIds.has(l.actorId ?? l.userId)))
      .map((l) => {
        const actorId = l.actorId ?? l.userId;
        const isBusiness = l.actorType === 'business';
        return {
          ...l,
          handicapIndex: isBusiness ? null : meta?.hcp.get(actorId) ?? null,
          businessType: isBusiness ? meta?.types.get(actorId) ?? null : null,
          isFollowing: !isBusiness && !!meta?.following.has(actorId),
          isViewer: viewerId != null && actorId === viewerId && (l.actorType ?? 'personal') === viewerType,
        } as PostLikerEnriched;
      });


    // Stable partition: viewer, then followed, then everyone else. usePostLikes
    // already ordered most-recent-first, so recency survives inside groups.
    // The VIEWER comes first, ahead of followed members (and so is the first
    // avatar in the stack).
    return [
      ...enrichedList.filter((l) => l.isViewer),
      ...enrichedList.filter((l) => !l.isViewer && l.isFollowing),
      ...enrichedList.filter((l) => !l.isViewer && !l.isFollowing),
    ];
  }, [likers, enrichment.data, blockedIds, viewerId, viewerType]);

  const withViewer = useMemo(() => {
    if (mine === undefined) return ordered;
    const a = (availableActors ?? []).find((x) => x.id === viewerId && x.type === viewerType) ?? activeActor ?? null;
    return applyViewerReaction(ordered, mine, viewerId && user?.id ? {
      id: viewerId, type: viewerType === 'business' ? 'business' : 'personal', userId: user.id,
      name: (a as any)?.name ?? null, avatarUrl: (a as any)?.avatarUrl ?? null, slug: (a as any)?.slug ?? null,
    } : null);
  }, [ordered, mine, availableActors, activeActor, viewerId, viewerType, user?.id]);

  return {
    likers: withViewer,
    isLoading: base.isLoading,
    /** True until follow state is known — ordering is not final before then. */
    isOrderPending: base.isLoading || (enrichment.isLoading && enrichment.fetchStatus !== 'idle'),
  };
}
