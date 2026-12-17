/** Brief 116 + Brief 215 (mock 4c): where a member is shown on club and business
 * profiles. get_my_profile_listings is the only source; a verified pro also gets
 * "Add the club you're pro at", and for them the card shows with no rows.
 * `proKind` comes from the caller's useMyProStatus (null when not a verified pro).
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { toast } from '@/lib/toast';
import { askAgainDay } from '@/features/business/proClub/dates';
import { FindYourClubSheet } from '@/features/business/proClub/FindYourClubSheet';
import { proClubErrorCode } from '@/features/business/proClub/api';
import { clubLogoFallbackStyle } from '@/features/business/proClub/ClubLogoFallback';
import '@/features/business/proClub/proClub.css';
import { useMyProfileListings, useProfilePersonWrite } from './hooks';
import type { ProfileListing } from './api';
import './profilePeople.css';

type RowState = 'accepted' | 'invited' | 'asked' | 'declined';
/** Declined rows show only while the database still names an ask-again day. */
export function listingState(p: ProfileListing): RowState | null {
  if (p.status === 'accepted') return 'accepted';
  if (p.status === 'pending') return p.asked_by === 'person' ? 'asked' : 'invited';
  return p.status === 'declined' && p.ask_again_from ? 'declined' : null;
}
export function listingLine(p: ProfileListing, state: RowState): string {
  if (state === 'accepted') return `${p.job_title ?? ''} · on their page`;
  if (state === 'invited') return `Wants to list you as ${p.job_title ?? ''}`;
  if (state === 'asked') return 'You asked · waiting for their team';
  return `Not approved · ask again from ${askAgainDay(p.ask_again_from)}`;
}

export function SettingsProfileListingsCard({ proKind = null }: { proKind?: string | null }) {
  const query = useMyProfileListings();
  const write = useProfilePersonWrite();
  const navigate = useNavigate();
  const [remove, setRemove] = useState<ProfileListing | null>(null);
  const [finding, setFinding] = useState(false);
  const rows = (query.isError || !Array.isArray(query.data) ? [] : query.data).flatMap(p => { const state = listingState(p); return state ? [{ p, state }] : []; });
  const save = async (p: ProfileListing, accept: boolean) => { if (write.isPending) return; try { await write.mutateAsync(accept ? { kind: 'respond', id: p.id, accept: true } : { kind: 'remove', id: p.id }); setRemove(null); } catch { toast.error('Something went wrong. Please try again.'); } };
  /* Brief 215b: Cancel withdraws only a waiting request. If the club answered
     first it is no error: the reads have refreshed and the row shows the answer. */
  const cancel = async (p: ProfileListing) => { if (write.isPending) return; try { await write.mutateAsync({ kind: 'cancel', id: p.id }); } catch (error) { if (proClubErrorCode(error) === 'not_pending') toast.success(`${p.name} already answered`); else toast.error('Something went wrong. Please try again.'); } };
  if (!rows.length && !proKind) return null;
  return <section className="pp116-settings" data-profile-listings><small>ON CLUB AND BUSINESS PROFILES</small><h3>Where you're shown</h3><p>Clubs and businesses that show you on their profile. You have no access to them, and you can remove yourself any time.</p>
    {rows.map(({ p, state }) => <div className="pp116-row" key={p.id} data-profile-listing={p.id} data-listing-state={state} onClick={() => navigate(`/business/${p.slug || p.business_id}`)}>
      <button type="button" className="pp116-avatar pp116-logo" aria-label={`View ${p.name}`} style={p.logo_url ? undefined : clubLogoFallbackStyle(p.business_id)} onClick={() => navigate(`/business/${p.slug || p.business_id}`)}>{p.logo_url ? <img src={p.logo_url} alt="" /> : getInitialsFromName(p.name)}</button>
      <button type="button" className="pp116-person" onClick={() => navigate(`/business/${p.slug || p.business_id}`)}><b>{p.name}</b><p>{listingLine(p, state)}</p></button>
      {state !== 'declined' && <button type="button" className="pc215-pill" data-solid={state === 'invited' ? '' : undefined} data-accept={state === 'invited' || undefined} disabled={write.isPending}
        onClick={e => { e.stopPropagation(); if (state === 'invited') void save(p, true); else if (state === 'asked') void cancel(p); else setRemove(p); }}>{state === 'invited' ? 'Accept' : state === 'asked' ? 'Cancel' : 'Remove'}</button>}
    </div>)}
    {proKind && <button type="button" className="pc215-btn pc215-set-btn" data-add-pro-club onClick={() => setFinding(true)}>Add the club you're pro at</button>}
    <BottomSheet open={!!remove} onClose={() => setRemove(null)} ariaLabelledBy="pp116-settings-title"><div className="team-list-sheet"><h2 id="pp116-settings-title" className="team-sheet-title">Remove from profile?</h2><p className="team-sheet-line">You will no longer be shown on {remove?.name}.</p><div className="team-sheet-buttons"><button type="button" className="team-sheet-confirm" disabled={write.isPending} onClick={() => { if (remove) void save(remove, false); }}>Remove</button><button type="button" className="team-sheet-cancel" onClick={() => setRemove(null)}>Cancel</button></div></div></BottomSheet>
    {proKind && <FindYourClubSheet open={finding} onClose={() => setFinding(false)} proKind={proKind} />}
  </section>;
}
