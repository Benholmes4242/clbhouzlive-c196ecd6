/** Brief 116 — get_business_people alone supplies public members and accepted
 * profile-only people. Membership props never supply public data. Brief 115's
 * PRO ordering, five-row cap and visible-teacher coaching reads stay unchanged.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BUSINESS_ROLE_LABELS, type BusinessMember } from '@/hooks/useBusinessTeam';
import { useBusinessPeople } from '@/features/business/profilePeople/hooks';
import type { BusinessPerson } from '@/features/business/profilePeople/api';
import { useProMembers } from '@/features/pro-verification/useProMembers';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { useCoachResults } from '@/features/coach/hooks';
import { formatCoachChange, type CoachResults } from '@/features/coach/contracts';
import { coachChangeTone } from '@/features/coach/coaching108Rules';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { BusinessTeamTab } from '@/components/business/BusinessTeamTab';

function showsCoaching(results: CoachResults | null | undefined, failed: boolean) {
  return !failed && results != null && results.hidden !== true && results.coached >= 1 && results.avg_change != null && results.n >= 1;
}

function TeamRow({ member, teaching, tour, viewerId, onResult }: {
  member: BusinessPerson;
  teaching: boolean;
  tour: boolean;
  viewerId?: string;
  onResult: (id: string, show: boolean) => void;
}) {
  const navigate = useNavigate();
  const id = member.user_id;
  const query = useCoachResults({ coachUserId: teaching ? id : undefined }, viewerId, teaching);
  const results = query.data;
  const show = showsCoaching(results, query.isError);
  useEffect(() => { onResult(id, show); }, [id, onResult, show]);
  const profile = member;
  const name = profile?.display_name?.trim() || 'Member';
  const target = profile?.username || id;
  return <button type="button" className="biz110-row club115-team-row" data-club115-team-row={id} onClick={() => navigate(`/profile/${target}`)}>
    <span className="club115-team-avatar">{profile?.profile_photo_url ? <img src={profile.profile_photo_url} alt="" /> : getInitialsFromName(name)}</span>
    <span className="club115-team-copy"><span className="club115-team-name"><b>{name}</b>{(teaching || tour) && <ProLabel size="small" userId={id} name={name} surface="club-team" />}</span><span className="biz110-row-sub">{member.job_title?.trim() || (member.role ? (BUSINESS_ROLE_LABELS as Record<string, string>)[member.role] : '')}</span></span>
    {show && results?.avg_change != null ? <span className="biz110-figure" data-club115-team-result><b className={`coach-change-${coachChangeTone(results.avg_change)}`}>{formatCoachChange(results.avg_change)}</b><small>{results.n} {results.n === 1 ? 'GOLFER' : 'GOLFERS'}</small></span> : <span className="club115-team-chevron" aria-hidden>›</span>}
  </button>;
}

export function ClubTeamSection({ businessId, isTeam, viewerId }: {
  businessId: string;
  /** Legacy input is ignored: public identity is authoritative only from the RPC. */
  members?: BusinessMember[];
  isTeam: boolean;
  viewerId?: string;
}) {
  const navigate = useNavigate();
  const people = useBusinessPeople(businessId);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [coachingRows, setCoachingRows] = useState<Record<string, boolean>>({});
  const publicMembers = useMemo(() => people.isError ? [] : people.data ?? [], [people.data, people.isError]);
  const ids = useMemo(() => publicMembers.map(member => member.user_id), [publicMembers]);
  const { members: pros, isLoading: prosLoading } = useProMembers(ids);
  const onResult = useCallback((id: string, show: boolean) => {
    setCoachingRows(previous => previous[id] === show ? previous : { ...previous, [id]: show });
  }, []);
  if (!people.data || people.isError) return null;
  if (publicMembers.length === 0) {
    if (!isTeam) return null;
    return <section className="biz110-section club115-team" data-club115-team-empty>
      <Head86 kicker="The team" title="Show your team" />
      <p className="biz110-lead">Add your pros, greenkeepers and office staff, give each a job title, and choose who shows here. Pros show their coaching results.</p>
      <button type="button" className="biz110-post" onClick={() => navigate(`/business/${businessId}/team`)}>Add your team</button>
      <p className="club115-team-only">Only your team sees this until someone is shown.</p>
    </section>;
  }
  if (prosLoading) return null;
  const ordered = [...publicMembers].sort((a, b) => {
    const rank = (member: BusinessPerson) => {
      const kind = pros.get(member.user_id)?.pro_kind;
      return kind === 'teaching_pro' ? 0 : kind === 'tour_pro' ? 1 : 2;
    };
    return rank(a) - rank(b);
  });
  const visible = ordered.slice(0, 5);
  const hasCoaching = visible.some(member => coachingRows[member.user_id] === true);
  return <section className="biz110-section club115-team" data-club115-team>
    <Head86 kicker="The team" title="Meet the team" />
    {hasCoaching && <p className="biz110-lead">Coaches show their golfers' average handicap change since they named them.</p>}
    <div className="biz110-card club115-team-card">
      {visible.map(member => {
        const kind = pros.get(member.user_id)?.pro_kind;
        return <TeamRow key={member.user_id} member={member} teaching={kind === 'teaching_pro'} tour={kind === 'tour_pro'} viewerId={viewerId} onResult={onResult} />;
      })}
      {ordered.length > 5 && <button type="button" className="biz110-foot biz110-all club115-team-all" onClick={() => setSheetOpen(true)}>See all {ordered.length} <span>›</span></button>}
    </div>
    <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} ariaLabelledBy="club115-team-sheet-title">
      <div className="business-mention-sheet" data-club-team-sheet><div id="club115-team-sheet-title">The team</div><BusinessTeamTab businessId={businessId} /></div>
    </BottomSheet>
  </section>;
}
