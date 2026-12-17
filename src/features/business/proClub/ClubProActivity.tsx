/** Brief 215 §4/§5: the Activity pieces for the four pro listing notices.
 * The request row reads its state from the club's admin list (the same read the
 * team page makes), so every team member's row shows the one settled answer.
 */
import type { ReactElement, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { peopleKeys, useProfilePeopleAdmin, useProfilePersonWrite } from '@/features/business/profilePeople/hooks';
import { proClubErrorCode } from './api';
import { askAgainDay } from './dates';
import './proClub.css';

export const CLUB_PRO_TYPES = ['club_pro_request', 'club_pro_approved', 'club_pro_declined', 'team_profile_accepted'] as const;
export type ClubProNotifType = typeof CLUB_PRO_TYPES[number];
export const isClubProType = (type: string): type is ClubProNotifType => (CLUB_PRO_TYPES as readonly string[]).includes(type);
/** The two the pro receives carry the business logo, like team_profile_invite. */
export const clubProUsesLogo = (type: string) => type === 'club_pro_approved' || type === 'club_pro_declined';

type Data = Record<string, string | undefined>;
type Wrap = (name: ReactElement) => ReactNode;

export function ClubProBody({ type, data, actorName, wrapActor }: { type: ClubProNotifType; data: Data; actorName: string; wrapActor: Wrap }) {
  const business = data.business_name || 'the club';
  const title = data.job_title;
  const actor = wrapActor(<span style={{ fontWeight: 600 }}>{actorName}</span>);
  if (type === 'club_pro_request') return <span className="pc215-act-body" data-club-pro-body={type}>{actor} asked to be listed at <b>{business}</b>{title ? <> as <b>{title}</b></> : null}.</span>;
  if (type === 'club_pro_approved') return <span className="pc215-act-body" data-club-pro-body={type}><b>{business}</b> approved you. You're on their page{title ? <> as <b>{title}</b></> : null}.</span>;
  if (type === 'club_pro_declined') return <span className="pc215-act-body" data-club-pro-body={type}><b>{business}</b> didn't approve your request to be listed.</span>;
  return <span className="pc215-act-body" data-club-pro-body={type}>{actor} accepted. Now on <b>{business}</b>'s page{title ? <> as <b>{title}</b></> : null}.</span>;
}

/** The line under the sentence for the three rows that carry no action. */
export function clubProMeta(type: ClubProNotifType, data: Data, time: string): string {
  if (type === 'club_pro_approved') return data.responded_by_name ? `Approved by ${data.responded_by_name} · ${time}` : time;
  if (type === 'club_pro_declined') { const day = askAgainDay(data.ask_again_from); return day ? `You can ask again from ${day} · ${time}` : time; }
  return time;
}

export function ClubProRequestActivity({ businessId, personId, time }: { businessId?: string; personId?: string; time: string }) {
  const { user } = useSupabaseSession();
  const client = useQueryClient();
  const query = useProfilePeopleAdmin(businessId, !!businessId && !!personId);
  const write = useProfilePersonWrite();
  const rows = query.isError || !Array.isArray(query.data) ? [] : query.data;
  const person = rows.find(row => row.id === personId);
  const open = person?.status === 'pending' && person.asked_by === 'person';
  const answer = async (accept: boolean) => {
    if (!person || write.isPending) return;
    try { await write.mutateAsync({ kind: 'answer', id: person.id, accept }); } catch (error) {
      if (proClubErrorCode(error) === 'not_pending') await client.invalidateQueries({ queryKey: peopleKeys.admin });
      else toast.error('Something went wrong. Please try again.');
    }
  };
  const state = !person ? 'removed' : open ? 'pending' : person.status;
  return <div className="pc215-act" data-club-pro-request-state={state} onClick={event => { if (open) event.stopPropagation(); }} onPointerDown={event => { if (open) event.stopPropagation(); }}>
    {open ? <>
      <div className="pc215-act-sub">Anyone on your team can answer · {time}</div>
      <div className="pc215-act-acts"><button type="button" className="pc215-pill" data-solid="" disabled={write.isPending} onClick={() => void answer(true)}>Approve</button><button type="button" className="pc215-pill" disabled={write.isPending} onClick={() => void answer(false)}>Decline</button></div>
    </> : person?.status === 'accepted' ? (person.responded_by && person.responded_by === user?.id
      ? <div className="pc215-act-done" data-ok="">Approved · now on your page</div>
      : <div className="pc215-act-done">{person.responded_by_name ? `Approved by ${person.responded_by_name}` : 'Approved'}</div>)
      : person?.status === 'declined' ? <div className="pc215-act-done">Declined</div>
        : <div className="pc215-act-sub">{time}</div>}
  </div>;
}
