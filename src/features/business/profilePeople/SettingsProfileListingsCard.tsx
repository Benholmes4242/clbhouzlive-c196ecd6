import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { toast } from '@/lib/toast';
import { useMyProfileListings, useProfilePersonWrite } from './hooks';
import type { ProfileListing } from './api';
import './profilePeople.css';
export function SettingsProfileListingsCard() {
  const query = useMyProfileListings();
  const write = useProfilePersonWrite();
  const navigate = useNavigate();
  const [remove, setRemove] = useState<ProfileListing | null>(null);
  const rows = query.isError ? [] : (query.data ?? []).filter(p => p.status === 'pending' || p.status === 'accepted');
  const save = async (p: ProfileListing, accept: boolean) => { if (write.isPending) return; try { await write.mutateAsync(accept ? { kind: 'respond', id: p.id, accept: true } : { kind: 'remove', id: p.id }); setRemove(null); } catch { toast.error('Something went wrong. Please try again.'); } };
  if (!rows.length) return null;
  return <section className="pp116-settings" data-profile-listings><small>ON BUSINESS PROFILES</small><h3>Where you're shown</h3><p>Businesses that show you on their profile. You have no access to them, and you can remove yourself any time.</p>
    {rows.map(p => <div className="pp116-row" key={p.id} data-profile-listing={p.id} onClick={() => navigate(`/business/${p.slug || p.business_id}`)}>
      <button type="button" className="pp116-avatar pp116-logo" aria-label={`View ${p.name}`} onClick={() => navigate(`/business/${p.slug || p.business_id}`)}>{p.logo_url ? <img src={p.logo_url} alt="" /> : getInitialsFromName(p.name)}</button>
      <button type="button" className="pp116-person" onClick={() => navigate(`/business/${p.slug || p.business_id}`)}><b>{p.name}</b><p>{p.status === 'pending' ? `Asked you · ${p.job_title ?? ''}` : p.job_title}</p></button>
      <button type="button" className="pp116-action" data-accept={p.status === 'pending' || undefined} disabled={write.isPending} onClick={e => { e.stopPropagation(); if (p.status === 'pending') void save(p, true); else setRemove(p); }}>{p.status === 'pending' ? 'Accept' : 'Remove'}</button>
    </div>)}
    <BottomSheet open={!!remove} onClose={() => setRemove(null)} ariaLabelledBy="pp116-settings-title"><div className="team-list-sheet"><h2 id="pp116-settings-title" className="team-sheet-title">Remove from profile?</h2><p className="team-sheet-line">You will no longer be shown on {remove?.name}.</p><div className="team-sheet-buttons"><button type="button" className="team-sheet-confirm" disabled={write.isPending} onClick={() => { if (remove) void save(remove, false); }}>Remove</button><button type="button" className="team-sheet-cancel" onClick={() => setRemove(null)}>Cancel</button></div></div></BottomSheet>
  </section>;
}