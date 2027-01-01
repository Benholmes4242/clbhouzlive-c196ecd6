/**
 * GUEST CONVERSION MEMORY (brief §6). Before any flow that can replace the
 * guest session, the guest's user id (and the surface the card was opened
 * from) is stored here so guest_converted can trace a converted guest even
 * when the id changes. In memory only — a cold start has no guest to trace.
 */
import type { GuestSurfaceKey } from './guestGateStore';

let guestUserId: string | null = null;
let guestSurface: GuestSurfaceKey | null = null;

export function rememberGuestConversion(userId: string, surface: GuestSurfaceKey | null): void {
  guestUserId = userId;
  guestSurface = surface;
}

export function peekGuestConversion(): { guestUserId: string | null; surface: GuestSurfaceKey | null } {
  return { guestUserId, surface: guestSurface };
}

export function clearGuestConversion(): void {
  guestUserId = null;
  guestSurface = null;
}

/* Brief 286: where a guest was when they chose to join, so they come back to
   that page — after sign-in, or after onboarding for a new member — instead of
   the Clubhouse. Session storage, because an Apple/Google hand-off can reload. */
const GUEST_RETURN_KEY = 'clbhouz_guest_return';

/** Only an in-app page a guest could browse is a place to come back to. */
export function isGuestReturnTarget(path: string | null | undefined): path is string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return false;
  const bare = path.split(/[?#]/)[0];
  return !/^\/(auth|welcome|signup|onboarding|create-profile)(\/|$)/.test(bare);
}

export function rememberGuestReturn(path: string): void {
  if (!isGuestReturnTarget(path)) return;
  try { window.sessionStorage.setItem(GUEST_RETURN_KEY, path); } catch { /* no storage: the default landing stands */ }
}

/** Reads and clears the remembered page (one use). */
export function takeGuestReturn(): string | null {
  try {
    const path = window.sessionStorage.getItem(GUEST_RETURN_KEY);
    window.sessionStorage.removeItem(GUEST_RETURN_KEY);
    return isGuestReturnTarget(path) ? path : null;
  } catch {
    return null;
  }
}
