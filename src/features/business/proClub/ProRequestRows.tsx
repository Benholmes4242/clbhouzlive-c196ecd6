/** Brief 215 §4 (mock 3c): a pro's request to be listed, drawn first in the team
 * page's requests card for ANY team member. respond_club_pro_request is the
 * authority on who may answer and whether it is still open; a "not_pending"
 * refusal just refreshes the list, which then shows whatever it now is.
 */
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from '@/lib/toast';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { requestWhen } from '@/components/business/teamSummary';
import type { ProfilePerson } from '@/features/business/profilePeople/api';
import { peopleKeys, useProfilePersonWrite } from '@/features/business/profilePeople/hooks';
import { useQueryClient } from '@tanstack/react-query';
import { proClubErrorCode } from './api';
import './proClub.css';

export const isProRequest = (person: ProfilePerson) => person.asked_by === 'person' && person.status === 'pending';

export function ProRequestRows({ requests }: { requests: ProfilePerson[] }) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const client = useQueryClient();
  const write = useProfilePersonWrite();
  const now = new Date();
  const answer = async (id: string, accept: boolean) => {
    if (write.isPending) return;
    try { await write.mutateAsync({ kind: 'answer', id, accept }); } catch (error) {
      if (proClubErrorCode(error) === 'not_pending') await client.invalidateQueries({ queryKey: peopleKeys.admin });
      else toast.error('Something went wrong. Please try again.');
    }
  };
  return <>{requests.map(person => {
    const name = person.display_name?.trim() || person.username || 'Member';
    const date = requestWhen(person.created_at, now);
    const when = date.key === 'date' ? date.value : t(`business.team.sectionOne.${date.key}`);
    return <div key={person.id} className="team-need-row" data-need-row="pro-request" data-need-key={person.id} data-has-message="">
      <button type="button" className="team-need-tile" aria-label={`View ${name}`} onClick={() => navigate(`/profile/${person.username || person.user_id}`)}>{person.profile_photo_url ? <img src={person.profile_photo_url} alt="" /> : getInitialsFromName(name)}</button>
      <div className="team-need-text">
        <div className="team-need-title pc215-need-name" data-need-title><span>{name}</span><ProLabel size="small" userId={person.user_id} name={name} surface="team-request" /></div>
        <div className="team-need-sub" data-need-sub>Asks to be listed as {person.job_title} · {when}</div>
        <div className="pc215-need-acts">
          <button type="button" className="team-request-pill team-request-pill--approve" data-need-action="approve-pro" disabled={write.isPending} onClick={() => void answer(person.id, true)}>Approve</button>
          <button type="button" className="team-request-pill" data-need-action="decline-pro" disabled={write.isPending} onClick={() => void answer(person.id, false)}>Decline</button>
        </div>
      </div>
    </div>;
  })}</>;
}
