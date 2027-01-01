/**
 * Brief 286 — a guest on another golfer's profile sees everything above the tabs
 * and the Overview tab, as a member does. Posts, Videos, Courses, Rounds and
 * Handicap hold this card instead of their content. Same material as the
 * friends-only card (.pf98-lock); Join free opens the join card, Log in goes to
 * sign-in, and either way the guest comes back to this profile.
 */
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { openGuestCard } from './guestGateStore';
import { trackGuestGateShown } from './guestAnalytics';
import { rememberGuestReturn } from './guestConversion';

/** The profile tabs a guest may open. Every other tab holds the lock card. */
export const GUEST_OPEN_PROFILE_TABS: ReadonlySet<string> = new Set(['overview', 'tour', 'ranking']);

export function guestProfileTabLocked(isGuest: boolean, isSelf: boolean, tab: string): boolean {
  return isGuest && !isSelf && !GUEST_OPEN_PROFILE_TABS.has(tab);
}

type Possessive = 'his' | 'her' | 'their';
export function possessiveFor(gender: string | null | undefined): Possessive {
  return gender === 'male' ? 'his' : gender === 'female' ? 'her' : 'their';
}

export function guestTabLockCopy(tab: string, firstName: string, gender: string | null | undefined): { title: string; copy: string } {
  const his = possessiveFor(gender);
  switch (tab) {
    case 'activity':
      return { title: `${firstName}’s posts are for members`, copy: `Every post and review on ${his} profile, in one place. Joining is free.` };
    case 'videos':
      return { title: `${firstName}’s videos are for members`, copy: `Every video on ${his} profile, in one place. Joining is free.` };
    case 'courses':
      return { title: `${firstName}’s courses are for members`, copy: `Every course on ${his} record, with ${his} ratings and reviews. Joining is free.` };
    case 'rounds':
      return { title: `${firstName}’s rounds are for members`, copy: `Every round, hole by hole, and how each one moved ${his} index. Joining is free.` };
    case 'handicap':
      return { title: `${firstName}’s handicap is for members`, copy: `${his[0].toUpperCase()}${his.slice(1)} index over time and every round that moved it. Joining is free.` };
    default:
      return { title: `See the rest of ${firstName}’s golf`, copy: 'Joining is free.' };
  }
}

const LockGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

export const GuestProfileTabLock: React.FC<{ tab: string; firstName: string; gender?: string | null }> = ({ tab, firstName, gender }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { title, copy } = guestTabLockCopy(tab, firstName, gender);
  const here = location.pathname + location.search;
  return (
    <div className="pf98 pf98-lock" data-guest-tab-lock={tab}>
      <span className="pf98-lock-icon"><LockGlyph /></span>
      <span className="pf98-lock-title">{title}</span>
      <p className="pf98-lock-copy">{copy}</p>
      <button
        type="button"
        className="pf98-card-button"
        data-guest-tab-join=""
        onClick={() => {
          trackGuestGateShown({ surface: null, trigger: 'action', action: 'view_profile' });
          openGuestCard({ kind: 'action', surface: null, action: 'view_profile', firstName });
        }}
      >
        Join free
      </button>
      <button
        type="button"
        className="pf98-lock-login"
        data-guest-tab-login=""
        onClick={() => { rememberGuestReturn(here); navigate(`/auth?redirect=${encodeURIComponent(here)}`); }}
      >
        Already a member? Log in
      </button>
    </div>
  );
};

export default GuestProfileTabLock;
