/**
 * BusinessProfilePage - Phase 1 rebuild
 * Immersive header (mirrors personal profile, business-appropriate),
 * CB119: no tabs; clubs and non-clubs both end with ClubFromTheClub.
 * Brief 110: only the non-club branch opts into the golfer-composed hero and new sections.
 * Ben’s dimension ruling: built ProfileCoverBand/pf98 geometry wins older mock measurements.
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom';
import {
  Phone, Globe, MoreHorizontal, Loader2,
  Share2, Link2, Flag, Pencil, MessageCircle,
  Instagram, Facebook, Youtube, Linkedin, Twitter, Music2,
  Navigation, Calendar, Mail, Lock,
} from 'lucide-react';

import { toast } from '@/lib/toast';

import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';
import { PageRoot } from '@/components/layout/PageRoot';

import { useHideHeader } from '@/hooks/useHeaderVisibility';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { useBusinessPostsCount } from '@/hooks/useBusinessPosts';
import { useBusinessFollowersCount } from '@/hooks/useBusinessFollow';

import { useFollowState } from '@/hooks/useFollowState';
import { useToggleFollow } from '@/hooks/useToggleFollow';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useStartConversation } from '@/hooks/messaging/useStartConversation';

import { Button } from '@/components/ui/button';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';

import { AvatarLightbox } from '@/components/shared/AvatarLightbox';
import { BusinessProfileSkeleton } from '@/components/skeletons/BusinessProfileSkeleton';
import { BusinessProfileHero } from '@/components/business/hero/BusinessProfileHero';
import { businessPlace } from '@/lib/business/businessFormat';

// FloatingPageHeader removed (H3) - chrome now driven by ChromeIsland registry.

import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { trackBusinessProfileVisit, trackBusinessAction } from '@/lib/businessAnalyticsTracking';
import { shareBusinessProfile, withShareSource } from '@/lib/business/shareBusinessProfile';
import { ReportSheet } from '@/components/moderation/ReportSheet';
import { useBusinessReviewStats } from '@/hooks/useBusinessReviewStats';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { openExternalUrl } from '@/utils/median/openExternalUrl';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { useTranslation } from 'react-i18next';
import { A, Panel, LABEL, NUM, toParParts } from '@/features/courses/components/holes/analytical/tokens';
import { ClubHowItPlays, type BusinessClubCourse } from '@/components/business/ClubHowItPlays';
import { ClubWhatGolfersSay } from '@/components/business/ClubWhatGolfersSay';
import { ClubVisiting } from '@/components/business/ClubVisiting';
import { ClubFromTheClub, scrollBusinessSectionIntoView, scrollToBusinessFeed } from '@/components/business/ClubFromTheClub';
import { ClubYouCard } from '@/components/business/ClubYouCard';
import { BusinessYouCard } from '@/components/business/BusinessYouCard';
import { BusinessNearbyCourses } from '@/components/business/BusinessNearbyCourses';
import { BusinessFollowersCard } from '@/components/business/BusinessFollowersCard';
import { BusinessMentionsRail } from '@/components/business/BusinessMentionsRail';
import { BusinessCoachResults, scrollToCoachResults } from '@/features/coach/BusinessCoachCards';
import { CoachingSection } from '@/features/coach/CoachingSection';
import { isCoachCategory } from '@/features/coach/contracts';
import { useCoachResults } from '@/features/coach/hooks';
import { useClubRoundsTracked } from '@/hooks/useClubRoundsTracked';
import { businessCategoryWord, businessPlaceLine, businessSecondPill } from '@/lib/business/businessHero';
import { useVerificationEvidence } from '@/components/business/verification/useVerificationEvidence';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { listingStatusOf } from '@/features/business-listing/listingStatus';
import { DeleteBusinessDialog } from '@/components/business/DeleteBusinessDialog';
import { canDeleteBusiness } from '@/lib/business/clbhouzAccount';
import { ListingStatusPanel } from '@/features/business-listing/ListingStatusPanel';
import { clubPlaceLine, clubTeamGates } from '@/components/business/hero/ClubProfileHero';
import { ClubHeroStatus } from '@/features/course-status/CourseHeroStatus';
import { ClubTeamSection } from '@/components/business/club/ClubTeamSection';
import { useClubProAskState } from '@/features/business/proClub/hooks';
import { clubProCardKind } from '@/features/business/proClub/api';
import { ClubProViewerCard } from '@/features/business/proClub/ClubProViewerCard';
import { shareCourseName } from '@/lib/courses/shareCourseName';
import { useBusinessPeople } from '@/features/business/profilePeople/hooks';
import { clubOverPar, reviewGlass } from '@/lib/business/clubFormat';
import type { CourseStatsDetail } from '@/hooks/feed/useCourseStatsDetail';
import { useBusinessClubMemberCount } from '@/hooks/useBusinessClubMemberCount';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { mayHaveClubAnalytics } from '@/features/business/clubAnalytics/useClubCourseLink';
import { useIslandBackName } from '@/features/chrome-v2/useIslandBackName';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';



// Normalize URL with protocol
function ensureProtocol(url: string): string {
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

interface SocialIconConfig {
  key: string;
  Icon: React.ElementType;
  label: string;
}
const SOCIAL_CONFIG: SocialIconConfig[] = [
  { key: 'instagram', Icon: Instagram, label: 'Instagram' },
  { key: 'twitter',   Icon: Twitter,   label: 'X / Twitter' },
  { key: 'x',         Icon: Twitter,   label: 'X / Twitter' },
  { key: 'facebook',  Icon: Facebook,  label: 'Facebook' },
  { key: 'tiktok',    Icon: Music2,    label: 'TikTok' },
  { key: 'youtube',   Icon: Youtube,   label: 'YouTube' },
  { key: 'linkedin',  Icon: Linkedin,  label: 'LinkedIn' },
];

const BusinessProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { idOrSlug } = useParams<{ idOrSlug: string }>();
  const { user, loading: authLoading } = useSupabaseSession();
  const { t } = useTranslation();

  useHideHeader();
  // Status bar transparency is owned by AppRoutes/applyRouteChrome (single owner).

  const { data: business, isLoading, error, refetch } = useBusinessProfile(idOrSlug);
  const membershipQuery = useBusinessMembership(business?.id);
  const { data: membership } = membershipQuery;
  const coachResults = useCoachResults({ businessId: business?.id }, user?.id, isCoachCategory(business?.category) && !business?.club_id);
  /* Brief 215: on golf club pages a signed-in viewer's standing as a pro here (null for everyone else). */
  const proAsk = useClubProAskState(business?.id, !!business?.club_id);
  const { data: postsCount = 0 } = useBusinessPostsCount(business?.id);
  const { data: followersCount = 0 } = useBusinessFollowersCount(business?.id);
  const publicPeople = useBusinessPeople(business?.id);
  const reviewStatsQuery = useBusinessReviewStats(business?.id);
  const reviewStats = reviewStatsQuery.data;
  /* PHASE 5B §2 — the evidence line, derived from the approved request. */
  const verificationEvidence = useVerificationEvidence(business?.id, business?.is_verified);

  // Club courses (club_id only): EVERY course under the business's club.
  // A 36-hole club has two and a resort may have more; returning one row
  // silently hid half of the club's golf.
  const { data: clubCourses, isPending: clubCoursesPending } = useQuery({
    queryKey: ['business-club-courses', business?.club_id],
    enabled: !!business?.club_id,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<BusinessClubCourse[]> => {
      if (!business?.club_id) return [];
      const { data, error } = await supabase
        .from('golf_courses')
        .select('id, name, region, country, thumbnail_image')
        .eq('club_id', business.club_id)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as BusinessClubCourse[];
    },
  });
  const courses = clubCourses ?? [];

  // Hero ROUNDS figure: summed across EVERY course of the club, reusing the
  // same `course-stats-detail` cache entries the course panels populate.
  const clubRounds = useClubRoundsTracked(courses.map((c) => c.id));
  // CB103 — members figure for the club hero (server-owned count).
  const { data: clubMemberCount, isError: clubMemberCountError } = useBusinessClubMemberCount(business?.club_id ? business.id : undefined);

  // Cover fallback for a club with no cover of its own: its course hero image.
  const clubCourseImage =
    (courses.find((c) => (c as { thumbnail_image?: string | null }).thumbnail_image) as
      | { thumbnail_image?: string | null }
      | undefined)?.thumbnail_image ?? null;


  const { activeActor } = useActiveActor();
  const viewerActorType: 'personal' | 'business' = activeActor?.type ?? 'personal';
  const viewerActorId = activeActor?.id ?? user?.id;
  const isOwnBusiness = viewerActorType === 'business' && viewerActorId === business?.id;
  const { isFollowing: cachedFollowing } = useFollowState({
    targetActorType: 'business',
    targetActorId: isOwnBusiness ? undefined : business?.id,
    viewerActorType,
    viewerActorId,
  });
  const toggleFollow = useToggleFollow();
  const { start: startConversation, isStarting: isStartingDM } = useStartConversation();


  const [isAvatarLightboxOpen, setIsAvatarLightboxOpen] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [listingDeleteOpen, setListingDeleteOpen] = useState(false);

  const isOwner = membership?.canManage;
  const isFollowing = cachedFollowing ?? false;

  // Conditional Team tab - only when >=1 public member exists
  const publicTeamCount = useMemo(
    () => publicPeople.isError ? 0 : (publicPeople.data ?? []).length,
    [publicPeople.data, publicPeople.isError]
  );
  const showTeamTab = publicTeamCount > 0;


  // Track profile visit - pass a real source from navigation state / query.
  const location = useLocation();
  const [searchParams] = useSearchParams();
  useEffect(() => {
    if (searchParams.get('coaching') !== '1') return;
    const reveal = () => {
      const section = document.querySelector('[data-coaching]');
      if (!section) return false;
      section.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return true;
    };
    if (reveal()) return;
    const observer = new MutationObserver(() => { if (reveal()) observer.disconnect(); });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [searchParams]);
  const visitSource = (() => {
    const s = (location.state as { source?: string } | null)?.source
      ?? searchParams.get('src') ?? searchParams.get('source');
    const allowed = ['search', 'content', 'course_page', 'share', 'direct', 'directory', 'feed'] as const;
    return (allowed as readonly string[]).includes(s ?? '') ? (s as typeof allowed[number]) : 'direct';
  })();
  // Session-settled visit ownership: one business per mount; source-only changes never duplicate it.
  const recordedVisitRef = useRef<string | null>(null);
  useEffect(() => {
    if (authLoading || !business?.id || recordedVisitRef.current === business.id) return;
    recordedVisitRef.current = business.id;
    trackBusinessProfileVisit(business.id, user?.id ?? null, visitSource);
  }, [authLoading, business?.id, user?.id, visitSource]);

  // business_profile_viewed - once per mount, ref guarded.
  const viewedRef = useRef(false);
  useEffect(() => {
    if (!business?.id || viewedRef.current) return;
    viewedRef.current = true;
    void analyticsEvents.track('business_profile_viewed', {
      business_id: business.id,
      is_club: !!business.club_id,
      is_own: !!membership?.canManage,
      courses: courses.length,
      followers: followersCount,
    });
  }, [business?.id, business?.club_id, membership?.canManage, courses.length, followersCount]);

  // business_course_panel_shown - once per mount, when the rows resolve.
  // The same channel carries rounds_tracked so the panel aside (club total)
  // renders only once EVERY course has reported — never a partial sum.
  const panelFiguresRef = useRef<Map<string, boolean>>(new Map());
  const panelRoundsRef = useRef<Map<string, number>>(new Map());
  const panelReportedRef = useRef(false);
  const [courseFigures, setCourseFigures] = useState<Record<string, CourseStatsDetail | null>>({});
  const handleFiguresResolved = React.useCallback((courseId: string, hasFigures: boolean, rounds: number, stats?: CourseStatsDetail | null) => {
    setCourseFigures(previous => ({ ...previous, [courseId]: stats ?? null }));
    panelFiguresRef.current.set(courseId, hasFigures);
    panelRoundsRef.current.set(courseId, rounds);
    if (courses.length === 0 || panelRoundsRef.current.size < courses.length) return;
    if (panelReportedRef.current || !business?.id) return;
    panelReportedRef.current = true;
    const withStats = Array.from(panelFiguresRef.current.values()).filter(Boolean).length;
    void analyticsEvents.track('business_course_panel_shown', {
      business_id: business.id,
      courses: courses.length,
      with_stats: withStats,
    });
  }, [business?.id, courses.length]);

  const handleCourseOpen = React.useCallback((courseId: string, position: number) => {
    if (business?.id) {
      void analyticsEvents.track('business_course_opened', {
        business_id: business.id,
        course_id: courseId,
        position,
      });
    }
    navigate(`/courses/${courseId}`);
  }, [business?.id, navigate]);



  // ----- actions -----
  const handleFollowToggle = () => {
    // Brief 288: a guest gets the card naming the business, at the tap.
    if (gateGuestActionNow('follow', { firstName: business?.name ?? undefined, targetKind: 'business' })) return;
    if (!user?.id || !business?.id || !viewerActorId || isOwnBusiness) return;
    toggleFollow.mutate({
      targetActorType: 'business',
      targetActorId: business.id,
      targetUserId: undefined,
      viewerActorType,
      viewerActorId,
      viewerUserId: user.id,
      isFollowing,
    });
  };
  const buildShareUrl = () => withShareSource(window.location.href);
  const handleShare = () =>
    shareBusinessProfile({ businessId: business?.id, name: business?.name, url: buildShareUrl(), userId: user?.id });
  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(buildShareUrl());
    toast.success('Copied to clipboard');
  };

  // ----- early returns -----
  const islandNameRef = useRef<HTMLHeadingElement>(null);
  useIslandBackName(!authLoading && !isLoading && !error && !(business?.club_id && clubCoursesPending) ? business?.name ?? null : null, islandNameRef);
  if (authLoading || isLoading || (business?.club_id && clubCoursesPending)) {
    // Same skeleton as the personal profile, configured: hero + headline
    // figure + four-cell strip, no Top 10 rail; CB119: no tab row.
    return <BusinessProfileSkeleton />;
  }

  // Sentinel string from useBusinessProfile - keep in sync.
  const isNotFound = error instanceof Error && error.message === 'Business not found';
  if (error || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="max-w-sm w-full text-center">
          {/* Amber flag-on-green motif */}
          <div
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full"
            style={{ background: 'rgba(247,147,30,0.10)' }}
          >
            <Flag className="h-9 w-9" style={{ color: '#F7931E' }} strokeWidth={2.2} />
          </div>
          <h1 className="text-[22px] font-semibold tracking-tight mb-2">
            {isNotFound
              ? "We couldn't find what you were looking for"
              : "Couldn't load this business"}
          </h1>

          <p className="text-muted-foreground text-[15px] leading-relaxed mb-6">
            {isNotFound
              ? "We couldn't find this business. It may have been removed, renamed, or the link you followed is out of date."
              : 'Check your connection and try again.'}
          </p>
          <div className="flex flex-col gap-3">
            {!isNotFound && (
              <Button onClick={() => refetch()} className="w-full h-12 text-[15px] font-semibold">
                Retry
              </Button>
            )}
            <Button
              onClick={() => navigate('/')}
              variant={isNotFound ? 'default' : 'outline'}
              className="w-full h-12 text-[15px] font-semibold"
            >
              Back to home
            </Button>
            <Button
              variant="ghost"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
              className="w-full h-11 text-[15px] text-muted-foreground"
            >
              Go back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Brief 24B B1: a non-live row only ever reaches its team, creator or an
  // admin (RLS); the team sees the locked owner's view.
  const listing = listingStatusOf(business as { listing_status?: string | null });
  const listingLocked = listing !== 'live' && !!membership;
  const heroUrl = business.cover_image_url || '';
  const bioText = business.description || '';
  const avatarInitials = getInitialsFromName(business.name) || 'B';
  const avatarFallbackKey = business.id || business.name || 'business';


  // (Contact/social icons row removed - surfaced via action rows + About tab)

  // CB103 — the existing menu, shared by both heroes; the club hero drops
  // "Share profile" because Share has its own circle beside it.
  const renderMenu = (trigger: React.ReactElement, withShare: boolean, club?: { edit?: () => void; locked: boolean; team: boolean }) => {
    if (club?.team) return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {club.edit && <DropdownMenuItem onClick={club.edit}><Pencil className="h-4 w-4 mr-2" />Edit profile</DropdownMenuItem>}
          {withShare && (club.locked
            ? <DropdownMenuItem disabled aria-disabled="true" data-locked-action="share"><Lock className="h-4 w-4 mr-2" />Share profile</DropdownMenuItem>
            : <DropdownMenuItem onClick={handleShare}><Share2 className="h-4 w-4 mr-2" />Share profile</DropdownMenuItem>)}
          <DropdownMenuItem onClick={handleCopyLink}><Link2 className="h-4 w-4 mr-2" />Copy link</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    return (
    <DropdownMenu>
              <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {withShare && !membership && <DropdownMenuItem className="biz110-menu-message" onClick={() => { if (!user?.id) { navigate('/auth'); return; } if (gateGuestActionNow('message', { firstName: business.name })) return; trackBusinessAction(business.id,'message',user.id); startConversation({ actorType:'business',actorId:business.id }); }}><MessageCircle className="h-4 w-4 mr-2" />{t('business.hero.message', { defaultValue: 'Message' })}</DropdownMenuItem>}
                {isOwner ? (
                  <>
                    <DropdownMenuItem onClick={() => navigate(`/business/${business.id}/edit`)}>
                      <Pencil className="h-4 w-4 mr-2" />
                      Edit business profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
{withShare && (
                    <DropdownMenuItem onClick={handleShare}>
                      <Share2 className="h-4 w-4 mr-2" />
                      Share profile
                    </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={handleCopyLink}>
                      <Link2 className="h-4 w-4 mr-2" />
                      Copy link
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    {/* CB78: editors can edit the profile too. */}
                    {membership?.role === 'editor' && (
                      <>
                        <DropdownMenuItem onClick={() => navigate(`/business/${business.id}/edit`)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit business profile
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
{withShare && (
                    <DropdownMenuItem onClick={handleShare}>
                      <Share2 className="h-4 w-4 mr-2" />
                      Share profile
                    </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={handleCopyLink}>
                      <Link2 className="h-4 w-4 mr-2" />
                      Copy link
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setShowReportDialog(true)} className="text-destructive">
                      <Flag className="h-4 w-4 mr-2" />
                      Report
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
    );
  };

  const isClub = !!business.club_id && courses.length > 0;
  // CB103 team row — gates documented on clubTeamGates.
  const gates = clubTeamGates(membership, mayHaveClubAnalytics(business.category, business.is_verified, business.club_id));
  const clubTeam = gates ? {
    onYourCourses: gates.yourCourses ? () => navigate(`/business/${business.id}/course`) : undefined,
    onInsights: gates.insights ? () => navigate(`/business/${business.id}/insights`) : undefined,
    onPost: gates.post ? () => usePostStudioStore.getState().openPostStudio({ actorType: 'business', actorId: business.id }) : undefined,
    onEdit: gates.edit ? () => navigate(`/business/${business.id}/edit`) : undefined,
    canPost: gates.post,
    listingLocked,
  } : null;

  // CB112 — non-club team row: Insights (white), Post, Edit; no Your courses.
  const bizGates = clubTeamGates(membership, false);
  const bizTeam = bizGates ? {
    onInsights: bizGates.insights ? () => navigate(`/business/${business.id}/insights`) : undefined,
    onPost: bizGates.post ? () => usePostStudioStore.getState().openPostStudio({ actorType: 'business', actorId: business.id }) : undefined,
    onEdit: bizGates.edit ? () => navigate(`/business/${business.id}/edit`) : undefined,
  } : null;

  const second = businessSecondPill(business, (k, d) => t(k, { defaultValue: d }));
  const bizSecond = second ? {
    label: second.label,
    arrow: second.arrow,
    soon: second.kind === 'soon',
    onTap: () => {
      switch (second.kind) {
        case 'soon': second.soonToast && toast(second.soonToast); return;
        case 'book': trackBusinessAction(business.id, 'website', user?.id); openExternalUrl(ensureProtocol(business.booking_url ?? '')); return;
        case 'website': trackBusinessAction(business.id, 'website', user?.id); openExternalUrl(ensureProtocol(business.website ?? '')); return;
        case 'call': trackBusinessAction(business.id, 'call', user?.id); window.location.href = `tel:${business.phone}`; return;
        case 'email': window.location.href = `mailto:${business.email}`; return;
        case 'directions': {
          trackBusinessAction(business.id, 'directions', user?.id);
          const q = business.location ? encodeURIComponent(business.location) : `${business.lat},${business.lng}`;
          openExternalUrl(`https://www.google.com/maps/search/?api=1&query=${q}`, 'external');
        }
      }
    },
  } : null;

  const scrollToClubHow = () => scrollBusinessSectionIntoView('[data-club-how-it-plays]');
  const scrollToClubReviews = () => scrollBusinessSectionIntoView('[data-club-what-say]');
  const glass = isClub && reviewStatsQuery.isPending
    ? <div className="ov48-glass pf98-glass club115-glass-bone" data-club115-glass-bone aria-hidden="true" />
    : (() => {
      const content = isClub ? reviewGlass(reviewStats) : null;
      return content ? <button type="button" className="ov48-glass pf98-glass club115-glass" data-club115-glass onClick={() => { void analyticsEvents.track('business_hero_stat_tap', { stat: 'rated' }); scrollToClubReviews(); }}>
        <div className="ov48-glass-left"><div className="ov48-glass-copy">
          <div className="ov48-glass-label">Golfer rating</div>
          <div className="ov48-glass-name">{content.name}</div>
          {content.sub && <div className="ov48-glass-sub">{content.sub}</div>}
        </div></div>
        <div className="ov48-glass-figure">{content.figure}<span className="ov48-glass-unit">OUT OF 10</span></div>
      </button> : null;
    })();
  const overPar = clubOverPar(courses.map(course => ({ name: course.name, ...courseFigures[course.id] })));
  const overParText = toParParts(overPar, 1)?.text ?? null;
  const tiles = !isClub ? null : clubRounds == null ? <div className="ov48-tiles pf98-tiles club115-tiles" data-club115-tiles aria-hidden="true">
    {[0, 1, 2].map(n => <div className="ov48-tile pf98-tile club115-tile-bone" data-club115-tile-bone key={n} />)}
  </div> : clubRounds < 1 ? null : (() => {
    const count = overParText ? 3 : 2;
    return <div className="ov48-tiles pf98-tiles club115-tiles" data-club115-tiles style={{ gridTemplateColumns: `repeat(${count},minmax(0,1fr))` }}>
      <button type="button" className="ov48-tile pf98-tile" data-club115-tile="rounds" onClick={() => { void analyticsEvents.track('business_hero_stat_tap', { stat: 'rounds' }); scrollToClubHow(); }}><span className="coach108-tile-arrow" aria-hidden>›</span><b>{clubRounds.toLocaleString('en-GB')}</b><span className="ov48-tile-label">Rounds</span><small className="pf98-tile-caption">{clubRounds <= 9 ? 'Early data' : 'Logged here'}</small></button>
      <div className="ov48-tile pf98-tile" data-club115-tile="members"><b>{clubMemberCountError || clubMemberCount == null ? '—' : clubMemberCount.toLocaleString('en-GB')}</b><span className="ov48-tile-label">{clubMemberCount === 1 ? 'Member' : 'Members'}</span><small className="pf98-tile-caption">Home club</small></div>
      {overParText && <button type="button" className="ov48-tile pf98-tile" data-club115-tile="over-par" onClick={scrollToClubHow}><span className="coach108-tile-arrow" aria-hidden>›</span><b>{overParText}</b><span className="ov48-tile-label">Over par</span><small className="pf98-tile-caption">Average round</small></button>}
    </div>;
  })();

  return (
    <PageRoot className="min-h-screen" style={{ background: 'var(--bg-page)' }} immersiveStatusBar immersive>
      {isClub ? (
        <BusinessProfileHero
          name={business.name} nameRef={islandNameRef} logoUrl={business.logo_url} coverUrl={heroUrl || clubCourseImage}
          verified={business.is_verified}
          placeLine={clubPlaceLine(
            { city: business.city, region: business.region, country: business.country, firstCourseRegion: courses[0]?.region ?? null, courseCount: courses.length },
            {
              golfClub: t('business.clubHero.golfClub', 'Golf club'),
              courses: (n) => t('business.clubHero.courses', { count: n, defaultValue: '{{count}} courses' }),
            },
          )}
          onAvatarTap={() => setIsAvatarLightboxOpen(true)}
          renderMore={trigger => renderMenu(trigger, true, { edit: clubTeam?.onEdit, locked: listingLocked, team: !!clubTeam })}
          followers={followersCount} posts={postsCount}
          onFollowers={() => navigate(`/business/${business.slug || business.id}/followers`)} onPosts={scrollToBusinessFeed}
          isFollowing={isFollowing} onFollowToggle={() => { if (!user?.id) { navigate('/auth'); return; } handleFollowToggle(); }}
          soonAction={{ label: 'Tee times', onTap: () => toast('Tee-time booking is coming soon.') }}
          onMessage={() => { if (!user?.id) { navigate('/auth'); return; } if (gateGuestActionNow('message', { firstName: business.name })) return; trackBusinessAction(business.id, 'message', user.id); startConversation({ actorType: 'business', actorId: business.id }); }}
          messageDisabled={isStartingDM} about={bioText || null}
          glass={glass} tiles={tiles} clubTeam={clubTeam} onOpenCoaching={scrollToCoachResults}
          courseLine={<ClubHeroStatus businessId={business.id} enabled={isClub} />}
        />
      ) : (
        <BusinessProfileHero
          name={business.name} nameRef={islandNameRef} logoUrl={business.logo_url} coverUrl={heroUrl}
          verified={business.is_verified}
          placeLine={businessPlaceLine(businessCategoryWord(business.category, (k,d) => t(k, { defaultValue:d })), businessPlace(business.city,business.region,business.country))}
          onAvatarTap={() => setIsAvatarLightboxOpen(true)}
          renderMore={trigger => renderMenu(trigger,true)} team={bizTeam}
          followers={followersCount} posts={postsCount}
          onFollowers={() => navigate(`/business/${business.slug || business.id}/followers`)} onPosts={scrollToBusinessFeed}
          isFollowing={isFollowing} onFollowToggle={() => { if (!user?.id) { navigate('/auth'); return; } handleFollowToggle(); }}
          secondAction={bizSecond}
          onMessage={() => { if (!user?.id) { navigate('/auth'); return; } if (gateGuestActionNow('message', { firstName: business.name })) return; trackBusinessAction(business.id,'message',user.id); startConversation({ actorType:'business',actorId:business.id }); }}
          messageDisabled={isStartingDM} about={bioText || null}
          coachingResults={isCoachCategory(business.category) && coachResults.isSuccess && !coachResults.isError ? coachResults.data : null}
          onOpenCoaching={scrollToCoachResults}
        />
      )}

      {listingLocked && (
        <ListingStatusPanel status={listing as 'pending' | 'rejected'} businessId={business.id} businessName={business.name} userId={user?.id} role={membership?.role} onDelete={() => setListingDeleteOpen(true)} />
      )}
      {isClub ? <>
        <ClubYouCard isClub viewerId={user?.id} courses={courses} businessName={business.name} isTeamMember={!!membership} />
        <ClubHowItPlays isClub courses={courses} clubName={business.name} onOpen={handleCourseOpen} onFiguresResolved={handleFiguresResolved} />
        <ClubWhatGolfersSay isClub businessId={business.id} businessName={business.name} courses={courses} viewerId={user?.id} isTeamMember={!!membership} />
        <BusinessFollowersCard isClub club businessId={business.id} viewerId={user?.id} clubCourseIds={courses.map(course => course.id)} />
        <ClubTeamSection businessId={business.id} isTeam={!!membership} viewerId={user?.id}
          after={!proAsk.isError && clubProCardKind(proAsk.data) ? <ClubProViewerCard viewer={proAsk.data} businessId={business.id} businessName={business.name} place="club"
            courseShort={courses[0]?.name ? shareCourseName(courses[0].name).short : null} /> : null} />
        <ClubVisiting business={business} viewerId={user?.id} clubVariant firstCourseRegion={courses[0]?.region} publicTeamCount={0} />
        <ClubFromTheClub businessId={business.id} businessName={business.name} postsCount={postsCount} isOwner={!!isOwner} onPost={listingLocked ? undefined : clubTeam?.onPost}
          lockedMessage={listingLocked ? t('businessPending.postingLocked', { ns: 'profile', defaultValue: 'Posting opens once your claim is approved.' }) : undefined}
          kicker={t('business.posts.kicker110', { defaultValue: 'Posts' })} title={t('business.posts.from110', { name: business.name, defaultValue: `From ${business.name}` })} emptyName={business.name} />
      </> : <>
        <BusinessYouCard isClub={false} viewerId={user?.id} business={business} isTeam={!!membership} />
        {isCoachCategory(business.category) && (!user?.id || (membershipQuery.isSuccess && !membershipQuery.isError)) && (membership ? <BusinessCoachResults business={business} viewerId={user?.id} isClub={false} isTeam /> : <CoachingSection target={{ businessId: business.id }} name={business.name} category={business.category} viewerId={user?.id} isSelf={false} />)}
        <BusinessNearbyCourses isClub={false} viewerId={user?.id} business={business} />
        <BusinessFollowersCard isClub={false} businessId={business.id} viewerId={user?.id} />
        <BusinessMentionsRail isClub={false} businessId={business.id} viewerId={user?.id} canManage={!!membership?.canManage && !membershipQuery.isError} />
        <ClubVisiting business={business} viewerId={user?.id} nonClub onBook={bizSecond?.onTap} publicTeamCount={publicTeamCount} />
        <ClubFromTheClub businessId={business.id} businessName={business.name} postsCount={postsCount} isOwner={!!isOwner} onPost={listingLocked ? undefined : bizTeam?.onPost}
          lockedMessage={listingLocked ? t('businessPending.postingLocked', { ns: 'profile', defaultValue: 'Posting opens once your claim is approved.' }) : undefined}
          kicker={t('business.posts.kicker110', { defaultValue: 'Posts' })} title={t('business.posts.from110', { name: business.name, defaultValue: `From ${business.name}` })} emptyName={business.name} />
      </>}

      {/* Bottom spacer */}
      <div style={{ height: 88 }} />

      <ScrollToTopGlass />

      {/* Avatar lightbox */}
      <AvatarLightbox
        isOpen={isAvatarLightboxOpen}
        onClose={() => setIsAvatarLightboxOpen(false)}
        imageUrl={business.logo_url || ''}
        altText={`${business.name} logo`}
        subjectId={business.id}
        subject="entity"
        shape="squircle"
        fallbackInitial={avatarInitials}
      />

      {listingLocked && user?.id && canDeleteBusiness(membership?.role, business.id) && <>
        <DeleteBusinessDialog open={listingDeleteOpen} onOpenChange={setListingDeleteOpen} businessId={business.id} businessName={business.name} userId={user.id} />
      </>}

      {/* Report sheet (real submission via submit_report RPC) */}
      <ReportSheet
        open={showReportDialog}
        onOpenChange={setShowReportDialog}
        reportType="user"
        subject="business"
        reportedUserId={business.id}
      />


    </PageRoot>
  );
};

export default BusinessProfilePage;
