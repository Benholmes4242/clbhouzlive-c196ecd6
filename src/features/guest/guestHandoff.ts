/**
 * THE GUEST HAND-OFF (Brief 286). One place that turns a join choice into the
 * trip to /auth, shared by the join card host and the Clubhouse feed card so
 * both remember the guest, remember the page and carry it as redirect=.
 */
import type { GuestSurfaceKey } from './guestGateStore';
import { getGuestUser } from './guestGateStore';
import { rememberGuestConversion, rememberGuestReturn } from './guestConversion';

export type GuestJoinChoice = 'apple' | 'google' | 'email' | 'login';

/** Where a join choice goes. Call after any tracking, with the page the guest is on. */
export function guestHandoffPath(choice: GuestJoinChoice, surface: GuestSurfaceKey | null, here: string): string {
  // Remember the guest id + surface before any flow that can replace the
  // guest session, so guest_converted can trace the conversion (brief §6).
  const guest = getGuestUser();
  if (guest) rememberGuestConversion(guest.id, surface);
  // Come back to this page once signed in (or once onboarded).
  rememberGuestReturn(here);
  const back = `redirect=${encodeURIComponent(here)}`;
  return choice === 'login' ? `/auth?${back}` : `/auth?guest=1&start=${choice}&${back}`;
}
