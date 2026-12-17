/** Brief 116: these RPCs alone own profile-only people and their permission checks.
 * They never grant membership; do not read the closed backing table or use a membership mutation.
 */
import { supabase } from '@/integrations/supabase/client';
export type ProfilePersonStatus = 'pending' | 'accepted' | 'declined';
export interface BusinessPerson { kind: 'member' | 'profile'; user_id: string; display_name: string | null; username: string | null; profile_photo_url: string | null; job_title: string | null; role: string | null }
/** Brief 215 adds the optional pro fields; older payloads simply lack them. */
export interface ProfilePerson extends Omit<BusinessPerson, 'kind' | 'role'> { id: string; status: ProfilePersonStatus; created_at: string; responded_at: string | null; asked_by?: 'person' | 'business' | null; is_pro?: boolean | null; pro_kind?: string | null; responded_by?: string | null; responded_by_name?: string | null; can_edit?: boolean | null }
export interface ProfileListing { id: string; business_id: string; name: string; slug: string | null; logo_url: string | null; job_title: string | null; status: ProfilePersonStatus; created_at: string; asked_by?: 'person' | 'business' | null; is_club?: boolean | null; ask_again_from?: string | null }
type Rpc = (name: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
export async function profilePeopleRpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase.rpc as unknown as Rpc)(name, args);
  if (error) throw error;
  return data as T;
}
export const profilePeopleApi = {
  people: (businessId: string) => profilePeopleRpc<BusinessPerson[]>('get_business_people', { p_business_id: businessId }),
  admin: (businessId: string) => profilePeopleRpc<ProfilePerson[]>('get_business_profile_people_admin', { p_business_id: businessId }),
  mine: () => profilePeopleRpc<ProfileListing[]>('get_my_profile_listings'),
  add: (businessId: string, userId: string, title: string) => profilePeopleRpc<string>('add_profile_person', { p_business_id: businessId, p_user_id: userId, p_job_title: title.trim() }),
  respond: (id: string, accept: boolean) => profilePeopleRpc<ProfilePersonStatus>('respond_profile_person', { p_id: id, p_accept: accept }),
  remove: (id: string) => profilePeopleRpc<unknown>('remove_profile_person', { p_id: id }),
  title: (id: string, title: string) => profilePeopleRpc<unknown>('set_profile_person_title', { p_id: id, p_job_title: title.trim() }),
};