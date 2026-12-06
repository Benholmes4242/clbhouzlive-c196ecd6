/** Brief 116: these RPCs alone own profile-only people and their permission checks.
 * They never grant membership; do not read the closed backing table or use a membership mutation.
 */
import { supabase } from '@/integrations/supabase/client';
export type ProfilePersonStatus = 'pending' | 'accepted' | 'declined';
export interface BusinessPerson { kind: 'member' | 'profile'; user_id: string; display_name: string | null; username: string | null; profile_photo_url: string | null; job_title: string | null; role: string | null }
export interface ProfilePerson extends Omit<BusinessPerson, 'kind' | 'role'> { id: string; status: ProfilePersonStatus; created_at: string; responded_at: string | null }
export interface ProfileListing { id: string; business_id: string; name: string; slug: string | null; logo_url: string | null; job_title: string | null; status: ProfilePersonStatus; created_at: string }
type Rpc = (name: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
async function call<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase.rpc as unknown as Rpc)(name, args);
  if (error) throw error;
  return data as T;
}
export const profilePeopleApi = {
  people: (businessId: string) => call<BusinessPerson[]>('get_business_people', { p_business_id: businessId }),
  admin: (businessId: string) => call<ProfilePerson[]>('get_business_profile_people_admin', { p_business_id: businessId }),
  mine: () => call<ProfileListing[]>('get_my_profile_listings'),
  add: (businessId: string, userId: string, title: string) => call<string>('add_profile_person', { p_business_id: businessId, p_user_id: userId, p_job_title: title.trim() }),
  respond: (id: string, accept: boolean) => call<ProfilePersonStatus>('respond_profile_person', { p_id: id, p_accept: accept }),
  remove: (id: string) => call<unknown>('remove_profile_person', { p_id: id }),
  title: (id: string, title: string) => call<unknown>('set_profile_person_title', { p_id: id, p_job_title: title.trim() }),
};