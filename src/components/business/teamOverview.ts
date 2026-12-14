import type { BusinessInvite, BusinessMember, BusinessRole } from '@/hooks/useBusinessTeam';
import type { AccessRequest } from '@/hooks/useBusinessAccessRequests';
import { activityLine, memberMenu, sortTeam, type TeamActivity } from './teamList';
import { cardInvites } from './teamInvites';

/** Brief 188: pure rules for "Your team" (§1) and "Needs you" (§2). Everything is
 * derived from reads the Team page already makes (team, get_business_team_activity,
 * access requests, invites); nothing here reads the server. */

/** §1.2: Posts and Review replies are sums over every activity row. Review replies
 * is null (not drawn) for a business with no course: it cannot receive reviews. */
export function overviewFigures(team: BusinessMember[], activity: TeamActivity[], hasClub: boolean) {
  const sum = (pick: (a: TeamActivity) => number) => activity.reduce((n, a) => n + (Number(pick(a)) || 0), 0);
  return { people: team.length, posts: sum(a => a.posts_30d), replies: hasClub ? sum(a => a.replies_30d) : null };
}

/** §1.3: members shown on the profile. Only an explicit false hides someone. */
export const shownCount = (team: BusinessMember[]) => team.filter(m => m.is_public !== false).length;

export type ProfileLine = { key: 'youShown' | 'youHidden' | 'nobody' } | { key: 'shown'; n: number; total: number };
export function profileLine(team: BusinessMember[]): ProfileLine {
  const n = shownCount(team);
  if (team.length === 1) return { key: n === 1 ? 'youShown' : 'youHidden' };
  return n === 0 ? { key: 'nobody' } : { key: 'shown', n, total: team.length };
}

export interface WorkRow { member: BusinessMember; posts: number; replies: number; value: number }
/** §1.4: one row per owner, admin and editor (never analysts); value = posts + replies,
 * highest first, ties in sortTeam order. */
export function workRows(team: BusinessMember[], activity: TeamActivity[]): WorkRow[] {
  const byUser = new Map(activity.map(a => [a.user_id, a]));
  return sortTeam(team).filter(m => m.role !== 'analyst').map((member, i) => {
    const a = byUser.get(member.user_profile_id);
    const posts = Number(a?.posts_30d) || 0; const replies = Number(a?.replies_30d) || 0;
    return { member, posts, replies, value: posts + replies, i };
  }).sort((a, b) => b.value - a.value || a.i - b.i).map(({ i: _i, ...row }) => row);
}

/** §2.3: "July", plus the year when it is not this year: "July 2025". */
export function sinceMonth(iso: string | null | undefined, now: Date, locale = 'en-GB'): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? { month: 'long' } : { month: 'long', year: 'numeric' });
}

export type NeedRow =
  | { kind: 'request'; key: string; request: AccessRequest }
  | { kind: 'expired'; key: string; invite: BusinessInvite }
  | { kind: 'idle'; key: string; member: BusinessMember; weeks: number | null }
  | { kind: 'profile'; key: string; member: BusinessMember | null }
  | { kind: 'invite'; key: string };

/** §2: the rows in their fixed order. `activity` is null until that read succeeds,
 * so an idle row is never drawn from a missing figure. */
export function needRows(input: {
  requests: AccessRequest[]; invites: BusinessInvite[]; team: BusinessMember[]; activity: TeamActivity[] | null;
  viewerRole: BusinessRole | null | undefined; viewerId: string | null | undefined; inviteLocked: boolean; now: Date;
}): NeedRow[] {
  const { requests, invites, team, activity, viewerRole, viewerId, inviteLocked, now } = input;
  if (viewerRole !== 'owner' && viewerRole !== 'admin') return [];
  const rows: NeedRow[] = [];
  for (const request of requests) rows.push({ kind: 'request', key: `request-${request.id}`, request });
  for (const { invite, expired } of cardInvites(invites, team, now)) if (expired) rows.push({ kind: 'expired', key: `expired-${invite.id}`, invite });
  const ordered = sortTeam(team);
  if (activity) {
    const byUser = new Map(activity.map(a => [a.user_id, a]));
    for (const member of ordered) {
      if (!memberMenu(viewerRole, viewerId, member, team).length) continue;
      const line = activityLine(member, byUser.get(member.user_profile_id), now);
      if (line?.kind === 'inactive') rows.push({ kind: 'idle', key: `idle-${member.user_profile_id}`, member, weeks: line.weeks });
      else if (line?.kind === 'neverPosted' && line.stale) rows.push({ kind: 'idle', key: `idle-${member.user_profile_id}`, member, weeks: null });
    }
  }
  if (team.length >= 2 && shownCount(team) === 0) {
    rows.push({ kind: 'profile', key: 'profile', member: ordered.find(m => memberMenu(viewerRole, viewerId, m, team).includes('visibility')) ?? null });
  }
  if (team.length === 1 && rows.length === 0 && !inviteLocked) rows.push({ kind: 'invite', key: 'invite' });
  return rows;
}
