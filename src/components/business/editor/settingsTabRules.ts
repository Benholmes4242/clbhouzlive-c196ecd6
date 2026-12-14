/** Brief 204: the Settings tab's pure wording rules (dates, counts, role mix,
 * reason). No reads here; BusinessEditSettings and NotificationsSection own
 * those. */
import { REVIEW_REASON_APPLICANT } from '@/components/business/verification/reviewReasons';

const valid = (iso: string | null | undefined) => {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** "March 2026" */
export function verifiedSince(iso: string | null | undefined): string | null {
  const date = valid(iso);
  return date ? date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : null;
}

/** "12 December", with the year when it is not this year. */
export function sentOn(iso: string | null | undefined, now: Date = new Date()): string | null {
  const date = valid(iso);
  if (!date) return null;
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('en-GB', sameYear ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
}

/** The decision reason in member words, else the reviewer's note. A stored
 * reason is a key, never shown raw: an unknown key or 'other' falls to the note. */
export function declineReason(reviewReason: string | null | undefined, adminNote: string | null | undefined): string | null {
  const cause = reviewReason ? REVIEW_REASON_APPLICANT[reviewReason]?.cause?.trim() : '';
  if (cause) return cause.replace(/\.$/, '');
  const note = adminNote?.trim();
  return note || null;
}

export const countLabel = (n: number) => (n === 0 ? 'None in 30 days' : `${n.toLocaleString('en-GB')} in 30 days`);
export const peopleLabel = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`;
export const invitesLabel = (n: number) => `${n} waiting to be accepted`;

const ROLE_ORDER = ['owner', 'admin', 'editor', 'analyst'] as const;
/** "1 owner · 1 admin · 1 editor": roles with a count only, in that order. */
export function roleMix(roles: ReadonlyArray<string | null | undefined>): string {
  return ROLE_ORDER
    .map(role => [role, roles.filter(value => value === role).length] as const)
    .filter(([, n]) => n > 0)
    .map(([role, n]) => `${n} ${role}${n === 1 ? '' : 's'}`)
    .join(' · ');
}

export const AVATAR_CAP = 4;
