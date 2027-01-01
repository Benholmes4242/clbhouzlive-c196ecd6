/**
 * GUEST GATE HOST — the one renderer of the guest join card.
 *
 * Mounted once inside the router. Renders the card when a card request is
 * open: an account action, Join free, a locked profile tab or the feed
 * reminder. Brief 286: there are no scroll locks, so nothing re-opens by itself.
 * Every card is closable.
 *
 * Owns the card's choices: apple/google/email hand off to /auth with a
 * start intent (AuthForm runs the conversion), login goes to the normal
 * sign-in, close dismisses the closable form. Every choice is tracked.
 */
import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useIsGuest } from './useIsGuest';
import {
  closeGuestCard,
  useGuestCardRequest,
  type GuestSurfaceKey,
} from './guestGateStore';
import { guestActionCopy, guestSurfaceCopy, type GuestCardCopy } from './guestCopy';
import { trackGuestGateChoice, type GuestGateChoice } from './guestAnalytics';
import { guestHandoffPath } from './guestHandoff';
import { GuestJoinCard } from './GuestJoinCard';

export const GuestGateHost: React.FC = () => {
  const isGuest = useIsGuest();
  const location = useLocation();
  const navigate = useNavigate();
  const request = useGuestCardRequest();

  const active = useMemo(() => (isGuest ? request : null), [isGuest, request]);

  if (!active) return null;

  const copy: GuestCardCopy =
    active.kind === 'action'
      ? guestActionCopy(active.action, { firstName: active.firstName, postKind: active.postKind, targetKind: active.targetKind })
      : guestSurfaceCopy(active.surface);

  const activeSurface: GuestSurfaceKey | null = active.surface;

  const onChoice = (choice: GuestGateChoice) => {
    trackGuestGateChoice({ surface: activeSurface, choice });
    if (choice === 'close') {
      closeGuestCard();
      return;
    }
    // Brief 286: come back to this page once signed in (or once onboarded).
    const to = guestHandoffPath(choice, activeSurface, location.pathname + location.search);
    closeGuestCard();
    navigate(to);
  };

  return <GuestJoinCard copy={copy} closable onChoice={onChoice} onClose={() => onChoice('close')} />;
};

export default GuestGateHost;
