/**
 * Mounted once above the routes. Brings a signed-in member to the accept
 * screen for a team invite that was waiting for them; see inviteJourney.ts for
 * the rules. It renders nothing, never accepts on its own, and asks the server
 * at most once per member per app launch.
 */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useProfileData } from '@/hooks/useProfileData';
import { isGuestUser } from '@/features/guest/useIsGuest';
import { onboardingExempt } from '@/features/onboarding/OnboardingGuard';
import {
  acceptRoute, forgetInviteToken, markOffered, rememberInviteToken, rememberedInviteToken, resumeStep, wasOffered,
} from './inviteJourney';

export function BusinessInviteResume() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { user, profile, loading } = useProfileData();
  const askedFor = useRef<string | null>(null);
  const userId = user?.id ?? null;
  const isMember = !!user && !isGuestUser(user);
  // The setup guard's own reading: only an explicit false means unfinished.
  const onboarded = !loading && profile?.has_completed_onboarding !== false;

  useEffect(() => {
    const step = resumeStep({
      pathname, search, loading, isMember, onboarded,
      busyPath: onboardingExempt(pathname), remembered: rememberedInviteToken(),
    });
    if (step.kind === 'remember') { rememberInviteToken(step.token); return; }
    if (step.kind === 'arrived') { if (step.token) markOffered(step.token); forgetInviteToken(); return; }
    if (step.kind === 'open') { markOffered(step.token); forgetInviteToken(); navigate(acceptRoute(step.token)); return; }
    if (step.kind !== 'ask' || !userId || askedFor.current === userId) return;
    askedFor.current = userId;
    let alive = true;
    void supabase.functions.invoke('business-invite-pending', { body: {} }).then(({ data, error }) => {
      if (!alive || error) return;
      const invites = (data as { invites?: { token?: string | null }[] } | null)?.invites ?? [];
      const next = invites.map((i) => i.token).find((t): t is string => !!t && !wasOffered(t));
      if (!next) return;
      markOffered(next);
      navigate(acceptRoute(next));
    }).catch(() => { /* Silent: the invite stays in Activity and in the email. */ });
    return () => { alive = false; };
  }, [pathname, search, loading, isMember, onboarded, userId, navigate]);

  return null;
}

export default BusinessInviteResume;
