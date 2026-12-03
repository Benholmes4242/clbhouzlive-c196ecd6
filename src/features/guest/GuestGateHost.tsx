/**
 * GUEST GATE HOST — the one renderer of the guest join card.
 *
 * Mounted once inside the router. Renders the card when:
 *   - a card request is open (scroll trigger, action tap, Join free), or
 *   - the current surface is already locked this session (returning to a
 *     locked surface re-shows the scroll card at the top).
 *
 * Owns the card's choices: apple/google/email hand off to /auth with a
 * start intent (AuthForm runs the conversion), login goes to the normal
 * sign-in, close dismisses the closable form. Every choice is tracked.
 */
import React, { lazy, Suspense, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useIsGuest } from './useIsGuest';
import {
  closeGuestCard,
  getGuestCardRequest,
  isSurfaceLocked,
  openGuestCard,
  surfaceForPath,
  useGuestCardRequest,
  type GuestSurfaceKey,
} from './guestGateStore';
import { guestActionCopy, guestSurfaceCopy, type GuestCardCopy } from './guestCopy';
import { trackGuestGateChoice, type GuestGateChoice } from './guestAnalytics';
import { getGuestUser } from './guestGateStore';
import { rememberGuestConversion } from './guestConversion';
// Brief 95 §3c: the card (AuthHeroScreen, zod) loads only when the gate opens.
const GuestJoinCard = lazy(() => import('./GuestJoinCard').then((m) => ({ default: m.GuestJoinCard })));

export const GuestGateHost: React.FC = () => {
  const isGuest = useIsGuest();
  const location = useLocation();
  const navigate = useNavigate();
  const request = useGuestCardRequest();
  const surface = surfaceForPath(location.pathname);

  // Stage 2.3: a scroll card belongs to its surface; leaving it (e.g. a nav
  // tab tapped from a locked course sheet) clears it so nothing is left behind.
  useEffect(() => {
    const open = getGuestCardRequest();
    if (open && open.kind === 'scroll' && open.surface !== surface) closeGuestCard();
  }, [surface]);

  // Returning to a locked surface re-shows the scroll card at the top.
  useEffect(() => {
    if (!isGuest || !surface) return;
    if (isSurfaceLocked(surface) && !getGuestCardRequest()) {
      openGuestCard({ kind: 'scroll', surface });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest, surface, location.key]);

  const active = useMemo(() => {
    if (!isGuest) return null;
    if (request) return request;
    if (surface && isSurfaceLocked(surface)) return { kind: 'scroll', surface } as const;
    return null;
  }, [isGuest, request, surface]);

  if (!active) return null;

  const copy: GuestCardCopy =
    active.kind === 'action'
      ? guestActionCopy(active.action, { firstName: active.firstName, postKind: active.postKind })
      : guestSurfaceCopy(active.surface);

  const activeSurface: GuestSurfaceKey | null = active.surface;
  const closable = active.kind !== 'scroll';

  const onChoice = (choice: GuestGateChoice) => {
    trackGuestGateChoice({ surface: activeSurface, choice });
    if (choice === 'close') {
      closeGuestCard();
      return;
    }
    // Remember the guest id + surface before any flow that can replace the
    // guest session, so guest_converted can trace the conversion (brief §6).
    const guest = getGuestUser();
    if (guest) rememberGuestConversion(guest.id, activeSurface);
    if (choice === 'login') {
      closeGuestCard();
      navigate('/auth');
      return;
    }
    closeGuestCard();
    navigate(`/auth?guest=1&start=${choice}`);
  };

  return <Suspense fallback={null}><GuestJoinCard copy={copy} closable={closable} onChoice={onChoice} onClose={() => onChoice('close')} /></Suspense>;
};

export default GuestGateHost;
