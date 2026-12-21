// What an invite recipient is allowed to see about a team invite: the business
// name and logo, who sent it, the role, and whether it can still be accepted.
// Never the invited address, the sender's address or any id. Shared by
// business-invite-context (opened by the invite link, no sign-in) and
// business-invite-pending (the signed-in member's own waiting invites), so the
// two can never show different things for the same invite.
// deno-lint-ignore-file no-explicit-any

export type InviteState = 'open' | 'expired' | 'closed';

export interface InviteRow {
  id: string;
  business_id: string;
  invited_by: string;
  role: string;
  status: string;
  expires_at: string;
  token?: string | null;
}

export interface InviteView {
  state: InviteState;
  business_name: string | null;
  business_logo_url: string | null;
  inviter_name: string | null;
  role: string;
}

export const INVITE_ROW_COLUMNS = 'id, business_id, invited_by, invitee_user_id, role, status, expires_at, token';

/** 'pending' and in date is the only state that can be accepted. */
export function inviteState(row: Pick<InviteRow, 'status' | 'expires_at'>, nowMs: number): InviteState {
  if (row.status !== 'pending') return 'closed';
  const ends = Date.parse(row.expires_at);
  return Number.isFinite(ends) && ends > nowMs ? 'open' : 'expired';
}

export async function inviteView(admin: any, row: InviteRow, nowMs: number): Promise<InviteView> {
  const [{ data: business }, { data: inviter }] = await Promise.all([
    admin.from('business_accounts').select('name, logo_url').eq('id', row.business_id).maybeSingle(),
    admin.from('user_profiles').select('display_name, username').eq('id', row.invited_by).maybeSingle(),
  ]);
  return {
    state: inviteState(row, nowMs),
    business_name: business?.name ?? null,
    business_logo_url: business?.logo_url ?? null,
    inviter_name: inviter?.display_name || inviter?.username || null,
    role: row.role,
  };
}

/** Escapes the two pattern characters so an address is matched whole, case aside. */
export function exactLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}
