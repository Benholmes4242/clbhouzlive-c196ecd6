/** Brief 215: the one person row for a club's people, shared by the club page
 * Team section and the course page's "Pros at" section so the two cannot drift.
 * Extracted unchanged from ClubTeamSection (Brief 115/116): avatar, name with
 * the app's PRO badge, one sub line, and on the right a teaching pro's coaching
 * result behind the same gate as before, otherwise the chevron. Only a teaching
 * pro's row reads coaching results.
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { MemberStatusMark } from '@/features/pro-verification/StatusMark';
import { useCoachResults } from '@/features/coach/hooks';
import { formatCoachChange, type CoachResults } from '@/features/coach/contracts';
import { coachChangeTone } from '@/features/coach/coaching108Rules';
import { getInitialsFromName } from '@/lib/avatarFallback';

export function showsCoaching(results: CoachResults | null | undefined, failed: boolean) {
  return !failed && results != null && results.hidden !== true && results.coached >= 1 && results.avg_change != null && results.n >= 1;
}

export interface TeamPersonRowProps {
  userId: string;
  displayName: string | null | undefined;
  username?: string | null;
  photoUrl?: string | null;
  /** The line under the name: a job title, or a role label. */
  sub: string;
  teaching: boolean;
  tour: boolean;
  viewerId?: string;
  onResult?: (id: string, show: boolean) => void;
  surface?: string;
}

export function TeamPersonRow({ userId, displayName, username, photoUrl, sub, teaching, tour, viewerId, onResult, surface = 'club-team' }: TeamPersonRowProps) {
  const navigate = useNavigate();
  const query = useCoachResults({ coachUserId: teaching ? userId : undefined }, viewerId, teaching);
  const results = query.data;
  const show = showsCoaching(results, query.isError);
  useEffect(() => { onResult?.(userId, show); }, [userId, onResult, show]);
  const name = displayName?.trim() || 'Member';
  const target = username || userId;
  return <button type="button" className="biz110-row club115-team-row" data-club115-team-row={userId} data-team-person-row={userId} onClick={() => navigate(`/profile/${target}`)}>
    <span className="club115-team-avatar">{photoUrl ? <img src={photoUrl} alt="" /> : getInitialsFromName(name)}</span>
    <span className="club115-team-copy"><span className="club115-team-name"><b>{name}</b>{teaching || tour ? <ProLabel size="small" userId={userId} name={name} surface={surface} /> : <MemberStatusMark userId={userId} name={name} />}</span><span className="biz110-row-sub">{sub}</span></span>
    {show && results?.avg_change != null ? <span className="biz110-figure" data-club115-team-result><b className={`coach-change-${coachChangeTone(results.avg_change)}`}>{formatCoachChange(results.avg_change)}</b><small>{results.n} {results.n === 1 ? 'GOLFER' : 'GOLFERS'}</small></span> : <span className="club115-team-chevron" aria-hidden>›</span>}
  </button>;
}
