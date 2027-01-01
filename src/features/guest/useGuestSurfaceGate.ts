/**
 * OPEN GUEST BROWSING (Brief 286, Jan 2027). Guests browse every page with no
 * scroll limit: the free-look scroll locks (Clubhouse fourth post, 1.5
 * viewports elsewhere, course sheets) are gone. The join card now opens only
 * for an account action, the Join free button, a locked profile tab or the
 * Clubhouse feed reminder.
 *
 * What stays from Stage 2.3: while a course sheet is open, a join card (from an
 * action inside the sheet) and the nav are raised above the sheet, so the
 * sheet registers itself here. The search overlay does the same, so a join
 * card opened from inside search (Follow) shows above it.
 */
import { useEffect } from 'react';
import { useIsGuest } from './useIsGuest';
import { registerGuestCourseSheet, registerGuestSearchOverlay } from './guestGateStore';

/** Registers an open course sheet so any guest join card is raised above it. */
export function useGuestSheetPresence(open: boolean): void {
  const isGuest = useIsGuest();
  useEffect(() => {
    if (!isGuest || !open) return;
    return registerGuestCourseSheet();
  }, [isGuest, open]);
}

/** Registers the open search overlay so any guest join card is raised above it. */
export function useGuestSearchPresence(open: boolean): void {
  const isGuest = useIsGuest();
  useEffect(() => {
    if (!isGuest || !open) return;
    return registerGuestSearchOverlay();
  }, [isGuest, open]);
}
