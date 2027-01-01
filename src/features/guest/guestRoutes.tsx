/**
 * GUEST ROUTE RULES — Brief 286 (Jan 2027): FREE TO ROAM. A guest may open
 * every page in the app; only the pages that ARE an account (their own
 * profile, settings, messages, notifications, composing, managing a business,
 * admin, onboarding) are closed. Landing on one opens the action card and puts
 * the guest back on the page they came from. In-app taps are also gated at
 * their entry points; this guard catches anything that still lands here.
 *
 * Before Brief 286 this was an allowlist of five free-look surfaces, which also
 * blocked read-only pages (other golfers' profiles, business pages, rounds,
 * news, reviews) and redirect-only routes such as /explore.
 */
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { GUEST_BROWSING_ENABLED } from './guestConfig';
import { useIsGuest } from './useIsGuest';
import { openGuestCard, surfaceForPath, type GuestAction } from './guestGateStore';
import { trackGuestGateShown } from './guestAnalytics';

/** Pages that are an account. Everything else is free to roam. */
const ACCOUNT_ONLY: RegExp[] = [
  /^\/profile\/?$/, // your own profile (other golfers are /profile/:username)
  /^\/profile\/(handicap|quest)(\/|$)/,
  /^\/(edit-profile|edit-profile-v2|settings)(\/|$)/,
  /^\/manage\/(blocked|contact|email|handicap|notifications|requests)(\/|$)/,
  /^\/(messages|messaging|notificationmessages)(\/|$)/,
  /^\/(followers|following|friends)\/?$/, // your own lists
  /^\/handicap(\/|$)/,
  /^\/(achievements|achievementshub)(\/|$)/,
  /^\/(post-v2|rate-course-v2)(\/|$)/,
  /^\/courses\/[^/]+\/rate\/?$/,
  /^\/rate-course(\/|$)/,
  /^\/business\/(create|create-v2|success|invite)(\/|$)/,
  /^\/business\/[^/]+\/(edit|insights|reviews|verification|course|activity|team)(\/|$)/,
  /^\/businesses\/manage(\/|$)/,
  /^\/(claim|connect)(\/|$)/,
  /^\/(onboarding|create-profile|welcome|signup)(\/|$)/,
  /^\/(admin|admin-v2|admin-invite|error-logs)(\/|$)/,
  /^\/support\/thread(\/|$)/,
];

export function isGuestAllowedPath(pathname: string): boolean {
  if (!GUEST_BROWSING_ENABLED) return true;
  return !ACCOUNT_ONLY.some((re) => re.test(pathname));
}

/** Pages a blocked route may return a guest to: any open page except sign-in,
 *  legal and gate pages (so a blocked route can never loop back into /auth). */
export function isGuestReturnPath(pathname: string): boolean {
  if (!isGuestAllowedPath(pathname)) return false;
  if (pathname === '/auth' || pathname.startsWith('/auth/')) return false;
  if (pathname === '/delete-account' || pathname === '/stop-invites' || pathname.startsWith('/legal')) return false;
  if (pathname === '/privacy' || pathname === '/terms') return false;
  if (pathname.startsWith('/gate') || pathname === '/join' || pathname === '/get-app' || pathname === '/get') return false;
  if (/^\/(i|go)\//.test(pathname)) return false;
  return true;
}

/** Test seam. */
export function __resetGuestReturnPath() { lastAllowedPath = '/'; }

/** The action a blocked route stands for, so the card reads the right copy. */
export function guestActionForPath(pathname: string): GuestAction {
  if (/^\/courses\/[^/]+\/rate\/?$/.test(pathname) || pathname.startsWith('/rate-course')) return 'rate';
  if (pathname === '/post-v2') return 'post';
  if (pathname === '/profile' || pathname.startsWith('/profile/') || pathname.startsWith('/edit-profile') || pathname === '/settings' || pathname.startsWith('/achievements')) return 'own_profile';
  if (pathname === '/manage/handicap' || pathname.startsWith('/connect') || pathname.startsWith('/handicap')) return 'connect_handicap';
  if (pathname.startsWith('/messages') || pathname.startsWith('/messaging')) return 'message';
  if (pathname.startsWith('/business/create') || pathname.startsWith('/claim')) return 'claim_course';
  return 'other';
}

// The last route a guest was allowed on, so a blocked route opens the card
// "on the current page" — the guest is put back where they tapped.
let lastAllowedPath: string = '/';

/**
 * Mounted once above the routes. When a guest lands on a route outside the
 * free-look surfaces, the action card opens and the guest is returned to the
 * page they came from (the Clubhouse on a cold deep link) — the card, not
 * the route, is the answer.
 */
export function GuestRouteGuard() {
  const isGuest = useIsGuest();
  const location = useLocation();
  const blocked = isGuest && !isGuestAllowedPath(location.pathname);
  // Stage 2.4 / Brief 286: any open page is a place to return to — never
  // /auth, legal or gate pages, or a blocked route could send the guest back
  // into sign-in (the /auth ↔ /welcome loop).
  if (isGuest && !blocked && isGuestReturnPath(location.pathname)) {
    lastAllowedPath = location.pathname + location.search + location.hash;
  }

  useEffect(() => {
    if (!blocked) return;
    const back = lastAllowedPath;
    const surface = surfaceForPath(back.split(/[?#]/)[0]);
    const action = guestActionForPath(location.pathname);
    trackGuestGateShown({ surface, trigger: 'action', action });
    openGuestCard({ kind: 'action', surface, action });
  }, [blocked, location.pathname]);

  if (!blocked) return null;
  return <Navigate to={lastAllowedPath} replace />;
}

export default GuestRouteGuard;
