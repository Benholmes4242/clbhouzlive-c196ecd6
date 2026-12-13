/**
 * profileReads — THE one door to the locked columns of user_profiles (Brief 173).
 *
 * Members' and guests' direct read access to these columns is being removed:
 *   A: gender, notification_preferences, phone, suspension_reason, suspended_by,
 *      verification_notes, verified_business_notes, golfer_verified_by,
 *      verification_reviewed_by, eg_recent_rounds
 *   B: eg_handicap_index, manual_handicap_index, home_club, home_club_id,
 *      home_club_business_id, home_club_pending_name, home_club_pending_key,
 *      primary_club_id
 * so no `.from('user_profiles')` chain may select, filter or order on them, nor
 * select '*'. src/test/brief173.test.tsx scans for that.
 *
 *   - readMyProfile        → get_my_profile(): the signed-in member's own full row.
 *   - readProfilePrivate   → get_profile_private(p_ids): home club columns only
 *     where that member's choice allows the reader, the handicap only where
 *     can_view_handicap allows, gender and the pending club name only for
 *     yourself or an admin. A hidden value is null, exactly like "no value".
 *   - adminReadProfiles    → admin_get_user_profiles(p_ids): full rows, admins only.
 *   - readClubGolfers      → get_club_golfers(p_club_id, p_limit): the members at
 *     a club, the one read that used to filter on primary_club_id.
 *
 * The four functions are typed here because the generated types file does not
 * carry them and is never edited by hand.
 */
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { batches } from '@/lib/batches';

export type ProfileRow = Database['public']['Tables']['user_profiles']['Row'];

export interface ProfilePrivate {
  id: string;
  home_club: string | null;
  home_club_id: string | null;
  home_club_business_id: string | null;
  primary_club_id: string | null;
  home_club_visibility: string | null;
  home_club_pending_name: string | null;
  eg_handicap_index: number | null;
  manual_handicap_index: number | null;
  handicap_visibility: string | null;
  gender: string | null;
}

/** get_profile_private accepts at most 500 ids per call. */
export const PROFILE_PRIVATE_BATCH = 500;

type RpcError = { message: string; code?: string };
type RpcResult = { data: unknown; error: RpcError | null };
type RpcClient = { rpc: (name: string, args?: Record<string, unknown>) => PromiseLike<RpcResult> };

const rows = <T,>(data: unknown): T[] => (Array.isArray(data) ? (data as T[]) : data ? [data as T] : []);
const uniqueIds = (ids: readonly (string | null | undefined)[]) =>
  Array.from(new Set(ids.filter((id): id is string => !!id)));

/** The signed-in member's own full row, or null (guest, or no row yet). Throws on a failed read. */
export async function readMyProfile(): Promise<ProfileRow | null> {
  const { data, error } = await (supabase as unknown as RpcClient).rpc('get_my_profile');
  if (error) throw error;
  return rows<ProfileRow>(data)[0] ?? null;
}

/** The own row only when it is `userId`'s; a hook handed someone else's id gets null. */
export async function readMyProfileFor(userId: string | null | undefined): Promise<ProfileRow | null> {
  if (!userId) return null;
  const row = await readMyProfile();
  return row && row.id === userId ? row : null;
}

/** Privacy-ruled home club, handicap and gender for other members (and yourself), by id. */
export async function readProfilePrivate(
  ids: readonly (string | null | undefined)[],
  options: { arrayOnly?: boolean } = {},
): Promise<Map<string, ProfilePrivate>> {
  const out = new Map<string, ProfilePrivate>();
  for (const chunk of batches(uniqueIds(ids), PROFILE_PRIVATE_BATCH)) {
    const { data, error } = await (supabase as unknown as RpcClient).rpc('get_profile_private', { p_ids: chunk });
    if (error) throw error;
    // `arrayOnly` (the lenient lists): an answer that is not an array is no answer.
    if (options.arrayOnly && !Array.isArray(data)) continue;
    for (const row of rows<ProfilePrivate>(data)) out.set(String(row.id), row);
  }
  return out;
}

/**
 * Safe-column rows plus the named locked fields, merged by id. A member the
 * function leaves out, or a value their choice hides, reads null. `lenient`
 * (Ben's Brief 173 ruling, Brief 174): the private lookup is a detail, so when
 * it errors or answers no array the rows still return with the fields null,
 * exactly as a hidden value reads. The caller's own main read still fails.
 */
export async function withProfilePrivate<T extends { id: string }, K extends Exclude<keyof ProfilePrivate, 'id'>>(
  safeRows: readonly T[] | null | undefined,
  fields: readonly K[],
  options: { lenient?: boolean } = {},
): Promise<Array<T & Pick<ProfilePrivate, K>>> {
  const list = (safeRows ?? []) as T[];
  let priv = new Map<string, ProfilePrivate>();
  if (list.length > 0) {
    try {
      priv = await readProfilePrivate(list.map((r) => r.id), { arrayOnly: !!options.lenient });
    } catch (error) {
      if (!options.lenient) throw error;
    }
  }
  return list.map((row) => {
    const locked = priv.get(String(row.id));
    const extra = {} as Pick<ProfilePrivate, K>;
    for (const field of fields) extra[field] = (locked ? locked[field] ?? null : null) as ProfilePrivate[K];
    return { ...row, ...extra };
  });
}

/** Full rows for admin screens. Raises 'admin only' (42501) for anyone else. */
export async function adminReadProfiles(ids: readonly (string | null | undefined)[]): Promise<ProfileRow[]> {
  const out: ProfileRow[] = [];
  for (const chunk of batches(uniqueIds(ids), PROFILE_PRIVATE_BATCH)) {
    const { data, error } = await (supabase as unknown as RpcClient).rpc('admin_get_user_profiles', { p_ids: chunk });
    if (error) throw error;
    out.push(...rows<ProfileRow>(data));
  }
  return out;
}

export interface ClubGolferRow {
  id: string;
  display_name: string | null;
  username: string | null;
  profile_photo_url: string | null;
  created_at: string | null;
}

/** Active members whose home club is this club, newest first: never the viewer,
 * never a member whose home club choice hides it from the viewer. */
export async function readClubGolfers(clubId: string, limit = 40): Promise<ClubGolferRow[]> {
  const { data, error } = await (supabase as unknown as RpcClient).rpc('get_club_golfers', { p_club_id: clubId, p_limit: limit });
  if (error) throw error;
  return rows<ClubGolferRow>(data);
}
