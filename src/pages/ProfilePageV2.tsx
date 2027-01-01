/**
 * ProfilePageV2 - LinkedIn-style Light Profile
 * Exact match to design mock
 */

import { AVATAR_CROP_ASPECT } from '@/lib/tokens/coverAspect';
import { useProMembers } from '@/features/pro-verification/useProMembers';
import { useProResultsVisible } from '@/features/pro-verification/useProResultsVisible';
import { ProfileTourTab } from '@/features/pro-verification/ProfileTourTab';
import { useAmateurSummary } from '@/features/amateur-ranking/useAmateurRanking';
import { rankingTabVisible } from '@/features/amateur-ranking/rankingTabRules';
import { ProfileRankingTab } from '@/features/amateur-ranking/ProfileRankingTab';
import { TourProOverview } from '@/features/pro-profile/TourProOverview';
import { useTenBlock } from '@/components/topTen/useTenBlocks';
import { tourOverviewGate156 } from '@/features/pro-profile/tourProTopTen156';
import { useTopTenVisibility } from '@/components/profile/hooks/useTopTenVisibility';
import { useTourPro114 } from '@/features/pro-profile/useTourPro114';
import { TourProGlass114, TourProTiles114 } from '@/features/pro-profile/TourProHeroContent';
import { useProEvents } from '@/features/pro-profile/useProProfile';
import { Button } from '@/components/ui/button';
import { ProfileProNote } from '@/features/pro-verification/ProfileProNote';
import { profileProTabs, showPendingProNote } from '@/features/pro-verification/profileProRules';
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { AnimatedNumber } from '@/components/ui/motion';
import { cn } from '@/lib/utils';
import { useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router-dom';
import { renamedProfilePath, resolvePreviousUsername } from '@/lib/profile/previousUsername';
import { useEditProfileRoute } from '@/hooks/useEditProfileRoute';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useMemberTapResolver } from '@/components/friend-sheet/useMemberTapResolver';
import { useUserProfile } from '@/hooks/useUserProfile.tsx';
import { useProfileCreator, creatorTab } from '@/features/creator/profileCreator';
import { ProfileVideosTab, CreatorContentSkeleton } from '@/features/creator/ProfileVideosTab';
import PostsTabContent from '@/components/posts-tab/PostsTabContent';
import { usePersonalPostsCount } from '@/hooks/usePersonalPostsCount';
import { usePersonalReviewsCount } from '@/hooks/usePersonalReviewsCount';
import { getProfileType } from '@/hooks/useProfileType';
import { useFollowState } from '@/hooks/useFollowState';
import { useToggleFollow } from '@/hooks/useToggleFollow';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useFriendship } from '@/hooks/useFriendship';
import { useSocialCounts } from '@/hooks/useSocialCounts';
import { useRealtimeSocialCounts } from '@/hooks/useRealtimeSocialCounts';
import { useMyBusinesses } from '@/hooks/useMyBusinesses';
import { useBlockActions } from '@/hooks/useBlockActions';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { Trophy, ChevronRight, ChevronDown, ChevronLeft, MoreHorizontal, Send, UserPlus, UserCheck, UserMinus, Check, ExternalLink, Loader2, ArrowLeft, Pencil, Camera, Share2, Link2, Flag, Ban, Settings, Building2, MessageCircle } from 'lucide-react';
import { useStartConversation } from '@/hooks/messaging/useStartConversation';
import { PageRoot } from '@/components/layout/PageRoot';
import { ProfileSkeleton } from '@/components/skeletons/ProfileSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';
import { useHideHeader } from '@/hooks/useHeaderVisibility';

import { safeGoBack } from '@/utils/navigation';
import { uploadToR2Only } from '@/utils/r2OnlyUpload';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { useTranslation } from 'react-i18next';
import { ProfileHero } from '@/components/profile/hero/ProfileHero';
import { useIslandBackName } from '@/features/chrome-v2/useIslandBackName';
import { CoachProfileLine } from '@/features/coach/BusinessCoachCards';
import { useMemberCoach } from '@/features/coach/hooks';
import { VerifiedAccountsNote } from '@/components/profile/VerifiedAccountsNote';
import { AddCourseModal } from '@/components/profile/courses/AddCourseModal';
import { PrivateProfileGate } from '@/components/profile/PrivateProfileGate';
import { CoverPhotoFallback } from '@/components/ui/CoverPhotoFallback';
// FloatingPageHeader removed (H3) — chrome now driven by ChromeIsland registry.
import { useWhsConnection } from '@/lib/whs/hooks';
import { resolveDisplayHandicap } from '@/lib/handicap/resolveHandicap';
import { openExternalUrl } from '@/utils/median/openExternalUrl';
import { SiInstagram, SiX, SiTiktok, SiYoutube } from 'react-icons/si';


import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export const ProfileTabSwitcher: React.FC<{
  tabs: Array<{ id: string; label: string }>;
  active: string;
  onChange: (id: string) => void;
  tabBarRef?: React.Ref<HTMLElement | null>;
  proTabPending?: boolean;
}> = ({ tabs, active, onChange, tabBarRef, proTabPending = false }) => {
  const scrolling = tabs.length >= 6;
  React.useEffect(() => {
    if (!scrolling || typeof document === 'undefined') return;
    // Horizontal only: scrolls the strip, never the page (profile scroll stage 2).
    const btn = document.querySelector<HTMLElement>(`[data-pf98-tab="${active}"]`);
    const strip = btn?.parentElement;
    if (!btn || !strip) return;
    const l = btn.offsetLeft; const r = l + btn.offsetWidth;
    if (l < strip.scrollLeft) strip.scrollLeft = l;
    else if (r > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = r - strip.clientWidth;
  }, [active, scrolling]);
  return (
    <nav ref={tabBarRef as React.Ref<HTMLElement>} aria-label="Profile sections" data-pf98-switcher={scrolling ? 'scroll' : 'equal'}
      aria-hidden={proTabPending || undefined} {...(proTabPending ? { inert: '' } : {})}
      className={`ov48-switcher cp82-switcher pf98-switcher${scrolling ? ' pf98-switcher-scroll' : ''}`}
      style={{
        ...(scrolling ? { scrollMarginTop: 'var(--chrome-clearance)' } : { gridTemplateColumns: `repeat(${tabs.length},minmax(0,1fr))`, scrollMarginTop: 'var(--chrome-clearance)' }),
        ...(proTabPending ? { visibility: 'hidden' as const } : {}),
      }}>
      {tabs.map((tab) => <button key={tab.id} type="button" data-pf98-tab={tab.id} aria-pressed={active === tab.id} onClick={() => onChange(tab.id)}>{tab.label}</button>)}
    </nav>
  );
};

// Tab content components
// PostsTabContent imported above
import { ProfileCoursesTab } from '@/components/profile/ProfileCoursesTab';
import { A, SANS, Panel, StatRow, Action } from '@/features/courses/components/holes/analytical/tokens';
import { formatNumber } from '@/i18n/format';
import { useUserCourseSummary } from '@/hooks/useUserCourseSummary';
import { useUserAnalyticsCourses } from '@/hooks/gam/useUserAnalyticsCourses';
import { useMemberRoundTotal } from '@/hooks/profile/useMemberRoundTotal';

import { analyticsEvents } from '@/utils/analyticsEvents';
import { openHomeClubPicker } from '@/features/home-club/homeClubPickerStore';
import { ProfileOverviewTab } from '@/components/profile/overview/ProfileOverviewTab';
import { CoachingSection } from '@/features/coach/CoachingSection';
import { parseHonourParam } from '@/features/honours/honourRules';
import { isCollectionTop100Honour } from '@/features/top100-collection/collectionRules';
import { parseTitleParam } from '@/features/titles/titleRules';
import { useMemberStatus } from '@/features/honours/useStatus';
import { useStatusHeroReady } from '@/features/honours/useStatusHeroReady';
import { StatusLine } from '@/features/status/StatusLine';
import { StatusSheet } from '@/features/status/StatusSheet';
import { STATUS_NEXT_LINK, holdsTier } from '@/features/status/statusRules';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import { HonoursSection } from '@/features/honours/HonoursSection';
import { useCoachStatus, coachStatusKey } from '@/features/top-coach/useCoachStatus';
import { useCoachHeroLine } from '@/features/top-coach/useCoachHeroLine';
import { TOP_COACH_KIND, holdsTopCoach, showsChecklist } from '@/features/top-coach/topCoachRules';
import { TopCoachLine } from '@/features/top-coach/TopCoachLine';
import { TopCoachCard } from '@/features/top-coach/TopCoachCard';
import { TopCoachChecklist } from '@/features/top-coach/TopCoachChecklist';
import { TopCoachAddGolfer } from '@/features/top-coach/TopCoachAddGolfer';
import { defaultProfileTab, profileTabs, resolveProfileTab } from '@/lib/profile/profile98Rules';
import { getPrimaryScrollElement } from '@/lib/getScrollParent';
import '@/components/profile/overview/profile98.css';
import { GolfJourneyProgress } from '@/components/profile/phase6';
import { AvatarLightbox } from '@/components/shared/AvatarLightbox';
import { WelcomeCropper } from '@/features/onboarding/WelcomeCropper';
import { ProfileTouchDebugProvider, useProfileTouchDebug } from '@/components/profile/debug/ProfileTouchDebugProvider';
import { ProfileTouchDebugPanel } from '@/components/profile/debug/ProfileTouchDebugPanel';
import { ReportSheet } from '@/components/moderation/ReportSheet';
import { PhotoActionSheet } from '@/components/profile/edit-v2/PhotoActionSheet';
import ProfileRoundsTab from '@/components/profile/rounds/ProfileRoundsTab';
import ProfileHandicapTab, { handicapOwnerFirstName } from '@/components/profile/handicap/ProfileHandicapTab';
import { useIsGuest } from '@/features/guest/useIsGuest';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';
import { GuestProfileTabLock, guestProfileTabLocked } from '@/features/guest/GuestProfileTabLock';
import CompareMount from '@/components/profile/handicap/whs/sections/compare/CompareMount';
import { RoundDetailSheet } from '@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet';
import { compareBus } from '@/components/profile/handicap/whs/sections/compare/events';
import { useScorecardOpener } from '@/components/explore-tab-new/useScorecardOpener';
import { useDeepLinkTabScroll } from '@/hooks/useDeepLinkTabScroll';
import { useProfileRoundsCount } from '@/components/profile/rounds/useProfileRounds';


// Background color - uses CSS variable for theme support
const BG_COLOR = 'var(--bg-page)';

// UUID v4 detection regex
const isUuid = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

const ProfilePageV2Content: React.FC = () => {
  const navigate = useNavigate();
  const editRoute = useEditProfileRoute();
  const { username: routeUsername } = useParams<{ username?: string }>();
  const { user, loading: authLoading } = useSupabaseSession();
  const { resolve: resolveMemberTap } = useMemberTapResolver();

  const { logPoint } = useProfileTouchDebug();
  
  // Hide global header for full-bleed immersive profile
  useHideHeader();
  // Status bar transparency is owned by AppRoutes/applyRouteChrome (single owner).
  
  // If viewing via /profile/:username, fetch that profile; otherwise show own profile
  // Resolve profileUserId — cached query for username routes, synchronous for own profile
  const { data: resolvedProfileId, isLoading: isResolvingId, isError: resolveError, refetch: refetchResolve } = useQuery({
    queryKey: ['profile-id-by-username', routeUsername],
    enabled: !!routeUsername,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      // Resolve via the base table first (works for self / permitted relationships,
      // and still distinguishes soft-deleted rows). RLS returns no row for
      // strangers, so we fall back to public_profiles below.
      const query = supabase.from('user_profiles').select('id, deleted_at');
      const { data, error } = await (isUuid(routeUsername!)
        ? query.eq('id', routeUsername!)
        : query.eq('username', routeUsername!)
      ).maybeSingle();
      if (!error && data) {
        if (data.deleted_at != null) return { id: null as string | null, deleted: true, notFound: false };
        return { id: data.id, deleted: false, notFound: false };
      }

      // Fallback: stranger / logged-out viewer. public_profiles already excludes
      // deleted + suspended + unconfirmed users, so a hit here is a valid public
      // profile; a miss is a genuine not-found.
      const pubQuery = supabase.from('public_profiles').select('id');
      const { data: pub, error: pubError } = await (isUuid(routeUsername!)
        ? pubQuery.eq('id', routeUsername!)
        : pubQuery.eq('username', routeUsername!)
      ).maybeSingle();
      if (pubError) throw pubError;
      if (!pub) {
        // EP2: old links keep working — a previous username resolves to the
        // current one (resolve_previous_username); any failure is not-found.
        if (!isUuid(routeUsername!)) {
          const current = await resolvePreviousUsername(routeUsername!);
          if (current) return { id: null as string | null, deleted: false, notFound: false, current };
        }
        return { id: null as string | null, deleted: false, notFound: true };
      }
      return { id: pub.id, deleted: false, notFound: false };
    },
  });

  const profileUserId: string | undefined = routeUsername
    ? (resolvedProfileId?.id ?? undefined)
    : user?.id;
  const isProfileDeleted = resolvedProfileId?.deleted === true;
  const profileNotFound = resolvedProfileId?.notFound === true;
  const renamedTo = (resolvedProfileId as { current?: string } | undefined)?.current;
  const location = useLocation();
  useEffect(() => {
    if (!renamedTo || !routeUsername) return;
    navigate(renamedProfilePath(location.pathname, routeUsername, renamedTo, location.search, location.hash), { replace: true });
  }, [renamedTo, routeUsername, location.pathname, location.search, location.hash, navigate]);
  
  const { t } = useTranslation('profile');
  const { data: profile, isLoading: profileLoading, isError: profileError, refetch: refetchProfile } = useUserProfile(profileUserId);
  // Start beside the profile read, not after its payload or pro classification.
  const memberStatus = useMemberStatus(profileUserId);
  const memberCoach = useMemberCoach(profile?.id, user?.id);
  // HB5: ProfileCoverBand renders the real big name; HeroShell is not mounted.
  // Keep full-name observation page-owned and reuse HB4 without changing it.
  const heroNameRef = useRef<HTMLHeadingElement>(null);
  const displayName = profile?.display_name || 'Golfer';
  const personalRoot = location.pathname === '/profile' || (location.pathname !== '/profile/quest' && /^\/profile\/[^/]+$/.test(location.pathname));
  const profileReady = !!user && !!profile?.id && !authLoading && !isResolvingId && !profileLoading && !resolveError && !profileError && !isProfileDeleted && !profileNotFound;
  const { data: postsCount = 0, isFetched: postsCountFetched, isError: postsCountError } = usePersonalPostsCount(profileUserId);
  /* RATED — non-mock `course_ratings` rows for the member. The `= 0` default was
     a confident zero on a failed read; the count is now unknown until fetched,
     and the gate is `isFetched` (a disabled v5 query is pending with
     `fetchStatus: 'idle'`, so `isLoading` is false before it ever runs). */
  const {
    data: reviewsCountData,
    isFetched: reviewsCountFetched,
    isError: reviewsCountError,
  } = usePersonalReviewsCount(profileUserId);
  const reviewsCount = reviewsCountData ?? 0;

  // Two-flag model:
  //   isOwnAccount = the auth user owns this profile (drives personal-identity UI:
  //                  handicap, Top Ten curation, settings, avatar uploader, bio prompt).
  //   isSelfView   = actor-aware "truly me viewing me" (drives action-button row,
  //                  follow/friendship hooks, sticky CTAs). When acting as a business
  //                  on the owner's personal profile, isOwnAccount=true but isSelfView=false.
  const isOwnAccount = user?.id === profileUserId;
  const isSelf = isOwnAccount; // legacy alias - preserves personal-identity-owned UI below
  // Brief 286: a guest sees this profile down to Overview; the other tabs hold the join card.
  const isGuest = useIsGuest();
  const profilePros = useProMembers(getProfileType(profile?.user_type).isPersonal ? [profileUserId] : []);
  const proMember = profileUserId ? profilePros.members.get(profileUserId) : undefined;
  const isTourPro = proMember?.pro_kind === 'tour_pro';
  // Brief 245: Top coach is a verified teaching pro's only; the read never runs for anyone else.
  const isTeachingPro = proMember?.pro_kind === 'teaching_pro';
  const coachStatus = useCoachStatus(profileUserId, isTeachingPro);
  // Pending requests are private; never read another member's request.
  const ownProRequest = useQuery({
    queryKey: ['profile-pro-pending', profileUserId], enabled: isSelf && !!profileUserId,
    staleTime: 30_000,
    queryFn: async () => {
      if (!profileUserId) return false;
      const { data, error } = await supabase.from('golfer_verification_requests').select('status')
        .eq('user_id', profileUserId).in('kind', ['tour_pro', 'teaching_pro'])
        .order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data?.status === 'pending';
    },
  });
  const { data: viewedWhsConnection } = useWhsConnection(profileUserId ?? undefined);




  const followToggle = useToggleFollow();
  const { activeActor } = useActiveActor();
  const viewerActorType: 'personal' | 'business' = activeActor?.type ?? 'personal';
  const viewerActorId = activeActor?.id ?? user?.id;
  const isSelfView = isOwnAccount && viewerActorType === 'personal';
  const { isFollowing: cachedFollowing } = useFollowState({
    targetActorType: 'personal',
    targetActorId: isSelfView ? undefined : profileUserId,
    viewerActorType,
    viewerActorId,
  });
  const isFollowing = cachedFollowing ?? false;
  const followBusy = followToggle.isPending;
  const toggleFollow = () => {
    if (isSelfView || !user?.id || !profileUserId || !viewerActorId) return;
    followToggle.mutate({
      targetActorType: 'personal',
      targetActorId: profileUserId,
      targetUserId: profileUserId,
      viewerActorType,
      viewerActorId,
      viewerUserId: user.id,
      isFollowing,
    });
  };

  const { start: startConversation, isStarting: dmStarting } = useStartConversation();
  const {
    status: friendshipStatus,
    isUpdating: friendshipUpdating,
    sendRequest,
    cancelRequest,
    acceptRequest,
    declineRequest,
    unfriend,
  } = useFriendship(isSelfView || viewerActorType === 'business' ? undefined : profileUserId);

  const isPrivateAndLocked =
    !isSelf &&
    profile?.is_public === false &&
    friendshipStatus !== 'friends';

  const [searchParams, setSearchParams] = useSearchParams();
  // Brief 108: consume coaching intent only after Overview has mounted; the root scroller owns movement.
  useEffect(() => {
    if (searchParams.get('coaching') !== '1') return;
    const reveal = () => {
      const section = document.querySelector('[data-coaching]');
      if (!section) return false;
      section.scrollIntoView({ block: 'start', behavior: 'smooth' });
      const next = new URLSearchParams(searchParams); next.delete('coaching');
      setSearchParams(next, { replace: true });
      return true;
    };
    if (reveal()) return;
    const observer = new MutationObserver(() => { if (reveal()) observer.disconnect(); });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [searchParams, setSearchParams]);
  // Brief 225: `?honour={kind}` or `?honour=top100:{scope}` opens that honour's sheet on the
  // Overview (the section consumes it); `?honours=1` scrolls to the section, like coaching above.
  // Brief 245: `?honour=top_coach` opens the Top coach card instead, so the section never sees it.
  const honourLink = useMemo(() => parseHonourParam(searchParams.get('honour')), [searchParams]);
  const coachCardIntent = honourLink?.kind === TOP_COACH_KIND;
  const honourIntent = coachCardIntent ? null : honourLink;
  // Brief 277: a Top 100 passport link (the feed's stamp) opens that passport on anyone's profile, like `?title=`.
  const passportLink = !!honourIntent && isCollectionTop100Honour(honourIntent.kind, honourIntent.scope);
  const consumeHonourIntent = useCallback(() => {
    const next = new URLSearchParams(searchParams); next.delete('honour');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);
  // Brief 235: `?title={kind}:{scope_key}:{year}` opens that title's sheet, on anyone's profile.
  const titleIntent = useMemo(() => parseTitleParam(searchParams.get('title')), [searchParams]);
  const consumeTitleIntent = useCallback(() => {
    const next = new URLSearchParams(searchParams); next.delete('title');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);
  useEffect(() => {
    if (searchParams.get('honours') !== '1') return;
    const reveal = () => {
      const section = document.querySelector('[data-honours]');
      if (!section) return false;
      section.scrollIntoView({ block: 'start', behavior: 'smooth' });
      const next = new URLSearchParams(searchParams); next.delete('honours');
      setSearchParams(next, { replace: true });
      return true;
    };
    if (reveal()) return;
    const observer = new MutationObserver(() => { if (reveal()) observer.disconnect(); });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [searchParams, setSearchParams]);
  /* Brief 272: `?top100=1` scrolls to the Top 100 courses row once it has drawn (the launch message links here). */
  useEffect(() => {
    if (searchParams.get('top100') !== '1') return;
    const reveal = () => {
      const row = document.querySelector('[data-top100-courses="own"], [data-top100-courses="visitor"]');
      if (!row) return false;
      row.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      const next = new URLSearchParams(searchParams); next.delete('top100');
      setSearchParams(next, { replace: true });
      return true;
    };
    if (reveal()) return;
    const observer = new MutationObserver(() => { if (reveal()) observer.disconnect(); });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [searchParams, setSearchParams]);
  useEffect(() => {
    if (searchParams.get('pro_rank') !== '1') return;
    const reveal = () => {
      const target = document.querySelector('[data-tp114-ranking]');
      if (!target) return false;
      target.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
      const next = new URLSearchParams(searchParams); next.delete('pro_rank');
      setSearchParams(next, { replace: true }); return true;
    };
    if (reveal()) return;
    const observer = new MutationObserver(() => { if (reveal()) observer.disconnect(); });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [searchParams, setSearchParams]);
  const scorecard = useScorecardOpener();
  const creatorEnabled = !!user?.id && user.is_anonymous !== true && !!profileUserId;
  const creator = useProfileCreator(profileUserId, creatorEnabled);
  const creatorPending = creatorEnabled && creator.isPending;
  const isCreator = getProfileType(profile?.user_type).isPersonal && creator.isSuccess && creator.data?.is_creator === true;
  const initialTab = useMemo(() => resolveProfileTab({
    tab: searchParams.get('tab'), isCreator, isTourPro, isVerifiedPro: !!proMember,
    hasTopTenComment: !!searchParams.get('top_ten_comment'),
  }), []);

  // Deep-link consumption for Top-10 comment notifications (Item 2B).
  // URL contract: ?tab=courses&course=<id>&top_ten_comment=<id>[&top_ten_parent=<id>]
  // One-shot: capture on mount, then clear the params so back-navigation
  // doesn't re-open the sheet.
  const deepLinkTopTen = useRef<{
    courseId: string | null;
    commentId: string | null;
    parentId: string | null;
  } | null>(null);
  if (deepLinkTopTen.current === null) {
    deepLinkTopTen.current = {
      courseId: searchParams.get('course'),
      commentId: searchParams.get('top_ten_comment'),
      parentId: searchParams.get('top_ten_parent'),
    };
  }
  useEffect(() => {
    if (!deepLinkTopTen.current?.commentId) return;
    // Strip the one-shot params so re-entering the page doesn't re-fire.
    const next = new URLSearchParams(searchParams);
    let changed = false;
    for (const k of ['tab', 'course', 'top_ten_comment', 'top_ten_parent']) {
      if (next.has(k)) { next.delete(k); changed = true; }
    }
    if (changed) setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const [activeSection, setActiveSection] = useState(initialTab);
  const tabBarRef = useRef<HTMLElement>(null);
  // Another member's ?tab=handicap redirects to compare and never renders the tab.
  const mountTabParam = useRef(searchParams.get('tab'));
  // Status-card arrival owns scrolling for this mount, even after its param is consumed.
  const statusScrollOwnsArrival = useRef(searchParams.get('status') === 'next');
  if (searchParams.get('status') === 'next') statusScrollOwnsArrival.current = true;

  // The URL is the source of the tab. A navigation to /profile?tab=handicap
  // while the profile is already mounted (the hero index cell, the /handicap
  // redirect, a sheet link) must switch tabs, not be ignored.
  // Brief 246 ruling: hide implicit tab order and hold content while personal pro qualification loads.
  const proTabPending = getProfileType(profile?.user_type).isPersonal && profilePros.isLoading && !searchParams.get('tab');
  const chosenCreatorTab = creatorTab(searchParams.get('tab'), isCreator, creatorPending, !!proMember, proTabPending);
  const urlTab = resolveProfileTab({ tab: searchParams.get('tab'), isCreator, isTourPro, isVerifiedPro: !!proMember });
  useEffect(() => {
    setActiveSection((cur) => (cur === urlTab ? cur : urlTab));
  }, [urlTab]);
  const [bioExpanded, setBioExpanded] = useState(false);
  /* READ MORE is gated on a MEASUREMENT, not a character count: a char count
     cannot predict rendered lines (viewport width, font metrics, word breaks). */
  const bioRef = useRef<HTMLDivElement>(null);
  const [bioOverflows, setBioOverflows] = useState(false);
  /* Measure while CLAMPED only: once expanded the clamp is off and
     scrollHeight === clientHeight, which would report "no overflow" and hide
     READ LESS, trapping the reader. ResizeObserver re-evaluates on rotation
     and width changes. +1 absorbs sub-pixel rounding. */

  const [activeMiniNav, setActiveMiniNav] = useState('posts');
  const [isAvatarLightboxOpen, setIsAvatarLightboxOpen] = useState(false);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showTopTenModal, setShowTopTenModal] = useState(false);
  const [topTenTab, setTopTenTab] = useState<'manage' | 'add'>('manage');

  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const avatarTakeInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [photoSheet, setPhotoSheet] = useState<'avatar' | null>(null);
  const queryClient = useQueryClient();

  const profileTypeInfo = getProfileType(profile?.user_type);
  const { isPersonal } = profileTypeInfo;
  // Ben's first-paint ruling: the status choice freezes with the hero, or after
  // 800ms from profileReady without it. Late results wait for the next visit.
  const statusShown = isPersonal && !profilePros.isLoading && !proMember && !!profile?.id;
  const statusHero = useStatusHeroReady({
    userId: profileUserId, profileReady,
    /* Brief 245: a teaching pro's hero also waits for the Top coach read, inside the same 800ms. */
    eligibilityReady: (!isPersonal || !profilePros.isLoading) && (!isTeachingPro || (coachStatus.isFetched && !coachStatus.isFetching)),
    eligible: statusShown,
    statusSettled: memberStatus.isFetched && !memberStatus.isFetching,
    status: statusShown && holdsTier(memberStatus.data) ? memberStatus.data : null,
  });
  const heroReady = profileReady && statusHero.ready;
  const heldStatus = statusHero.status;
  // Brief 245: the Top coach line takes the same slot and the same first-paint freeze; never beside a held golfer status.
  const heldCoach = useCoachHeroLine(profileUserId, heroReady, !heldStatus && isTeachingPro && holdsTopCoach(coachStatus.data) ? coachStatus.data : null);
  useIslandBackName(personalRoot && heroReady ? displayName : null, heroNameRef);
  useDeepLinkTabScroll(tabBarRef, initialTab, heroReady, !statusScrollOwnsArrival.current && !(initialTab === 'handicap' && !isSelf),
    mountTabParam.current, defaultProfileTab({ isCreator, isTourPro, isVerifiedPro: !!proMember }));
  useLayoutEffect(() => {
    const el = bioRef.current;
    if (!el || bioExpanded) return;
    const measure = () => setBioOverflows(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [profile?.bio, bioExpanded, heroReady]);
  const [statusSheetOpen, setStatusSheetOpen] = useState(false);
  const [coachCardOpen, setCoachCardOpen] = useState(false);
  const [coachAddGolferOpen, setCoachAddGolferOpen] = useState(false);
  const openCoachingResults = useCallback(() => { setActiveSection('overview'); setSearchParams({ tab: 'overview', coaching: '1' }, { replace: true }); }, [setSearchParams]);
  // `?honour=top_coach` (the Activity row) opens the card on your own profile once the read has answered.
  useEffect(() => {
    if (!coachCardIntent || !profile?.id || profilePros.isLoading) return;
    if (isSelf && isTeachingPro) {
      if (!coachStatus.isFetched) return;
      if (holdsTopCoach(coachStatus.data)) setCoachCardOpen(true);
    }
    consumeHonourIntent();
  }, [coachCardIntent, profile?.id, profilePros.isLoading, isSelf, isTeachingPro, coachStatus.isFetched, coachStatus.data, consumeHonourIntent]);
  // `?status=next` on your own profile opens the Handicap tab scrolled to Your next line.
  useEffect(() => {
    if (searchParams.get('status') !== 'next' || authLoading || !profile?.id) return;
    const strip = () => { const next = new URLSearchParams(searchParams); next.delete('status'); setSearchParams(next, { replace: true }); };
    if (!isSelf) { strip(); return; }
    if (searchParams.get('tab') !== 'handicap') {
      const next = new URLSearchParams(searchParams); next.set('tab', 'handicap');
      setSearchParams(next, { replace: true });
      return;
    }
    const reveal = () => {
      const card = document.querySelector('[data-status-next]');
      if (!card) return false;
      card.scrollIntoView({ block: 'start', behavior: 'smooth' });
      strip();
      return true;
    };
    if (reveal()) return;
    const observer = new MutationObserver(() => { if (reveal()) observer.disconnect(); });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, setSearchParams, isSelf, authLoading, profile?.id]);
  // BRIEF_PROFILE_ROUNDS_TAB — own profile always; anyone else only when RLS
  // (as the viewer) returns at least one of their rounds. Private and empty
  // both come back as 0, and both mean "no tab".
  const { data: visibleRoundCount } = useProfileRoundsCount(
    profile?.id,
    isPersonal && !isSelf,
  );
  // ROUNDS is handicap rounds; no verified pro (tour or teaching) has a
  // handicap, so the tab never shows on a pro's profile, own view included.
  // A pending request keeps it until verified, as Handicap does (Brief 170 §4).
  const showRoundsTab = isPersonal && !proMember && (isSelf || (visibleRoundCount ?? 0) > 0);
  // An unlinked tour pro's Tour tab exists only when he has recorded results;
  // this read is gated so ordinary members never pay for it.
  const unlinkedTourPro = isTourPro && !proMember?.pro_player_id;
  const proEvents = useProEvents(unlinkedTourPro ? proMember?.user_id ?? '' : '');
  const proHasResults = unlinkedTourPro && proEvents.isSuccess && !proEvents.isError && (proEvents.data ?? []).some(e => e.finish != null);
  // HANDICAP IS SELF-ONLY (Aug 7 ruling: a member's handicap is private to
  // them). Own profile shows four tabs, anyone else's three. It sits LAST so
  // another member's profile loses a tab off the end, not from the middle.
  const proTabs = profileProTabs(proMember, isSelf, !!viewedWhsConnection, proHasResults);
  // A tour pro who switched his results off shows no Tour tab to anyone but
  // himself; the read fails closed and the redirect below waits for it.
  const proResultsGate = useProResultsVisible(isTourPro ? profileUserId ?? '' : '', isSelf);
  const showTourTab = isPersonal && proTabs.tour && (isSelf || proResultsGate.visible);
  const showHandicapTab = isPersonal && proTabs.handicap;
  // The summary read is the Ranking-tab gate: the server returns rows only for
  // the member, an admin, or a verified member with show_tour_results on.
  const amateurSummary = useAmateurSummary(profileUserId, isPersonal && proMember == null);
  const showRankingTab = rankingTabVisible(isPersonal, proMember, amateurSummary.data);
  const tourPro114 = useTourPro114(proMember, isSelf);
  // Brief 156: a visible Top 10 also opens a tour pro's Overview. Same read and
  // gate as the rail (visitors need three courses, as the rail requires to render).
  const tourTopTen = useTenBlock(isTourPro ? profileUserId ?? '' : '');
  const tourTopTenVis = useTopTenVisibility(isTourPro ? profileUserId ?? undefined : undefined, user?.id, profile?.top_ten_visibility);
  const { visible: tourOverviewVisible, loading: tourTopTenLoading } = tourOverviewGate156({
    isTourPro, isSelf, resultsVisible: tourPro114.overviewVisible, canView: tourTopTenVis.canView,
    visibilityLoading: tourTopTenVis.isLoading, blockPending: tourTopTen.isPending, count: tourTopTen.data?.count ?? null,
  });
  const proViewedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isTourPro || !proMember || isSelf || proViewedRef.current === proMember.user_id) return;
    proViewedRef.current = proMember.user_id;
    void analyticsEvents.track('pro_profile_viewed', { pro_id: proMember.user_id, source: null });
  }, [isTourPro, proMember, isSelf]);
  const tabs = useMemo(() => profileTabs({
    isTourPro, isCreator, isVerifiedPro: !!proMember, showRounds: showRoundsTab, showHandicap: showHandicapTab,
    showRanking: showRankingTab, showTour: showTourTab, showOverview: !isTourPro || tourOverviewVisible,
  }), [isTourPro, isCreator, proMember, showRoundsTab, showHandicapTab, showRankingTab, showTourTab, tourOverviewVisible]);

  useEffect(() => {
    if (!profile?.id || profilePros.isLoading) return;
    // A disabled summary read (pros, businesses) stays pending forever; only
    // wait for it when the gate actually runs.
    if (isPersonal && proMember == null && amateurSummary.isPending) return;
    if (isTourPro && !isSelf && !proResultsGate.settled) return;
    if (tourTopTenLoading) return;
    if ((activeSection === 'overview' && isTourPro && !isCreator && !tourOverviewVisible) || (activeSection === 'tour' && !showTourTab) || (activeSection === 'ranking' && !showRankingTab) || (activeSection === 'handicap' && isSelf && !showHandicapTab)) {
      setSearchParams({ tab: isTourPro && !tourOverviewVisible ? 'activity' : 'overview' }, { replace: true });
    }
  }, [activeSection, profile?.id, profilePros.isLoading, isPersonal, proMember, isCreator, amateurSummary.isPending, isTourPro, proResultsGate.settled, showTourTab, showRankingTab, isSelf, showHandicapTab, tourOverviewVisible, tourTopTenLoading, setSearchParams]);

  useEffect(() => {
    if (searchParams.get('tab') !== 'videos' || creatorPending || !profile?.id || isCreator) return;
    const fallback = 'overview';
    setActiveSection(fallback); setSearchParams({ tab: fallback }, { replace: true });
  }, [searchParams, creatorPending, profile?.id, isCreator, setSearchParams]);

  // A ?tab=rounds link to a member whose rounds the viewer cannot see lands
  // on Overview, never on a locked or empty tab.
  useEffect(() => {
    if (activeSection !== 'rounds' || !profile?.id || isSelf) return;
    if (visibleRoundCount === 0) {
      setActiveSection('overview');
      setSearchParams({ tab: 'overview' }, { replace: true });
    }
  }, [activeSection, profile?.id, isSelf, visibleRoundCount, setSearchParams]);
  // Brief 172 §2: a verified pro has no Rounds tab, so their own ?tab=rounds
  // lands on the default tab instead of a blank page. Members and pending
  // pros (no proMember) keep their own Rounds tab.
  useEffect(() => {
    if (activeSection !== 'rounds' || !profile?.id || !isSelf || profilePros.isLoading || !proMember) return;
    const next = new URLSearchParams(searchParams);
    next.delete('tab');
    setSearchParams(next, { replace: true });
    setActiveSection(resolveProfileTab({ tab: null, isCreator, isTourPro, isVerifiedPro: !!proMember }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, profile?.id, isSelf, profilePros.isLoading, proMember]);

  // FIX_PROFILE_COMPARE_1 §1/§2: on SOMEONE ELSE's profile compare opens in
  // place over their profile (one CompareMount, no navigation, no history).
  const canCompareInPlace = !isSelf && !!user?.id && user.is_anonymous !== true && !!profileUserId;
  // ?tab=handicap (or legacy ?tab=stats) there is stripped back to the default
  // tab with replace, and compare opens in place. Never navigates elsewhere.
  useEffect(() => {
    // Brief 288: a guest keeps the Handicap tab and its lock card (compare is for members).
    if (activeSection !== 'handicap' || authLoading || !profile?.id || isSelf || isGuest || profile.id !== profileUserId) return;
    const next = new URLSearchParams(searchParams);
    next.delete('tab');
    setSearchParams(next, { replace: true });
    setActiveSection(resolveProfileTab({ tab: null, isCreator, isTourPro, isVerifiedPro: !!proMember }));
    if (canCompareInPlace) compareBus.emit({ targetUserId: profile.id, from: 'profile' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, authLoading, isSelf, profile?.id, profileUserId]);
  // The page instance is reused between /profile and /profile/:username, so a
  // tab chosen on one profile must never carry over to the next.
  const viewedProfileKey = `${profileUserId ?? ''}|${routeUsername ?? ''}`;
  const lastViewedProfileKey = useRef(viewedProfileKey);
  const navType = useNavigationType();
  useEffect(() => {
    if (lastViewedProfileKey.current === viewedProfileKey) return;
    const wasProfile = !lastViewedProfileKey.current.startsWith('|');
    lastViewedProfileKey.current = viewedProfileKey;
    setActiveSection(urlTab);
    // Profile scroll stage 2: a switch from one loaded profile to another opens at
    // the top, like a cold open; the first id arrival and Back (POP, restored) never reset.
    if (wasProfile && navType !== 'POP') { const el = getPrimaryScrollElement(); if (el) el.scrollTop = 0; }
    scorecard.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewedProfileKey]);

  /* HANDICAP DEEP-LINK PARAMS - moved here with the surface from the retired
     /handicap page. Each effect strips ONLY its own param and never `tab`, so
     consuming a link never knocks the member off the Handicap tab. */

  // ?subtab= is stale (bookmarks / delivered pushes): ignored and stripped.
  useEffect(() => {
    if (!searchParams.has('subtab')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('subtab');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  // ?score=<whs score id> opens the scorecard sheet (round reaction pushes).
  const [deepLinkScoreId, setDeepLinkScoreId] = useState<string | null>(null);
  // Round card close animation: the sheet stays mounted with open=false and the
  // last score id through BottomSheet's 300ms close, then the target clears.
  const openRoundScoreId = scorecard.target?.scoreId ?? deepLinkScoreId;
  const openRoundOwner = scorecard.target?.profileUserId ?? null;
  const [roundSheet, setRoundSheet] = useState<{ scoreId: string; profileUserId: string | null } | null>(null);
  useEffect(() => {
    if (openRoundScoreId) {
      setRoundSheet({ scoreId: openRoundScoreId, profileUserId: openRoundOwner });
      return;
    }
    const timer = window.setTimeout(() => setRoundSheet(null), ROUND_SHEET_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [openRoundScoreId, openRoundOwner]);
  useEffect(() => {
    if (!isSelf) return;
    const scoreId = searchParams.get('score');
    if (!scoreId) return;
    setDeepLinkScoreId(scoreId);
    const next = new URLSearchParams(searchParams);
    next.delete('score');
    setSearchParams(next, { replace: true });
  }, [isSelf, searchParams, setSearchParams]);

  // Retired Trophy Room and streak links (Honours Phase 1) are consumed
  // without opening a replacement.
  useEffect(() => {
    if (!isSelf) return;
    const gam = searchParams.get('gam');
    const sheet = searchParams.get('sheet');
    const intent: 'trophies' | 'streaks' | null =
      gam === 'trophies' || sheet === 'achievements'
        ? 'trophies'
        : gam === 'streaks' || sheet === 'streaks'
          ? 'streaks'
          : null;
    if (!intent) return;
    const id = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      next.delete('gam');
      next.delete('sheet');
      next.delete('section');
      next.delete('badge');
      setSearchParams(next, { replace: true });
    }, 0);
    return () => clearTimeout(id);
  }, [isSelf, searchParams, setSearchParams]);

  // Legacy ?tab=top100 deep links → Courses tab (Top 100 now lives in the
  // Courses tab's All/Top 100 toggle). Mirrors the stats-tab retirement.
  useEffect(() => {
    if (activeSection === 'top100') {
      setActiveSection('courses');
      setSearchParams({ tab: 'courses' }, { replace: true });
    }
  }, [activeSection, setSearchParams]);

  /*
   * BRIEF_PROFILE_PASS_ONE §A — AN ERROR MUST NOT RENDER AS A ZERO.
   * These three figures used to fall back to 0, so a failed RPC and a member
   * with nobody following them were the same pixels. `null` now means NOT
   * KNOWN and the hero renders the label alone.
   */
  const {
    data: socialCounts,
    isFetched: socialCountsFetched,
    isError: socialCountsError,
  } = useSocialCounts(
    profileUserId ? { type: 'personal', id: profileUserId } : undefined,
  );
  /*
   * THE LOADING GATE READS `isFetched`, NOT `isLoading`. The hook is disabled
   * without an actor, and a disabled React Query v5 query is pending with
   * fetchStatus 'idle': isLoading is FALSE before it has ever run, so an
   * isLoading gate would call the state 'ok' with null figures and print a
   * permanent em dash — a dash that never resolves is a value, which is the
   * thing this section exists to prevent. isFetched only turns true once a real
   * result has landed. A read that CANNOT run (no actor at all) is not loading
   * either: nothing is known, so it takes the error branch and the cell is
   * inert. Same reasoning as ChromeIsland and the handicap connected gate.
   */
  const socialCountState: 'ok' | 'loading' | 'error' = socialCountsError || !profileUserId
    ? 'error'
    : !socialCountsFetched
      ? 'loading'
      : 'ok';
  /* The failure stops being invisible: one event per failed read, naming the
     counters that could not resolve. */
  React.useEffect(() => {
    if (!socialCountsError || !profileUserId) return;
    analyticsEvents.track('profile_counter_read_failed', {
      counters: 'followers,following,friends',
      source: 'get_actor_social_counts',
      profile_user_id: profileUserId,
      is_self: !!isSelf,
    });
  }, [socialCountsError, profileUserId, isSelf]);
  const followersCount = socialCounts?.followers ?? null;

  /* SHELL FIGURES — WHICH COUNT EACH ONE IS.
     Courses: distinct `user_course_activity` rows, via the same summary hook the
     Courses tab uses (49 for the test member).
     Rounds: THE PLAIN TOTAL — every `whs_scores` row for the member's connection,
     nine-hole rounds included (245). It previously summed
     `gam_user_courses().rounds_count`, which counts only MAPPED, NON-PENALTY
     rounds (239) and so disagreed with posted history and with the handicap
     footer's "All {n} rounds". Those two both read the plain total, and the
     header now reads it too. The eighteen-hole basis (243 here) keeps its own
     place in the handicap sections and is a different question, not a rival
     answer — and it is itself three definitions (eighteen holes posted, hole
     detail fetched, `holes_played = 18`) that coincide for this member and not in
     general: 568 of 3,554 rounds base-wide cannot draw a card. */
  const { totalCoursesPlayed: shellCoursesPlayed, isCoursesError: shellCoursesError } =
    useUserCourseSummary(profileUserId ?? undefined);
  const { total: shellRoundsTotal, state: shellRoundsState } = useMemberRoundTotal(
    isSelf ? profileUserId ?? undefined : undefined,
  );
  const shellRoundsCount = isSelf ? shellRoundsTotal : null;

  /* Same series as the social counters, distinguished by `source` — one event
     with a source is a reading; two series are a search. */
  React.useEffect(() => {
    if (!profileUserId) return;
    if (shellRoundsState === 'error') {
      analyticsEvents.track('profile_counter_read_failed', {
        counters: 'rounds_total',
        source: 'whs_scores.count',
        profile_user_id: profileUserId,
        is_self: !!isSelf,
      });
    }
  }, [shellRoundsState, profileUserId, isSelf]);

  React.useEffect(() => {
    if (!profileUserId || !reviewsCountError) return;
    analyticsEvents.track('profile_counter_read_failed', {
      counters: 'rated_courses',
      source: 'usePersonalReviewsCount',
      profile_user_id: profileUserId,
      is_self: !!isSelf,
    });
  }, [reviewsCountError, profileUserId, isSelf]);

  React.useEffect(() => {
    if (!profileUserId || !shellCoursesError) return;
    analyticsEvents.track('profile_counter_read_failed', {
      counters: 'courses_played',
      source: 'useUserCourseSummary',
      profile_user_id: profileUserId,
      is_self: !!isSelf,
    });
  }, [shellCoursesError, profileUserId, isSelf]);
  const followingCount = socialCounts?.following ?? null;
  const friendsCount = isPersonal ? (socialCounts?.friends ?? null) : null;
  
  useRealtimeSocialCounts({
    viewerUserId: user?.id ?? null,
    profileUserId: profileUserId ?? null,
  });

  const { blockUser } = useBlockActions({ currentUserId: user?.id || '' });

  const { data: myBusinesses } = useMyBusinesses(isSelf ? user?.id : undefined);

  const handleTabChange = (tab: string) => {
    setActiveSection(tab);
    const defaultTab = defaultProfileTab({ isCreator, isTourPro, isVerifiedPro: !!proMember });
    setSearchParams(tab === defaultTab ? {} : { tab }, { replace: true });
  };


  const handleAvatarFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropImageSrc(URL.createObjectURL(file));
    setIsCropModalOpen(true);
    if (avatarFileInputRef.current) avatarFileInputRef.current.value = '';
  };

  const handleAvatarUpload = async (croppedFile: File) => {
    if (!user?.id) return;
    setIsUploadingAvatar(true);
    try {
      const fileExt = croppedFile.name.split('.').pop() || 'jpg';
      const fileName = `${user.id}/profile-${Date.now()}.${fileExt}`;
      const result = await uploadToR2Only(croppedFile, 'clbhouz-profile-images', fileName);
      if (!result.success) throw new Error(result.error || 'Upload failed');
      const { error: updateError } = await supabase.from('user_profiles').update({ profile_photo_url: result.publicUrl }).eq('id', user.id);
      if (updateError) {
        console.error('[ProfilePage] Avatar DB update failed:', updateError);
        toast.error('Failed to save avatar. Please try again.');
        return;
      }
      queryClient.invalidateQueries({ queryKey: ['user-profile', profileUserId] });
      queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
      toast.success('Profile photo updated');
    } catch (err) {
      console.error('[ProfilePage] Avatar upload error:', err);
      toast.error('Failed to update profile photo');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = async () => {
    if (!user?.id) return;
    const { error } = await supabase.from('user_profiles').update({ profile_photo_url: null }).eq('id', user.id);
    if (error) { toast.error('Failed to remove profile photo'); return; }
    queryClient.invalidateQueries({ queryKey: ['user-profile', profileUserId] });
    queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
    toast.success('Profile photo removed');
  };
  const handleCropComplete = (croppedFile: File) => {
    setIsCropModalOpen(false);
    if (cropImageSrc) {
      URL.revokeObjectURL(cropImageSrc);
      setCropImageSrc(null);
    }
    handleAvatarUpload(croppedFile);
  };

  const handleCropCancel = (open: boolean) => {
    if (!open) {
      if (cropImageSrc) {
        URL.revokeObjectURL(cropImageSrc);
        setCropImageSrc(null);
      }
      setIsCropModalOpen(false);

    }
  };

  /* PRIVACY (BRIEF_PROFILE_HANDICAP_GATE §1). Another member's index comes
     ONLY from get_visible_handicaps (gated on can_view_handicap). No row =
     withheld or never had one — both render '–', indistinguishably. The
     viewer's own profile reads its own values directly: no extra round trip.
     PROFILE_FULL_SELECT still carries the columns; this page just stops
     trusting them for someone else. */
  const { data: gatedHcp } = useQuery({
    queryKey: ['visible-handicap', profileUserId],
    enabled: !isOwnAccount && !!profileUserId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_visible_handicaps', { p_ids: [profileUserId] });
      if (error) throw error;
      const row = ((data ?? []) as any[])[0];
      return {
        eg: row?.eg_handicap_index ?? null,
        manual: row?.manual_handicap_index ?? null,
      } as { eg: number | null; manual: number | null };
    },
  });
  const resolvedHcp = resolveDisplayHandicap({
    egHandicapIndex: isOwnAccount ? profile?.eg_handicap_index ?? null : gatedHcp?.eg ?? null,
    manualHandicapIndex: isOwnAccount ? profile?.manual_handicap_index ?? null : gatedHcp?.manual ?? null,
    hasWhsConnection: !!viewedWhsConnection,
  });

  const formatHandicap = (hcp: number | null | undefined): string => {
    if (hcp == null) return '–';
    return hcp.toFixed(1);
  };
  
  const formatUrlForDisplay = (url: string): string => {
    if (!url) return '';
    try {
      const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
    }
  };
  
  const ensureProtocol = (url: string): string => {
    if (!url) return '';
    return url.startsWith('http') ? url : `https://${url}`;
  };
  
  const getFriendButtonLabel = () => {
    switch (friendshipStatus) {
      case 'friends':
        return 'Friends';
      case 'request_sent':
        return 'Requested';
      case 'request_received':
        return 'Accept';
      default:
        return 'Add Friend';
    }
  };
  
  const handleFriendAction = async () => {
    // Brief 286: a guest gets the join card; nothing is sent.
    if (gateGuestActionNow('friend', { firstName: profile ? handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName : displayName })) return;
    switch (friendshipStatus) {
      case 'none':
        await sendRequest();
        break;
      case 'request_sent':
        await cancelRequest();
        break;
      case 'request_received':
        await acceptRequest();
        break;
      case 'friends':
        await unfriend();
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    // eslint-disable-next-line settled/no-not-loading-empty-check -- authLoading is the session flag, not a React Query.
    if (!authLoading && !user) {
      navigate('/auth', { replace: true });
    }
  }, [user, authLoading, navigate]);

  if (authLoading || (!!routeUsername && isResolvingId) || profileLoading || (profileReady && !heroReady)) {
    return <ProfileSkeleton />;
  }

  if (resolveError || profileError) {
    return (
      <PageRoot className="min-h-screen bg-background" immersiveStatusBar>
        <div className="pf98 pf98-error">
          <h1 className="pf98-error-title">Couldn't load this profile</h1>
          <p className="pf98-error-copy">Check your connection and try again.</p>
          <div className="pf98-error-actions">
            <button onClick={() => { if (resolveError) refetchResolve(); if (profileError) refetchProfile(); }} className="pf98-error-button pf98-error-button-primary">Retry</button>
            <button onClick={() => safeGoBack(navigate, '/clubhouse')} className="pf98-error-button">Go back</button>
          </div>
        </div>
      </PageRoot>
    );
  }

  // Show "Profile unavailable" for deleted or not found profiles
  if (isProfileDeleted || profileNotFound) {
    return (
      <PageRoot className="min-h-screen bg-background" immersiveStatusBar>
        <div className="pf98 pf98-error">
          <h1 className="pf98-error-title">Profile unavailable</h1>
          <p className="pf98-error-copy">This profile doesn't exist or is no longer available.</p>
          <div className="pf98-error-actions"><button onClick={() => safeGoBack(navigate, '/clubhouse')} className="pf98-error-button pf98-error-button-primary">Go back</button></div>
        </div>
      </PageRoot>
    );
  }

  if (!user) return null;

  const avatarInitials = getInitialsFromName(displayName) || '?';
  const avatarFallbackKey = profile?.id || displayName || 'user';
  const username = profile?.username || 'user';
  const heroUrl = profile?.header_photo_url || profile?.profile_photo_url || '';
  const websites = profile?.websites || [];

  const getCurrentContent = () => {
    if (chosenCreatorTab === null) return <CreatorContentSkeleton />;
    // Brief 246: the settled pro default wins on this paint, before the URL-sync effect runs.
    switch (!searchParams.get('tab') && proMember ? urlTab : urlTab === 'videos' ? 'videos' : activeSection) {
      case 'overview':
        if (isTourPro && proMember) return <TourProOverview state={tourPro114} pro={proMember} name={displayName} owner={isSelf} viewerId={user?.id} onSeeAllResults={() => { setActiveSection('tour'); setSearchParams({ tab: 'tour' }); tabBarRef.current?.scrollIntoView?.({ block: 'start' }); }}
          honours={profile?.id ? <HonoursSection userId={profile.id} isSelf={isSelf} onConnect={() => {}} pro="tour_pro"
            intent={isSelf || passportLink ? honourIntent : null} onIntentConsumed={consumeHonourIntent}
            titleIntent={titleIntent} onTitleIntentConsumed={consumeTitleIntent}
            onOpenResults={() => { setActiveSection('tour'); setSearchParams({ tab: 'tour' }); tabBarRef.current?.scrollIntoView?.({ block: 'start' }); }}
            onOpenRanking={() => { setActiveSection('overview'); setSearchParams({ tab: 'overview', pro_rank: '1' }, { replace: true }); }} /> : undefined}
          topTen={{
          onManage: isSelf ? () => { setTopTenTab('manage'); setShowTopTenModal(true); } : undefined,
          onAddCourse: isSelf ? () => { setTopTenTab('add'); setShowTopTenModal(true); } : undefined,
          initialCourseId: deepLinkTopTen.current?.courseId ?? null,
          initialCommentId: deepLinkTopTen.current?.commentId ?? null,
          initialParentCommentId: deepLinkTopTen.current?.parentId ?? null,
          topTenVisibility: profile?.top_ten_visibility ?? null,
          ownerName: profile ? handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName : displayName,
          shareIdentity: isSelf && profile ? { displayName, avatarUrl: profile.profile_photo_url ?? null, handicapIndex: resolvedHcp.value ?? null, rounds: shellRoundsCount ?? null, rated: reviewsCountFetched && !reviewsCountError ? reviewsCount : null } : undefined,
        }} />;
        return profile?.id ? <ProfileOverviewTab
          userId={profile.id}
          viewerUserId={user.id}
          isSelf={isSelf}
          indexValue={resolvedHcp.value ?? null}
          proMember={proMember}
          displayName={displayName}
          ownerFirstName={handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName}
          ownerGender={(profile as { gender?: string | null }).gender ?? null}
          showCompareEntry={canCompareInPlace}
          handicapVisibility={profile.handicap_visibility ?? null}
          friendshipStatus={friendshipStatus}
          friendshipUpdating={friendshipUpdating}
          onFriendAction={handleFriendAction}
          onOpenRound={(scoreId) => {
            if (scorecard.target?.scoreId === scoreId) scorecard.close();
            else scorecard.openByScore(scoreId, null, profileUserId);
          }}
          onOpenHandicap={() => {
            if (!isSelf && canCompareInPlace) compareBus.emit({ targetUserId: profile.id, from: 'profile' });
            else if (showHandicapTab) handleTabChange('handicap');
            else navigate('/handicap');
          }}
          onManageTopTen={isSelf ? () => { setTopTenTab('manage'); setShowTopTenModal(true); } : undefined}
          onAddCourse={isSelf ? () => { setTopTenTab('add'); setShowTopTenModal(true); } : undefined}
          initialCourseId={deepLinkTopTen.current?.courseId ?? null}
          initialCommentId={deepLinkTopTen.current?.commentId ?? null}
          initialParentCommentId={deepLinkTopTen.current?.parentId ?? null}
          topTenVisibility={profile.top_ten_visibility}
          shareIdentity={isSelf ? {
            displayName,
            avatarUrl: profile.profile_photo_url ?? null,
            handicapIndex: resolvedHcp.value ?? null,
            rounds: shellRoundsCount ?? null,
            rated: reviewsCountFetched && !reviewsCountError ? reviewsCount : null,
          } : undefined}
          onEditClubs={() => navigate(editRoute)}
          onSetHomeClub={() => openHomeClubPicker({ keyboardSearch: true, appearance: 'editProfile' })}
          showHonours={isPersonal && !profilePros.isLoading}
          honoursChecklist={isSelf && isTeachingPro && showsChecklist(coachStatus.data)
            ? <TopCoachChecklist status={coachStatus.data} onAddGolfer={() => setCoachAddGolferOpen(true)} /> : undefined}
          onOpenHonourCoaching={openCoachingResults}
          onConnectHandicap={() => navigate('/manage/handicap')}
          honourIntent={isSelf || passportLink ? honourIntent : null}
          onHonourIntentConsumed={consumeHonourIntent}
          titleIntent={titleIntent}
          onTitleIntentConsumed={consumeTitleIntent}
        /> : null;
      case 'videos':
        return isCreator && creator.data && profile?.id ? <ProfileVideosTab key={profile.id} userId={profile.id} viewerId={user?.id} summary={creator.data} /> : null;
      case 'activity':
        return (
          <PostsTabContent
            actorType="personal"
            variant="golfer"
            actorId={profile?.id || ''}
            isOwnProfile={isSelf}
            ownerFirstName={(displayName ?? '').trim().split(/\s+/)[0] || undefined}
          />
        );
      case 'tour':
        return showTourTab && proMember ? <ProfileTourTab pro={proMember} displayName={displayName} isOwner={isSelf} /> : null;
      case 'ranking':
        return showRankingTab && profile?.id ? <ProfileRankingTab userId={profile.id} isOwner={isSelf} /> : null;
      case 'courses':
        return (
          <ProfileCoursesTab 
            userId={profile?.id || ''}
            isOwnProfile={isSelf}
            isTourPro={isTourPro}
            displayName={profile?.display_name ?? profile?.username}
            viewerId={user?.id}
          />
        );
      case 'handicap':
        if (!showHandicapTab || !profile?.id) return null;
        return (
          <ProfileHandicapTab
            userId={profile.id}
            ownerFirstName={handicapOwnerFirstName(profile.display_name, profile.username)}
          />
        );
      case 'rounds':
        if (!showRoundsTab || !profile?.id) return null;
        return (
          <ProfileRoundsTab
            userId={profile.id}
            isOwnProfile={isSelf}
            isCreator={isCreator}
            viewerId={user?.id}
            ownerFirstName={handicapOwnerFirstName(profile.display_name, profile.username)}
          />
        );
      default:
        return null;
    }
  };

  const additionalProfileLinks = (() => {
    const restWebsites = websites.slice(1);
    const p = (profile ?? {}) as { instagram_handle?: string | null; twitter_handle?: string | null; tiktok_handle?: string | null; youtube_handle?: string | null };
    const links: Array<{ key: string; url: string; icon: React.ReactNode; label: string }> = [];
    if (p.instagram_handle) {
      const h = String(p.instagram_handle).replace(/^@/, '').trim();
      if (h) links.push({ key: 'ig', url: `https://instagram.com/${h}`, icon: <SiInstagram className="w-4 h-4" />, label: `Instagram @${h}` });
    }
    if (p.twitter_handle) {
      const h = String(p.twitter_handle).replace(/^@/, '').trim();
      if (h) links.push({ key: 'x', url: `https://x.com/${h}`, icon: <SiX className="w-4 h-4" />, label: `X @${h}` });
    }
    if (p.tiktok_handle) {
      const h = String(p.tiktok_handle).replace(/^@/, '').trim();
      if (h) links.push({ key: 'tt', url: `https://tiktok.com/@${h}`, icon: <SiTiktok className="w-4 h-4" />, label: `TikTok @${h}` });
    }
    if (p.youtube_handle) {
      const h = String(p.youtube_handle).replace(/^@/, '').trim();
      if (h) links.push({ key: 'yt', url: `https://youtube.com/@${h}`, icon: <SiYoutube className="w-4 h-4" />, label: `YouTube @${h}` });
    }
    if (!restWebsites.length && !links.length) return null;
    return <div style={{ margin: '8px 20px 0', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {restWebsites.map((website, index) => <a key={`website-${index}`} href={ensureProtocol(website)} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-full px-3 min-h-[44px] active:opacity-70"
        style={{ background: 'transparent', border: `1px solid ${A.BORDER}`, fontFamily: SANS, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: A.INK }}>
        <ExternalLink className="w-3.5 h-3.5" />{formatUrlForDisplay(website)}
      </a>)}
      {links.map((link) => <button key={link.key} type="button" aria-label={link.label} onClick={() => openExternalUrl(link.url)}
        className="inline-flex items-center justify-center rounded-full min-h-[44px] min-w-[44px] active:opacity-70"
        style={{ background: A.PANEL, border: `1px solid ${A.BORDER}`, color: A.MUTE }}>{link.icon}</button>)}
    </div>;
  })();

  return (
    <PageRoot className="min-h-screen" style={{ background: BG_COLOR, position: 'relative' }} immersiveStatusBar immersive>
      {/* Correction 1: the separate 35dvh full-brightness banner is DELETED.
          The cover photograph now lives behind the dark hero block under the
          double scrim, and the cover camera control moved into Edit Profile
          (HeaderPhotoCard). The page loses ~340px of dead scroll. */}



      {/* Dark hero block — BRIEF_PROFILE_HERO_AND_TOP10 §1. Replaces the
          124px cover avatar, the name row, the white figure panel, the counts
          line, the handicap trend panel and the trophies row. */}
      {profile?.id && (
        <div className="relative z-10 pointer-events-auto" data-hero-wrap="">
          {<ProfileHero
            hideTiles={proMember?.pro_kind === 'teaching_pro'}
            userId={profile.id}
            onOpenRanking={() => { setSearchParams({ tab: 'ranking' }); tabBarRef.current?.scrollIntoView({ block: 'start' }); }}
            onOpenRound={(scoreId) => {
              if (scorecard.target?.scoreId === scoreId) scorecard.close();
              else scorecard.openByScore(scoreId, null, profileUserId);
            }}
            viewerUserId={user?.id}
            isCreator={isCreator}
            proMember={proMember}
            proGlass={isTourPro ? <TourProGlass114 state={tourPro114} owner={isSelf} onOpen={() => { setActiveSection('overview'); setSearchParams({ tab: 'overview', pro_rank: '1' }, { replace: true }); }} /> : undefined}
            proTiles={isTourPro && tourPro114.gate.visible && (tourPro114.resultsPending || tourPro114.rows.some(e => e.finish != null)) ? <TourProTiles114 state={tourPro114} onOpen={() => { setActiveSection('tour'); setSearchParams({ tab: 'tour' }); tabBarRef.current?.scrollIntoView?.({ block: 'start' }); }} /> : undefined}
            onOpenCoaching={() => { setActiveSection('overview'); setSearchParams({ tab: 'overview', coaching: '1' }, { replace: true }); }}
            coachLine={<CoachProfileLine profileUserId={profile.id} viewerId={user?.id} />}
            {...(memberCoach.isSuccess && !memberCoach.isError && memberCoach.data ? {} : { coachLine: undefined })}
            displayName={displayName}
            nameRef={heroNameRef}
            avatarUrl={profile.profile_photo_url}
            coverUrl={profile.header_photo_url ?? null}
            region={profile.location ?? null}
            ownerFirstName={handicapOwnerFirstName(profile.display_name, profile.username)}
            ownerGender={(profile as { gender?: string | null }).gender ?? null}
            statusLine={heldStatus ? <StatusLine status={heldStatus} onOpen={() => {
              void analyticsEvents.track('status_line_tap', { own: isSelf, tier: heldStatus.tier });
              setStatusSheetOpen(true);
            }} /> : heldCoach ? <TopCoachLine status={heldCoach} onOpen={() => {
              void analyticsEvents.track('top_coach_line_tap', { own: isSelf });
              setCoachCardOpen(true);
            }} /> : undefined}
            bio={isPrivateAndLocked ? null : profile.bio || null}
            bioRef={bioRef}
            bioExpanded={bioExpanded}
            bioOverflows={bioOverflows}
            onToggleBio={() => setBioExpanded(v => !v)}
            website={isPrivateAndLocked ? null : websites[0] ? ensureProtocol(websites[0]) : null}
            websiteDisplay={websites[0] ? formatUrlForDisplay(websites[0]) : null}
            afterMeta={isPrivateAndLocked ? null : additionalProfileLinks}
            onEdit={() => navigate(editRoute)}
            onConnect={() => navigate('/handicap')}
            isSelf={isSelf}
            locked={isPrivateAndLocked}
            postsCount={postsCount}
            playedCount={shellCoursesPlayed}
            ratedCount={reviewsCount}
            postsSettled={postsCountFetched && !postsCountError}
            playedSettled={!shellCoursesError && shellCoursesPlayed != null}
            ratedSettled={reviewsCountFetched && !reviewsCountError}
            mutualCount={null}
            showCompareEntry={canCompareInPlace}
            hideConnectPrompt={!!profile.hide_handicap_chip}
            indexValue={resolvedHcp.value ?? null}
            friendsCount={isPersonal ? friendsCount : null}
            followersCount={followersCount}
            socialCountState={socialCountState}
            onAvatarTap={() => (isSelf ? setPhotoSheet('avatar') : setIsAvatarLightboxOpen(true))}
            actionsRow={friendshipStatus === 'blocked' ? null : <>
              {isSelfView ? <>
                <button type="button" className="pf98-action" onClick={() => navigate(editRoute)}><Pencil size={15} />Edit profile</button>
                <button type="button" className="pf98-action" onClick={() => {
                  if (navigator.share) navigator.share({ title: displayName, url: window.location.href }).catch(() => {});
                  else { navigator.clipboard.writeText(window.location.href); toast.success('Copied to clipboard'); }
                }}><Share2 size={15} />Share</button>
              </> : <>
                <button type="button" onClick={toggleFollow} disabled={followBusy}
                  className={`pf98-action ${isFollowing ? 'pf98-action-following' : 'pf98-action-solid'}`}>
                  {isFollowing && <Check size={15} />}{isFollowing ? t('hero.following', { defaultValue: 'Following' }) : t('hero.follow', { defaultValue: 'Follow' })}
                </button>
                {viewerActorType !== 'business' && <button type="button" className="pf98-action" onClick={handleFriendAction} disabled={friendshipUpdating}>
                  {friendshipUpdating ? <>
                    <Loader2 size={15} className="animate-spin" />
                    {friendshipStatus === 'friends' ? 'Unfriending…' : friendshipStatus === 'request_sent' ? 'Cancelling…' : friendshipStatus === 'request_received' ? 'Accepting…' : 'Sending…'}
                  </> : friendshipStatus === 'friends' ? <><UserCheck size={15} />Friends</>
                    : friendshipStatus === 'request_sent' ? <><UserMinus size={15} />Requested</>
                    : friendshipStatus === 'request_received' ? <><UserCheck size={15} />Accept</>
                    : <><UserPlus size={15} />Add friend</>}
                </button>}
                <button type="button" className="pf98-action" aria-label="Send message"
                  onClick={() => profileUserId && startConversation({ actorType: 'personal', actorId: profileUserId })} disabled={dmStarting}>
                  {dmStarting ? <Loader2 size={15} className="animate-spin" /> : <><MessageCircle size={15} />Message</>}
                </button>
              </>}
              <DropdownMenu onOpenChange={(open) => { if (!open) (document.activeElement as HTMLElement)?.blur(); }}>
                <DropdownMenuTrigger asChild><button type="button" className="pf98-action pf98-action-dots" aria-label="Profile options"><MoreHorizontal size={18} /></button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem onClick={() => {
                    if (navigator.share) navigator.share({ title: displayName, url: window.location.href }).catch(() => {});
                    else { navigator.clipboard.writeText(window.location.href); toast.success('Copied to clipboard'); }
                  }}><Share2 className="w-4 h-4 mr-2" />Share profile</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Copied to clipboard'); }}><Link2 className="w-4 h-4 mr-2" />Copy link</DropdownMenuItem>
                  {isSelfView ? <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate(editRoute)}><Pencil className="w-4 h-4 mr-2" />Edit profile</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/edit-profile?tab=settings')}><Settings className="w-4 h-4 mr-2" />Settings</DropdownMenuItem>
                    {myBusinesses && myBusinesses.length > 0 && <><DropdownMenuSeparator /><DropdownMenuItem onClick={() => {
                      const biz = myBusinesses[0]; navigate(`/business/${biz.business.slug || biz.business.id}`);
                    }}><Building2 className="w-4 h-4 mr-2" />Switch to business</DropdownMenuItem></>}
                  </> : <>
                    <DropdownMenuSeparator />
                    {viewerActorType !== 'business' && friendshipStatus === 'friends' && <DropdownMenuItem onClick={() => unfriend()} className="text-destructive focus:text-destructive"><UserMinus className="w-4 h-4 mr-2" />Remove friend</DropdownMenuItem>}
                    <DropdownMenuItem onClick={() => setShowReportDialog(true)}><Flag className="w-4 h-4 mr-2" />Report</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => { if (!gateGuestActionNow('other')) setShowBlockDialog(true); }} className="text-destructive focus:text-destructive"><Ban className="w-4 h-4 mr-2" />Block</DropdownMenuItem>
                  </>}
                </DropdownMenuContent>
              </DropdownMenu>
            </>}

            onStatTap={(stat) => {
              // Addendum B: the index block and the ROUNDS cell share one
              // destination - the profile's handicap surface. The legacy
              // ?tab=stats id redirects here anyway, so we go straight to it.
              if (stat === 'index' && !isSelf && canCompareInPlace && profileUserId) {
                compareBus.emit({ targetUserId: profileUserId, from: 'profile' });
                return;
              }
              if (stat === 'rounds') {
                if (showRoundsTab) handleTabChange('rounds');
                return;
              }
              if (stat === 'index') {
                if (isSelf) navigate('/handicap');
                else if (profileUserId) void resolveMemberTap({ targetUserId: profileUserId });
                return;
              }
              if (stat === 'rated') {
                handleTabChange('courses');
                return;
              }
              // Round 3 §3: the deleted "N followers . N friends" line's
              // destinations now live on the strip.
              if (stat === 'followers') {
                setActiveMiniNav('followers');
                navigate(`/profile/${username}/followers`);
                return;
              }
              if (stat === 'friends') {
                setActiveMiniNav('friends');
                navigate(`/profile/${username}/followers?tab=following&filter=friends`);
              }
            }}
          />}
        </div>
      )}

      {!isPrivateAndLocked && showPendingProNote(isSelf, ownProRequest.data === true, proMember) && <ProfileProNote />}

      <div className="pb-22 min-h-[60vh] relative z-10 pointer-events-auto">
        {isPrivateAndLocked ? <PrivateProfileGate
          friendshipStatus={friendshipStatus}
          onSendRequest={async () => { if (gateGuestActionNow('friend', { firstName: handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName })) return; await sendRequest(); }}
          onCancelRequest={cancelRequest}
          onAcceptRequest={acceptRequest}
          isUpdating={friendshipUpdating}
          ownerFirstName={handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName}
          ownerGender={(profile as { gender?: string | null }).gender ?? null}
        /> : <>
          {/* Brief 273: a teaching pro's Coaching sits above the tabs and stays whichever tab is open; Overview below is honours, Top 100, Top 10 and clubs. */}
          {proMember?.pro_kind === 'teaching_pro' && profile?.id && <div className="pf98 pf98-coach-page" data-coach-page-section><CoachingSection target={{ coachUserId: profile.id }} name={displayName} gender={(profile as { gender?: string | null }).gender ?? null} viewerId={user?.id ?? undefined} isSelf={isSelf && !!user?.id} /></div>}
          <ProfileTabSwitcher tabs={tabs} active={activeSection} onChange={handleTabChange} tabBarRef={tabBarRef} proTabPending={proTabPending} />
          <div className={cn(activeSection === 'overview' || activeSection === 'activity' || activeSection === 'videos' || activeSection === 'tour' || activeSection === 'ranking' ? 'pt-0 px-0' : activeSection === 'handicap' ? 'pt-4 px-0' : activeSection === 'courses' ? 'pt-0 px-0' : 'pt-4 px-4')}>
            {guestProfileTabLocked(isGuest, isSelf, activeSection) && profile
              ? <GuestProfileTabLock tab={activeSection} firstName={handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName} gender={(profile as { gender?: string | null }).gender ?? null} />
              : getCurrentContent()}
          </div>
          {showTopTenModal && isSelf && profile?.id && <AddCourseModal
            userId={profile.id}
            onClose={() => setShowTopTenModal(false)}
            existingCourseIds={[]}
            initialTab={topTenTab}
          />}
          {isSelf && isPersonal && profile && !profile.is_verified_golfer && <div className="px-4 pt-4"><VerifiedAccountsNote variant="profile" /></div>}
        </>}
      </div>

      {/* Bottom Navigation Spacer */}
      <div style={{ height: 'max(env(safe-area-inset-bottom, 0px), 20px)' }} />

      {/* Avatar Lightbox */}
      <AvatarLightbox
        isOpen={isAvatarLightboxOpen}
        onClose={() => setIsAvatarLightboxOpen(false)}
        imageUrl={profile?.profile_photo_url || ''}
        altText={`${displayName}'s profile photo`}
        subjectId={profileUserId}
        shape="squircle"
        fallbackInitial={avatarInitials}
      />

      {/* Block confirmation dialog */}
      {!isSelfView && profileUserId && (
        <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Block {displayName}?</AlertDialogTitle>
              <AlertDialogDescription>
                They won't be able to see your profile or contact you.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={async () => {
                  await blockUser(profileUserId);
                  toast.success(`${displayName} blocked`);
                  navigate(-1);
                }} 
                className="bg-destructive text-destructive-foreground"
              >
                Block
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* Report sheet (real submission via submit_report RPC) */}
      {!isSelfView && profileUserId && (
        <ReportSheet
          open={showReportDialog}
          onOpenChange={setShowReportDialog}
          reportType="user"
          reportedUserId={profileUserId}
        />
      )}


      {/* Hidden file inputs for inline photo upload (choose + take) */}
      <input ref={avatarFileInputRef} type="file" accept="image/*" onChange={handleAvatarFileSelected} className="hidden" />
      <input ref={avatarTakeInputRef} type="file" accept="image/*" capture="user" onChange={handleAvatarFileSelected} className="hidden" />

      {/* Unified photo action sheet — owner only */}
      {isSelf && (
        <PhotoActionSheet
          open={photoSheet !== null}
          onClose={() => setPhotoSheet(null)}
          title="Profile photo"
          hasPhoto={!!profile?.profile_photo_url}
          removeLabel="Remove profile photo"
          onChoose={() => avatarFileInputRef.current?.click()}
          onTake={() => avatarTakeInputRef.current?.click()}
          onRemove={handleAvatarRemove}
        />
      )}

      {/* Crop Modal */}
      {isCropModalOpen && cropImageSrc && (
        <WelcomeCropper
          image={cropImageSrc}
          aspect={AVATAR_CROP_ASPECT}
          frameShape="squircle"
          subtitle="This is how golfers will see you"
          onCancel={() => handleCropCancel(false)}
          onUse={handleCropComplete}
        />
      )}
      <ScrollToTopGlass />

      {/* HANDICAP DEEP-LINK SHEETS - page level, not inside the tab body, so a
          deep link still opens its sheet if the member switches tabs. Own
          profile only; each portals to body with its own dark treatment. */}
      {showHandicapTab && profile?.id && user?.id && (
        <>
          {!canCompareInPlace && <CompareMount viewerUserId={user.id} />}
        </>
      )}
      {canCompareInPlace && user?.id && <CompareMount viewerUserId={user.id} />}
      {/* One RoundDetailSheet per page: form tiles (own and other profiles) and
          the own-profile deep link share it. Mounted only while a round is
          open, so profiles with no open round never read round data. Closing
          never navigates. */}
      {profile?.id && roundSheet && (
        <RoundDetailSheet
          open={!!openRoundScoreId}
          onClose={() => { scorecard.close(); setDeepLinkScoreId(null); }}
          scoreId={roundSheet.scoreId}
          profileUserId={roundSheet.profileUserId ?? profile.id}
        />
      )}
      {/* Brief 227: the status sheet, opened from the hero line. */}
      {heldStatus && statusSheetOpen && profile && (
        <StatusSheet status={heldStatus} own={isSelf && heldStatus.own !== false}
          firstName={handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName}
          onClose={() => setStatusSheetOpen(false)}
          onNext={() => {
            void analyticsEvents.track('status_sheet_next_tap');
            setStatusSheetOpen(false);
            afterSheetHistorySettled(() => navigate(STATUS_NEXT_LINK));
          }} />
      )}
      {/* Brief 245: the Top coach card, from the hero line or the Activity row; and the checklist's add-a-golfer flow. */}
      {coachCardOpen && profile && holdsTopCoach(coachStatus.data ?? heldCoach) && (
        <TopCoachCard status={(coachStatus.data ?? heldCoach)!} own={isSelf && (coachStatus.data ?? heldCoach)!.own !== false}
          firstName={handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName}
          onClose={() => setCoachCardOpen(false)} onSeeResults={openCoachingResults} />
      )}
      {coachAddGolferOpen && isSelf && profile && (
        <TopCoachAddGolfer coachUserId={profile.id} onClose={() => {
          setCoachAddGolferOpen(false);
          void queryClient.invalidateQueries({ queryKey: coachStatusKey(profile.id) });
        }} />
      )}
    </PageRoot>
  );
};

export const ROUND_SHEET_CLOSE_MS = 300;

const ProfilePageV2: React.FC = () => {
  const touchDebugEnabled = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const forceOff = params.get('touchDebug') === '0' || params.get('touchDebug') === 'false';
    if (forceOff) {
      try { window.localStorage.removeItem('touchDebug'); } catch { /* localStorage unavailable */ }
      return false;
    }
    const byQuery = params.get('touchDebug') === '1' || params.get('touchDebug') === 'true';
    const byStorage = (() => {
      try { return window.localStorage.getItem('touchDebug') === '1'; } catch { return false; }
    })();
    if (byQuery) {
      try { window.localStorage.setItem('touchDebug', '1'); } catch { /* localStorage unavailable */ }
    }
    return byQuery || byStorage;
  }, []);

  return (
    <ProfileTouchDebugProvider enabled={touchDebugEnabled}>
      <ProfileTouchDebugPanel />
      <ProfilePageV2Content />
    </ProfileTouchDebugProvider>
  );
};

export default ProfilePageV2;
