/**
 * SearchEmptyState — default (no-query) state of SearchOverlayV2.
 *
 * Sections, in order (RECENT is rendered separately by the caller):
 *   1) IN ACTION rail    — horizontal player cards
 *   2) YOUR COURSES      — member with rounds only (J.5), gam_user_courses order
 *   3) PEOPLE TO FOLLOW  — reason lines + inline Follow button
 *   3) HIGHEST RATED ON CLBHOUZ — CourseRow reuse (ordered by rating, J.1)
 *
 * Data: one RPC (search_empty_state_v2) via useSearchEmptyStateV2,
 * cached for the session.
 */
import { useNavigate } from 'react-router-dom';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { useTranslation } from 'react-i18next';
import { suggestionReasonLine } from '@/features/social-suggestions/suggestionReasonLine';
import { Check } from 'lucide-react';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { PlayerInitialAvatar } from '@/features/tourhub/_shared/PlayerInitialAvatar';
import { getPlayerHeadshotCandidates } from '@/utils/playerHeadshot';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useFollowState } from '@/hooks/useFollowState';
import { useToggleFollow } from '@/hooks/useToggleFollow';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';
import { isAnyMajor } from '@/features/tourhub/utils/majorScope';
import CountryFlag from '@/components/ui/country-flag';
import { useMemo, useState } from 'react';
import { CourseRow } from './CourseRow';
import { useUserAnalyticsCourses } from '@/hooks/gam/useUserAnalyticsCourses';
import YourCourseAnalyticsSheet from '@/features/profile-sheet-v2/components/YourCourseAnalyticsSheet';
import {
  useSearchEmptyStateV2,
  type EmptyStatePlayer,
  type EmptyStateSuggestion,
} from '../hooks/useSearchEmptyStateV2';
import { navCourse } from '../lib/searchNavigation';
import type { RecentEntity } from '../hooks/useRecentSearchesV2';
import { useCourseThumbnails } from '../hooks/useCourseThumbnails';
import { courseEntity, personEntity, playerEntity, yourCoursesParts } from '../lib/rowLines';
import { TOUR_DISPLAY } from '@/features/clubhouse-tour/tourSlotRules';
import { TOUR_LIVE_GREEN } from '@/features/tourhub/_shared/tokens';
import { SECTION_TITLE } from '@/lib/tokens/type';
import { A as ANALYTICAL, KICKER } from '@/features/courses/components/holes/analytical/tokens';
import { A, HEADING_PAD, ROW_BASE, ROW_SUB, ROW_TITLE, S } from '../lib/tokens';


/** How many of the member's courses the zero state lists before See all. */
const YOUR_COURSES_SHOWN = 3;

interface Props {
  onSelect: () => void; // called before navigation (parent uses to close)
  /** Brief 151 §3: every row opened here saves the entity to Recent. */
  onEntity?: (e: RecentEntity) => void;
}

/** Brief 151 §4: tour name from TOUR_DISPLAY; unknown slug → none. There is
 *  no shared normaliseTourSlug in the codebase; the slug is lower-cased and
 *  trimmed, as resolveTourSlot does with tour_name. */
export function liveTourName(slug: string | null | undefined): string | null {
  const k = (slug ?? '').trim().toLowerCase();
  return (TOUR_DISPLAY as Record<string, string>)[k] ?? null;
}

export function SearchEmptyState({ onSelect, onEntity }: Props) {
  const { data, isLoading, isError, refetch } = useSearchEmptyStateV2(true);
  const navigate = useNavigate();

  const event = data?.event;
  const players = data?.players ?? [];
  const people = data?.suggested_people ?? [];
  const courses = data?.popular_courses ?? [];

  // J.5 - one surface, one source: gam_user_courses, already ordered
  // rounds_count DESC, last_played DESC, and the same cached query the
  // "Your rounds" marker reads. Rendered only for a member with rounds.
  const { user } = useSupabaseSession();
  const { data: myCourses } = useUserAnalyticsCourses({ enabled: !!user?.id });
  const yourCourses = (myCourses ?? []).filter((c) => c.rounds_count > 0).slice(0, YOUR_COURSES_SHOWN);
  const [allCoursesOpen, setAllCoursesOpen] = useState(false);

  const liveEvent = event?.is_live ? event : null;
  const liveTour = liveEvent ? liveTourName(liveEvent.tour_slug) : null;
  const isMajorEvent = liveEvent ? isAnyMajor(liveEvent.name) : false;
  const courseIds = useMemo(
    () => [...yourCourses.map((c) => c.course_id), ...courses.map((c) => c.id)],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [yourCourses.map((c) => c.course_id).join('|'), courses.map((c) => c.id).join('|')],
  );
  // One read for the two course lists on this screen.
  const thumbs = useCourseThumbnails(courseIds);
  const thumbFor = (id: string) => thumbs?.get(id) ?? null;
  const showPlayersRail = isLoading || players.length > 0;

  if (isError) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          padding: '32px 16px',
          textAlign: 'center',
        }}
      >
        <p style={{ fontSize: 14, fontWeight: 600, color: S.INK }}>
          Couldn't load suggestions
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="active:opacity-70"
          style={{
            height: 32,
            padding: '0 16px',
            borderRadius: 999,
            background: S.INK,
            color: A.CANVAS,
            fontSize: 13,
            fontWeight: 700,
            border: 'none',
            transition: 'transform 100ms ease',
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* ============ IN ACTION rail ============ */}
      {showPlayersRail && (
        <>
          {liveEvent ? (
            <>
              <div data-live-eyebrow style={{ display: 'flex', alignItems: 'center', padding: HEADING_PAD }}>
                <span style={{ ...KICKER, display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }} data-gold={isMajorEvent || undefined}>
                  <i
                    aria-hidden
                    data-live-dot
                    style={{ width: 7, height: 7, borderRadius: '50%', background: TOUR_LIVE_GREEN, boxShadow: '0 0 0 3px rgba(52,215,127,0.18)', flexShrink: 0 }}
                  />
                  <span className="truncate">{liveTour ? `Live now \u00B7 ${liveTour}` : 'Live now'}</span>
                </span>
              </div>
              <h3 data-live-title style={{ ...SECTION_TITLE, color: S.INK, padding: '4px 16px 12px', margin: 0, whiteSpace: 'normal' }}>
                {liveEvent.name}
              </h3>
            </>
          ) : (
            <SectionEyebrow label="Tour players" gold={isMajorEvent} />
          )}
          {isLoading && players.length === 0 ? (
            <PlayerRailSkeleton />
          ) : (
            <div
              className="flex scrollbar-hide"
              style={{
                gap: 14,
                overflowX: 'auto',
                padding: '4px 16px 12px',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {players.map((p) => (
                <PlayerCard
                  key={p.id}
                  player={p}
                  tourSlug={liveEvent?.tour_slug ?? event?.tour_slug ?? 'pga'}
                  onTap={() => {
                    onEntity?.(playerEntity({ id: p.id, full_name: p.full_name, country: p.country, country_code: p.country_code }));
                    onSelect();
                    navigate(`/tourhub/player/${p.id}`);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ============ YOUR COURSES ============ */}
      {yourCourses.length > 0 && (
        <>
          <SectionEyebrow
            label="Your courses"
            rightChip={
              <button
                type="button"
                onClick={() => setAllCoursesOpen(true)}
                style={{ ...KICKER, background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', flexShrink: 0 }}
              >
                See all
              </button>
            }
          />
          <div>
            {yourCourses.map((c) => {
              const parts = yourCoursesParts(c);
              const hit = { id: c.course_id, name: c.course_name };
              return (
                <CourseRow
                  key={c.course_id}
                  course={hit}
                  query=""
                  thumbUrl={thumbFor(c.course_id)}
                  hideRating
                  figures={
                    parts.rounds || parts.rest.length ? (
                      <span data-your-course-line>
                        {parts.rounds && <strong style={{ color: S.INK, fontWeight: 600 }}>{parts.rounds}</strong>}
                        {parts.rest.length > 0 && `${parts.rounds ? ' · ' : ''}${parts.rest.join(' · ')}`}
                      </span>
                    ) : null
                  }
                  onSelect={() => {
                    onEntity?.(courseEntity(hit, thumbFor(c.course_id)));
                    onSelect();
                    navCourse(navigate, hit);
                  }}
                />
              );
            })}
          </div>
          <YourCourseAnalyticsSheet
            open={allCoursesOpen}
            onClose={() => setAllCoursesOpen(false)}
            onNavigate={(route) => {
              setAllCoursesOpen(false);
              onSelect();
              navigate(route);
            }}
            synced
          />
        </>
      )}

      {/* ============ PEOPLE TO FOLLOW ============ */}
      {(isLoading || people.length > 0) && (
        <>
          <SectionEyebrow label="People to follow" />
          {isLoading && people.length === 0 ? (
            <PeopleSkeleton />
          ) : (
            <div>
              {people.map((s) => (
                <SuggestionRow
                  key={s.id}
                  suggestion={s}
                  onSelect={() => {
                    onEntity?.(personEntity({ id: s.id, display_name: s.display_name ?? null, username: s.username ?? null, profile_photo_url: s.profile_photo_url ?? null }));
                    onSelect();
                    navigate(`/profile/${s.username ?? s.id}`);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ============ POPULAR ON CLBHOUZ ============ */}
      {(isLoading || courses.length > 0) && (
        <>
          <SectionEyebrow label="Highest rated on clbhouz" />
          {isLoading && courses.length === 0 ? (
            <CoursesSkeleton />
          ) : (
            <div>
              {courses.map((c) => (
                <CourseRow
                  key={c.id}
                  course={c}
                  query=""
                  thumbUrl={thumbFor(c.id)}
                  onSelect={() => {
                    onEntity?.(courseEntity(c, thumbFor(c.id)));
                    onSelect();
                    navCourse(navigate, c);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Eyebrow ───────────────────────────────────────────────────────────
// Single eyebrow treatment: shared KICKER token, identical to the "Recent"
// section header. No amber/gold variants — all sections read the same.
function SectionEyebrow({
  label,
  gold: _gold = false,
  rightChip = null,
}: {
  label: string;
  gold?: boolean;
  rightChip?: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: HEADING_PAD,
        gap: 8,
      }}
    >
      {/* MICRO_BRIEF_SEARCH_OVERLAY_TYPE_SCALE: local floor lift (9 -> 11). */}
      <span style={KICKER} className="truncate">
        {label}
      </span>
      {rightChip}
    </div>
  );
}

// ─── Player card ───────────────────────────────────────────────────────
function PlayerCard({
  player,
  tourSlug,
  onTap,
}: {
  player: EmptyStatePlayer;
  tourSlug: string;
  onTap: () => void;
}) {
  const candidates = getPlayerHeadshotCandidates(
    player.full_name,
    tourSlug,
    player.headshot_override,
  );
  return (
    <button
      type="button"
      onClick={onTap}
      className="flex flex-col items-center shrink-0 text-left"
      style={{ width: 84 }}
    >
      <PlayerInitialAvatar
        name={player.full_name}
        srcCandidates={candidates}
        size={64}
        radius="34%"
        color={{ bg: ANALYTICAL.TRACK, fg: ANALYTICAL.MUTE }}
      />
      <p
        className="truncate w-full text-center"
        style={{
          marginTop: 8,
          fontSize: 12,
          fontWeight: 600,
          lineHeight: '14px',
          color: S.INK,
        }}
      >
        {player.abbr_name || player.full_name}
      </p>
      {(player.country_code || player.country) && (
        <div className="flex justify-center w-full" style={{ marginTop: 4 }}>
          <CountryFlag
            country={player.country_code || player.country}
            size="sm"
          />
        </div>
      )}
    </button>
  );
}

// ─── People-to-follow row ──────────────────────────────────────────────

function SuggestionRow({
  suggestion,
  onSelect,
}: {
  suggestion: EmptyStateSuggestion;
  onSelect: () => void;
}) {
  const { t } = useTranslation('common');
  const { user } = useSupabaseSession();
  const { activeActor } = useActiveActor();
  const viewerActorType: 'personal' | 'business' =
    activeActor?.type ?? 'personal';
  const viewerActorId = activeActor?.id ?? user?.id;
  const toggle = useToggleFollow();
  const { isFollowing: cached } = useFollowState({
    targetActorType: 'personal',
    targetActorId: suggestion.id,
    viewerActorType,
    viewerActorId,
  }, { seeded: true });
  const following = cached ?? false;

  const name = suggestion.display_name || suggestion.username || '—';
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const onFollowTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Brief 286: a guest gets the follow join card, naming the golfer.
    if (gateGuestActionNow('follow', { firstName: name.trim().split(/\s+/)[0] || undefined })) return;
    if (!user?.id || !viewerActorId) return;
    if (toggle.isPending) return;
    toggle.mutate({
      targetActorType: 'personal',
      targetActorId: suggestion.id,
      targetUserId: suggestion.id,
      viewerActorType,
      viewerActorId,
      viewerUserId: user.id,
      isFollowing: following,
    });
  };

  return (
    <div
      onClick={onSelect}
      className={`${ROW_BASE} cursor-pointer`}
    >
      <SquircleAvatar
        size={42}
        src={suggestion.profile_photo_url ?? undefined}
        alt={name}
        userId={suggestion.id}
        fallback={initials}
        hairlineRing
        ringColor={DARK_HAIRLINE}
      />
      <div className="flex-1 min-w-0">
        <ProMemberName userId={suggestion.id}><p className="text-[15px] font-medium truncate" style={ROW_TITLE}>
          {name}
        </p></ProMemberName>
        <p className="text-[13px] truncate" style={ROW_SUB}>
          {suggestionReasonLine(suggestion, t)}
        </p>
      </div>
      <button
        type="button"
        onClick={onFollowTap}
        onPointerDown={(e) => e.stopPropagation()}
        disabled={toggle.isPending}
        className="active:opacity-70 shrink-0"
        style={{
          height: 30,
          padding: '0 14px',
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 700,
          transition: 'transform 100ms ease',
          // Both states come from tokens: FOLLOW is ink-filled with the
          // canvas as its label; FOLLOWING is a quiet outline. Neither is a
          // literal.
          ...(following
            ? {
                background: 'transparent',
                color: S.QUIET,
                border: `1px solid ${S.HAIRLINE}`,
              }
            : {
                background: S.INK,
                color: A.CANVAS,
                border: 'none',
              }),
        }}
      >
        {following ? (
          <span className="inline-flex items-center gap-1">
            <Check size={12} strokeWidth={2.6} />
            Following
          </span>
        ) : (
          'Follow'
        )}
      </button>
    </div>
  );
}

// ─── Skeletons ─────────────────────────────────────────────────────────
function PlayerRailSkeleton() {
  return (
    <div
      className="flex"
      style={{ gap: 14, overflowX: 'hidden', padding: '4px 16px 12px' }}
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col items-center shrink-0"
          style={{ width: 84 }}
        >
          <div
            className="clb-shimmer-dark"
            style={{ width: 64, height: 64, borderRadius: '34%' }}
          />
          <div
            className="clb-shimmer-dark"
            style={{ width: 60, height: 10, marginTop: 8, borderRadius: 4 }}
          />
          <div
            className="clb-shimmer-dark"
            style={{ width: 40, height: 8, marginTop: 4, borderRadius: 4 }}
          />
        </div>
      ))}
    </div>
  );
}

function PeopleSkeleton() {
  return (
    <div>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-[10px] min-h-[64px]">
          <div
            className="clb-shimmer-dark shrink-0"
            style={{ width: 42, height: 42, borderRadius: '34%' }}
          />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-32 rounded clb-shimmer-dark" />
            <div className="h-3 w-24 rounded clb-shimmer-dark" />
          </div>
          <div
            className="clb-shimmer-dark shrink-0"
            style={{ width: 82, height: 30, borderRadius: 999 }}
          />
        </div>
      ))}
    </div>
  );
}

function CoursesSkeleton() {
  return (
    <div>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-[10px] min-h-[64px]">
          <div
            className="clb-shimmer-dark shrink-0"
            style={{ width: 44, height: 44, borderRadius: 12 }}
          />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-40 rounded clb-shimmer-dark" />
            <div className="h-3 w-20 rounded clb-shimmer-dark" />
          </div>
        </div>
      ))}
    </div>
  );
}
