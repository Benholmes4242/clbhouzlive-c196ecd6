/** Management-only profile list stays separate from BusinessMember menus and access.
 * Brief 215: any team member sees it; the RPC gives owners and admins every row
 * and everyone else the verified-pro rows only, and names what each viewer may
 * change (can_edit). A pro's own open request sits in the requests card instead.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { toast } from '@/lib/toast';
import type { ProfilePerson } from './api';
import { useProfilePeopleAdmin, useProfilePersonWrite } from './hooks';
import { personFirst, profileError, sortProfilePeople, validProfileTitle } from './rules';
import './profilePeople.css';
export function ProfileOnlySection({ businessId, businessName, canManage, isTeam = false }: { businessId: string; businessName: string; canManage: boolean; isTeam?: boolean }) {
  const allowed = canManage || isTeam;
  const query = useProfilePeopleAdmin(businessId, allowed);
  const write = useProfilePersonWrite();
  const navigate = useNavigate();
  const [sheet, setSheet] = useState<{ person: ProfilePerson; kind: 'menu' | 'title' | 'remove' } | null>(null);
  const [title, setTitle] = useState('');
  const rows = sortProfilePeople(query.isError || !Array.isArray(query.data) ? [] : query.data)
    /* Owners and admins see every row; anyone else on the team sees verified pros only (the RPC already limits them; this holds the rule on the client too). */
    .filter(p => canManage || p.is_pro === true)
    .filter(p => !(p.asked_by === 'person' && p.status === 'pending'));
  const mayEdit = (p: ProfilePerson) => p.can_edit ?? canManage;
  const save = async (kind: 'title' | 'remove' | 'add') => {
    if (!sheet || write.isPending) return;
    try {
      const p = sheet.person;
      await write.mutateAsync(kind === 'add' ? { kind, businessId, userId: p.user_id, title: p.job_title ?? '' } : kind === 'title' ? { kind, id: p.id, title } : { kind, id: p.id });
      setSheet(null);
    } catch (error) { toast.error(profileError(error) || 'Something went wrong. Please try again.'); }
  };
  if (!allowed || !rows.length) return null;
  return <section className="pp116-section" data-profile-only-list>
    <Head86 kicker="On your profile only" title={`${rows.length} ${rows.length === 1 ? 'person' : 'people'}`} />
    <p className="coach108-lead">Shown on your profile with their job title. They have no access to {businessName}.</p>
    <div className="biz110-card">{rows.map(p => <div className="pp116-row" key={p.id} data-profile-only-row={p.id}>
      <button type="button" className="pp116-avatar" aria-label={`View ${p.display_name ?? 'member'}`} onClick={() => navigate(`/profile/${p.username || p.user_id}`)}>{p.profile_photo_url ? <img src={p.profile_photo_url} alt="" /> : getInitialsFromName(p.display_name ?? '')}</button>
      <button type="button" className="pp116-person" onClick={() => navigate(`/profile/${p.username || p.user_id}`)}><b>{p.display_name || p.username || 'Member'}</b>{p.is_pro ? <span className="pp116-pro"><ProLabel size="small" userId={p.user_id} name={p.display_name ?? ''} surface="team-profile-only" /></span> : <span className="pp116-badge">Profile only</span>}<p data-status={p.status}>{p.job_title}{p.status === 'pending' ? ` · Waiting for ${personFirst(p.display_name)} to accept` : p.status === 'declined' ? ' · Declined' : ''}</p></button>
      {mayEdit(p) && <button type="button" className="pp116-more" aria-label={`Actions for ${p.display_name || 'member'}`} onClick={() => setSheet({ person: p, kind: 'menu' })}><MoreHorizontal size={18} /></button>}
    </div>)}</div>
    <BottomSheet open={!!sheet} onClose={() => setSheet(null)} ariaLabelledBy="pp116-sheet-title" className="team-decision-sheet" scrollBody><div className="team-list-sheet">
      <h2 id="pp116-sheet-title" className="team-sheet-title team-list-title">{sheet?.kind === 'remove' ? 'Remove from profile?' : sheet?.kind === 'title' ? 'Edit job title' : sheet?.person.display_name}</h2>
      {sheet?.kind === 'menu' ? <div data-profile-person-menu><button type="button" className="team-list-item" onClick={() => { setTitle(sheet.person.job_title ?? ''); setSheet({ ...sheet, kind: 'title' }); }}>Edit job title</button><button type="button" className="team-list-item" onClick={() => setSheet({ ...sheet, kind: 'remove' })}>Remove from profile</button>{sheet.person.status === 'declined' && <button type="button" className="team-list-item" disabled={write.isPending} onClick={() => void save('add')}>Ask again</button>}</div> : <>
        {sheet?.kind === 'title' ? <input className="team-list-field" aria-label="Job title" maxLength={60} value={title} onChange={e => setTitle(e.target.value)} /> : <p className="team-sheet-line">{sheet?.person.display_name} will no longer be shown on {businessName}.</p>}
        <div className="team-sheet-buttons"><button type="button" className="team-sheet-confirm team-list-confirm" disabled={write.isPending || (sheet?.kind === 'title' && !validProfileTitle(title))} onClick={() => void save(sheet?.kind === 'title' ? 'title' : 'remove')}>{sheet?.kind === 'title' ? 'Save job title' : 'Remove from profile'}</button><button type="button" className="team-sheet-cancel" onClick={() => setSheet(null)}>Cancel</button></div>
      </>}
    </div></BottomSheet>
  </section>;
}