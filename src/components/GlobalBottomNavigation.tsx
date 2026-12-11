import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useBottomNavigation } from '@/contexts/BottomNavigationContext';
import { useModalContext } from '@/contexts/ModalContext';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { useAppPrefetch } from '@/hooks/useAppPrefetch';
import { warmChunk } from '@/routes/chunkLoaders';
import { warmChunkOnce } from '@/lib/idlePreload';
import { useNavigationHandlers } from './bottom-navigation/useNavigationHandlers';
import { navigationTabs } from './bottom-navigation/navigationTabs';
import './bottom-navigation/postReviewMark.css';
import { useDiscoverNewTotal } from '@/stores/discoverNewStore';

import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';
import { useNavTheme } from '@/hooks/useNavTheme';
import { useNavScrollState, pushForceExpand, resetToExpanded } from '@/hooks/useScrollDirection';
import { cn } from '@/lib/utils';
import { scrollPageToTop } from '@/lib/getScrollParent';
import { LIVE_INK } from '@/features/tourhub/_shared/tokens';
import { Z } from '@/config/zIndex';
import { GUEST_RAISED_Z, useGuestCardRequest, useGuestCourseSheetOpen } from '@/features/guest/guestGateStore';
import { useAnyTourLive } from '@/features/tourhub/hooks/useAnyTourLive';
import ComposerFlowSheet from '@/features/composer-flow/ComposerFlowSheet';
import { useComposerFlowStore } from '@/features/composer-flow/composerFlowStore';
import { nextHandoffAction } from '@/features/composer-flow/handoffRules';
import { NAV_CLEARANCE, NAV_PILL_H_FALLBACK, NAV_PILL_H_VAR } from '@/lib/navClearance';
import { INK_ON_LIGHT, MEMBER_PANEL, surfaceWithAlpha } from '@/lib/tokens/surfaces';
import { ISLAND_GLASS } from '@/lib/tokens/glass';
import { Camera, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QueryClientContext } from '@tanstack/react-query';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { isGuestUser } from '@/features/guest/useIsGuest';
import { prefetchReviewSuggestions } from '@/features/composer-flow/hooks/useReviewSuggestions';


/**
 * Inactive live-green: the SAME 0.62 alpha the ink/dim pair uses, derived from
 * the LIVE_INK token so all five tabs dim identically. Never a second green.
 */
const LIVE_DIM = (() => {
  const h = LIVE_INK.replace('#', '');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},0.62)`;
})();

/* Centre tab (centred option B; Brief 135 camera row): cap-trimmed words and the camera
   share even gaps; unsupported text-box keeps centred line-height boxes.
   Labels share the other tabs' style; the -0.13em right margin cancels
   trailing tracking so each word centres. */
const POST_REVIEW_WORD: React.CSSProperties = {
  fontSize: 9, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase',
  lineHeight: 1, whiteSpace: 'nowrap', marginRight: '-0.13em',
  display: 'block',
};
export function PostReviewMark({ color }: { color: string }) {
  return (
    <>
      <span aria-hidden="true" className="post-review-word" data-post-review-row="post" style={{ ...POST_REVIEW_WORD, color }}>Post</span>
      <Camera aria-hidden="true" data-post-review-row="camera" width={15} height={15} size={15} color={color} strokeWidth={2.2} style={{ display: 'block' }} />
      <span aria-hidden="true" className="post-review-word" data-post-review-row="review" style={{ ...POST_REVIEW_WORD, color }}>Review</span>
    </>
  );
}


// ---- Public token: total vertical space to reserve at the bottom of any
// scrollable page so its last content clears the floating control. Owned by
// src/lib/navClearance.ts and re-exported here for existing consumers.
export { NAV_CLEARANCE } from '@/lib/navClearance';


// Routes where bottom navigation should be hidden
const HIDDEN_ROUTES = [
  '/auth',
  '/welcome',
  '/onboarding',
  
  '/notificationmessages',
  '/followers',
  '/following',
  '/messages',
  '/join',
  '/post-v2',
  '/edit-profile',
];

const HIDDEN_ROUTE_PREFIXES = [
  '/admin-v2',
  '/verified',
  '/manage/',
  '/support/',
  '/legal',
  '/privacy',
  '/terms',
  '/businesses/manage',
  '/business/create',
  '/business/invite/accept',
  '/admin-invite/accept',
  '/i/',
  '/rate-course-v2/',
];

const HIDDEN_ROUTE_PATTERNS: RegExp[] = [
  /^\/profile\/[^/]+\/(followers|following)$/,
  /^\/business\/[^/]+\/(followers|following)$/,
  // Hide inside a conversation thread (composer would otherwise sit behind the pill),
  // but keep the nav on the inbox (/messages).
  /^\/messages\/[^/]+$/,
  // Review Wizard (e.g. /courses/:courseId/rate) — composer has its own chrome.
  /^\/courses\/[^/]+\/rate/,
];

interface GlobalBottomNavigationProps {
  chromeState?: 'visible' | 'hidden';
}

// --- Theme tokens ------------------------------------------------------------
type ThemeTokens = {
  fill: string;
  hairline: string;
  shadow: string;
  ink: string;
  dim: string;
  lozenge: string;
};

const DARK_TOKENS: ThemeTokens = {
  fill: ISLAND_GLASS.background,
  hairline: '1px solid rgba(255,255,255,0.10)',
  // Specular top-rim highlight + drop shadow (kept in both no-blur and blur paths).
  shadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 10px 30px rgba(0,0,0,0.35)',
  ink: '#FFFFFF',
  dim: 'rgba(255,255,255,0.62)',
  lozenge: 'rgba(255,255,255,0.10)',
};

const LIGHT_TOKENS: ThemeTokens = {
  fill: 'rgba(250,251,253,0.88)',
  hairline: '1px solid rgba(15,23,42,0.08)',
  shadow: 'inset 0 1px 0 rgba(255,255,255,0.70), 0 10px 30px rgba(15,23,42,0.16)',
  ink: '#0F172A',
  dim: 'rgba(15,23,42,0.62)',
  lozenge: 'rgba(15,23,42,0.07)',
};


const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const GlobalBottomNavigation: React.FC<GlobalBottomNavigationProps> = ({ chromeState = 'visible' }) => {
  // Guest Stage 2.3: while the join card is up over an open course sheet, the
  // nav rises above both so it stays the way out.
  const guestSheetOpen = useGuestCourseSheetOpen();
  const guestCard = useGuestCardRequest();
  const guestRaised = guestSheetOpen && guestCard !== null;
  const location = useLocation();
  const { isVisible } = useBottomNavigation();
  const { shouldHideHeader } = useModalContext();
  const { triggerPrefetch } = useAppPrefetch();
  const { activeTab, handleTabClick, handlePrefetch } = useNavigationHandlers();
  // The courses badge counts NEW SINCE the member last left Discover across the
  // marked sections (friends, tour, reviews, world, moments) — not just friend
  // reviews. It is derived from the data Discover already loaded: no extra
  // query, and leaving Discover writes the stamp, which zeroes it.
  const discoverNewCount = useDiscoverNewTotal();
  const [createOpen, setCreateOpen] = useState(false);
  const { t: tFlow } = useTranslation('composerFlow');
  // Brief 135 ruling: no provider (some test renders) means no prefetch, never a throw.
  const queryClient = React.useContext(QueryClientContext);
  // Brief 135 stop 2: user_profiles.id is the session user id, so the key matches the picker's.
  const { user: navUser } = useSupabaseSession();
  // Brief 136 §4: hidden while the picker's search has the keyboard up.
  const pickerKeyboard = useComposerFlowStore(s => s.pickerKeyboard) === true;

  const theme = useNavTheme();
  const tokens = theme === 'dark' ? DARK_TOKENS : LIGHT_TOKENS;
  const navState = useNavScrollState();
  // One fail-closed live read owns the Tour tab's colour, label and accessible name.
  // Labels remain plain constants, matching navigationTabs; routes and identities do not change.
  const tourLive = useAnyTourLive();

  const condensed = navState === 'condensed' && !REDUCED_MOTION;

  const navRef = useRef<HTMLDivElement | null>(null);

  // Route change → reset scroll state to expanded.
  useEffect(() => {
    resetToExpanded();
  }, [location.pathname]);

  /* BACK OUT OF A COMPOSER RETURNS TO STEP 1, NOT TO THE PAGE UNDERNEATH.
     Step 1 is a sheet; the composers are an overlay (post) and a route
     (review), so the sheet stack cannot express this return on its own. The
     handoff record is ARMED only once we have actually left step 1 — the review
     handoff navigates through afterSheetHistorySettled, so at the moment it is
     written neither the path nor the overlay has changed yet, and an unarmed
     rule would reopen step 1 over its own handoff.

     THE REOPEN IS BOUNDED. It fires ONLY for a BACK navigation that lands
     straight back on the page step 1 was opened from, with the composer closed.
     It is disarmed immediately and permanently by: completing a post or review
     (notifyComposerCompleted, called by the composers), navigating anywhere
     other than that page, closing the composer by anything other than back,
     backgrounding the app, or firing once — it is one-shot. Path equality alone
     must NEVER be the trigger: a member who posts, carries on, and comes back
     to the Clubhouse an hour later would get the sheet on its own. The record
     is in memory only (see composerFlowStore) so a cold launch starts clean. */
  const studioOpen = usePostStudioStore((s) => s.isOpen);
  const handoff = useComposerFlowStore((s) => s.handoff);
  const armHandoff = useComposerFlowStore((s) => s.arm);
  const clearHandoff = useComposerFlowStore((s) => s.clearHandoff);

  /* Was the navigation we are reacting to a BACK? popstate fires before the
     router commits the location, so the effect below reads this flag and
     immediately spends it. */
  const navWasBackRef = useRef(false);
  useEffect(() => {
    const onPop = () => {
      navWasBackRef.current = true;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  /* Backgrounded and restored → the handoff is stale intent; forget it. */
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === 'hidden') useComposerFlowStore.getState().clearHandoff();
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => document.removeEventListener('visibilitychange', onHidden);
  }, []);

  useEffect(() => {
    if (!handoff) return;
    const navWasBack = navWasBackRef.current;
    const action = nextHandoffAction({
      handoff,
      pathname: location.pathname,
      studioOpen,
      navWasBack,
    });
    if (handoff.armed) navWasBackRef.current = false; // the back is spent
    if (action.type === 'arm') armHandoff(action.awayPath);
    else if (action.type === 'clear') clearHandoff();
    else if (action.type === 'reopen') {
      clearHandoff(); // one-shot: it fires or it expires
      setCreateOpen(true);
    }
  }, [handoff, studioOpen, location.pathname, armHandoff, clearHandoff]);

  /* THE POST COMPOSER'S ← ASKS FOR STEP 1 EXPLICITLY (phase 3 §1.4). The
     composer is an overlay, so closing it is not a navigation and the popstate
     rule above cannot see it. requestReopen() raises this flag and clears the
     handoff in one move; here it is spent. */
  const reopenRequested = useComposerFlowStore((s) => s.reopenRequested);
  const consumeReopen = useComposerFlowStore((s) => s.consumeReopen);
  useEffect(() => {
    if (!reopenRequested) return;
    consumeReopen();
    setCreateOpen(true);
  }, [reopenRequested, consumeReopen]);

  // Drawer / sheet active → force expanded (pill sits below sheet scrim).
  const [isDrawerActive, setIsDrawerActive] = useState(false);
  useEffect(() => {
    const check = () => setIsDrawerActive(document.body.classList.contains('drawer-active'));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (isDrawerActive || shouldHideHeader) {
      return pushForceExpand();
    }
  }, [isDrawerActive, shouldHideHeader]);

  // Prefetch on hover/touch.
  const warmedRef = useRef<Set<string>>(new Set());
  const handleNavPrefetch = useCallback((path: string) => {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    if (warmedRef.current.has(path)) return;
    warmedRef.current.add(path);
    warmChunk(path);
    triggerPrefetch(path);
    handlePrefetch(path);
  }, [triggerPrefetch, handlePrefetch]);

  // Route hide detection.
  const shouldHideForRoute =
    HIDDEN_ROUTES.includes(location.pathname) ||
    HIDDEN_ROUTE_PREFIXES.some(prefix => location.pathname.startsWith(prefix)) ||
    HIDDEN_ROUTE_PATTERNS.some(re => re.test(location.pathname));
  // Brief 135: the picker's Close lives in the nav, so it is forced visible while open.
  const showNavigation = (isVisible && !shouldHideForRoute) || createOpen;

  // The pill MEASURES ITSELF into --nav-pill-h, and --bottom-nav-height carries
  // the full clearance expression (pill + 20px gap + 16px breathing + home
  // indicator). When the pill grows, every page that pads by the token moves
  // with it; nothing is re-tuned per page.
  useEffect(() => {
    if (!showNavigation) {
      document.documentElement.style.setProperty(NAV_PILL_H_VAR, '0px');
      document.documentElement.style.setProperty('--bottom-nav-height', '0px');
      return;
    }
    document.documentElement.style.setProperty('--bottom-nav-height', NAV_CLEARANCE);
    const el = navRef.current;
    if (!el) return;
    const write = () =>
      document.documentElement.style.setProperty(
        NAV_PILL_H_VAR,
        `${Math.round(el.getBoundingClientRect().height) || NAV_PILL_H_FALLBACK}px`,
      );
    write();
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showNavigation, condensed]);


  // Chrome hidden — reflect in a11y.
  useEffect(() => {
    if (!navRef.current) return;
    // Brief 135: the open picker forces the nav visible; its inert items keep
    // the tabIndex React gives them.
    const isHidden = chromeState === 'hidden' && !createOpen;
    navRef.current.setAttribute('aria-hidden', String(isHidden));
    if (createOpen) return;
    const els = navRef.current.querySelectorAll('button, a, input');
    els.forEach(el => {
      if (isHidden) el.setAttribute('tabindex', '-1');
      else el.removeAttribute('tabindex');
    });
  }, [chromeState, createOpen]);

  const handleTabClickWithCamera = (tab: { id: string; path: string | null; isAction?: boolean }) => {
    if (tab.isAction && tab.id === 'post') {
      // GUEST BROWSING §5: a guest gets the join card instead of the composer.
      if (gateGuestActionNow('post')) return;
      // The + only ever opens step 1 of the composer (ComposerFlowSheet).
      // Nothing here fires a native picker: the file inputs live in
      // StageComposer's media rail, each one anchored over the control that
      // opens it, so the tap that opens the OS menu is its own user
      // activation (iOS WKWebView requirement).
      setCreateOpen(true);
      return;
    }
    if (tab.id === 'clubhouse' && (location.pathname === '/' || location.pathname === '/clubhouse')) {
      window.dispatchEvent(new CustomEvent('clbhouz-active-tab-retap', { detail: { tabId: 'clubhouse' } }));
      return;
    }
    if (tab.path && location.pathname === tab.path) {
      scrollPageToTop('smooth');
      window.dispatchEvent(new CustomEvent('clbhouz-active-tab-retap', { detail: { tabId: tab.id } }));
      return;
    }
    handleTabClick(tab);
  };

  // Labelled navigation: glyph, 3px gap, then the column-header label.
  const PILL_MAX_EXPANDED = 'min(456px, 100vw - 24px)';
  const PILL_MAX_CONDENSED = 'min(324px, 100vw - 36px)';
  const iconSize = 23;

  const pillPadding = '6px 7px';

  const badges = useMemo<Record<string, number>>(() => ({ courses: discoverNewCount }), [discoverNewCount]);

  // Motion tokens — only max-width + padding + icon size may animate on the
  // blurred pill. Never animate an explicit height/width on the pill itself.
  const PILL_TRANSITION = REDUCED_MOTION
    ? 'none'
    : 'max-width 220ms cubic-bezier(0.2,0.8,0.2,1), padding 220ms cubic-bezier(0.2,0.8,0.2,1)';
  // (Icon size snaps between states — see note in the SVG style block below.)

  const BUTTON_TRANSITION = REDUCED_MOTION
    ? 'none'
    : 'background 180ms linear, color 180ms linear, padding 220ms cubic-bezier(0.2,0.8,0.2,1)';

  return (
    <>
      {/* One-off style: gate translucency + backdrop-filter so unsupported
          WebViews degrade to the opaque token fill. Blur-supported paths get
          a more transparent liquid-glass fill so page content shows through. */}
      <style>{`
        .glass-nav-pill { }
        @supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
          .glass-nav-pill[data-theme='dark'] {
            background: ${ISLAND_GLASS.background} !important;
            backdrop-filter: blur(22px) saturate(150%);
            -webkit-backdrop-filter: blur(22px) saturate(150%);
          }
          .glass-nav-pill[data-theme='light'] {
            background: rgba(250,251,253,0.66) !important;
            backdrop-filter: blur(22px) saturate(180%);
            -webkit-backdrop-filter: blur(22px) saturate(180%);
          }
        }
      `}</style>


      <AnimatePresence>
        {/* Brief 154: Clubhouse-only floor fade is independent of pill folding
            and measurement, so it never changes NAV_CLEARANCE or intercepts taps. */}
        {showNavigation && theme === 'dark' && (location.pathname === '/' || location.pathname === '/clubhouse') && (
          <motion.div
            key="nav-fade"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            aria-hidden="true"
            data-chrome="nav-fade"
            style={{
              position: 'fixed', left: 0, right: 0, bottom: 0, height: 128,
              zIndex: Z.bottomNav - 1, pointerEvents: 'none',
              background: 'linear-gradient(180deg, rgba(10,10,12,0) 0%, rgba(10,10,12,0.55) 45%, rgba(10,10,12,0.88) 100%)',
            }}
          />
        )}
        {showNavigation && (
          <motion.div
            key="floating-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}

            style={{
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 20,
              zIndex: createOpen ? Z.postPicker + 1 : guestRaised ? GUEST_RAISED_Z.nav : Z.bottomNav,
              pointerEvents: 'none',
              display: 'flex',
              justifyContent: 'center',
            }}
            data-picker-keyboard={(createOpen && pickerKeyboard) || undefined}
            role="navigation"
            aria-label="Main"
          >
            <div
              ref={(el) => {
                navRef.current = el;
              }}
              data-chrome="bottom-nav"
              data-theme={theme}
              className={cn('glass-nav-pill')}

              style={{
                pointerEvents: createOpen && pickerKeyboard ? 'none' : 'auto',
                ...(createOpen && pickerKeyboard ? { opacity: 0 } : null),
                margin: '0 auto',
                maxWidth: condensed ? PILL_MAX_CONDENSED : PILL_MAX_EXPANDED,
                width: '100%',
                background: tokens.fill,
                border: tokens.hairline,
                boxShadow: tokens.shadow,
                // NAV_SQ1: local squircle geometry; shared radius canon is frozen.
                borderRadius: 20,
                padding: pillPadding,
                transition: createOpen ? (PILL_TRANSITION === 'none' ? 'opacity 150ms ease' : `${PILL_TRANSITION}, opacity 150ms ease`) : PILL_TRANSITION,
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                {navigationTabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  const badgeCount = badges[tab.id] ?? 0;

                  // Every tab, the Post / Review slot included (Brief 135), is the
                  // ink/dim pair; the slot is full ink while its picker is open.
                  // Tour swaps ink/dim for the live green pair while play is
                  // genuinely in progress (state, not identity). Same
                  // active/inactive relationship, same alpha.
                  const iconColor =
                    tab.id === 'post'
                      ? isActive || createOpen
                        ? tokens.ink
                        : tokens.dim
                      : tab.id === 'tourhub' && tourLive
                        ? isActive
                          ? LIVE_INK
                          : LIVE_DIM
                        : isActive
                          ? tokens.ink
                          : tokens.dim;
                  const labelColor = iconColor;


                  return (
                    <li key={tab.id} data-nav-slot={tab.id} data-inert={(createOpen && tab.id !== 'post') || undefined} style={{ flex: tab.id === 'post' ? 1.15 : 0.96, display: 'flex', justifyContent: 'center', ...(createOpen && tab.id !== 'post' ? { opacity: 0.28, pointerEvents: 'none' as const } : null) }}>
                      {tab.id === 'post' ? (
                        <button
                          type="button"
                          aria-label={createOpen ? tFlow('close', { defaultValue: 'Close' }) : 'Post or review'}
                          aria-expanded={createOpen ? true : undefined}
                          aria-current={isActive && !createOpen ? 'page' : undefined}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (createOpen) { setCreateOpen(false); return; }
                            handleTabClickWithCamera(tab);
                          }}
                          onPointerDown={() => {
                            warmChunkOnce('composer');
                            // A guest never triggers the suggestions reads (pointerdown precedes the guest gate).
                            if (!createOpen && queryClient && navUser && !isGuestUser(navUser)) prefetchReviewSuggestions(queryClient, navUser.id, tFlow);
                          }}
                          style={{
                            appearance: 'none',
                            border: 0,
                            background: isActive && !createOpen ? tokens.lozenge : 'transparent',
                            color: iconColor,
                            padding: '0 3px',
                            boxSizing: 'border-box',
                            height: 46,
                            borderRadius: 14,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 3.5,
                            width: '100%',
                            minWidth: 0,
                            fontFamily: 'inherit',
                            cursor: 'pointer',
                            transition: BUTTON_TRANSITION,
                          }}
                        >
                          {createOpen ? (
                            <>
                              <X aria-hidden="true" data-post-review-row="close-icon" size={20} color={tokens.ink} strokeWidth={2.4} style={{ display: 'block' }} />
                              <span aria-hidden="true" className="post-review-word" data-post-review-row="close" style={{ ...POST_REVIEW_WORD, color: tokens.ink }}>{tFlow('nav.close', { defaultValue: 'Close' })}</span>
                            </>
                          ) : (
                            <PostReviewMark color={iconColor} />
                          )}
                        </button>
                      ) : (
                      <button
                        type="button"
                        aria-label={tab.id === 'tourhub' && tourLive ? 'Tour, live now' : tab.label}
                        tabIndex={createOpen ? -1 : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleTabClickWithCamera(tab);
                        }}
                        onMouseEnter={() => tab.path && handleNavPrefetch(tab.path)}
                        onTouchStart={() => tab.path && handleNavPrefetch(tab.path)}
                        onPointerDown={tab.id === 'courses' ? () => warmChunkOnce('courses') : undefined}
                        style={{
                          appearance: 'none',
                          border: 0,
                          background: isActive ? tokens.lozenge : 'transparent',
                          color: iconColor,
                          padding: '0 3px',
                          height: 46,
                          borderRadius: 14,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 3,
                          width: '100%',
                          minWidth: 0,
                          fontFamily: 'inherit',
                          cursor: 'pointer',
                          transition: BUTTON_TRANSITION,
                        }}
                      >
                        <span style={{ position: 'relative', display: 'inline-flex', flex: '0 0 auto' }}>
                          <Icon
                            aria-hidden="true"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            shapeRendering="geometricPrecision"
                            vectorEffect="non-scaling-stroke"
                            {...(tab.id === 'post'
                              ? { plusColor: '#F7931E' }
                              : {})}
                            style={{
                              width: iconSize,
                              height: iconSize,
                              // Snap sizes between states — no SVG resize
                              // transition (raster mid-tween reads soft).
                            }}
                          />


                          {badgeCount > 0 && (
                            <span
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                top: -4,
                                right: -8,
                                minWidth: 14,
                                height: 14,
                                padding: '0 3px',
                                borderRadius: 999,
                                background: '#F7931E',
                                color: INK_ON_LIGHT,
                                fontSize: 8,
                                fontWeight: 700,
                                lineHeight: '14px',
                                textAlign: 'center',
                                boxShadow: theme === 'dark' ? `0 0 0 1.5px ${surfaceWithAlpha(MEMBER_PANEL, 0.9)}` : '0 0 0 1.5px rgba(250,251,253,0.9)',
                              }}
                            >
                              {badgeCount > 99 ? '99+' : badgeCount}
                            </span>
                          )}
                        </span>
                        <span
                          aria-hidden="true"
                          style={{
                            color: labelColor,
                            fontSize: 9,
                            fontWeight: 700,
                            letterSpacing: '0.13em',
                            lineHeight: 1,
                            textTransform: 'uppercase',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {tab.id === 'tourhub' && tourLive ? 'Live' : tab.label}
                        </span>
                      </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <ComposerFlowSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        returnPath={location.pathname}
      />
    </>
  );
};

export default GlobalBottomNavigation;
