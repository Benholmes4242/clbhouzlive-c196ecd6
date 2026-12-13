import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { PROFILE_FULL } from '@/lib/supabase/selects';
import { readMyProfile, withProfilePrivate } from '@/lib/profiles/profileReads';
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

      // Brief 173. Your own row: the full row through get_my_profile.
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.user?.id === userId) {
        let own: UserProfile | null = null;
        try {
          own = (await readMyProfile()) as UserProfile | null;
        } catch (error) {
          console.error('[useUserProfile] Error fetching profile:', error);
          throw error;
        }
        if (own && own.id === userId) return own;
      } else {
        // Another member: every UserProfile field that is a readable column
        // (never home_club, primary_club_id, eg_handicap_index,
        // manual_handicap_index, gender or verified_business_notes), read from
        // the base table (rows its policies still permit), then home club,
        // handicap and gender through get_profile_private, merged by id. A value
        // the member's choice hides reads null, like a member with no value.
        const { data, error } = await supabase
          .from('user_profiles')
          .select(`
            id, username, display_name, profile_photo_url, header_photo_url, show_handicap, instagram_handle,
            twitter_handle, tiktok_handle, youtube_handle, bio, user_type, profile_type, is_public,
            is_creator, is_official_club, has_completed_onboarding, mini_card_crop_x, mini_card_crop_y,
            mini_card_crop_width, mini_card_crop_height, desktop_crop_x, desktop_crop_y, desktop_crop_width,
            desktop_crop_height, profile_video_url, profile_video_thumbnail_url, has_profile_video,
            background_image_url, cover_photo_url, eg_app_connected, updated_at, location, business_name,
            business_category, business_website, business_location, business_contact_email, business_contact_phone,
            business_bio, is_business_verified, is_verified_business, is_verified_golfer, verified_business_at,
            websites, last_notifications_seen_at, hide_handicap_chip, handicap_visibility, top_ten_visibility
          `)
          .eq('id', userId)
          .maybeSingle();

        if (error) {
          console.error('[useUserProfile] Error fetching profile:', error);
          throw error;
        }

        if (data) {
          const [merged] = await withProfilePrivate(
            [data as unknown as { id: string }],
            ['home_club', 'primary_club_id', 'eg_handicap_index', 'manual_handicap_index', 'gender'],
            // Brief 174: a failed private lookup leaves these not available; the profile still loads.
            { lenient: true },
          );
          return merged as unknown as UserProfile;
        }
      }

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