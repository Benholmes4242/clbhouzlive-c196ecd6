import { applyMemberGolfQueryDefaults } from '@/lib/memberDataFreshness';
import { NotLiveBusinessRedirect } from '@/features/business-listing/NotLiveBusinessRedirect';
import { useVideoWakeLock } from '@/video/useVideoWakeLock';
import React, { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { trackedLazy } from '@/perf/navTiming';
// Shadow React.lazy so EVERY route-level lazy import is automatically tracked
// for nav-timing chunk-fetch ms. trackedLazy falls back to React.lazy when
// perf is disabled (production without ?perf=1).
const lazy = <T extends { default: React.ComponentType<any> }>(factory: () => Promise<T>) =>
  trackedLazy('route', factory);
import { usePageTracking } from '@/hooks/usePageTracking';
import { useNudgeArrival } from '@/hooks/useNudgeArrival';
import { useFullScreenSurface } from '@/stores/fullScreenSurfaceStore';


import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider, QueryCache, MutationCache, useQueryClient } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";

import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { queryPersister, shouldPersistQuery, PERSIST_MAX_AGE_MS } from "@/lib/queryPersister";
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { BrowserRouter, Routes, Route, useLocation, Navigate, useParams, useNavigate, type Location as RouterLocation } from "react-router-dom";
import { setNavigateRef, appNavigate } from '@/utils/navigation';
import ScrollToTop from '@/components/ScrollToTop';
import CourseReviewsRedirect from '@/pages/CourseReviewsRedirect';
import BusinessCreateRedirect from '@/features/business-create/BusinessCreateRedirect';
import { WATCH_SURFACE } from '@/config/featureFlags';
import { MediaRedirect } from '@/features/amateur/MediaRedirect';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { clearAppBadge } from '@/utils/pushBadge';
import { LIGHT_ROUTE_CANVAS } from '@/lib/tokens/surfaces';
import { RV2 } from '@/features/review-v2/tokens';

import { ScrollRestoration } from '@/components/ScrollRestoration';
import { LockAnchorSync } from '@/components/LockAnchorSync';
import { ThemeProvider } from '@/components/theme-provider';

import { SecurityHeaders } from "@/components/security/SecurityHeaders";
import { MaintenanceGate } from "@/components/maintenance/MaintenanceGate";
import AuthWrapper from "@/components/auth/AuthWrapper";
import DeletedAccountGate from "@/components/DeletedAccountGate";
import BootHold from "@/components/BootHold";
import { hasStoredSession } from "@/utils/auth/hasStoredSession";
import { PAGE_CANVAS } from "@/lib/tokens/surfaces";
import { GUEST_BROWSING_ENABLED } from '@/features/guest/guestConfig';
import { signedOutOutcome, useGuestSessionBootstrap } from '@/features/guest/guestSession';
import { GuestGateHost } from '@/features/guest/GuestGateHost';
import { GuestRouteGuard } from '@/features/guest/guestRoutes';
import { GuestSessionHold } from '@/features/guest/GuestSessionHold';
import { OnboardingGuard } from '@/features/onboarding/OnboardingGuard';

// REMOVED: FullscreenPlayerProvider — Phase 5 fullscreen system deleted
import { RehydrationProvider } from './contexts/RehydrationContext';
// RETIRED: VideoManagerProvider, VideoPlaybackManagerProvider, MediaSystemProvider.
// Video engine severed — playback is poster-only across every surface.
// [VIDEO-TEARDOWN] hlsLoader boot import removed — engine severed.

import { useImageUploadSafeguard } from '@/hooks/useImageUploadSafeguard';
import { useGlobalMemoryMonitor } from '@/hooks/useMemoryMonitor';
import { usePresenceTracker } from '@/hooks/usePresenceTracker';
// Removed: useLocationBroadcast — nearby/location feature retired
import { TopTenProvider } from '@/context/TopTenContext';
import { VideoPlaybackProvider } from '@/context/VideoPlaybackContext';
import { ActiveActorProvider } from '@/context/ActiveActorContext';
import { Top100DebugProvider } from '@/context/Top100DebugContext';
import { UIProvider } from '@/contexts/UIContext';
import { ModalProvider } from '@/contexts/ModalContext';
import { BottomNavigationProvider } from '@/contexts/BottomNavigationContext';

import { PostEventsBridge } from '@/events/PostEventsBridge';
import { UploadToastsBridge } from '@/uploads/UploadToastsBridge';
import { AppNavigateRegistrar } from '@/lib/AppNavigateRegistrar';
import { PendingPostsController } from '@/uploads/PendingPostsController';
import UploadProgressBanner from '@/components/uploads/UploadProgressBanner';
import UpdateReadyBar from '@/components/system/UpdateReadyBar';
import GlobalBottomNavigation from '@/components/GlobalBottomNavigation';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { useReviewSheetStore } from '@/stores/reviewSheetStore';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import { CHUNK_LOADERS, IDLE_PRELOAD_ORDER, preloadAfterFirstPaint } from '@/lib/idlePreload';
import { prefetchSearchEmptyState, useEmptyStateViewer } from '@/features/search-v2/hooks/useSearchEmptyStateV2';
import { RequestCourseSheetHost } from '@/components/courses/RequestCourseSheetHost';
import { HomeClubPickerHost } from '@/features/home-club/HomeClubPickerHost';



import { FriendSheetProvider } from '@/components/friend-sheet/FriendSheetProvider';
import { InviteSheetProvider } from '@/components/invite/InviteSheetProvider';
import { useInviteClaim } from '@/components/invite/useInviteClaim';
import { useUploadGuard } from '@/hooks/useUploadGuard';
import { FLAGS } from '@/config/flags';
import { FEATURE_FLAGS } from '@/config/featureFlags';

import { CourseDetailSkeleton } from '@/components/skeletons/CourseDetailSkeleton';
import { CoursesListSkeleton } from '@/components/skeletons/CoursesListSkeleton';
import { ProfileSkeleton } from '@/components/skeletons/ProfileSkeleton';
import { ManagePageSkeleton } from '@/components/skeletons/ManagePageSkeleton';
import { HandicapPageSkeleton } from '@/components/skeletons/HandicapPageSkeleton';
import { RoundPageSkeleton } from '@/components/skeletons/RoundPageSkeleton';

import { CoursesHubSkeleton } from '@/components/skeletons/CoursesHubSkeleton';


import { GenericPageSkeleton } from '@/components/skeletons/GenericPageSkeleton';
import StageLoadingShell from '@/features/post-v2/StageLoadingShell';
import { PlayerPageSkeleton } from '@/components/skeletons/PlayerPageSkeleton';
import { TournamentPageSkeleton } from '@/components/skeletons/TournamentPageSkeleton';
import { TourHubOverviewSkeleton } from '@/components/skeletons/TourHubOverviewSkeleton';
import { AchievementsSkeleton } from '@/components/skeletons/AchievementsSkeleton';
import { ActivityPageSkeleton } from '@/components/skeletons/ActivityPageSkeleton';
import { HubSkeleton } from '@/components/skeletons/HubSkeleton';
import { RateCoursePageSkeleton } from '@/components/skeletons/RateCoursePageSkeleton';
import { initRecentMediaListener } from '@/hooks/usePostSubmission/recentMediaListener';
import { longPressHandler } from '@/utils/longPressHandler';
import AppShell from '@/components/AppShell';
import { forceUnlockBodyScroll } from '@/lib/bodyScrollLock';
import { ReviewIslandLoader } from '@/ReviewIslandLoader';
import { supabase } from '@/integrations/supabase/client';
import { migrateChatHistory } from '@/utils/chatHistoryMigration';
import { NavTimingProvider } from '@/perf/NavTimingProvider';
import { AdminGatedPerfPill, AdminGatedBootTimelinePill, AdminGatedPerfHud, AdminGatedLogHud, AdminGatedAudioLogsButton, AdminGatedAudioDebugHud } from '@/perf/AdminGatedPills';








import { AchievementToastContainer } from '@/components/achievements/AchievementToastContainer';

import { LevelUpGate } from '@/components/achievements/LevelUpGate';
import { useAchievementSharing } from '@/hooks/useAchievementSharing';
import { useTop100XpNotifications } from '@/hooks/useTop100XpNotifications';
import { useCourseRatingsRealtime } from '@/hooks/useCourseRatingsRealtime';



// Lazy-load Discover for smaller initial bundle
const Discover = lazy(() => import("./pages/Discover"));
import { HeaderProvider } from '@/contexts/GlobalHeaderContext';
import GlobalHeader from '@/components/header/GlobalHeader';
import { applyRouteChrome } from '@/lib/routeChrome';
import { KeepAliveOutlet } from '@/components/keep-alive/KeepAliveOutlet';


// Import wrapped components with explicit variants
import ClubhouseWrapped from "./pages/ClubhouseWrapped";
import { UserStatsCoursesProvider } from "@/contexts/UserStatsCoursesContext";


import { useSupabaseSession } from "@/hooks/useSupabaseSession";
import { useSuspensionStatus } from "@/hooks/useSuspensionStatus";
import SuspendedScreen from "@/components/SuspendedScreen";

import { isNativeAppSync, isPreviewHost, waitForNativeBridge } from '@/utils/native/isNativeApp';
import { isGateExemptPath } from '@/pages/gate/gateRoutes';
// Brief 93 §1b: root overlays load on demand. Each mounts only once its store
// has been opened in this session and stays mounted afterwards, so close
// animations and keep-alive behaviour are unchanged.
const FullscreenFeedOverlayChunk = React.lazy(() => CHUNK_LOADERS.fullscreenFeed().then(m => ({ default: m.FullscreenFeedOverlay })));
const GlobalPostComposerChunk = React.lazy(() => CHUNK_LOADERS.composer().then(m => ({ default: m.GlobalPostComposer })));
const ReviewBottomSheetPortalChunk = React.lazy(() => import('@/components/posts/ReviewBottomSheetPortal').then(m => ({ default: m.ReviewBottomSheetPortal })));
function useOpenedOnce(isOpen: boolean): boolean {
  const [opened, setOpened] = React.useState(isOpen);
  if (isOpen && !opened) setOpened(true);
  return opened || isOpen;
}
const LazyFullscreenFeedOverlay: React.FC = () => {
  const opened = useOpenedOnce(useFullscreenFeedStore((s) => s.isOpen));
  return opened ? <Suspense fallback={null}><FullscreenFeedOverlayChunk /></Suspense> : null;
};
const LazyGlobalPostComposer: React.FC = () => {
  const opened = useOpenedOnce(usePostStudioStore((s) => s.isOpen));
  return opened ? <Suspense fallback={null}><GlobalPostComposerChunk /></Suspense> : null;
};
const LazyReviewBottomSheetPortal: React.FC = () => {
  const opened = useOpenedOnce(useReviewSheetStore((s) => s.isOpen));
  return opened ? <Suspense fallback={null}><ReviewBottomSheetPortalChunk /></Suspense> : null;
};
/** Brief 93 §1c/§3b: after the first route paints, warm the heavy chunks in
 *  order, then the search zero state, one at a time in idle time. */
const IdlePreloads: React.FC = () => {
  const queryClient = useQueryClient();
  const viewer = useEmptyStateViewer();
  const viewerRef = React.useRef(viewer);
  viewerRef.current = viewer;
  useEffect(() => {
    preloadAfterFirstPaint([
      ...IDLE_PRELOAD_ORDER.map((name) => CHUNK_LOADERS[name]),
      () => prefetchSearchEmptyState(queryClient, viewerRef.current),
    ]);
  }, [queryClient]);
  return null;
};

// Brief 93 §1a: the web gate is never shown inside the app, so it loads on
// demand; the plain PAGE_CANVAS ground holds while its chunk arrives.
const AppDownloadGateChunk = trackedLazy('route', () => import('@/pages/AppDownloadGate'));
const AppDownloadGate: React.FC = () => (
  <Suspense fallback={<div aria-hidden style={{ position: 'fixed', inset: 0, background: PAGE_CANVAS }} />}>
    <AppDownloadGateChunk />
  </Suspense>
);
import { useEnvStatus, isAppShellVisible } from '@/utils/native/envStatus';

// ── Median push deep-link bridge ────────────────────────────────────────
// Median's JS Bridge calls this global function when a push notification is
// opened, passing the OneSignal Additional Data. Registered at module scope
// so it exists on `window` BEFORE any cold-start tap dispatches - the
// listener must be ready regardless of OneSignal registration timing.
if (typeof window !== 'undefined') {
  (window as any).median_onesignal_push_opened = (payload: any) => {
    try {
      const d =
        payload?.additionalData ??
        payload?.notification?.additionalData ??
        payload?.data ??
        payload ??
        {};
      const target =
        (typeof d?.route === 'string' && d.route) ||
        (typeof d?.targetUrl === 'string' && d.targetUrl) ||
        null;
      import('@/utils/analyticsEvents').then(({ analyticsEvents }) => {
        analyticsEvents.track('push_opened', {
          type: d?.type ?? null,
          target_type: d?.target_type ?? d?.targetType ?? null,
          target_id: d?.target_id ?? d?.targetId ?? null,
        });
      }).catch(() => {});
      if (!target) return;
      const path = target.startsWith('http')
        ? new URL(target).pathname + new URL(target).search + new URL(target).hash
        : target;
      // Defer a tick so router is ready on cold start.
      setTimeout(() => {
        // A cold push is auto-navigated by Median from targetUrl; navigating to
        // the same path again would stack a duplicate entry (the back loop).
        const current = window.location.pathname + window.location.search;
        const u = new URL(path, window.location.origin);
        const tgt = u.pathname + u.search;
        const action = tgt === current ? 'skip' : 'navigate';
        console.info('[push] opened', { target: tgt, current, action });
        if (action === 'navigate') appNavigate(path);
      }, 0);
    } catch { /* swallow */ }
  };
}


/** OB1.2: /welcome loads on the plain welcome canvas, never the BootHold mark. */
const WelcomeHold: React.FC = () => <div aria-hidden data-welcome-hold style={{ position: 'fixed', inset: 0, background: 'var(--welcome-canvas)' }} />;

const RootGate: React.FC = () => {
  const { user, loading: authLoading } = useSupabaseSession();
  const suspension = useSuspensionStatus(user?.id);
  const location = useLocation();
  const isActive = location.pathname === '/';

  // Native / preview status is decided ONCE per session (shared store —
  // `useEnvStatus` above). RootGate reflects it here; GlobalHeader and
  // GlobalBottomNavigation read the same store to skip mounting while the
  // gate holds or the web gate is showing.
  const envStatus = useEnvStatus();

  // GUEST BROWSING (Stage 3; on outside tests, creation uses settled envStatus).
  // On a native or preview cold start with no stored
  // session, sign in anonymously ONCE and render the Clubhouse instead of
  // redirecting to /auth. While the call is in flight the existing canvas
  // hold shows; if it fails, today's /auth redirect takes over.
  const guestAttempt = useGuestSessionBootstrap({ envStatus, authLoading, hasUser: !!user });

  if (envStatus === 'pending') return <BootHold />;
  if (envStatus === 'web') return <AppDownloadGate />;

  // Signed-in phone: go straight to Clubhouse, whose own skeleton covers the
  // rest of the session resolve. Signed-out phone: a plain canvas hold (no
  // logo) until INITIAL_SESSION lands and the /auth redirect takes over.
  if (authLoading) {
    if (hasStoredSession()) return <ClubhouseWrapped />;
    return (
      <div
        aria-hidden
        style={{ position: 'fixed', inset: 0, background: PAGE_CANVAS, zIndex: 2147483000 }}
      />
    );
  }
  if (!user) {
    // Guest browsing: hold the canvas while the anonymous session is minted.
    if (
      signedOutOutcome({
        enabled: GUEST_BROWSING_ENABLED,
        envStatus,
        guestAttempt,
        stored: hasStoredSession(),
      }) === 'hold'
    ) {
      return (
        <div
          aria-hidden
          data-guest-session-hold
          style={{ position: 'fixed', inset: 0, background: PAGE_CANVAS, zIndex: 2147483000 }}
        />
      );
    }
    return isActive ? <Navigate to="/auth" replace /> : null;
  }

  if (suspension.status === 'suspended') {
    return <SuspendedScreen suspension={suspension.suspension} />;
  }

  return <ClubhouseWrapped />;
};


/** Renders app chrome (header/bottom-nav) only when the gate has resolved
 *  to the real app shell. Prevents chrome from flashing under BootHold or
 *  the AppDownloadGate on cold web loads. */
const AppShellOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const envStatus = useEnvStatus();
  const { pathname } = useLocation();
  if (pathname === '/delete-account' || pathname === '/stop-invites' || !isAppShellVisible(envStatus)) return null;
  return <>{children}</>;
};

// Brief 93 §1a: launch-bundle splits. Each wrapper keeps the route element
// text unchanged and carries the skeleton those routes already show.
// ClubhouseWrapped stays static: it is the landing route.
const CoursesWrappedChunk = trackedLazy('route', () => import("./pages/CoursesWrapped"));
const ProfileWrappedChunk = trackedLazy('route', () => import("./pages/ProfileWrapped"));
const AuthWrappedChunk = trackedLazy('route', () => import("./pages/AuthWrapped"));
const ErrorLogPageChunk = trackedLazy('route', () => import("./pages/ErrorLogPage"));
const CoursesWrapped: React.FC = () => <Suspense fallback={<CoursesHubSkeleton />}><CoursesWrappedChunk /></Suspense>;
const ProfileWrapped: React.FC = () => <Suspense fallback={<ProfileSkeleton />}><ProfileWrappedChunk /></Suspense>;
const AuthWrapped: React.FC = () => <Suspense fallback={<GenericPageSkeleton />}><AuthWrappedChunk /></Suspense>;
const ErrorLogPage: React.FC = () => <Suspense fallback={<GenericPageSkeleton />}><ErrorLogPageChunk /></Suspense>;
import { useModalContext } from '@/contexts/ModalContext';

// Lazy load other pages for better code splitting and loading screen experience
const Auth = lazy(() => import("./pages/Auth"));
const AuthCallback = lazy(() => import("./pages/auth/AuthCallback"));
const Signup = lazy(() => import("./pages/Signup"));
const Clubhouse = lazy(() => import("./pages/Clubhouse"));

const HomeLanding = lazy(() => import("./pages/HomeLanding"));







const EditProfilePage = lazy(() => import("./pages/EditProfile"));
import { EditProfileAlias } from '@/features/edit-profile/EditProfileAlias';
const WelcomePage = lazy(() => import('./pages/Welcome'));
const ManageEmailPage = lazy(() => import("./pages/manage/EmailPage"));
const ManageBlockedPage = lazy(() => import("./pages/manage/BlockedPage"));
const ManageNotificationsPage = lazy(() => import("./pages/manage/NotificationsPage"));
const ManageHelpPage = lazy(() => import("./pages/manage/HelpPage"));
const ManageContactPage = lazy(() => import("./pages/manage/ContactPage"));
const ManageMyRequestsPage = lazy(() => import("./pages/manage/MyRequestsPage"));
const SupportThreadPage = lazy(() => import("./pages/manage/SupportThreadPage"));
const ManageLegalPage = lazy(() => import("./pages/manage/LegalPage"));
const ManageHandicapPage = lazy(() => import("./pages/manage/HandicapManagePage"));
// /handicap and its legacy aliases redirect to the self-only Handicap tab on /profile.
const HandicapRedirect = lazy(() => import("./pages/HandicapRedirect"));
const RivalryCompareRedirect = lazy(() => import("./pages/RivalryCompareRedirect"));


// Legacy quest/user-reviews pages removed — routes below redirect.
const UserReviewsRedirect: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  return <Navigate to={username ? `/profile/${username}` : '/'} replace />;
};

// Courses page now uses CoursesWrapped (imported above) which handles header/dim reset
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage"));
// BRIEF_COURSE_TAB_REBUILD §3.10 — the Course tab's one drill-down.
const CourseHolesPage = lazy(() => import("./pages/CourseHolesPage"));
const CourseRoundsPage = lazy(() => import("./pages/CourseRoundsPage"));
const ReviewComposerV2 = lazy(() => import("./features/review-v2/ReviewComposerV2"));
const PostV2Page = lazy(() => import("./features/post-v2/PostV2Page"));

// ShareReviewPage removed in PR-5 Part 2 (zero navigators — orphan preview surface, ReviewWizard shares inline).
const UserCoursesPage = lazy(() => import("./pages/UserCoursesPage"));







const InboxV2Page = lazy(() => import("./pages/messaging-v2/InboxV2Page"));
const ThreadV2Page = lazy(() => import("./pages/messaging-v2/ThreadV2Page"));
const MessagingShell = lazy(() => import("./pages/messaging-v2/MessagingShell"));

const ActivityPageV2 = lazy(() => import("./features/activity-v2/ActivityPageV2"));
const FindPeoplePage = lazy(() => import("./pages/FindPeoplePage"));
const GolfersToFollowRedirect = lazy(() => import("./pages/FindPeoplePage").then((m) => ({ default: m.GolfersToFollowRedirect })));
const WatchRegionPage = lazy(() => import("./pages/WatchGridPage").then((m) => ({ default: m.WatchRegionPage })));
const WatchCoursesPage = lazy(() => import("./pages/WatchGridPage").then((m) => ({ default: m.WatchCoursesPage })));
import { WatchTop100Redirect } from "./pages/WatchTop100Redirect";
const OwnProfileSocialRedirect = lazy(() => import("./components/profile/OwnProfileSocialRedirect"));
const FriendsRedirectToFollowing = lazy(() => import("./pages/FriendsRedirectToFollowing"));
const ProfileSocialListRoute = lazy(() => import("./features/social-lists-v2/ProfileSocialListRoute"));
const BusinessSocialListRoute = lazy(() => import("./features/social-lists-v2/BusinessSocialListRoute"));


const CreateProfileRedirect = lazy(() => import("./components/redirects/CreateProfileRedirect"));




// Admin invites are redeemed at /admin-invite/accept via the admin-invite-manage
// edge function (accept_invite), never by client reads of admin_invitations.
const AdminShell = lazy(() => import('./features/admin/AdminShell'));




// Removed: GameDetailView lazy import — /game/:id now redirects to /clubhouse

// Hub lazy imports removed — Hub page decommissioned

// Echo v2 pages remain in src/pages/ but are no longer routed (retired surface).


// Removed: DiscoverGamesPage lazy import — /games/discover now redirects to /clubhouse


// Tour Hub pages
const TourNewsStoryPage = lazy(() => import("./features/tourhub/news/StoryPage").then(m => ({ default: m.StoryPage })));
const WireNewsPage = lazy(() => import("./features/tourhub/news/WireNewsPage"));
const AmateurNewsPage = lazy(() => import("./features/amateur/news/AmateurNewsPage"));
const AmateurPage = lazy(() => import("./pages/AmateurPage"));
const AmateurStoryPage = lazy(() => import("./features/amateur/news/AmateurStoryPage"));

const TourHubMainPage = lazy(() => import("./features/tourhub/pages").then(m => ({ default: m.TourHubMainPage })));

const TournamentDetailPage = lazy(() => import("./features/tourhub/tournament-v2/TournamentPage").then(m => ({ default: m.TournamentPage })));
const PlayerProfilePage = lazy(() => import("./features/tourhub/player-v2/PlayerPage").then(m => ({ default: m.PlayerPage })));
const SeasonStatsRedirect = lazy(() => import("./features/tourhub/players-v2/SeasonStatsRedirect"));


// Continue Watching mini-player (queue drawer + full-screen modal deleted in PR-5).
const MiniPlayer = lazy(() => import("./components/videos/MiniPlayer"));

// PR-5: /video/:videoId is a post-id deep link. Preserve old shared links via unified /post viewer.
const VideoIdToPostRedirect: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  return <Navigate to={videoId ? `/post/${videoId}` : '/amateur'} replace />;
};

/**
 * CUTOVER SHIM. Every legacy Discover/library URL runs through here so we can
 * see, in the first days, what the redirect is actually catching and where from.
 */
const Shim: React.FC<{ to: string }> = ({ to }) => {
  const location = useLocation();
  useEffect(() => {
    analyticsEvents.track('explore_shim_hit', {
      from: location.pathname + location.search,
      to,
      referrer: typeof document !== 'undefined' ? document.referrer || null : null,
    });
  }, [location.pathname, location.search, to]);
  return <Navigate to={to} replace />;
};


// Watch surface hibernation gate. When WATCH_SURFACE is false the dormant
// routes stay registered but bounce to /amateur, and we record the attempt so
// we can tell whether anyone is still trying to reach them.
const WatchGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const dormant = !WATCH_SURFACE;
  useEffect(() => {
    if (dormant) analyticsEvents.track('watch_redirect_hit', { path: location.pathname });
  }, [dormant, location.pathname]);
  if (dormant) return <Navigate to="/amateur" replace />;
  return <>{children}</>;
};

const ReviewComposerRoute: React.FC = () => (
  <Suspense fallback={<RateCoursePageSkeleton />}>
    <ReviewComposerV2 />
  </Suspense>
);

const ReviewComposerOverlay: React.FC = () => {
  // In-tree full-screen surface — body-level affordances stand down.
  useFullScreenSurface();
  return (
  <div
    role="dialog"
    aria-modal="true"
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 10000,
      overflowY: 'auto',
      WebkitOverflowScrolling: 'touch',
      background: RV2.canvas,
    }}
  >
    <ReviewComposerRoute />
  </div>
  );
};


const BusinessDirectoryPage = lazy(() => import("./pages/BusinessDirectoryPage"));
const BusinessInsightsPageV2 = lazy(() => import("./pages/BusinessInsightsPageV2"));
const ClubAnalyticsPage = lazy(() => import("./pages/ClubAnalyticsPage"));
const BusinessProfilePage = lazy(() => import("./pages/BusinessProfilePage"));

const MyBusinessesPage = lazy(() => import("./pages/MyBusinessesPage"));
const BusinessProfileEditor = lazy(() => import("./pages/BusinessProfileEditor"));
const BusinessCreatePage = lazy(() => import("./pages/BusinessCreate"));


const BusinessProfileLiveSuccessPage = lazy(() => import("./pages/BusinessProfileLiveSuccessPage"));
const BusinessVerificationPage = lazy(() => import("./pages/BusinessVerificationPage"));
const BusinessTeamPage = lazy(() => import("./pages/BusinessTeamPage"));
const BusinessInvitePage = lazy(() => import("./pages/BusinessInvitePage"));
const BusinessInviteAcceptPage = lazy(() => import("./pages/BusinessInviteAcceptPage"));
const AdminInviteAcceptPage = lazy(() => import("./pages/AdminInviteAcceptPage"));
const BusinessActivityPage = lazy(() => import("./pages/BusinessActivityPage"));
const BusinessReviewsPage = lazy(() => import("./pages/BusinessReviewsPage"));



const NotFound = lazy(() => import("./pages/NotFound"));
const JoinLandingPage = lazy(() => import("./pages/public/JoinLandingPage"));
const InviteLandingPage = lazy(() => import("./pages/public/InviteLandingPage"));
const GetAppPage = lazy(() => import("./pages/public/GetAppPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/legal/PrivacyPolicyPage"));
const DeleteAccountPage = lazy(() => import("./pages/legal/DeleteAccountPage"));
const StopInvitesPage = lazy(() => import("./pages/public/StopInvitesPage"));
const HandoffPage = lazy(() => import("./pages/gate/HandoffPage"));
const TermsPage = lazy(() => import("./pages/legal/TermsPage"));
const LegalDocumentPage = lazy(() => import("./pages/legal/LegalDocumentPage"));


// PostsTabTestPage removed — Posts tab now integrated into profiles
// CreateMomentPage removed — PostStudio is now the sole creation flow
const PostDeepLinkPage = lazy(() => import("./pages/PostDeepLinkPage"));
// BRIEF_ROUND_PAGE — a round's own address, and the intended target for future
// Open Graph tags on a shared scorecard.
const RoundPage = lazy(() => import("./pages/RoundPage"));
const CommentDeepLinkPage = lazy(() => import("./features/comments-v2/CommentDeepLinkV2"));

// Import season wrap modal
import { SeasonWrapModal } from '@/components/season/SeasonWrapModal';
import { InAppNotificationsMount } from '@/components/notifications/InAppNotificationsMount';
import { GenderPromptSheet } from '@/components/profile/GenderPromptSheet';

import { useSilentSwitchHint } from '@/audio/useSilentSwitchHint';
// TEMPORARY — BRIEF_ROUND_PUSH_DEVICE_READOUT
import { RoundPushDiag } from '@/diag/roundPushDiag';
import { PushTapMarkRead } from '@/features/activity-v2/PushTapMarkRead';



// Creator routes removed - now handled via Business Creator profiles or Personal Creator Mode


// Component to set navigate ref for use outside React components
function NavigationRefSetter() {
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    setNavigateRef(navigate, location);
  }, [navigate, location]);

  return null;
}

// Routes component that handles background location pattern for Hub overlays and Video modal
function AppRoutes() {
  usePageTracking();
  useNudgeArrival();
  const location = useLocation();
  const state = location.state as { backgroundLocation?: RouterLocation; fromHub?: boolean; fromVideo?: boolean } | null;
  const { shouldHideHeader } = useModalContext();

  // [VPERF] page tag — feeds every emit so metrics are comparable across pages.
  useEffect(() => {
    const p = location.pathname;
    const page =
      p === '/' || p === '/clubhouse' ? 'clubhouse'
      : p.startsWith('/watch') ? 'watch'
      : p === '/amateur' ? 'amateur'
      : p === '/explore' ? 'discover'
      : p.startsWith('/discover') ? 'discover'

      : p.startsWith('/courses') ? 'courses'
      : p.startsWith('/profile') ? 'profile'
      : p.startsWith('/tour') ? 'tourhub'
      : p.split('/')[1] || 'root';
    import('@/perf/vperf').then((m) => m.vperfSetPage(page)).catch(() => {});
  }, [location.pathname]);
  
  // BUG-1 FIX (flicker pass): the previous baseline `shield = transparent` step
  // was removed — it exposed the raw #0d0d0d .app-shell background for a frame
  // between reset and the final applyShieldColor() below. The effect ends by
  // calling applyShieldColor(...) with the correct route value, so cold boot
  // still lands on a real colour (initial `transparent` comes from index.html).
  //
  // AppRoutes is now the SOLE writer of shield / html+body bg / route classes /
  // native status bar (single-writer consolidation). Idempotency cache below
  // makes unchanged navs skip every DOM + bridge call — most navs share chrome.
  useLayoutEffect(() => {
    // Safety net: release any stranded body scroll-lock from an overlay that
    // didn't unmount cleanly before route change.
    forceUnlockBodyScroll();
    applyRouteChrome(location.pathname);
  }, [location.pathname]);

  
  // Render origin page when we have a background location
  const routesLocation = state?.backgroundLocation || location;
  
  // Video full-screen modal deleted in PR-5 (queue family strip).
  const overlayActive = shouldHideHeader;
  
  useEffect(() => {
    const el = document.documentElement;
    if (overlayActive) {
      el.classList.add('overlay-open');
    } else {
      el.classList.remove('overlay-open');
    }
  }, [overlayActive]);

  // Keep-alive routes configuration - these routes stay mounted when navigating away
  const keepAliveRoutes = useMemo(() => [
    { path: '/', element: <RootGate /> },
  ], []);

  const webEnvStatus = useEnvStatus();

  // Web gate: on the web the app shell never mounts. Every path resolves to
  // the AppDownloadGate except the exempt list (see gateRoutes.ts) — most
  // importantly /post/:postId, which keeps its real logged-out preview.
  if (webEnvStatus === 'pending') return <BootHold />;
  if (webEnvStatus === 'web' && !isGateExemptPath(location.pathname)) {
    return <AppDownloadGate />;
  }


  return (
    <OnboardingGuard><GuestSessionHold>
      {/* Set navigate ref for use in toast actions and other non-component code */}
      <NavigationRefSetter />

      {/* Guest browsing (Stage 1, switch OFF): route guard + join card host. */}
      <GuestRouteGuard />
      <GuestGateHost />

      
      {/* Keep-Alive Portal Container - Preserves Clubhouse state across tab navigation */}
      <KeepAliveOutlet keepAliveRoutes={keepAliveRoutes} maxCached={2} />
      
      <Routes location={routesLocation}>
        {/* Keep-alive routes - rendered by KeepAliveOutlet, but need placeholder for Router */}
        <Route path="/" element={null} />
        <Route path="/clubhouse" element={<Navigate to="/" replace />} />


        
        <Route path="/auth" element={<AuthWrapped />} />
        <Route path="/auth/callback" element={<Suspense fallback={<BootHold />}><AuthCallback /></Suspense>} />
        <Route path="/signup" element={<Suspense fallback={<GenericPageSkeleton />}><Signup /></Suspense>} />
        <Route path="/welcome" element={<Suspense fallback={<WelcomeHold />}><WelcomePage /></Suspense>} />
        <Route path="/onboarding/account-type" element={<Navigate to="/welcome" replace />} />
        <Route path="/create-profile" element={<CreateProfileRedirect />} />
        <Route path="/profile" element={<ProfileWrapped />} />
        <Route path="/profile/handicap" element={<Navigate to="/profile?tab=handicap" replace />} />
        <Route path="/handicap" element={<Suspense fallback={<HandicapPageSkeleton />}><HandicapRedirect /></Suspense>} />
        <Route path="/handicap/legends" element={<Navigate to="/profile?tab=handicap" replace />} />
        
        <Route path="/handicap/rivalry/:rivalUserId" element={<Suspense fallback={<HandicapPageSkeleton />}><RivalryCompareRedirect /></Suspense>} />
        <Route path="/handicap/:userId" element={<Suspense fallback={<HandicapPageSkeleton />}><HandicapRedirect /></Suspense>} />
        <Route path="/handicap/:friendUserId/rivalry/:rivalUserId" element={<Suspense fallback={<HandicapPageSkeleton />}><RivalryCompareRedirect /></Suspense>} />


        
        <Route path="/profile/quest" element={<Navigate to="/profile?tab=handicap" replace />} />
        <Route path="/profile/quest/index" element={<Navigate to="/profile?tab=handicap" replace />} />
        <Route path="/profile/quest/replay" element={<Navigate to="/profile?tab=handicap" replace />} />
        <Route path="/edit-profile" element={<Suspense fallback={<ManagePageSkeleton />}><EditProfilePage /></Suspense>} />
        <Route path="/edit-profile-v2" element={<EditProfileAlias />} />
        <Route path="/manage/email" element={<Suspense fallback={<ManagePageSkeleton />}><ManageEmailPage /></Suspense>} />
        <Route path="/manage/blocked" element={<Suspense fallback={<ManagePageSkeleton />}><ManageBlockedPage /></Suspense>} />
        <Route path="/manage/notifications" element={<Suspense fallback={<ManagePageSkeleton />}><ManageNotificationsPage /></Suspense>} />
        <Route path="/manage/help" element={<Suspense fallback={<ManagePageSkeleton />}><ManageHelpPage /></Suspense>} />
        <Route path="/manage/contact" element={<Suspense fallback={<ManagePageSkeleton />}><ManageContactPage /></Suspense>} />
        <Route path="/manage/requests" element={<Suspense fallback={<ManagePageSkeleton />}><ManageMyRequestsPage /></Suspense>} />
        <Route path="/support/thread/:id" element={<Suspense fallback={<ManagePageSkeleton />}><SupportThreadPage /></Suspense>} />
        <Route path="/manage/legal" element={<Suspense fallback={<ManagePageSkeleton />}><ManageLegalPage /></Suspense>} />
        <Route path="/manage/handicap" element={<Suspense fallback={<ManagePageSkeleton />}><ManageHandicapPage /></Suspense>} />


        
        
        <Route path="/profile/:username" element={<ProfileWrapped />} />
        <Route path="/profile/:username/reviews" element={<UserReviewsRedirect />} />
        
        
        {/* The /watch pages are retired. Old shared /videos and /clips links
            land on /amateur, where the live Watch surface lives. */}
        <Route path="/videos" element={<WatchGate><Navigate to="/amateur" replace /></WatchGate>} />
        <Route path="/clips" element={<WatchGate><Navigate to="/amateur" replace /></WatchGate>} />
        {/* CM1: retired Media addresses select Explore's matching Watch chip. */}
        <Route path="/media" element={<MediaRedirect />} />
        <Route path="/explore/reviews" element={<Shim to="/amateur?view=watch&watch=community" />} />
        <Route path="/explore/moments" element={<Shim to="/amateur?view=watch&watch=community" />} />
        {/* SHIM (cutover): Discover is absorbed by the Amateur destination. */}
        <Route path="/explore" element={<Shim to="/amateur" />} />


        {/* Amateur News. Declared BEFORE /discover/* so the index is not eaten by
            a broader discover route, and both are gate-exempt so a shared link
            reads for a guest. */}
        {/* BRIEF_AMATEUR_PAGE — the Amateur destination. Shell, header and hero
            first; the four blocks land beneath the hero one at a time. */}
        <Route path="/amateur" element={<Suspense fallback={<GenericPageSkeleton />}><AmateurPage /></Suspense>} />
        {/* SAR1: Rounds pages stay on disk; the former destination is Explore. */}
        <Route path="/rounds" element={<Navigate to="/amateur" replace />} />
        {/* WS2 — the Watch grid pages. */}
        <Route path="/watch/region/:region" element={<Suspense fallback={<GenericPageSkeleton />}><WatchRegionPage /></Suspense>} />
        <Route path="/watch/courses" element={<Suspense fallback={<GenericPageSkeleton />}><WatchCoursesPage /></Suspense>} />
        <Route path="/watch/top100" element={<WatchTop100Redirect />} />

        <Route path="/discover/news" element={<Suspense fallback={<GenericPageSkeleton />}><AmateurNewsPage /></Suspense>} />
        <Route path="/discover/news/:slug" element={<Suspense fallback={<GenericPageSkeleton />}><AmateurStoryPage /></Suspense>} />


        <Route path="/courses" element={<Suspense fallback={<CoursesHubSkeleton />}><CoursesWrapped /></Suspense>} />
        <Route path="/courses/:courseId" element={<Suspense fallback={<CourseDetailSkeleton />}><CourseDetailPage /></Suspense>} />
        <Route path="/courses/:courseId/holes" element={<Suspense fallback={<CourseDetailSkeleton />}><CourseHolesPage /></Suspense>} />
        <Route path="/courses/:courseId/rounds" element={<Suspense fallback={<CourseDetailSkeleton />}><CourseRoundsPage /></Suspense>} />

        <Route path="/courses/:courseId/rate" element={<ReviewComposerRoute />} />
        <Route path="/rate-course-v2/:courseId" element={<ReviewComposerRoute />} />
        <Route path="/post-v2" element={<Suspense fallback={<StageLoadingShell />}><PostV2Page /></Suspense>} />
        
        {/* /courses/:courseId/share-review/:reviewId removed in PR-5 Part 2 — orphan surface. ReviewWizard shares inline. */}
        <Route path="/courses/:courseId/reviews" element={<CourseReviewsRedirect />} />
        <Route path="/user/:username/courses" element={<Suspense fallback={<CoursesListSkeleton />}><UserCoursesPage /></Suspense>} />
        
        {/* /community IS DELETED (BRIEF_DISCOVER_ONE_PAGE §3). Its four sections
            live on Discover, which is now the only page. The path redirects
            rather than 404s: it shipped, so it exists in history and in links. */}
        <Route path="/community" element={<Navigate to="/explore" replace />} />

        <Route path="/journey" element={<Navigate to="/courses" replace />} />
        
        <Route path="/friends-activity" element={<Navigate to="/courses" replace />} />
        {/* BRIEF_RETIRE_LEGACY_NEWS_PAGE — the pre-pivot RSS reader is gone; the
            amateur news index is the news we publish. NOT added to
            EXEMPT_PREFIXES: on the web a /news bookmark still meets the wall. */}
        <Route path="/news" element={<Navigate to="/discover/news" replace />} />
        
        {/* Post deep link for notifications */}
        {/* Round deep link (notifications, shares, link previews) */}
        <Route path="/round/:whsScoreId" element={<Suspense fallback={<RoundPageSkeleton />}><RoundPage /></Suspense>} />
        <Route path="/post/:postId" element={<Suspense fallback={<GenericPageSkeleton />}><PostDeepLinkPage /></Suspense>} />
        <Route path="/post/:postId/comment/:commentId" element={<Suspense fallback={<GenericPageSkeleton />}><CommentDeepLinkPage /></Suspense>} />
        
        
        
        {/* /video/:videoId route removed in PR-5 — :videoId is a post id (shared across video surfaces), so preserve deep links via the unified /post viewer. */}
        <Route path="/video/:videoId" element={<VideoIdToPostRedirect />} />



        
        {/* Legacy creator routes - redirect to home (creators now handled via Business profiles or Personal Creator Mode) */}
        <Route path="/creator/*" element={<Navigate to="/" replace />} />
        <Route path="/creators/*" element={<Navigate to="/" replace />} />
        <Route path="/season-shop" element={<Navigate to="/clubhouse" replace />} />
        <Route path="/challenges" element={<Navigate to="/clubhouse" replace />} />
        
        
        <Route element={<Suspense fallback={<GenericPageSkeleton />}><MessagingShell /></Suspense>}>
          <Route path="/messages" element={<Suspense fallback={<GenericPageSkeleton />}><InboxV2Page /></Suspense>} />
          <Route path="/messages/:conversationId" element={<Suspense fallback={<GenericPageSkeleton />}><ThreadV2Page /></Suspense>} />
        </Route>
        



        <Route path="/notificationmessages" element={<Suspense fallback={<ActivityPageSkeleton />}><ActivityPageV2 /></Suspense>} />
        <Route path="/find-people" element={<Suspense fallback={<GenericPageSkeleton />}><FindPeoplePage /></Suspense>} />
        <Route path="/golferstofollow" element={<Suspense fallback={<GenericPageSkeleton />}><GolfersToFollowRedirect /></Suspense>} />
        <Route path="/friends" element={<Suspense fallback={<GenericPageSkeleton />}><OwnProfileSocialRedirect tab="friends" /></Suspense>} />
        
        <Route path="/followers" element={<Suspense fallback={<GenericPageSkeleton />}><OwnProfileSocialRedirect tab="followers" /></Suspense>} />
        <Route path="/following" element={<Suspense fallback={<GenericPageSkeleton />}><OwnProfileSocialRedirect tab="following" /></Suspense>} />
        <Route path="/profile/:username/followers" element={<Suspense fallback={<GenericPageSkeleton />}><ProfileSocialListRoute direction="followers" /></Suspense>} />
        <Route path="/profile/:username/following" element={<Suspense fallback={<GenericPageSkeleton />}><ProfileSocialListRoute direction="following" /></Suspense>} />
        <Route path="/profile/:username/friends" element={<Suspense fallback={<GenericPageSkeleton />}><FriendsRedirectToFollowing /></Suspense>} />

        
        {/* Business routes */}
        <Route path="/businesses/manage" element={<Suspense fallback={<GenericPageSkeleton />}><MyBusinessesPage /></Suspense>} />
        
        <Route path="/business/create-v2" element={<BusinessCreateRedirect />} />
        <Route path="/business/create" element={<Suspense fallback={null}><BusinessCreatePage /></Suspense>} />
        <Route path="/business/:id/insights" element={<NotLiveBusinessRedirect><Suspense fallback={<GenericPageSkeleton />}><BusinessInsightsPageV2 /></Suspense></NotLiveBusinessRedirect>} />
        {/* Club Analytics — verified Golf Clubs only; the page carries the gate. */}
        <Route path="/business/:id/course" element={<NotLiveBusinessRedirect><Suspense fallback={<GenericPageSkeleton />}><ClubAnalyticsPage /></Suspense></NotLiveBusinessRedirect>} />
        <Route path="/business/:id/edit" element={<Suspense fallback={<ManagePageSkeleton />}><BusinessProfileEditor /></Suspense>} />

        <Route path="/business/success" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessProfileLiveSuccessPage /></Suspense>} />
        <Route path="/business/:id/verification" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessVerificationPage /></Suspense>} />
        <Route path="/business/:businessId/team" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessTeamPage /></Suspense>} />
        <Route path="/business/:businessId/team/invite" element={<NotLiveBusinessRedirect><Suspense fallback={<GenericPageSkeleton />}><BusinessInvitePage /></Suspense></NotLiveBusinessRedirect>} />
        <Route path="/business/invite/accept" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessInviteAcceptPage /></Suspense>} />
        <Route path="/admin-invite/accept" element={<Suspense fallback={<GenericPageSkeleton />}><AdminInviteAcceptPage /></Suspense>} />
        <Route path="/business/:businessId/activity" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessActivityPage /></Suspense>} />
        <Route path="/business/:id/reviews" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessReviewsPage /></Suspense>} />
        <Route path="/business/:idOrSlug/followers" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessSocialListRoute direction="followers" /></Suspense>} />
        <Route path="/business/:idOrSlug/following" element={<Suspense fallback={<GenericPageSkeleton />}><BusinessSocialListRoute direction="following" /></Suspense>} />

        <Route path="/business/:idOrSlug" element={<Suspense fallback={<ProfileSkeleton />}><BusinessProfilePage /></Suspense>} />
        
        
        <Route path="/top100/:slug" element={<Navigate to="/courses?tab=top100" replace />} />
        <Route path="/achievementshub" element={<Navigate to="/profile" replace />} />
        <Route path="/achievements" element={<Navigate to="/profile" replace />} />
        <Route path="/achievements/:userId" element={<Navigate to="/profile" replace />} />
        
        {/* Old /admin routes removed — redirected to admin-v2 */}
        <Route path="/admin" element={<Navigate to="/admin-v2/dashboard" replace />} />
        <Route path="/admin/*" element={<Navigate to="/admin-v2/dashboard" replace />} />

        {/* Admin — mobile-first console */}
        <Route
          path="/admin-v2/*"
          element={
            <Suspense fallback={<GenericPageSkeleton />}>
              <AdminShell />
            </Suspense>
          }
        />


        {/* /create-moment removed — PostStudio is now the sole creation flow */}
        <Route path="/error-logs" element={<ErrorLogPage />} />
        
        {/* Echo retired as a member-facing surface (BRIEF_RETIRE_ECHO_SURFACE).
            src/pages/EchoV2Page.tsx, src/pages/EchoHistoryPage.tsx and
            src/features/echo-v2/ stay in the tree, unreferenced by the router.
            Restoring the surface = putting these routes back. */}



        


        
        <Route path="/game/:id" element={<Navigate to="/clubhouse" replace />} />

        {/* Games routes — decommissioned, redirect to Clubhouse */}
        <Route path="/games/discover" element={<Navigate to="/clubhouse" replace />} />
        <Route path="/nearby" element={<Navigate to="/clubhouse" replace />} />
        
        {/* Tour Hub routes */}
        <Route path="/tour/news" element={<Suspense fallback={<GenericPageSkeleton />}><WireNewsPage /></Suspense>} />
        <Route path="/tour/news/:slug" element={<Suspense fallback={<GenericPageSkeleton />}><TourNewsStoryPage /></Suspense>} />
        <Route path="/tourhub" element={<Suspense fallback={<TourHubOverviewSkeleton />}><TourHubMainPage /></Suspense>} />
        <Route path="/tourhub/tournament/:tournamentId" element={<Suspense fallback={<TournamentPageSkeleton />}><TournamentDetailPage /></Suspense>} />
        
        <Route path="/tourhub/player/:playerId" element={<Suspense fallback={<PlayerPageSkeleton />}><PlayerProfilePage /></Suspense>} />
        <Route path="/tourhub/season-stats" element={<Suspense fallback={<GenericPageSkeleton />}><SeasonStatsRedirect /></Suspense>} />
        {/* TC1 (2026-09-20): the college hub, yearbook, profile and compare pages
            were retired for lack of use. Shared and bookmarked college URLs must
            still resolve, so every /tourhub/college-golf* path lands on Tour Hub
            rather than a 404 or a blank page. */}
        <Route path="/tourhub/college-golf" element={<Navigate to="/tourhub" replace />} />
        <Route path="/tourhub/college-golf/*" element={<Navigate to="/tourhub" replace />} />
        
        {/* Hub routes removed — redirects to clubhouse */}
        <Route path="/hub" element={<Navigate to="/clubhouse" replace />} />
        <Route path="/hub/*" element={<Navigate to="/clubhouse" replace />} />
        
        



        {/* Email handoff doormat. Exempt from the web gate; see gateRoutes.ts. */}
        <Route path="/go/:target" element={<Suspense fallback={null}><HandoffPage /></Suspense>} />
        <Route path="/privacy" element={<Suspense fallback={<GenericPageSkeleton />}><PrivacyPolicyPage /></Suspense>} />
        <Route path="/delete-account" element={<Suspense fallback={<GenericPageSkeleton />}><DeleteAccountPage /></Suspense>} />
        <Route path="/stop-invites" element={<Suspense fallback={null}><StopInvitesPage /></Suspense>} />
        <Route path="/terms" element={<Suspense fallback={<GenericPageSkeleton />}><TermsPage /></Suspense>} />
        <Route path="/legal/:slug" element={<Suspense fallback={<GenericPageSkeleton />}><LegalDocumentPage /></Suspense>} />

        {/* Public invite landings — logged-out, no header/nav chrome */}
        <Route path="/get" element={<Suspense fallback={<BootHold />}><GetAppPage /></Suspense>} />
        <Route path="/join" element={<Suspense fallback={<GenericPageSkeleton />}><JoinLandingPage /></Suspense>} />
        <Route path="/i/:inviteCode" element={<Suspense fallback={<GenericPageSkeleton />}><InviteLandingPage /></Suspense>} />



        <Route path="*" element={<Suspense fallback={<GenericPageSkeleton />}><NotFound /></Suspense>} />
      </Routes>

      {state?.backgroundLocation && (
        <Routes>
          <Route path="/courses/:courseId/rate" element={<ReviewComposerOverlay />} />
          <Route path="/rate-course-v2/:courseId" element={<ReviewComposerOverlay />} />
          <Route path="/round/:whsScoreId" element={<Suspense fallback={<RoundPageSkeleton />}><RoundPage /></Suspense>} />
        </Routes>
      )}


      
      {/* VideoPlayerModal removed in PR-5 (queue family strip). */}
    </GuestSessionHold></OnboardingGuard>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: FLAGS.perfTuning ? {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes cache for better performance
      gcTime: 10 * 60 * 1000, // 10 minutes garbage collection (reduced from 15)
      // `true` (not 'always'): honours staleTime, but DOES refetch when a query
      // mounts holding data an invalidation already marked stale. Without this,
      // invalidateQueries only ever refreshed on-screen queries.
      refetchOnMount: true,
      refetchOnReconnect: false,
      networkMode: 'online',
    } : {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 60_000, // 1 minute — safe fallback, never 0 at scale
      gcTime: 5 * 60 * 1000,
      // See note above: honours staleTime, acts on invalidations after remount.
      refetchOnMount: true,
      refetchOnReconnect: 'always',
      networkMode: 'always'
    },
    mutations: {
      retry: 0,
      networkMode: 'always'
    },
  },
  // Phase 3: Add error handlers for better debugging
  queryCache: new QueryCache({
    onError: (error, query) => {
      console.error('[ReactQuery] Query error:', {
        queryKey: query.queryKey,
        error: error instanceof Error ? error.message : error
      });
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      console.error('[ReactQuery] Mutation error:', error);
    },
  }),
});
applyMemberGolfQueryDefaults(queryClient);

// Global focus re-auth to reduce retries
function useReauthOnFocus() {
  useEffect(() => {
    const onFocus = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) await supabase.auth.refreshSession().catch(() => {});
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && onFocus());
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus as any);
    };
  }, []);
}

// Achievement Toast Wrapper Component
const AchievementToastWrapper: React.FC = () => {
  const { prepareAchievementShare } = useAchievementSharing();
  return (
    <>
      <AchievementToastContainer onShare={prepareAchievementShare} />
      
    </>
  );
};

// AppInner - All hooks that need React Query context
const AppInner: React.FC = () => {
  useInviteClaim();
  // Global focus re-auth hook
  useReauthOnFocus();
  // iOS silent-switch tap-to-unmute hint.
  useSilentSwitchHint();
  // CB49: sole video wake-lock owner (screen awake only while video plays).
  useVideoWakeLock();

  // Push notification registration — runs on every cold launch.
  // Waits for the Median bridge to be ready (avoids TLS-cold-pool transport
  // rejections), then retries the edge invoke with backoff.
  useEffect(() => {
    let cancelled = false;
    let pollInterval: ReturnType<typeof setInterval> | null = null;

    const runWhenMedianReady = (fn: () => void) => {
      const w = window as any;
      if (w.median?.onReady?.push) {
        w.median.onReady.push(fn);
        return;
      }
      // Fallback: poll for the bridge up to ~8s.
      let tries = 0;
      pollInterval = setInterval(() => {
        tries++;
        if ((window as any).median?.onesignal || tries > 16) {
          if (pollInterval) clearInterval(pollInterval);
          pollInterval = null;
          if (!cancelled) fn();
        }
      }, 500);
    };

    const registerWithRetry = async (platform: string, attempts = 3): Promise<boolean> => {
      for (let i = 0; i < attempts; i++) {
        if (cancelled) return false;
        try {
          const { error } = await supabase.functions.invoke('register-push-device', {
            body: { platform, enabled: true },
          });
          if (!error) return true;
          console.error('[Push] Registration failed:', error.message ?? error);
        } catch (e: any) {
          // FunctionsFetchError (transport reject) lands here on cold boot.
          console.error('[Push] invoke threw:', e?.name, e?.message);
        }
        await new Promise(r => setTimeout(r, 800 * (i + 1)));
      }
      return false;
    };

    const register = async () => {
      try {
        const os = (window as any).median?.onesignal;
        if (!os) return;

        // Wait for auth — retry every second for up to 10 seconds.
        let session = null;
        for (let i = 0; i < 10; i++) {
          if (cancelled) return;
          const { data } = await supabase.auth.getSession();
          if (data.session?.user) { session = data.session; break; }
          await new Promise(r => setTimeout(r, 1000));
        }
        if (!session?.user) return;

        const userId = session.user.id;

        // OneSignal v5 bridge: setConsentGiven + login link external_id.
        // Older method names are kept as fallbacks (?. no-ops if undefined).
        try { os.setConsentGiven?.(true); } catch {}
        try { os.userPrivacyConsent?.(true); } catch {}
        try { os.login?.(userId); } catch {}
        try { os.User?.addAlias?.('external_id', userId); } catch {}

        // ── Deep-link on notification tap ──────────────────────────────
        // The OneSignal v5 web SDK event API does NOT exist in Median's
        // bridge (Median wires the WebView to the NATIVE OneSignal SDKs via
        // JS Bridge). We rely on:
        //   1) Server-side `targetUrl` in Additional Data (Median auto-nav).
        //   2) Global `median_onesignal_push_opened(payload)` defined at
        //      module scope below (Median calls it on every open).
        // No listeners registered here.

        // Clear iOS app icon badge on cold open + on every foreground.
        clearAppBadge();

        const platform = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase())
          ? 'ios' : 'android';

        const ok = await registerWithRetry(platform);
        if (ok) console.log('[Push] Registered:', userId);

      } catch (e: any) {
        console.error('[Push] Error:', e?.name, e?.message);
      }
    };

    runWhenMedianReady(register);

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        clearAppBadge();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      if (pollInterval) clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // ── Analytics: session_start is fired by getSessionId() when it mints an id
  // (analyticsSession.onSessionMinted), never on mount. Importing the module
  // registers that listener.
  useEffect(() => {
    import('@/utils/analyticsEvents').then(() => import('@/utils/analyticsSession')).then(({ getSessionId }) => { getSessionId(); });
  }, []);
  
  // Enforce R2-only policy globally
  useImageUploadSafeguard();
  
  // Monitor global memory usage
  useGlobalMemoryMonitor(60000); // Check every minute
  
  // Warn on tab close during active uploads (P1-C)
  useUploadGuard();
  
  // Track user presence for nearby golfers feature
  usePresenceTracker();
  
  // Location broadcast removed — nearby feature retired
  
// Listen for Top 100 XP notifications
  useTop100XpNotifications();
  
  // Real-time course ratings listener for instant card updates
  useCourseRatingsRealtime();
  // TODO Brief 3: re-wire media cache service worker
  // NOTE: useOnboardingEnforcer moved inside BrowserRouter (see OnboardingEnforcerWrapper below)
  
  // Run chat history migration once on app init
  useEffect(() => {
    migrateChatHistory();
  }, []);
  
  // Initialize recent media listener for SnapModal thumbnails
  useEffect(() => {
    initRecentMediaListener();
  }, []);
  
  // Initialize long press handler
  useEffect(() => {
    longPressHandler.init();
    return () => longPressHandler.cleanup();
  }, []);
  
  // Keep realtime socket authenticated after token refresh
  useEffect(() => {
    const setupRealtimeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        supabase.realtime.setAuth(session.access_token);
      }
    };

    setupRealtimeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.access_token) {
        supabase.realtime.setAuth(session.access_token);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  return (
    <TooltipProvider>
      <SecurityHeaders />
      <BrowserRouter>
        <AppNavigateRegistrar />
        <MaintenanceGate>
        <NavTimingProvider>
        <PushTapMarkRead />
        <AdminGatedPerfHud />
        <AdminGatedLogHud />
        <AdminGatedPerfPill />
        <AdminGatedBootTimelinePill />
        <AdminGatedAudioDebugHud />
        <AdminGatedAudioLogsButton />

        
        
        

        <HeaderProvider>
            <ModalProvider>
              <BottomNavigationProvider>
                
                  <UIProvider>
                    
                        <ActiveActorProvider>
                          
                          <ScrollToTop />
                          <ScrollRestoration />
                          <LockAnchorSync />
                          
                              {/* REMOVED: FullscreenPlayerProvider — Phase 5 fullscreen system deleted */}
                                <TopTenProvider>
                                  <VideoPlaybackProvider>
                                      <ErrorBoundary>
                                        <MountSignal />
                                        <AuthWrapper>
                                        <DeletedAccountGate>
                                          <InAppNotificationsMount />
                                          <GenderPromptSheet />



                                          <FriendSheetProvider>

                                            <InviteSheetProvider>
                                            <SeasonWrapModal />
                                            <AchievementToastWrapper />
                                            <LevelUpGate />
                                            <Suspense fallback={null}>
                                              <UserStatsCoursesProvider>
                                                <div className="app-depth">
                                                  {/* Global header for all pages except Clubhouse/Auth/Admin */}
                                                  <AppShellOnly><GlobalHeader /></AppShellOnly>
                                                  <AppRoutes />
                                                  <RoundPushDiag />
                                                  
                                                </div>
                                              </UserStatsCoursesProvider>
                                            </Suspense>
                                            {/* Continue Watching mini-player - persists across navigation. Queue drawer removed in PR-5. */}
                                            <Suspense fallback={null}>
                                              <MiniPlayer />
                                            </Suspense>
                                            {/* Fullscreen Feed Overlay - portal-based, renders above everything */}
                                            <LazyFullscreenFeedOverlay />
                                            <IdlePreloads />
                                            
                                            {/* Unified ReviewBottomSheet portal — single mount, store-driven */}
                                            <LazyReviewBottomSheetPortal />
                                            <RequestCourseSheetHost />
                                            <HomeClubPickerHost />
                                            </InviteSheetProvider>
                                          </FriendSheetProvider>
                                        </DeletedAccountGate>
                                        </AuthWrapper>

                                        <Sonner />
                                        <AppShellOnly><GlobalBottomNavigation /></AppShellOnly>
                                        <LazyGlobalPostComposer />
                                      </ErrorBoundary>
                                  </VideoPlaybackProvider>
                                </TopTenProvider>
                              {/* END REMOVED FullscreenPlayerProvider */}
                            

                        </ActiveActorProvider>
                    
                  </UIProvider>
                
              </BottomNavigationProvider>
            </ModalProvider>
          </HeaderProvider>
        </NavTimingProvider>
        </MaintenanceGate>
      </BrowserRouter>
    </TooltipProvider>
  );
};

// Lazy import AppPrefetchProvider at module scope to avoid per-render lazy refs
const AppPrefetchProvider = React.lazy(() => import('@/providers/AppPrefetchProvider'));

// MountSignal — rendered deep inside the provider/Suspense tree so the
// index.html boot watchdog is only disarmed once real routed UI has mounted.
const MountSignal: React.FC = () => {
  useEffect(() => {
    (window as any).__APP_MOUNTED__ = true;
    if (typeof (window as any).__cancelMountDeadline === 'function') {
      (window as any).__cancelMountDeadline();
    }
  }, []);
  return null;
};

// App - Outer wrapper with QueryClientProvider
const App: React.FC = () => {
  return (
    <>
      <AppShell>
        <ReviewIslandLoader />
        <ErrorBoundary>
          <MotionConfig reducedMotion="user">
            <ThemeProvider defaultTheme="dark" storageKey="clbhouz-ui-theme">
              <Top100DebugProvider>
                <PersistQueryClientProvider
                  client={queryClient}
                  persistOptions={{
                    persister: queryPersister,
                    maxAge: PERSIST_MAX_AGE_MS,
                    buster: __BUILD_ID__,
                    dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
                  }}
                >
                  <Suspense fallback={<div style={{ background: LIGHT_ROUTE_CANVAS, minHeight: '100dvh' }} />}>
                    <AppPrefetchProvider delay={2000} enabled={true}>
                      <RehydrationProvider>
                        <PostEventsBridge>
                          <UploadToastsBridge />
                          <PendingPostsController />
                          <UploadProgressBanner />
                          <UpdateReadyBar />
                          <AppInner />
                        </PostEventsBridge>
                      </RehydrationProvider>
                    </AppPrefetchProvider>
                  </Suspense>
                </PersistQueryClientProvider>
              </Top100DebugProvider>
            </ThemeProvider>
          </MotionConfig>
        </ErrorBoundary>
      </AppShell>
    </>

  );
};

export default App;

