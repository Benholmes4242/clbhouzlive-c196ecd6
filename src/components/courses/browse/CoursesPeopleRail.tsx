/**
 * Brief 222 §4: Pros & coaches and Clubs & businesses on the Courses page. One component,
 * used twice, reading get_courses_people_rail(kind, 30).
 *
 * The server owns the audience and the order: rows render exactly as returned, never
 * re-sorted, filtered or deduped here. The card is the feed's signed-off Who to follow
 * card (FollowTile), with no ✕: this is a showcase, not suggestions. A followed card
 * stays where it is with a Following button; after a follow or unfollow the rail is
 * marked stale WITHOUT refetching, so nothing reorders during the visit.
 *
 * Picture, per card: the actor's newest public photo or video (one get_follow_tile_media
 * read per rail), else the row's cover_url, else the large avatar.
 * Signed out, Follow opens the app's guest follow card and no follow call is made.
 * Under three rows, or on a failed read, the whole section (head included) is left out
 * and never drawn as a skeleton. Each rail reports its own gate id once its read settles.
 */
import { useMemo, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useIsGuest } from '@/features/guest/useIsGuest';
import { openGuestCard } from '@/features/guest/guestGateStore';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useToggleFollow } from '@/hooks/useToggleFollow';
import { toast } from '@/lib/toast';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { businessInitials } from '@/features/find-people/findPeopleRules';
import { FollowTile } from '@/features/find-people/FollowTile';
import { useFollowTileMedia, type FollowTileMedia } from '@/features/find-people/useFollowTileMedia';
import { useFollowTileSource } from '@/features/find-people/FollowTileImage';
import { ProOrVerifiedMark } from '@/features/pro-verification/ProOrVerifiedMark';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { settled, useSectionReady } from './PageLoadGate';
import {
  PEOPLE_RAIL_HEAD, PEOPLE_RAIL_LIMIT, PEOPLE_RAIL_MIN, isBusinessRow, peopleCardKey, peopleGuestName, peoplePath, peoplePlace, peopleReason,
  type PeopleRailKind, type PeopleRailRow,
} from './coursesPeopleRules';
import './coursesTab118.css';

export const PEOPLE_RAIL_KEY = 'courses-people-rail';
/** The Courses page's guest surface key (guestGateStore.surfaceForPath('/courses')). */
const COURSES_SURFACE = 'courses';

export function useCoursesPeopleRail(kind: PeopleRailKind) {
  const { user, loading } = useSupabaseSession();
  const isGuest = useIsGuest();
  const query = useQuery({
    queryKey: [PEOPLE_RAIL_KEY, kind, user?.id ?? null, isGuest],
    enabled: !loading,
    staleTime: 10 * 60_000, refetchOnWindowFocus: false, refetchOnReconnect: false,
    queryFn: async (): Promise<PeopleRailRow[]> => {
      const { data, error } = await supabase.rpc('get_courses_people_rail', { p_kind: kind, p_limit: PEOPLE_RAIL_LIMIT });
      if (error) throw error;
      return (data ?? []) as PeopleRailRow[];
    },
  });
  return { rows: query.data ?? [], isError: query.isError, ready: !loading && settled(query) };
}

export function CoursesPeopleRail({ kind }: { kind: PeopleRailKind }) {
  const head = PEOPLE_RAIL_HEAD[kind];
  const { rows, isError, ready } = useCoursesPeopleRail(kind);
  useSectionReady(head.gateId, ready);
  const ids = useMemo(() => ({
    people: rows.flatMap(row => (isBusinessRow(row) ? [] : [row.actor_id])),
    businesses: rows.flatMap(row => (isBusinessRow(row) ? [row.actor_id] : [])),
  }), [rows]);
  const visible = ready && !isError && rows.length >= PEOPLE_RAIL_MIN;
  // One media read per rail, with this rail's ids; never fired for a rail that is left out.
  const mediaQuery = useFollowTileMedia(visible ? ids.people : [], visible ? ids.businesses : []);
  const queryClient = useQueryClient();
  if (!visible) return null;
  const markStale = () => { void queryClient.invalidateQueries({ queryKey: [PEOPLE_RAIL_KEY], refetchType: 'none' }); };
  return (
    <section className="ct118-section" data-people-rail={kind}>
      <Head86 kicker={head.kicker} title={head.title} />
      <div className="scrollbar-hide" data-people-rail-cards="" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', overscrollBehaviorX: 'contain', scrollSnapType: 'x proximity', scrollPaddingLeft: 16, marginTop: 14, padding: '0 16px', willChange: 'transform' }}>
        {rows.map(row => <PeopleCard key={peopleCardKey(row)} row={row} media={mediaQuery.media.get(peopleCardKey(row))} sourcesSettled={mediaQuery.settled} markStale={markStale} />)}
      </div>
    </section>
  );
}

function PeopleCard({ row, media, sourcesSettled, markStale }: { row: PeopleRailRow; media: FollowTileMedia | undefined; sourcesSettled: boolean; markStale: () => void }) {
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const isGuest = useIsGuest();
  const { activeActor } = useActiveActor();
  const toggle = useToggleFollow();
  const [followed, setFollowed] = useState(row.is_following === true);
  const [pending, setPending] = useState(false);
  const business = isBusinessRow(row);
  const name = row.name ?? '';
  const { source, fail } = useFollowTileSource(media, row.cover_url ?? undefined, sourcesSettled);

  const onFollow = async (event: MouseEvent) => {
    event.stopPropagation();
    // Signed out (or a guest session): the canon guest follow card; nothing is written.
    if (!user?.id || isGuest) {
      openGuestCard({ kind: 'action', surface: COURSES_SURFACE, action: 'follow', firstName: peopleGuestName(row) });
      return;
    }
    const prev = followed;
    setFollowed(!prev);
    setPending(true);
    try {
      await toggle.mutateAsync({
        targetActorType: business ? 'business' : 'personal',
        targetActorId: row.actor_id,
        targetUserId: business ? undefined : row.actor_id,
        viewerActorType: activeActor?.type ?? 'personal',
        viewerActorId: activeActor?.id ?? user.id,
        viewerUserId: user.id,
        isFollowing: prev,
      });
    } catch {
      setFollowed(prev);
      toast.error(prev ? 'Could not unfollow' : 'Could not follow');
    } finally {
      setPending(false);
    }
    markStale();
  };

  return (
    <FollowTile
      name={name}
      mark={<ProOrVerifiedMark userId={business ? null : row.actor_id} verified={business && row.is_verified === true} name={name} />}
      reason={peopleReason(row)}
      stat={peoplePlace(row) ? <span data-people-place="">{peoplePlace(row)}</span> : null}
      avatar={(size) => <SquircleAvatar src={row.avatar_url} alt={name} userId={row.actor_id} size={size}
        fallback={business ? businessInitials(name) : getInitialsFromName(name)} hairlineRing />}
      source={source}
      sourcesSettled={sourcesSettled}
      onImageError={fail}
      onOpen={() => navigate(peoplePath(row))}
      follow={{ label: followed ? 'Following' : 'Follow', followed, pending, onClick: onFollow, following: 'glass' }}
    />
  );
}
