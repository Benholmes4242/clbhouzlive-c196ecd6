/**
 * The team invite journey outside the accept screen itself.
 *
 * The invite email links to /business/invite/accept?token=…. Three things can
 * happen to that link, and each keeps the invite:
 *  - on the web (no app shell) the visitor gets BusinessInviteLanding, which
 *    names the business and the inviter and says how to join;
 *  - in the app with a member signed in, the accept screen opens as before;
 *  - in the app with nobody signed in, the token is remembered here and the
 *    accept screen opens once a member is signed in and set up.
 * A member who opened the email on another device has no remembered token, so
 * BusinessInviteResume also asks the server (business-invite-pending) for
 * invites sent to their own confirmed address.
 *
 * Accepting is never automatic: every path ends on the accept screen, where
 * the member taps Accept. The server decides whether an invite is still good.
 */
import { safeLocalStorage } from '@/utils/safeLocalStorage';

export const INVITE_ACCEPT_PATH = '/business/invite/accept';
const TOKEN_KEY = 'clbhouz_business_invite_token';
const OFFERED_KEY = 'clbhouz_business_invite_offered';
const TOKEN_RE = /^[A-Za-z0-9_\-+/=.]{8,200}$/;

export function isInviteAcceptPath(pathname: string): boolean {
  return pathname === INVITE_ACCEPT_PATH || pathname === `${INVITE_ACCEPT_PATH}/`;
}

/** The token from an accept link, or null when the link carries none we can use. */
export function tokenFromSearch(search: string): string | null {
  const token = new URLSearchParams(search).get('token');
  return token && TOKEN_RE.test(token) ? token : null;
}

export function acceptRoute(token: string): string {
  return `${INVITE_ACCEPT_PATH}?token=${encodeURIComponent(token)}`;
}

export function rememberInviteToken(token: string): void { safeLocalStorage.set(TOKEN_KEY, token); }
export function rememberedInviteToken(): string | null {
  const token = safeLocalStorage.get(TOKEN_KEY);
  return token && TOKEN_RE.test(token) ? token : null;
}
export function forgetInviteToken(): void { safeLocalStorage.remove(TOKEN_KEY); }

/** Invites this device has already opened the accept screen for, so "Not now" is respected. */
function offered(): string[] {
  try { const v = JSON.parse(safeLocalStorage.get(OFFERED_KEY) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; }
}
export function wasOffered(token: string): boolean { return offered().includes(token); }
export function markOffered(token: string): void {
  const next = offered().filter((t) => t !== token).concat(token).slice(-20);
  safeLocalStorage.set(OFFERED_KEY, JSON.stringify(next));
}

/**
 * What the resume step does for the current visit.
 *  'remember' — an accept link was opened with no member signed in, or by a
 *               new member who has not finished setting up.
 *  'arrived'  — a member is on the accept screen: nothing to resume.
 *  'open'     — a member is signed in and set up, and a remembered invite waits.
 *  'ask'      — a member is signed in and set up: ask the server once.
 *  'wait'     — nothing to do yet.
 */
export type ResumeStep =
  | { kind: 'remember'; token: string }
  | { kind: 'arrived'; token: string | null }
  | { kind: 'open'; token: string }
  | { kind: 'ask' }
  | { kind: 'wait' };

export function resumeStep(args: {
  pathname: string; search: string; loading: boolean; isMember: boolean; onboarded: boolean;
  busyPath: boolean; remembered: string | null;
}): ResumeStep {
  const onAccept = isInviteAcceptPath(args.pathname);
  const linkToken = onAccept ? tokenFromSearch(args.search) : null;
  // Nobody signed in, or a new member still in setup: the setup guard is about
  // to move them off this screen, so keep hold of the invite.
  if (args.loading || !args.isMember || !args.onboarded) return linkToken ? { kind: 'remember', token: linkToken } : { kind: 'wait' };
  if (onAccept) return { kind: 'arrived', token: linkToken };
  if (args.busyPath) return { kind: 'wait' };
  if (args.remembered && !wasOffered(args.remembered)) return { kind: 'open', token: args.remembered };
  return { kind: 'ask' };
}
