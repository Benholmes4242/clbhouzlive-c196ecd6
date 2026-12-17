import { useNavigate } from 'react-router-dom';
import { useMyProfileListings, useProfilePersonWrite } from './hooks';
import { toast } from '@/lib/toast';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { clubLogoFallbackStyle } from '@/features/business/proClub/ClubLogoFallback';
import './profilePeople.css';
/** Brief 215c: with no logo, initials on the standard dark fallback fill keyed on the business id. */
export function ProfileInviteLogo({ name, url, businessId }: { name: string; url?: string; businessId?: string }) { return <div className="pp116-avatar pp116-logo" data-profile-invite-logo style={url ? undefined : clubLogoFallbackStyle(businessId)}>{url ? <img src={url} alt="" /> : getInitialsFromName(name)}</div>; }
/** Brief 215: `pro` is the notification's data.pro, set when a golf club invites a verified pro. */
export function ProfileInviteBody({ name, title, pro }: { name: string; title?: string; pro?: boolean }) { return <span className="pp116-invite-body"><b>{name}</b> {pro ? 'wants to list you' : 'wants to show you on their profile'}{title ? <> as <b>{title}</b></> : null}.</span>; }
export function ProfileInviteActivity({ personId, time, pro }: { personId?: string; time: string; pro?: boolean }) {
  const query = useMyProfileListings();
  const write = useProfilePersonWrite();
  const navigate = useNavigate();
  const person = query.isError ? undefined : query.data?.find(p => p.id === personId);
  const respond = async (accept: boolean) => { if (!person || write.isPending) return; try { await write.mutateAsync({ kind: 'respond', id: person.id, accept }); } catch { toast.error('Something went wrong. Please try again.'); } };
  return <div className="pp116-activity" data-profile-invite-state={person?.status ?? 'removed'} onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
    <div className="pp116-activity-sub">{person?.status === 'pending' ? `You get no access to the ${pro ? 'club' : 'business'} · ${time}` : time}</div>
    {person?.status === 'pending' && <div className="pp116-response"><button type="button" disabled={write.isPending} onClick={() => void respond(true)}>Accept</button><button type="button" disabled={write.isPending} onClick={() => void respond(false)}>Decline</button></div>}
    {person?.status === 'accepted' && <div className="pp116-accepted">You're on their profile · <button type="button" onClick={() => navigate('/edit-profile?tab=settings')}>Undo in Settings</button></div>}
    {person?.status === 'declined' && <div className="pp116-declined">Declined</div>}
  </div>;
}