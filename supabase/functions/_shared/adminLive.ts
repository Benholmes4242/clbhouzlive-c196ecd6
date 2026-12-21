// Brief 230 item 1. An admin membership counts only while it has not expired:
// the same rule as the database function admin_is_full (role 'full' AND
// expires_at null or in the future). No imports on purpose: unit-tested.

export interface MembershipRow { role?: string | null; expires_at?: string | null }

/** A membership row that exists and has not expired. An unreadable date is expired. */
export function membershipLive(row: MembershipRow | null | undefined, now: number = Date.now()): boolean {
  if (!row || !row.role) return false;
  if (row.expires_at === null || row.expires_at === undefined) return true;
  const at = Date.parse(row.expires_at);
  return Number.isFinite(at) && at > now;
}

/** A full admin whose membership has not expired. */
export function liveFullAdmin(row: MembershipRow | null | undefined, now: number = Date.now()): boolean {
  return membershipLive(row, now) && row!.role === 'full';
}
