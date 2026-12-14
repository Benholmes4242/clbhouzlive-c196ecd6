import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { fireInviteEmail, type BusinessInvite } from '@/hooks/useBusinessTeam';
import { inviteFirstName, isEmailInvite } from './teamInvites';

const P = 'business.team.sectionThree';
const errorMessage = (error: unknown) => (error && typeof error === 'object' && 'message' in error ? String((error as { message: unknown }).message || '') : '');

/** Brief 188 §2: today's resend, shared by the invite rows and the Needs you card
 * so an expired invite is sent again by the same path (RPC, email, toast, refresh). */
export function useResendInvite(businessId: string) {
  const { t } = useTranslation('common');
  const queryClient = useQueryClient();
  const [resending, setResending] = useState<Record<string, boolean>>({});
  const resend = async (invite: BusinessInvite) => {
    if (resending[invite.id]) return;
    setResending(r => ({ ...r, [invite.id]: true }));
    try {
      const { data, error } = await (supabase.rpc as any)('resend_business_invite', { p_invite_id: invite.id });
      if (error) throw error;
      const result = data as { success?: boolean; error?: string; send_email?: boolean } | null;
      if (!result || result.success === false) throw new Error(result?.error || t('business.team.sectionTwo.failed'));
      if (result.send_email === true) void fireInviteEmail(invite.id);
      toast.success(t(`${P}.resent`, { name: isEmailInvite(invite) ? invite.invitee_email || '' : inviteFirstName(invite) }));
      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: ['business-invites', businessId] }),
        queryClient.invalidateQueries({ queryKey: ['business-team-feed', businessId] }),
      ]);
    } catch (error) {
      toast.error(errorMessage(error) || t('business.team.sectionTwo.failed'));
    } finally {
      setResending(r => { const next = { ...r }; delete next[invite.id]; return next; });
    }
  };
  return { resend, resending };
}
