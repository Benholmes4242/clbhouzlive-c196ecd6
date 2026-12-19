/**
 * Brief 222 §4: Pros & coaches and Clubs & businesses on the Courses page. One component,
 * used twice, reading get_courses_people_rail(kind, 30).
 *
 * The server owns the audience and the order: rows render exactly as returned, never
 * re-sorted or deduped here; a row with a blank name is skipped (the read already leaves
 * them out). The card is the feed's signed-off Who to follow card (FollowTile), with no ✕
 * and, since Brief 223, no Follow button: this is a showcase, not suggestions.
 *
 * Brief 223 §3: an account not yet followed carries a glass + top-right. Signed in, a tap
 * follows through the shared follow call as the active actor, the + widens to
 * "✓ Following", holds, fades and is removed for the visit; a failed follow puts the +
 * straight back with the usual toast. An account already followed has no button, and
 * there is no unfollow here. After a follow the row is marked followed in the cache and
 * the rail is marked stale WITHOUT refetching, so nothing reorders during the visit.
 * §4: the read carries the active actor (signed in only) and keys on it, so switching
 * account refetches the rail with that account's follow state.
 *
 * Picture, per card: the actor's newest public photo or video (one get_follow_tile_media
 * read per rail), else the row's cover_url, else the large avatar.
 * Signed out, the + opens the app's guest follow card and no follow call is made.
 * Under three rows, or on a failed read, the whole section (head included) is left out
 * and never drawn as a skeleton. Each rail reports its own gate id once its read settles.
 */
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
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
import './coursesPeopleRail.css';

export const PEOPLE_RAIL_KEY = 'courses-people-rail';
/** The Courses page's guest surface key (guestGateStore.surfaceForPath('/courses')). */
const COURSES_SURFACE = 'courses';
/** Brief 223 §3: the + widens over 250ms, shows "✓ Following" until 1.5s after the tap, then fades over 350ms and is removed. */
export const PLUS_WIDEN_MS = 250;
export const PLUS_HOLD_MS = 1500;
export const PLUS_FADE_MS = 350;
type PlusPhase = 'idle' | 'open' | 'gone' | 'removed';

export function useCoursesPeopleRail(kind: PeopleRailKind) {
  const { user, loading } = useSupabaseSession();
  const isGuest = useIsGuest();
  const { activeActor } = useActiveActor();
  // Signed in: the account being acted as. Signed out (or a guest session): neither input is sent.
  const signedIn = !!user?.id && !isGuest;
  const actorType = signedIn ? (activeActor?.type ?? 'personal') : null;
  const actorId = signedIn ? (activeActor?.id ?? user.id) : null;
  const queryKey: QueryKey = [PEOPLE_RAIL_KEY, kind, user?.id ?? null, isGuest, actorType, actorId];
  const query = useQuery({
    queryKey,
    enabled: !loading,
    staleTime: 10 * 60_000, refetchOnWindowFocus: false, refetchOnReconnect: false,
    queryFn: async (): Promise<PeopleRailRow[]> => {
      const args = { p_kind: kind, p_limit: PEOPLE_RAIL_LIMIT, ...(actorType && actorId ? { p_actor_type: actorType, p_actor_id: actorId } : {}) };
      const { data, error } = await supabase.rpc('get_courses_people_rail', args);
      if (error) throw error;
      return (data ?? []) as PeopleRailRow[];
    },
  });
  // Defensive only: the read never returns a blank name. Order is the server's.
  const rows = useMemo(() => (query.data ?? []).filter(row => (row.name ?? '').trim() !== ''), [query.data]);
  return { rows, isError: query.isError, ready: !loading && settled(query), queryKey, actorKey: `${actorType ?? 'guest'}:${actorId ?? ''}` };
}

export function CoursesPeopleRail({ kind }: { kind: PeopleRailKind }) {
  const head = PEOPLE_RAIL_HEAD[kind];
  const { rows, isError, ready, queryKey, actorKey } = useCoursesPeopleRail(kind);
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
  // Records the follow on this actor's cached rows (in place, never reordered), then marks every rail stale without refetching.
  const setFollowing = (key: string, following: boolean) => {
    queryClient.setQueryData<PeopleRailRow[]>(queryKey, old => (Array.isArray(old) ? old.map(row => (peopleCardKey(row) === key ? { ...row, is_following: following } : row)) : old));
    void queryClient.invalidateQueries({ queryKey: [PEOPLE_RAIL_KEY], refetchType: 'none' });
  };
  return (
    <section className="ct118-section" data-people-rail={kind}>
      <Head86 kicker={head.kicker} title={head.title} />
      <div className="scrollbar-hide" data-people-rail-cards="" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', overscrollBehaviorX: 'contain', scrollSnapType: 'x proximity', scrollPaddingLeft: 16, marginTop: 14, padding: '0 16px', willChange: 'transform' }}>
        {rows.map(row => <PeopleCard key={`${actorKey}|${peopleCardKey(row)}`} row={row} media={mediaQuery.media.get(peopleCardKey(row))} sourcesSettled={mediaQuery.settled} setFollowing={setFollowing} />)}
      </div>
    </section>
  );
}

function PeopleCard({ row, media, sourcesSettled, setFollowing }: { row: PeopleRailRow; media: FollowTileMedia | undefined; sourcesSettled: boolean; setFollowing: (key: string, following: boolean) => void }) {
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const isGuest = useIsGuest();
  const { activeActor } = useActiveActor();
  const toggle = useToggleFollow();
  const [phase, setPhase] = useState<PlusPhase>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clearTimers, []);
  const business = isBusinessRow(row);
  const name = row.name ?? '';
  const { source, fail } = useFollowTileSource(media, row.cover_url ?? undefined, sourcesSettled);

  const onPlus = async (event: MouseEvent) => {
    // The + never opens the profile, whatever state it is in.
    event.stopPropagation();
    if (phase !== 'idle') return;
    // Signed out (or a guest session): the canon guest follow card; nothing is written and the + stays.
    if (!user?.id || isGuest) {
      openGuestCard({ kind: 'action', surface: COURSES_SURFACE, action: 'follow', firstName: peopleGuestName(row), targetKind: business ? 'business' : 'person' });
      return;
    }
    const key = peopleCardKey(row);
    setPhase('open');
    clearTimers();
    timers.current = [
      setTimeout(() => setPhase(now => (now === 'open' ? 'gone' : now)), PLUS_HOLD_MS),
      setTimeout(() => setPhase(now => (now === 'gone' ? 'removed' : now)), PLUS_HOLD_MS + PLUS_FADE_MS),
    ];
    try {
      await toggle.mutateAsync({
        targetActorType: business ? 'business' : 'personal',
        targetActorId: row.actor_id,
        targetUserId: business ? undefined : row.actor_id,
        viewerActorType: activeActor?.type ?? 'personal',
        viewerActorId: activeActor?.id ?? user.id,
        viewerUserId: user.id,
        isFollowing: false,
      });
      setFollowing(key, true);
    } catch {
      // Back to + at once, even if the button had already faded or gone.
      clearTimers();
      setPhase('idle');
      toast.error('Could not follow');
    }
  };

  // Already followed: no button at all. A follow made here keeps its button until the fade ends.
  const showPlus = phase === 'idle' ? row.is_following !== true : phase !== 'removed';
  const confirming = phase === 'open' || phase === 'gone';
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
      corner={showPlus ? <button type="button" className="glass-chip people-plus" data-people-plus={phase}
        aria-label={confirming ? `Following ${name}` : `Follow ${name}`}
        onClick={onPlus} onKeyDown={event => event.stopPropagation()}
        style={{ minWidth: confirming ? 104 : 30, opacity: phase === 'gone' ? 0 : undefined,
          transition: `min-width ${PLUS_WIDEN_MS}ms ease, opacity ${PLUS_FADE_MS}ms ease` }}>
        {confirming ? <span className="people-plus-following">{'\u2713 Following'}</span> : <span className="people-plus-mark" aria-hidden="true">+</span>}
      </button> : undefined}
    />
  );
}
