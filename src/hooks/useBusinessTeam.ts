import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { fillMissingFaces, readMemberFaces } from '@/lib/members/readMemberFaces';
import { toast } from '@/lib/toast';
import { notLiveErrorMessage } from '@/features/business-listing/listingStatus';
import { peopleKeys } from '@/features/business/profilePeople/hooks';

export type BusinessRole = 'owner' | 'admin' | 'editor' | 'analyst';
export type AssignableBusinessRole = Exclude<BusinessRole, 'owner'>;

export const BUSINESS_ROLE_LABELS: Record<BusinessRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  editor: 'Editor',
  analyst: 'Analyst',
};

export interface BusinessMember {
  id: string;
  user_profile_id: string;
  role: BusinessRole;
  created_at: string;
  is_public: boolean | null;
  job_title: string | null;
  user_profile?: {
    id: string;
    display_name: string | null;
    username: string | null;
    profile_photo_url: string | null;
  };
}

export interface BusinessInvite {
  id: string;
  business_id: string;
  invited_by: string;
  invitee_email: string | null;
  invitee_user_id: string | null;
  role: AssignableBusinessRole;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  created_at: string;
  expires_at: string;
  token: string | null;
  invitee_profile?: {
    id: string;
    display_name: string | null;
    username: string | null;
    profile_photo_url: string | null;
  } | null;
}

export function useBusinessTeam(businessId?: string) {
  return useQuery({
    queryKey: ['business-team', businessId],
    enabled: !!businessId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('business_members')
        .select(`
          id,
          user_profile_id,
          role,
          created_at,
          is_public,
          job_title,
          user_profile:user_profiles!business_members_user_profile_id_fkey (
            id,
            display_name,
            username,
            profile_photo_url
          )
        `)
        .eq('business_id', businessId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      const members = (data ?? []) as unknown as BusinessMember[];
      // Embed is RLS-scoped: unconnected members come back null; fill name/photo.
      const missing = members.filter((m) => !m.user_profile).map((m) => m.user_profile_id);
      if (missing.length) {
        const faces = await readMemberFaces(missing);
        for (const m of members) {
          const f = !m.user_profile ? faces.get(m.user_profile_id) : undefined;
          if (f) m.user_profile = { id: f.id, display_name: f.displayName, username: f.username, profile_photo_url: f.photoUrl };
        }
      }
      return members;
    },
  });
}

export function useBusinessInvites(businessId?: string) {
  return useQuery({
    queryKey: ['business-invites', businessId],
    enabled: !!businessId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('business_invites')
        .select('id, business_id, invited_by, invitee_email, invitee_user_id, role, status, created_at, expires_at, token')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const rows = (data || []) as BusinessInvite[];
      const userIds = rows.map(r => r.invitee_user_id).filter((v): v is string => !!v);
      if (!userIds.length) return rows;

      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('id, display_name, username, profile_photo_url')
        .in('id', userIds);
      const filled = await fillMissingFaces(profiles, userIds);
      const byId = new Map(filled.map(p => [p.id, p]));
      return rows.map(r => ({
        ...r,
        invitee_profile: r.invitee_user_id ? (byId.get(r.invitee_user_id) as any) ?? null : null,
      })) as BusinessInvite[];
    },
  });
}

/** Sends the invite email via send-business-invite; fire-and-forget. Exported for CB77 resend/role change. */
export async function fireInviteEmail(inviteId: string) {
  try {
    await supabase.functions.invoke('send-business-invite', { body: { inviteId } });
  } catch (e) {
    // fire-and-forget
    console.warn('[send-business-invite] failed', e);
  }
}

/** CB79.2: Team-origin screens may defer success toast until after navigation;
 * mutation invalidations and refusal toasts remain owned here for all callers. */
export function useCreateInvite(businessId: string, options?: { successMessage?: string; showSuccessToast?: boolean }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ email, role }: { email: string; role: AssignableBusinessRole }) => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('business_invites')
        .insert({
          business_id: businessId,
          invited_by: session.session.user.id,
          invitee_email: email.toLowerCase().trim(),
          role,
        })
        .select()
        .single();

      if (error) throw error;

      // Fire the invite email (non-blocking, we still await so callers can see failures in logs)
      void fireInviteEmail(data.id);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-invites', businessId] });
      if (options?.showSuccessToast !== false) toast.success(options?.successMessage ?? 'Invitation sent');
    },
    onError: (error: Error) => {
      { const nl = notLiveErrorMessage(error); if (nl) toast.error(nl); else toast.error('Failed to send invitation', { description: error.message }); }
    },
  });
}

export function useCreateInviteByUser(businessId: string, options?: { successMessage?: string; showSuccessToast?: boolean }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AssignableBusinessRole }) => {
      const { data, error } = await (supabase.rpc as any)('invite_business_member_by_user', {
        p_business_id: businessId,
        p_invitee_user_id: userId,
        p_role: role,
      });
      if (error) throw error;
      const result = data as { success?: boolean; error?: string; invite_id?: string };
      if (result?.success === false) throw new Error(result.error || 'Failed to invite user');

      if (result?.invite_id) void fireInviteEmail(result.invite_id);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-invites', businessId] });
      if (options?.showSuccessToast !== false) toast.success(options?.successMessage ?? 'Invitation sent');
    },
    onError: (error: Error) => {
      { const nl = notLiveErrorMessage(error); if (nl) toast.error(nl); else toast.error('Failed to send invitation', { description: error.message }); }
    },
  });
}

export function useRevokeInvite(businessId: string, options?: { successMessage?: string }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteId: string) => {
      const { error } = await supabase
        .from('business_invites')
        .update({ status: 'revoked' })
        .eq('id', inviteId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-invites', businessId] });
      toast.success(options?.successMessage ?? 'Invitation revoked');
    },
    onError: () => {
      toast.error('Failed to revoke invite');
    },
  });
}

export function useAcceptInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (token: string) => {
      const { data, error } = await supabase.rpc('accept_business_invite', { p_token: token });
      if (error) throw error;
      const result = data as { success: boolean; error?: string; membership_id?: string; business_id?: string };
      if (!result.success) throw new Error(result.error || 'Failed to accept invite');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-businesses'] });
    },
    onError: (error: Error) => {
      toast.error('Failed to accept invitation', { description: error.message });
    },
  });
}

export function useRemoveMember(businessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (memberUserId: string) => {
      const { data, error } = await supabase.rpc('remove_business_member', {
        p_business_id: businessId,
        p_member_user_id: memberUserId,
      });
      if (error) throw error;
      const result = data as { success: boolean; error?: string };
      if (!result.success) throw new Error(result.error || 'Failed to remove member');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-team', businessId] });
      toast.success('Member removed');
    },
    onError: (error: Error) => {
      toast.error('Failed to remove member', { description: error.message });
    },
  });
}

export function useUpdateMemberRole(businessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ memberUserId, newRole }: { memberUserId: string; newRole: AssignableBusinessRole }) => {
      const { data, error } = await supabase.rpc('update_business_member_role', {
        p_business_id: businessId,
        p_member_user_id: memberUserId,
        p_new_role: newRole,
      });
      if (error) throw error;
      const result = data as { success: boolean; error?: string };
      if (!result.success) throw new Error(result.error || 'Failed to update role');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-team', businessId] });
      toast.success('Role updated');
    },
    onError: (error: Error) => {
      toast.error('Failed to update role', { description: error.message });
    },
  });
}

export function useSetMemberVisibility(businessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ memberUserId, isPublic }: { memberUserId: string; isPublic: boolean }) => {
      const { error } = await (supabase.rpc as any)('set_member_public_visibility', {
        _business_id: businessId,
        _member_user_id: memberUserId,
        _is_public: isPublic,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-team', businessId] });
    },
    /* Brief 216: a shown team row is what lists a pro, so the pros reads follow it. */
    onSettled: () => {
      Object.values(peopleKeys).forEach(queryKey => { void queryClient.invalidateQueries({ queryKey }); });
    },
    onError: (error: Error) => {
      toast.error('Failed to update visibility', { description: error.message });
    },
  });
}

export function useSetMemberJobTitle(businessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ memberUserId, jobTitle }: { memberUserId: string; jobTitle: string }) => {
      const { error } = await (supabase.rpc as any)('set_member_job_title', {
        _business_id: businessId,
        _member_user_id: memberUserId,
        _job_title: jobTitle,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-team', businessId] });
    },
    /* Brief 216: a shown team row is what lists a pro, so the pros reads follow it. */
    onSettled: () => {
      Object.values(peopleKeys).forEach(queryKey => { void queryClient.invalidateQueries({ queryKey }); });
    },
    onError: (error: Error) => {
      toast.error('Failed to update job title', { description: error.message });
    },
  });
}
