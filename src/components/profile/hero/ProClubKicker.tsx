/** Brief 215 §6 (mock group 5): where a verified pro is the pro. get_pro_club
 * supplies the one club (their most recently accepted golf club listing, or a
 * public team membership). Only the club's name is a link; the line keeps the
 * kicker's own type, wraps onto a second line and never truncates.
 */
import { Link } from 'react-router-dom';
import type { ProClub } from '@/features/business/proClub/api';
import { useProClub } from '@/features/business/proClub/hooks';
import '@/features/business/proClub/proClub.css';

export function proClubLead(input: { proKind: string | null | undefined; proTour?: string | null; jobTitle?: string | null }): string {
  if (input.proKind === 'tour_pro') {
    const tour = input.proTour?.trim();
    return tour ? `${tour} · Pro at ` : 'Pro at ';
  }
  return `${input.jobTitle?.trim() || 'Teaching pro'} at `;
}

export function ProClubKicker({ club, proKind, proTour }: { club: ProClub; proKind: string | null | undefined; proTour?: string | null }) {
  return <span className="pf215-kicker" data-pro-club-kicker>
    {proClubLead({ proKind, proTour, jobTitle: club.job_title })}
    <Link className="pf215-club" data-pro-club-link to={`/business/${club.slug || club.business_id}`} onClick={event => event.stopPropagation()}>{club.name}</Link>
    <span className="pf215-gt" aria-hidden>›</span>
  </span>;
}

/** Mounted only beneath a query provider. A failed or empty read leaves the
 * original kicker in place; loading reserves its space without moving the hero. */
export function ProClubKickerSlot({ userId, proKind, proTour, fallback }: { userId: string; proKind: string | null | undefined; proTour?: string | null; fallback: string }) {
  const query = useProClub(userId, true);
  if (!query.isError && query.data) return <ProClubKicker club={query.data} proKind={proKind} proTour={proTour} />;
  /* Brief 215c: with no fallback line (a tour pro with no tour and no home club)
     the line is still reserved, so the hero never moves when the club arrives. */
  if (query.isPending) return <span style={{ visibility: 'hidden' }} data-pro-club-kicker-reserve>{fallback || 'Pro at'}</span>;
  return <>{fallback}</>;
}
