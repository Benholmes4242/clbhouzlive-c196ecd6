import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import { supabase } from '@/integrations/supabase/client';
import { ProfileFormData } from '@/components/profile/profile-wizard/types';
import { uploadToR2Only } from '@/utils/r2OnlyUpload';
import { parseHcpFormString } from '@/lib/formatHcp';
import { whsKeys } from '@/lib/whs/hooks';
import { socialHandle } from '@/features/edit-profile/linkPrivacyRules';

const INVALIDATE_KEYS = [
  'profile', 'profile-clubs', 'user-profile', 'home-clubs-map',
  'user-home-clubs', 'golfers-filtered', 'search-golfers',
];

export function useProfileSave(userId: string) {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (
    form: ProfileFormData,
    opts: { isOnboarding?: boolean; hasWhsConnection?: boolean; welcomeFields?: 'identity' | 'course'; photoField?: 'profile' | 'header'; profileFields?: 'creator' | 'name' | 'bio' | 'location' | 'gender' | 'handicap' | 'homeClub' | 'additionalClubs' | 'websites' | 'socials' | 'homeClubVisibility' | 'additionalClubsVisibility' | 'topTenVisibility' } = {}
  ): Promise<boolean | 'username_taken'> => {
    const { hasWhsConnection = false } = opts;
    setIsSaving(true);
    try {
      // 1. Upload profile photo if changed
      let profilePhotoUrl = form.profilePhotoUrl;
      if (form.profilePhotoBlob) {
        const file = new File(
          [form.profilePhotoBlob],
          `profile-${Date.now()}.jpg`,
          { type: 'image/jpeg' }
        );
        const result = await uploadToR2Only(file, 'clbhouz-profile-images');
        if (!result.success || !result.publicUrl) {
          throw new Error('Profile photo upload failed');
        }
        profilePhotoUrl = result.publicUrl;
      }

      // 2. Upload header photo if changed
      let headerPhotoUrl = form.headerPhotoUrl;
      if (form.headerPhotoBlob) {
        const file = new File(
          [form.headerPhotoBlob],
          `header-${Date.now()}.jpg`,
          { type: 'image/jpeg' }
        );
        const result = await uploadToR2Only(file, 'clbhouz-profile-banners');
        if (!result.success || !result.publicUrl) {
          throw new Error('Header photo upload failed');
        }
        headerPhotoUrl = result.publicUrl;
      }

      // 3. Each branch below writes only its own columns; all share this stamp.
      const updatePayload = { updated_at: new Date().toISOString() };

      // EP1 opt-in: Edit profile saves one photo field at once through the
      // same upload above, never the rest of the form.
      if (opts.photoField) {
        const payload = opts.photoField === 'profile'
          ? { profile_photo_url: profilePhotoUrl, updated_at: updatePayload.updated_at }
          : { header_photo_url: headerPhotoUrl, updated_at: updatePayload.updated_at };
        const { data, error } = await supabase.from('user_profiles').update(payload).eq('id', userId).select('id').single();
        if (error) throw error;
        if (!data) throw new Error('Profile update did not match any row');
        await queryClient.invalidateQueries({ queryKey: ['profile', userId] });
        return true;
      }

      // EP2 opt-in: each Edit profile sheet writes only its own columns.
      if (opts.profileFields) {
        const f = opts.profileFields;
        // EP3 memberships are replaced through set_my_other_clubs (Brief 166).
        // This opt-in never writes profile or visibility columns.
        if (f === 'additionalClubs') {
          const ids = [...new Set(form.additionalClubs.map(c => c.clubId).filter((id): id is string => !!id && id !== form.primaryClubId))];
          // Brief 166: one transactional replace on the server; a failure leaves the saved clubs intact.
          const { data, error } = await supabase.rpc('set_my_other_clubs', { p_club_ids: ids });
          if (error) throw error;
          if ((data as { ok?: boolean } | null)?.ok !== true) throw new Error('set_my_other_clubs refused');
          await Promise.all(INVALIDATE_KEYS.map(key => queryClient.invalidateQueries({ queryKey: [key], refetchType: 'all' })));
          return true;
        }
        if (f === 'handicap' && hasWhsConnection) return false;
        const payload: Record<string, unknown> = f === 'name'
          ? { first_name: form.firstName.trim(), last_name: form.lastName.trim(), display_name: form.displayName.trim() }
          : f === 'bio' ? { bio: form.bio.trim() }
          : f === 'creator' ? { is_creator: form.isCreator }
          : f === 'location' ? { country: form.country.trim(), city: form.city.trim() }
          : f === 'handicap' ? { manual_handicap_index: parseHcpFormString(form.handicapIndex) }
          : f === 'homeClub' ? { home_club: form.homeClubName, primary_club_id: form.primaryClubId }
          : f === 'websites' ? { websites: form.websites.map(w => w.url).filter(Boolean) }
          : f === 'socials' ? { instagram_handle: socialHandle(form.instagramHandle), twitter_handle: socialHandle(form.twitterHandle), tiktok_handle: socialHandle(form.tiktokHandle), youtube_handle: socialHandle(form.youtubeHandle) }
          : f === 'homeClubVisibility' ? { home_club_visibility: form.homeClubVisibility }
          : f === 'additionalClubsVisibility' ? { additional_clubs_visibility: form.additionalClubsVisibility }
          : f === 'topTenVisibility' ? { top_ten_visibility: form.topTenVisibility }
          : { gender: form.gender || null };
        payload.updated_at = updatePayload.updated_at;
        const { data, error } = await supabase.from('user_profiles').update(payload as any).eq('id', userId).select('id').single();
        if (error) throw error;
        if (!data) throw new Error('Profile update did not match any row');
        await queryClient.invalidateQueries({ queryKey: ['profile', userId] });
        await queryClient.invalidateQueries({ queryKey: f === 'creator' ? ['user-profile', userId] : ['user-profile'], refetchType: 'all' });
        if (f === 'creator') await queryClient.invalidateQueries({ queryKey: ['profile-creator', userId] });
        if (f === 'gender') await queryClient.invalidateQueries({ queryKey: whsKeys.percentile(userId), refetchType: 'all' });
        if (f === 'homeClub') await Promise.all([...INVALIDATE_KEYS, 'home-club-status'].map(key => queryClient.invalidateQueries({ queryKey: [key], refetchType: 'all' })));
        return true;
      }

      // OB1 saves only the completed screen through this upload/save path.
      // It cannot finish onboarding or replace unrelated clubs/privacy fields.
      if (opts.welcomeFields) {
        const payload = opts.welcomeFields === 'identity'
          ? { first_name: form.firstName.trim(), last_name: form.lastName.trim(), display_name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(), username: form.username.trim().toLowerCase(), username_is_custom: true, profile_photo_url: profilePhotoUrl, is_creator: form.isCreator, updated_at: updatePayload.updated_at }
          : { primary_club_id: form.primaryClubId, home_club: form.homeClubName, updated_at: updatePayload.updated_at };
        const { data, error } = await supabase.from('user_profiles').update(payload).eq('id', userId).select('id').single();
        if (error?.code === '23505') return 'username_taken';
        if (error) throw error;
        if (!data) throw new Error('Profile update did not match any row');
        await queryClient.invalidateQueries({ queryKey: ['profile', userId] });
        if (opts.welcomeFields === 'course') await queryClient.invalidateQueries({ queryKey: ['suggested-golfers', userId] });
        return true;
      }

      // Brief 166: no full-form save. Every caller saves one part.
      throw new Error('useProfileSave: no save target');
    } catch (err: unknown) {
      // Brief 166: server text never reaches a member.
      console.error('[useProfileSave]', err);
      toast.error("Couldn't save. Try again.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { save, isSaving };
}
