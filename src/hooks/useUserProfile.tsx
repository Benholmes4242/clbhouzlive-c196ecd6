import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { PROFILE_FULL } from '@/lib/supabase/selects';
import { ProfileType } from '@/types/profile';

// Unified profile interface - all fields that might be needed
export interface UserProfile {
  id: string;
  username: string | null;
  display_name: string | null;
  profile_photo_url: string | null;
  header_photo_url?: string | null;
  home_club: string | null;
  // DEPRECATED: home_club_id is never written, use primary_club_id instead
  // home_club_id?: string | null;
  primary_club_id?: string | null; // Links to golf_clubs.id - canonical club identity
  eg_handicap_index: number | null;
  manual_handicap_index?: number | null;
  show_handicap?: boolean;
  gender?: string | null;
  // Social handles (personal profiles)
  instagram_handle?: string | null;
  twitter_handle?: string | null;
  tiktok_handle?: string | null;
  youtube_handle?: string | null;
  bio?: string | null;
  website?: string | null;
  user_type?: string | null;
  profile_type?: ProfileType | null;
  is_public?: boolean | null;
  is_creator?: boolean;
  is_official_club?: boolean | null;
  has_completed_onboarding?: boolean | null;
  mini_card_crop_x?: number | null;
  mini_card_crop_y?: number | null;
  mini_card_crop_width?: number | null;
  mini_card_crop_height?: number | null;
  desktop_crop_x?: number | null;
  desktop_crop_y?: number | null;
  desktop_crop_width?: number | null;
  desktop_crop_height?: number | null;
  profile_video_url?: string | null;
  profile_video_thumbnail_url?: string | null;
  has_profile_video?: boolean | null;
  background_image_url?: string | null;
  cover_photo_url?: string | null;
  eg_app_connected?: boolean | null;
  updated_at?: string | null;
  // Location field (used by both personal and business)
  location?: string | null;
  // Business profile fields
  business_name?: string | null;
  business_category?: string | null;
  business_website?: string | null;
  business_location?: string | null;
  business_contact_email?: string | null;
  business_contact_phone?: string | null;
  business_bio?: string | null;
  is_business_verified?: boolean | null;
  is_verified_business?: boolean | null;
  is_verified_golfer?: boolean | null;
  verified_business_at?: string | null;
  verified_business_notes?: string | null;
  // Websites array (personal profiles)
  websites?: string[] | null;
  // Notification tracking
  last_notifications_seen_at?: string | null;
  // Header chip visibility
  hide_handicap_chip?: boolean | null;
  /** Present on the base-table read; absent on public_profiles, so friends-only copy fails closed. */
  handicap_visibility?: string | null;
  // Top 10 audience gate (BRIEF_TOP_TEN_VISIBILITY_ROUNDTRIP): the row already
  // carries this, so ProfilePageV2 passes it to ProfileTopTenRail rather than
  // the rail fetching it again. NOTE: public_profiles does NOT expose this
  // column, so on the fallback path below it is undefined and coerces to
  // 'public' — see report.
  top_ten_visibility?: string | null;
}

/**
 * Shared profile hook - single source of truth for profile data.
 * Query key: ['user-profile', userId]
 */
export const useUserProfile = (userId: string | undefined | null) => {
  return useQuery<UserProfile | null>({
    queryKey: ['user-profile', userId],
    queryFn: async (): Promise<UserProfile | null> => {
      if (!userId) return null;

      // Primary read: base table. This succeeds for the current user (owner
      // policy) and for relationships still permitted by base-table policies
      // (e.g. game participants, admins), returning the FULL profile row.
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*') // Full profile needed for this hook
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('[useUserProfile] Error fetching profile:', error);
        throw error;
      }

      if (data) return data as UserProfile;

      // Fallback: base table returned no row. Since RLS locks the base table to
      // anon / unrelated users, a stranger or logged-out viewer gets null above.
      // Read the safe public subset from public_profiles so other users'
      // profiles still render (the column set is a subset of UserProfile;
      // omitted fields are simply undefined, which consumers already tolerate).
      const { data: publicData, error: publicError } = await supabase
        .from('public_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (publicError) {
        console.error('[useUserProfile] Error fetching public profile:', publicError);
        throw publicError;
      }

      // maybeSingle returns null (no error) when there's no row — caller handles null.
      return (publicData as UserProfile | null);
    },
    enabled: !!userId,
    staleTime: 0, // Always stale: with the global refetchOnMount: true this refetches on every mount
    gcTime: 10 * 60 * 1000,
  });
};