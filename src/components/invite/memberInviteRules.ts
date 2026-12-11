/** Brief 163: client checks are affordances only; the member RPCs remain authoritative.
 * Contacts are never read from member_invites in the browser. Error copy is allowlisted.
 */
export type InviteChannel = 'sms' | 'email';
export interface MemberInviteResult {
  ok: boolean; error?: string; invite_id?: string; send_id?: string; channel?: InviteChannel;
  contact?: string; first_name?: string; inviter_first_name?: string; message?: string;
  share_url?: string; code?: string; is_reminder?: boolean; by_you?: boolean; next_at?: string;
  sent_at?: string; last_sent_at?: string;
}
export interface MemberInviteRow {
  id: string; kind: 'invite' | 'link'; channel: InviteChannel | null; first_name: string | null;
  contact_hint: string | null; sent_at: string; last_reminded_at: string | null; reminder_count: number;
  joined_at: string | null; joined_via: string | null; next_remind_at: string | null;
  joined_user: { id: string; display_name: string | null; username: string | null; avatar_url: string | null } | null;
}
export interface MemberInvites { invited: number; joined: number; rows: MemberInviteRow[] }
export function buildInviteContact(channel: InviteChannel, typed: string): string {
  if (channel === 'email') return typed;
  if (typed.trim().startsWith('+') || typed.trim().startsWith('00')) return typed;
  const clean = typed.replace(/[\s()-]/g, '');
  return `+44${clean.startsWith('0') ? clean.slice(1) : clean}`;
}
export function validInviteContact(channel: InviteChannel, typed: string): boolean {
  if (channel === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typed);
  const contact = buildInviteContact(channel, typed).replace(/[\s()-]/g, '').replace(/^00/, '+');
  if (contact.startsWith('+44')) return /^\+447\d{9}$/.test(contact);
  return /^\+[1-9]\d{7,14}$/.test(contact);
}
export function inviteRelative(value: string | null | undefined, now = Date.now()): string {
  const date = value ? new Date(value) : null;
  if (!date || !Number.isFinite(date.getTime())) return 'today';
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const day = new Date(date); day.setHours(0, 0, 0, 0);
  const days = Math.max(0, Math.round((today.getTime() - day.getTime()) / 86400000));
  return days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
}
export function inviteErrorKey(result: MemberInviteResult): string {
  if (result.error === 'recently_invited') return result.by_you ? 'recentByYou' : 'recentOther';
  return ({ daily_limit: 'dailyLimit', opted_out: 'optedOut', already_joined: 'alreadyJoined', own_contact: 'ownContact' } as Record<string, string>)[result.error ?? ''] ?? 'sendFailed';
}
export function inviteErrorValues(result: MemberInviteResult, name: string) {
  const date = new Date(result.next_at ?? '');
  return { name: result.first_name || name || 'them', joinedName: result.first_name || name || 'They',
    relative: inviteRelative(result.sent_at || result.last_sent_at || (Number.isFinite(date.getTime()) ? new Date(date.getTime() - 7 * 86400000).toISOString() : null)),
    weekday: Number.isFinite(date.getTime()) ? date.toLocaleDateString('en-GB', { weekday: 'long' }) : 'next week' };
}
export function invitePreview(name: string, inviter: string): string {
  return `Hi${name.trim() ? ` ${name.trim()}` : ''}, it's ${inviter}. I'm on clbhouz, the golf app. Join me and our rounds sit side by side: clbhouz.co.uk/i/…`;
}
export function smsInviteUrl(contact: string, message: string, ua = navigator.userAgent): string {
  return `sms:${contact}${/iPad|iPhone|iPod/i.test(ua) ? '&' : '?'}body=${encodeURIComponent(message)}`;
}
export function openInviteMessages(contact: string, message: string) {
  window.location.href = smsInviteUrl(contact, message);
}
