/** Brief 215 §2/§7: the one ask / waiting / declined card, shared by the course
 * page and the club page (mock 1b, 1c, 1d, 6a). Which card shows is decided by
 * clubProCardKind from what the database returned; nothing here works out a
 * date or whether the viewer may ask.
 */
import { useState } from 'react';
import { toast } from '@/lib/toast';
import { useProfilePersonWrite } from '@/features/business/profilePeople/hooks';
import { clubProCardKind, proClubErrorCode, type ClubProViewer } from './api';
import { askAgainDay, sentDay } from './dates';
import { AskToBeListedSheet } from './AskToBeListedSheet';
import './proClub.css';

export function ClubProViewerCard({ viewer, businessId, businessName, courseShort, place, solo }: {
  viewer: ClubProViewer | null | undefined;
  businessId: string;
  businessName: string;
  /** Short name of the course in view (course page) or the club's first course. */
  courseShort?: string | null;
  place: 'course' | 'club';
  /** The card is the whole section (no list above it). */
  solo?: boolean;
}) {
  const write = useProfilePersonWrite();
  const [asking, setAsking] = useState(false);
  const kind = clubProCardKind(viewer);
  /* The sheet keeps one place in the tree whatever the card becomes, so a
     refresh that turns the ask card into the waiting card never remounts it. */
  const sheet = <AskToBeListedSheet open={asking} onClose={() => setAsking(false)} businessId={businessId} businessName={businessName} courseShort={courseShort} proKind={viewer?.pro_kind} />;
  const listing = viewer?.listing;
  const className = `pc215-ask${solo ? ' pc215-ask-solo' : ''}`;
  const cancel = async () => {
    if (!listing || write.isPending) return;
    /* Brief 215b: the club may have answered first. That is not an error: the
       write hook has already refreshed, so the card shows what it now is. */
    try { await write.mutateAsync({ kind: 'cancel', id: listing.id }); } catch (error) {
      if (proClubErrorCode(error) === 'not_pending') toast.success(`${businessName} already answered`);
      else toast.error('Something went wrong. Please try again.');
    }
  };
  const where = place === 'course' ? 'here and on their club page' : courseShort ? `here and on ${courseShort}'s course page` : 'here';
  const card = kind === 'waiting' ? <div className={className} data-pro-card="waiting"><div className="pc215-state">
    <div><b>Request sent</b><span>Waiting for {businessName}'s team · sent {sentDay(listing?.created_at)}</span></div>
    <button type="button" className="pc215-pill" disabled={write.isPending} onClick={() => void cancel()}>Cancel</button>
  </div></div> : kind === 'declined' ? <div className={className} data-pro-card="declined"><div className="pc215-state">
    <div><b>Not approved this time</b><span>{businessName} didn't approve your request. You can ask again from {askAgainDay(listing?.ask_again_from)}.</span></div>
  </div></div> : kind === 'ask' ? <div className={className} data-pro-card="ask">
    <b>Are you a pro at {courseShort || businessName}?</b>
    <p>Ask {businessName} to list you {where}. Anyone on the club's team can approve it. You get no access to the club's account.</p>
    <button type="button" className="pc215-btn" onClick={() => setAsking(true)}>Ask to be listed</button>
  </div> : null;
  return <>{card}{sheet}</>;
}
