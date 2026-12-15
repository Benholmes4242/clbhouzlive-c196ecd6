/**
 * Ben's ruling, 15 Dec 2026: an England Golf friend with no clbhouz connection
 * is shown nowhere. Every reader of friend rows in `api.ts` passes them through
 * this one test, so a surface cannot drift into showing a non-member.
 *
 * The server discards non-members at the point of receipt (`egListFriends` in
 * supabase/functions/_shared/eg-api.ts); this covers rows stored before that.
 */
export function isMemberFriend(row: { friend_connection_id?: string | null } | null | undefined): boolean {
  return !!row && !!row.friend_connection_id;
}
