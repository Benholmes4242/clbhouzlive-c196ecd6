/** Brief 215 §2/§7: the one ask / waiting / declined card, shared by the course
 * page and the club page (mock 1b, 1c, 1d, 6a). Which card shows is decided by
 * clubProCardKind from what the database returned; nothing here works out a
 * date or whether the viewer may ask.
 * Brief 216 (mock 7a, 7b, 7h, 8a): a verified pro already on the club's team,
 * hidden from it, gets the show card instead. Its switch shows their own team
 * row; with no job title yet the switch stays put and the sheet asks for one.
 */
import { useId, useRef, useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/lib/toast';
import { useProfilePersonWrite } from '@/features/business/profilePeople/hooks';
import { clubProCardKind, proClubErrorCode, type ClubProViewer } from './api';
import { askAgainDay, sentDay } from './dates';
import { AskToBeListedSheet } from './AskToBeListedSheet';
import { ShowOnTeamSheet, shownAsProToast } from './ShowOnTeamSheet';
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
  const [naming, setNaming] = useState(false);
  const [shown, setShown] = useState(false);
  const showTitleId = useId();
  const kind = clubProCardKind(viewer);
  /* The sheet keeps one place in the tree whatever the card becomes, so a
     refresh that turns the ask card into the waiting card never remounts it. */
  const sheet = <>
    <AskToBeListedSheet open={asking} onClose={() => setAsking(false)} businessId={businessId} businessName={businessName} courseShort={courseShort} proKind={viewer?.pro_kind} />
    <ShowOnTeamSheet open={naming} onClose={() => setNaming(false)} businessId={businessId} businessName={businessName} courseShort={courseShort} proKind={viewer?.pro_kind} />
  </>;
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
  const showing = useRef(false);
  const show = async () => {
    if (showing.current) return;
    /* A pro row with no title says nothing: the sheet comes first and the switch does not move. */
    if (!viewer?.team_title) { setNaming(true); return; }
    showing.current = true;
    setShown(true);
    try {
      await write.mutateAsync({ kind: 'show', businessId });
      toast.success(shownAsProToast(businessName));
    } catch (error) {
      setShown(false);
      if (proClubErrorCode(error) === 'title_required') setNaming(true);
      else toast.error('Something went wrong. Please try again.');
    } finally {
      showing.current = false;
    }
  };
  const showWhere = place === 'course' ? 'here and on the club page' : courseShort ? `here and on ${courseShort}'s course page` : 'here';
  const where = place === 'course' ? 'here and on their club page' : courseShort ? `here and on ${courseShort}'s course page` : 'here';
  const card = kind === 'show' ? <div className={className} data-pro-card="show"><div className="pc215-state">
    <div><b id={showTitleId}>You're on {businessName}'s team</b><span>Show yourself on the team to appear as its pro {showWhere}.</span></div>
    <Switch checked={shown} aria-labelledby={showTitleId} data-pro-show-switch disabled={write.isPending} onCheckedChange={() => void show()} />
  </div></div> : kind === 'waiting' ? <div className={className} data-pro-card="waiting"><div className="pc215-state">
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
